import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {change,createApp,normalize,summary} from '../project_history/server.mjs'
import {rows,dateOf,groups,demoData} from '../project_history/web/board.js'
import {labels,languages} from '../project_history/web/locale.js'

const legacy={todos:[{type:'todo',id:123,subject:'Drying rack',duration:2,created:1700000000000,
  tools:'Drill',description:'Mount on the wall',links:[{id:'one',url:'https://example.com/'}]}],warnings:[],logs:[]}
test('legacy backup keeps fields and defaults absent dates',()=>{
  const data=normalize(legacy)
  assert.equal(data.todos[0].id,'123')
  assert.equal(data.todos[0].planned,0)
  assert.equal(data.todos[0].duration,2)
  assert.deepEqual(normalize(data),data)
})
test('validation rejects duplicate ids, incorrect sections, scripts and invalid timestamps',()=>{
  for(const item of [{type:'warning'},{links:[{url:'javascript:alert(1)'}]},{subject:' '},{deadline:-4},{duration:-1}]){
    assert.throws(()=>normalize({...legacy,todos:[{...legacy.todos[0],...item}]}))
  }
  assert.throws(()=>normalize({...legacy,todos:[...legacy.todos,...legacy.todos]}))
  assert.throws(()=>normalize({todos:[]}))
})
test('move and delete items without duplicating them or accepting stale edits',()=>{
  const state={...normalize(legacy),revision:'a',adminOnly:true}
  const item={...state.todos[0],type:'log',finished:Date.now()}
  const next=change(state,'update',{revision:'a',item})
  assert.equal(next.todos.length,0)
  assert.deepEqual(next.logs,[item])
  assert.throws(()=>change(next,'delete',{id:item.id,revision:'a'}),/conflict/)
  assert.equal(change(next,'delete',{id:item.id,revision:next.revision}).logs.length,0)
})
test('multi-word search, priority and earlier of two dates across more than 100 items',()=>{
  const data=normalize(legacy)
  data.todos=Array.from({length:135},(_,i)=>({...data.todos[0],id:String(i),planned:250-i,deadline:500,veryImportant:i===90}))
  const result=rows(data,'todos',{search:'DRILL wall'})
  assert.equal(result.length,135)
  assert.equal(result[0].id,'90')
  assert.equal(dateOf(result[1]),116)
  assert.equal(rows(data,'todos',{important:true}).length,1)
  assert.equal(rows(data,'todos',{search:'['}).length,0)
})
test('seven locales, valid demo entries and private dashboard projection',()=>{
  assert.equal(Object.keys(languages).length,7)
  for(const values of Object.values(labels))assert.equal(values.filter(Boolean).length,7)
  for(let i=0;i<7;i++){
    const data={...normalize(demoData(key=>labels[key][i])),adminOnly:true}
    assert.deepEqual(summary(data,labels.bath[i]),{adminOnly:true,counts:{todos:1,warnings:0,logs:1}})
    assert.deepEqual(Object.keys(summary(data).counts),groups)
  }
})
async function app(t,dir,ingress='127.0.0.1'){
  const {server}=await createApp({file:join(dir,'history.json'),home:dir,ingress})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  return (key,body)=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+key,body&&{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
}
test('HTTP storage survives restart, conflicts, failed restore and concurrent writes',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'project-test-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const api=await app(t,dir)
  const {revision}=await (await api('state')).json()
  const results=await Promise.all([api('restore',{revision,data:legacy}),api('restore',{revision,data:legacy})])
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  const state=await (await api('state')).json()
  assert.equal((await api('restore',{revision:state.revision,data:{}})).status,400)
  const restart=await app(t,dir)
  assert.deepEqual((await (await restart('state')).json()).todos,state.todos)
  assert.equal((await api('install',{})).status,200)
  assert.match(await readFile(join(dir,'www/project_history/project-history.js'),'utf8'),/project-history-system/)
  const forbidden=await app(t,dir,'172.30.32.2')
  assert.equal((await forbidden('state')).status,403)
})
