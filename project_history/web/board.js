export const groups=['todos','warnings','logs']
export const dateOf=item=>item.type==='log'?item.finished:item.type==='warning'?item.deadline:
  item.planned&&item.deadline?Math.min(item.planned,item.deadline):item.planned||item.deadline||0
export function rows(data,group,{search='',project='',important=false}={}){
  const words=search.toLowerCase().trim().split(/\s+/)
  return data[group].filter(row=>{
    if((project && row.project!==project)||(important&&!row.veryImportant))return false
    const text=[row.subject,row.description,row.tools,row.project,...row.links.map(link=>link.url)].join(' ').toLowerCase()
    return words.every(word=>text.includes(word))
  }).sort((a,b)=>group==='logs'?(b.finished||b.created)-(a.finished||a.created):
    Number(b.veryImportant)-Number(a.veryImportant)||
    (dateOf(a)||Infinity)-(dateOf(b)||Infinity)||b.created-a.created)
}
export function localDate(stamp){
  if(!stamp)return ''
  const date=new Date(stamp)
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function demoData(t){
  const day=86400000,now=Date.now()
  const data={todos:[],warnings:[],logs:[],revision:'demo'}
  const add=(type,n,project,days,duration,important)=>{
    const date=now+days*day
    data[type+'s'].push({id:'demo'+n,type,subject:t('sample'+n),description:[1,2,4,6].includes(n)?t('note'+n):'',project:t(project),
      created:now-12*day,tools:n===5?'CR2032':'',planned:type==='todo'?date:0,deadline:type==='warning'?date:0,
      finished:type==='log'?date:0,links:[],duration,veryImportant:important})
  }
  add('todo',1,'bath',1,1.5,true)
  add('todo',2,'garden',4,2,false)
  add('todo',3,'house',7,.5,false)
  add('warning',4,'garden',-1,0,true)
  add('warning',5,'house',3,0,false)
  add('log',6,'bath',-1,2,false)
  add('log',7,'house',-3,1,false)
  add('log',8,'garden',-6,3,false)
  return data
}
