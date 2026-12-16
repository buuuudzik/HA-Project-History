import {labels,languages} from './locale.js'
import {dateOf,demoData,groups,localDate,rows} from './board.js'

const $=id=>document.getElementById(id)
const form=$('form'), field=name=>form.elements.namedItem(name)
const node=(tag,text='',cls='')=>{
  const el=document.createElement(tag)
  el.textContent=text
  el.className=cls
  return el
}
const shapes={
  board:'M3 4h18v16H3z M9 4v16 M15 4v16',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  settings:'M3 7h3m4 0h11M3 17h11m4 0h3 M6 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  play:'M6 3l14 9-14 9z',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',plus:'M12 5v14M5 12h14',x:'M5 5l14 14M19 5 5 19',
  todos:'M20 11v9H4V4h11M9 10l3 3 9-9',warnings:'M12 3 2 20h20z M12 9v4m0 3v.4',
  logs:'M4 5v5h5 M4 10a8.5 8.5 0 1 1 1 7 M12 7v5l3 2',
  download:'M12 3v12m-5-5 5 5 5-5 M4 16v4h16v-4',check:'m4 12 5 5L20 6',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  link:'M10 14l4-4M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 1 1 6 6l-2 2',
  date:'M4 6h16v15H4z M8 3v5m8-5v5M4 11h16',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const path=document.createElementNS(svg.namespaceURI,'path')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',shapes[name])
  svg.append(path)
  return svg
}
function button(label,shape,fn){
  const el=node('button','','square')
  el.type='button'
  el.title=t(label)
  el.setAttribute('aria-label',el.title)
  el.append(icon(shape))
  el.onclick=fn
  return el
}
function hass(){
  try{return window.parent.document.querySelector('home-assistant')?.hass}catch{return null}
}
let language,live,demo,page='board',editing,revision,limits={},busy=false,toastTimer
const board=()=>demo??live
const t=key=>labels[key]?.[Object.keys(languages).indexOf(language)]??labels[key]?.[0]??key
const all=()=>groups.flatMap(key=>board()[key])
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const dates=['created','planned','deadline','finished']
for(const name of dates){
  const label=node('label'),title=node('span'),input=node('input')
  title.dataset.t=name
  input.type='date'
  input.name=name
  label.append(title,input)
  $('dates').append(label)
}
function translate(){
  const profile=hass()?.locale?.language || hass()?.language || 'en'
  let choice='auto'
  try{choice=localStorage.getItem('project-history-locale')||'auto'}catch{}
  const code=(choice==='auto'?profile:choice).toLowerCase().split(/[-_]/)[0]
  language=Object.hasOwn(languages,code)?code:'en'
  document.documentElement.lang=language
  $('language').replaceChildren(...Object.entries({auto:t('auto'),...languages}).map(([id,name])=>new Option(name,id)))
  $('language').value=choice
  for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t)
  for(const el of document.querySelectorAll('[data-label]')){
    el.title=t(el.dataset.label)
    el.setAttribute('aria-label',el.title)
  }
  for(const el of document.querySelectorAll('[data-placeholder]'))el.placeholder=t(el.dataset.placeholder)
  $('demo').textContent=t(demo?'exit':'demo')
  for(const el of document.querySelectorAll('[data-icon]')){
    el.querySelector('svg')?.remove()
    el.prepend(icon(el.dataset.icon))
  }
  field('type').replaceChildren(...groups.map(group=>new Option(t(group),group.slice(0,-1))))
}
$('language').onchange=()=>{
  try{localStorage.setItem('project-history-locale',$('language').value)}catch{}
  translate()
  paint()
}
function toast(key){
  $('toast').textContent=t(key)
  $('toast').hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('toast').hidden=true,2400)
}
function error(err){
  const el=$($('editor').open?'formError':'error')
  el.hidden=!err
  el.textContent=err?t(Object.hasOwn(labels,err.message)?err.message:'unavailable'):''
}
async function request(action,body){
  const response=await fetch('./api/'+action,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
  const result=await response.json()
  if(!response.ok)throw Error(result.error)
  return result
}
function options(){
  const projects=[...new Set(all().map(item=>item.project).filter(Boolean))].sort((a,b)=>a.localeCompare(b,language))
  for(const id of ['projects','widgetProject','projectList']){
    const el=$(id),value=el.value
    el.replaceChildren(...projects.map(name=>new Option(name,name)))
    if(id!=='projectList'){
      el.prepend(new Option(t('all'),''))
      el.value=projects.includes(value)?value:''
    }
  }
}
function paint(){
  if(!live)return
  $('private').checked=live.adminOnly
  $('version').textContent='Project History · '+live.version
  $('banner').hidden=!demo
  for(const key of ['board','widgets','settings'])$(key).hidden=page!==key
  for(const el of document.querySelectorAll('[data-page]')){
    el.setAttribute('aria-pressed',String(el.dataset.page===page))
    el.disabled=!!demo && el.dataset.page!=='board'
  }
  options()
  if(page==='board')renderBoard()
  if(page==='widgets')preview()
}
function renderBoard(){
  const data=board()
  if(!data)return
  const filter={search:$('search').value,project:$('projects').value,important:$('important').ariaPressed==='true'}
  const columns=$('columns')
  columns.replaceChildren()
  for(const group of groups){
    const column=node('section','',group)
    const head=node('div','','lane')
    const items=rows(data,group,filter)
    const add=button('add','plus',()=>openEntry(null,group.slice(0,-1)))
    add.setAttribute('aria-label',t('add')+' · '+t(group))
    head.append(icon(group),node('h2',t(group)),node('span',items.length,'count'),add)
    column.append(head)
    const list=node('div','','list')
    if(!items.length)list.append(node('p',t('empty'),'empty'))
    const limit=limits[group]??50
    for(const item of items.slice(0,limit)){
      const card=node('button','','card')
      card.onclick=()=>openEntry(item)
      card.title=[item.subject,item.description,item.tools].filter(Boolean).join('\n')
      const top=node('div','','cardTop')
      if(item.project)top.append(node('span',item.project,'tag'))
      if(item.veryImportant){
        const star=node('span','','star')
        star.setAttribute('aria-label',t('important'))
        star.append(icon('star'))
        top.append(star)
      }
      if(top.childElementCount)card.append(top)
      card.append(node('strong',item.subject))
      if(item.description)card.append(node('p',item.description))
      const meta=node('div','','meta')
      const date=dateOf(item)
      if(date){
        const stamp=node('span')
        if(group!=='logs' && item.deadline && localDate(item.deadline)<localDate(Date.now()))stamp.className='late'
        stamp.append(icon('date'),new Date(date).toLocaleDateString(language,{day:'numeric',month:'short',year:'numeric'}))
        meta.append(stamp)
      }
      if(item.duration){
        const hours=node('span')
        hours.append(icon('clock'),item.duration.toLocaleString(language)+' h')
        meta.append(hours)
      }
      if(item.links.length){
        const links=node('span')
        links.append(icon('link'),String(item.links.length))
        meta.append(links)
      }
      if(meta.childElementCount)card.append(meta)
      list.append(card)
    }
    if(items.length>limit){
      const more=node('button',t('more'))
      more.onclick=()=>{limits[group]=limit+50;renderBoard()}
      list.append(more)
    }
    column.append(list)
    columns.append(column)
  }
  $('footer').textContent=all().length?'':t('start')
}
function resetFilters(){
  $('search').value=''
  $('projects').value=''
  $('important').ariaPressed='false'
  limits={}
}
$('search').oninput=$('projects').onchange=()=>{limits={};renderBoard()}
$('important').onclick=()=>{$('important').ariaPressed=String($('important').ariaPressed!=='true');renderBoard()}
$('demo').onclick=()=>{
  if(!live)return
  demo=demo?null:demoData(t)
  page='board'
  resetFilters()
  translate()
  paint()
}
for(const el of document.querySelectorAll('[data-page]'))el.onclick=()=>{
  page=el.dataset.page
  paint()
  if(page==='widgets')void checkWidgets()
}
document.querySelector('[data-add]').onclick=()=>openEntry(null,'todo')
function addLink(link={}){
  const row=node('div','','linkRow'),input=node('input')
  input.type='url'
  input.placeholder='https://'
  input.value=link.url||''
  input.maxLength=8192
  input.dataset.id=link.id||uid()
  const visit=button('link','link',()=>{
    if(!safeLink(input.value))return error(Error('badLink'))
    window.open(input.value,'_blank','noopener,noreferrer')
  })
  row.append(input,visit,button('delete','x',()=>row.remove()))
  $('links').append(row)
  if(!link.url)input.focus()
}
const safeLink=url=>URL.canParse(url)&&['http:','https:'].includes(new URL(url).protocol)
$('addLink').onclick=()=>addLink()
function openEntry(row,type){
  if(!live)return
  form.reset()
  editing=row
  revision=board().revision
  $('formError').hidden=true
  $('editorTitle').textContent=t(row?'edit':'add')
  field('type').value=row?.type??type
  for(const name of ['subject','description','duration','tools','project'])field(name).value=row?.[name]??(name==='project'?$('projects').value:'')
  field('veryImportant').checked=!!row?.veryImportant
  for(const name of dates)field(name).value=localDate(row?.[name]??(name==='created'?Date.now():0))
  $('links').replaceChildren()
  row?.links.forEach(addLink)
  $('delete').hidden=!row
  $('permalink').hidden=!row||!!demo
  $('done').hidden=!row||row.type==='log'
  $('editor').showModal()
  field('subject').focus()
}
async function mutate(action,values){
  if(busy)return
  busy=true
  error()
  try{
    if(demo){
      const {id,item}=values
      for(const key of groups)demo[key]=demo[key].filter(row=>row.id!==(id??item?.id))
      if(item)demo[item.type+'s'].push(item)
    }else{
      live=await request(action,{...values,revision:$('editor').open?revision:live.revision})
    }
    if($('editor').open)$('editor').close()
    paint()
  }catch(err){
    $('private').checked=live.adminOnly
    error(err)
  }finally{busy=false}
}
function save(done){
  if(!form.reportValidity())return
  const item={id:editing?.id??uid(),type:done?'log':field('type').value,links:[],
    duration:Number(field('duration').value),veryImportant:field('veryImportant').checked}
  for(const key of ['subject','description','tools','project'])item[key]=field(key).value.trim()
  if(!item.subject)return error(Error('invalid'))
  for(const key of dates){
    const date=field(key).value
    item[key]=!date?0:date===localDate(editing?.[key])?editing[key]:new Date(date+'T12:00:00').getTime()
  }
  if(done||(item.type==='log'&&!item.finished))item.finished=Date.now()
  if(item.type!=='log'&&editing?.type==='log')item.finished=0
  for(const input of $('links').querySelectorAll('input')){
    const url=input.value.trim()
    if(!url)continue
    if(!safeLink(url))return error(Error('badLink'))
    item.links.push({id:input.dataset.id,url})
  }
  void mutate(editing?'update':'add',{item})
}
form.onsubmit=event=>{event.preventDefault();save(false)}
$('done').onclick=()=>save(true)
$('close').onclick=$('cancel').onclick=()=>$('editor').close()
$('delete').onclick=()=>{if(confirm(t('confirm')))void mutate('delete',{id:editing.id})}
$('editor').onclose=()=>{
  const host=hass()?window.parent:window
  const url=new URL(host.location.href)
  if(url.searchParams.has('id')){
    url.searchParams.delete('id')
    host.history.replaceState(host.history.state,'',url)
  }
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);toast('copied')}catch{prompt(t('copy'),text)}
}
$('permalink').onclick=()=>{
  // Never copy the session-specific ingress path into a shared link.
  const url=new URL(hass()?window.parent.location.href:location.href)
  if(url.pathname.includes('/hassio_ingress/'))return error(Error('unavailable'))
  url.searchParams.set('id',editing.id)
  copy(url.href)
}
$('private').onchange=event=>mutate('access',{adminOnly:event.target.checked})
$('download').onclick=()=>{
  const json=JSON.stringify(Object.fromEntries(groups.map(key=>[key,live[key]])),null,2)
  const link=node('a')
  link.download='project-history-'+localDate(Date.now())+'.json'
  link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
async function restore(file){
  if(!file||demo)return
  try{
    if(file.size>16777216)throw Error('tooBig')
    const data=JSON.parse(await file.text())
    if(!groups.every(key=>Array.isArray(data?.[key])))throw Error('invalid')
    if(confirm(t('replace')+'\n'+groups.map(key=>t(key)+' · '+data[key].length).join('\n'))){
      resetFilters()
      await mutate('restore',{data})
    }
  }catch(err){error(err instanceof SyntaxError?Error('invalid'):err)}
  finally{$('file').value=''}
}
$('file').onchange=event=>restore(event.target.files[0])
$('drop').ondragover=event=>{event.preventDefault();$('drop').classList.add('over')}
$('drop').ondragleave=()=>$('drop').classList.remove('over')
$('drop').ondrop=event=>{event.preventDefault();$('drop').classList.remove('over');restore(event.dataTransfer.files[0])}
function preview(){
  const project=$('widgetProject').value
  $('yaml').textContent='type: custom:project-history-'+(project?'project\nproject: '+JSON.stringify(project):'system')
  $('preview').replaceChildren()
  for(const group of groups){
    const tile=node('div','',group)
    tile.append(node('strong',rows(live,group,{project}).length),t(group))
    $('preview').append(tile)
  }
  $('resource').textContent='/local/project_history/project-history.js?v='+live.version
}
async function checkWidgets(install=false){
  $('install').disabled=true
  try{
    const status=await request(install?'install':'widgets',install?{}:undefined)
    const result=['JS '+(status.resource?'✓':'—'),'HA · '+(status.bridge?'✓':'—')]
    try{
      const data=await hass().callWS({type:'project_history/summary'})
      result.push('Core '+data.version+(data.version===live.version?' ✓':' ↻'))
    }catch{result.push('Core · '+t('unavailable'))}
    $('widgetStatus').textContent=result.join('   ·   ')
  }catch(err){$('widgetStatus').textContent=t(err.message)}
  finally{$('install').disabled=false}
}
$('widgetProject').onchange=preview
$('copyYaml').onclick=()=>copy($('yaml').textContent)
$('install').onclick=()=>checkWidgets(true)
$('check').onclick=()=>checkWidgets()
async function load(){
  const before=live
  try{
    const data=await request('state')
    if(live!==before||busy||demo)return
    if(!live||data.revision!==live.revision){
      live=data
      paint()
      const key=new URLSearchParams(hass()?window.parent.location.search:location.search).get('id')
      if(!before&&key){
        const row=all().find(item=>item.id===key)
        if(row)openEntry(row)
        else error(Error('missing'))
      }
    }
  }catch(err){error(err)}
}
translate()
void load()
setInterval(()=>{if(!document.hidden&&!$('editor').open&&!demo)void load()},15000)
