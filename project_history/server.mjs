import {labels} from './web/locale.js'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {mkdir,readFile,writeFile,rename,chmod,lstat,unlink} from 'node:fs/promises'
import {join,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=dirname(fileURLToPath(import.meta.url))
const version=(await readFile(join(root,'config.yaml'),'utf8')).match(/^version: "(.+)"/m)[1]
const maxBytes=16*1024*1024
const groups=['todos','warnings','logs']
const assets={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/locale.js':'locale.js','/board.js':'board.js'}
const integrations=['__init__.py','manifest.json','project-history.js']
function check(condition,code='invalid',status=400){
  if(!condition) throw Object.assign(new Error(code),{status})
}
function string(value='',limit=500){
  check(typeof value==='string' && value.length<=limit)
  return value
}
function id(value){
  check(['string','number'].includes(typeof value) && /^[a-zA-Z0-9._-]{1,160}$/.test(String(value)))
  return String(value)
}
function entry(row,type){
  check(row && row.type===type && ['todo','warning','log'].includes(type))
  const subject=string(row.subject,1000).trim()
  check(subject)
  const result={id:id(row.id),type,subject,description:string(row.description,100000),
    tools:string(row.tools,5000),project:string(row.project,120).trim(),duration:row.duration??0,
    veryImportant:row.veryImportant??false}
  check(typeof result.veryImportant==='boolean' && Number.isFinite(result.duration) && result.duration>=0)
  for(const key of ['created','planned','deadline','finished']){
    const stamp=row[key]??0
    check(Number.isSafeInteger(stamp) && stamp>=0 && stamp<253402300800000)
    result[key]=stamp
  }
  const links=row.links??[]
  check(Array.isArray(links) && links.length<=200)
  result.links=links.map(link=>{
    const url=string(link?.url,8192).trim()
    check(URL.canParse(url) && ['http:','https:'].includes(new URL(url).protocol),'badLink')
    return {id:id(link.id??randomUUID()),url}
  })
  return result
}
export function normalize(data){
  check(data && typeof data==='object')
  const seen=new Set(), result={}
  for(const key of groups){
    check(Array.isArray(data[key]))
    result[key]=data[key].map(row=>{
      const item=entry(row,key.slice(0,-1))
      check(!seen.has(item.id),'duplicate')
      seen.add(item.id)
      return item
    })
  }
  return result
}
export function change(state,action,body){
  check(body?.revision===state.revision,'conflict',409)
  const next={...state,revision:randomUUID()}
  if(action==='restore') return {...next,...normalize(body.data)}
  if(action==='access'){
    check(typeof body.adminOnly==='boolean')
    next.adminOnly=body.adminOnly
    return next
  }
  check(['add','update','delete'].includes(action))
  const key=id(action==='delete'?body.id:body.item?.id)
  const exists=groups.some(group=>state[group].some(item=>item.id===key))
  check(action==='add'?!exists:exists,'conflict',409)
  for(const group of groups) next[group]=state[group].filter(item=>item.id!==key)
  if(action!=='delete'){
    const item=entry(body.item,body.item.type)
    next[item.type+'s'].push(item)
  }
  return next
}
export function summary(data,project){
  const counts={}
  for(const group of groups) counts[group]=data[group].filter(row=>!project||row.project===project).length
  return {adminOnly:data.adminOnly,counts}
}
async function atomic(path,content,mode=0o600){
  await mkdir(dirname(path),{recursive:true})
  const tmp=path+'.'+randomUUID()
  await writeFile(tmp,content,{mode,flag:'wx'})
  await rename(tmp,path)
}
async function read(path){
  try{return await readFile(path,'utf8')}catch(error){if(error.code!=='ENOENT')throw error}
}
async function payload(req){
  check(req.headers['content-type']?.split(';')[0]==='application/json','invalid',415)
  const chunks=[]
  let size=0
  for await(const chunk of req){
    size+=chunk.length
    check(size<=maxBytes,'tooBig',413)
    chunks.push(chunk)
  }
  try{return JSON.parse(Buffer.concat(chunks).toString())}catch{check(false)}
}
async function widgetFiles(home,install){
  check(home,'unavailable')
  const files=await Promise.all(integrations.map(async name=>{
    const target=name.endsWith('.js')?join(home,'www','project_history',name):join(home,'custom_components','project_history',name)
    let source=await readFile(join(root,'bridge',name),'utf8')
    if(name.endsWith('.js')){
      const translations=Object.fromEntries([...groups,'denied','unavailable'].map(key=>[key,labels[key]]))
      source='const labels='+JSON.stringify(translations)+'\n'+source
    }
    if(install) await atomic(target,source,0o644)
    return await read(target)===source
  }))
  return {bridge:files[0]&&files[1],resource:files[2],version}
}
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"}
function json(res,value,status=200){
  res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8'})
  res.end(JSON.stringify(value))
}
export async function createApp({file,home,ingress='172.30.32.2'}){
  const stored=await read(file)
  const initial=stored?JSON.parse(stored):{todos:[],warnings:[],logs:[]}
  let state={...normalize(initial),adminOnly:initial.adminOnly!==false,revision:randomUUID()}
  let pending=Promise.resolve()
  const server=createServer(async(req,res)=>{
    try{
      check(req.socket.remoteAddress===ingress,'denied',403)
      const path=new URL(req.url,'http://localhost').pathname
      if(req.method==='GET'){
        if(path==='/api/state')return json(res,{...state,version})
        if(path==='/api/widgets')return json(res,await widgetFiles(home,false))
        check(Object.hasOwn(assets,path),'missing',404)
        const mime=path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html'
        const content=await readFile(join(root,'web',assets[path]))
        res.writeHead(200,{...headers,'Content-Type':mime+'; charset=utf-8'})
        return res.end(content)
      }
      check(req.method==='POST' && /^\/api\/(add|update|delete|restore|access|install)$/.test(path),'missing',404)
      const body=await payload(req)
      const operation=path.slice(5)
      const result=pending.then(async()=>{
        if(operation==='install')return widgetFiles(home,true)
        const next=change(state,operation,body)
        const data=JSON.stringify(next)
        check(Buffer.byteLength(data)<maxBytes-1024,'tooBig',413)
        if(operation==='restore')await atomic(file+'.previous',JSON.stringify(state))
        await atomic(file,data)
        state=next
        return {...state,version}
      })
      pending=result.catch(()=>{})
      json(res,await result)
    }catch(error){
      if(!error.status)console.error(error.code??'storage error')
      json(res,{error:error.status?error.message:'unavailable'},error.status??500)
    }
  })
  const socket=createServer((req,res)=>{
    if(req.method!=='GET')return json(res,{},405)
    const query=new URL(req.url,'http://localhost').searchParams
    json(res,summary(state,query.get('project')))
  })
  return {server,socket}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const dev=process.env.PROJECT_HISTORY_DEV==='1'
  const home=dev?undefined:'/homeassistant'
  const {server,socket}=await createApp({file:dev?join(root,'.data','demo.json'):'/data/project-history.json',
    home,ingress:dev?'127.0.0.1':'172.30.32.2'})
  if(home){
    const path=join(home,'.project_history','summary.sock')
    await mkdir(dirname(path),{recursive:true})
    try{if((await lstat(path)).isSocket())await unlink(path)}catch(error){if(error.code!=='ENOENT')throw error}
    socket.listen(path,()=>chmod(path,0o600))
  }
  server.listen(dev?Number(process.env.PORT??8099):8099,dev?'127.0.0.1':'0.0.0.0')
}
