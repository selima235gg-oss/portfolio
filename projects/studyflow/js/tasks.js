import {priorities,categories,statuses} from './validation.js'
export const sorts=['Due date','Priority','Newest first','Oldest first','Alphabetical']
export function localDay(offset=0){
  const d=new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export const done=t=>t.status==='Completed'
export function deadline(t,today){
  if(done(t)) return 'Completed'
  return t.due<today?'Overdue':t.due===today?'Today':'Upcoming'
}
export function makeTask(fields,previous){
  const now=Date.now()
  return {id:crypto.randomUUID(),created:now,...previous,...fields,updated:now}
}
export function selectTasks(tasks,f,today){
  const compare=[
    (a,b)=>a.due.localeCompare(b.due),
    (a,b)=>priorities.indexOf(a.priority)-priorities.indexOf(b.priority),
    (a,b)=>b.created-a.created,
    (a,b)=>a.created-b.created,
    (a,b)=>a.title.localeCompare(b.title)
  ]
  return tasks.filter(t=>
  (!f.state||f.state===t.status)&&(!f.deadline||f.deadline===deadline(t,today))&&
  (!f.category||f.category===t.category)&&(!f.priority||f.priority===t.priority)&&
  [t.title,t.subject,t.description].some(value=>value.toLowerCase().includes(f.query))
  ).sort(compare[sorts.indexOf(f.sort)])
}
export function samples(){
  return [
    ['Finish programming assignment','Internet Programming','Build and test the registration form.',0,0,-1,1],
    ['Review JavaScript DOM manipulation','Internet Programming','Practice selecting elements and handling events.',2,1,0,0],
    ['Prepare for database exam','Databases','Review joins and normalization.',1,0,2,0],
    ['Attend group project meeting','Software Engineering','Discuss the next milestone.',3,2,3,2],
    ['Practice responsive CSS layouts','Web Design','Test the grid on small screens.',2,1,4,2]
  ].map(([title,subject,description,c,p,offset,s])=>makeTask({title,subject,description,category:categories[c],priority:priorities[p],due:localDay(offset),status:statuses[s],demo:true}))
}
