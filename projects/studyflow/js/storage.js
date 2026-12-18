import {validTask} from './validation.js'
const key='studyflow.student.v1'
const warn=message=>{
  const banner=document.querySelector('#warning')
  banner.hidden=false
  banner.textContent=message
}
export function load(){
  try{
    const data=JSON.parse(localStorage.getItem(key) ?? '{"tasks":[]}')
    const seen=new Set()
    const tasks=data.tasks.filter(t=>validTask(t)&&!seen.has(t.id)&&seen.add(t.id))
    if(tasks.length!==data.tasks.length) warn('Skipped invalid or duplicate saved tasks.')
    return {tasks,dark:data.dark===true,sort:data.sort}
  }catch{
    warn('Could not read saved data. Starting with an empty list.')
    return {tasks:[],dark:false}
  }
}
export function save(data){
  try{localStorage.setItem(key,JSON.stringify(data))}
  catch{warn('Changes are only in memory. Check browser storage permissions and available space before leaving.')}
}
