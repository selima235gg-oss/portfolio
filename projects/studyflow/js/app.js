import {load,save} from './storage.js'
import {categories,priorities,statuses,validTask} from './validation.js'
import {sorts,localDay,deadline,done,makeTask,selectTasks,samples} from './tasks.js'

const $=selector=>document.querySelector(selector)
const data=load()
const paths={
  Dashboard:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'All Tasks':'M9 5h12M9 12h12M9 19h12M2 5l1 1 2-2M2 12l1 1 2-2M2 19l1 1 2-2',
  Today:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M9 15h6',
  Upcoming:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l4 2',
  Completed:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12l3 3 5-6',
  Categories:'M2 6h8l2 3h10v11H2z',
  Settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
  plus:'M12 4v16M4 12h16',filter:'M3 5h18l-7 8v6l-4 2v-8Z',
  menu:'M3 6h18M3 12h18M3 18h18',
  Overdue:'M12 3L2 21h20ZM12 10v4m0 3v.2',
  Edit:'M4 16L17 3l4 4-13 13-5 1ZM14 6l4 4',
  Delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
}
function element(tag,value='',classes=''){
  const node=document.createElement(tag)
  node.textContent=value
  node.className=classes
  return node
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const path=document.createElementNS(svg.namespaceURI,'path')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',paths[name])
  svg.append(path)
  return svg
}
document.querySelectorAll('[data-icon]').forEach(node=>node.append(icon(node.dataset.icon)))
function button(label,handler,graphic){
  const b=element('button',label)
  if(graphic)b.prepend(icon(graphic))
  b.onclick=handler
  return b
}
const form=$('form'), editor=$('#editor'), preferences=$('#preferences')
const filters=['state','deadline','category','priority']
const search=$('[type=search]')
function options(select,values,placeholder){
  if(placeholder)select.add(new Option(placeholder,''))
  values.forEach(value=>select.add(new Option(value,value)))
}
options($('#state'),statuses,'All statuses')
options($('#deadline'),['Today','Upcoming','Overdue'],'Any date')
options($('#category'),categories,'All categories')
options($('#priority'),priorities,'All priorities')
options($('#sort'),sorts)
$('#sort').value=sorts.includes(data.sort)?data.sort:sorts[0]
options(form.elements.category,categories,'Select category')
options(form.elements.priority,priorities,'Select priority')
options(form.elements.status,statuses)

let page='Dashboard', editing, timer, today
function change(message){
  data.sort=$('#sort').value
  save(data)
  render()
  if(message){
    clearTimeout(timer)
    $('#toast').textContent=message
    timer=setTimeout(()=>$('#toast').textContent='',2600)
  }
}
function edit(task){
  editing=task
  form.reset()
  form.querySelector('p').textContent=''
  $('#formTitle').textContent=task?'Edit Task':'Add New Task'
  if(task)for(const field of form.elements){
    if(field.name)field.value=task[field.name]
  }
  editor.showModal()
}
$('#add').onclick=()=>edit()
form.addEventListener('invalid',()=>form.querySelector('p').textContent='Check the required fields and enter a valid title and date.',true)
form.onsubmit=e=>{
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(form))
  for(const key in fields)fields[key]=fields[key].trim()
  const task=makeTask(fields,editing)
  if(!validTask(task)){
    form.querySelector('p').textContent='Check your task details.'
    return
  }
  if(editing)data.tasks[data.tasks.indexOf(editing)]=task
  else data.tasks.push(task)
  editor.close()
  change(editing?'Task updated':'Task created')
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#settings').prepend(icon('Settings'))
$('#settings').onclick=()=>preferences.showModal()
$('#theme').onclick=$('#switch').onclick=()=>{
  data.dark=!data.dark
  change()
}
function demo(){
  preferences.close()
  data.tasks.push(...samples())
  navigate('Dashboard')
  change('Five demo tasks added')
  window.scrollTo(0,0)
}
$('.demo').onclick=demo
function menu(open){
  $('#menu').setAttribute('aria-expanded',open)
  $('#sidebar').classList.toggle('open',open)
  if(open)$('nav button').focus()
  else $('#menu').focus()
}
$('#menu').append(icon('menu'))
$('#menu').onclick=()=>menu(!$('#sidebar').classList.contains('open'))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog[open]')&&$('.open'))menu(false)
})
function expand(open){
  $('#filters').hidden=!open
  $('#filter').setAttribute('aria-expanded',open)
}
$('#filter').onclick=()=>expand($('#filters').hidden)
function clear(){
  filters.forEach(key=>$('#'+key).value='')
  search.value=''
}
function navigate(name){
  page=name
  clear()
  if(name==='Completed')$('#state').value=name
  if(['Today','Upcoming'].includes(name))$('#deadline').value=name
  expand(name==='Categories')
  if($('.open'))menu(false)
  render()
  if(name==='Categories')$('#category').focus()
}
for(const name of ['Dashboard','All Tasks','Today','Upcoming','Completed','Categories']){
  const b=button(name,()=>navigate(name),name)
  b.dataset.page=name
  $('nav').append(b)
}
$('.reset').onclick=()=>{
  clear()
  page='All Tasks'
  $('#sort').value=sorts[0]
  change()
  $('#filter').focus()
}
search.oninput=render
$('#filters').onchange=e=>{
  if(e.target.id!=='sort'&&page!=='Categories')page='All Tasks'
  change()
}

function summary(){
  const total=data.tasks.length
  const completed=data.tasks.filter(done).length
  const percent=total?Math.round(100*completed/total):0
  const overdue=data.tasks.filter(t=>deadline(t,today)==='Overdue').length
  $('#stats').replaceChildren()
  for(const [label,count,graphic] of [['Total',total,'All Tasks'],['Pending',total-completed,'Upcoming'],['Completed',completed,'Completed'],['Overdue',overdue,'Overdue']]){
    const tile=element('article')
    const badge=element('span')
    badge.append(icon(graphic))
    const info=element('div',label+' Tasks')
    info.append(element('strong',count))
    tile.append(badge,info)
    $('#stats').append(tile)
  }
  $('#ring').style.setProperty('--progress',percent+'%')
  $('#ring strong').textContent=percent+'%'
  $('#remaining').textContent=completed+' of '+total+' completed · '+(total-completed)+' left'
  $('#groups').replaceChildren()
  for(const name of categories){
    const count=data.tasks.filter(t=>t.category===name).length
    const row=element('div',name,'row')
    row.append(element('span',count))
    const bar=element('progress')
    bar.max=total||1
    bar.value=count
    bar.setAttribute('aria-label',name)
    $('#groups').append(row,bar)
  }
}

function card(task){
  const article=element('article','','task')
  const check=element('input')
  check.type='checkbox'
  check.checked=done(task)
  check.setAttribute('aria-label',(check.checked?'Reopen ':'Complete ')+task.title)
  check.onchange=()=>{
    const index=data.tasks.indexOf(task)
    data.tasks[index]=makeTask({status:check.checked?'Completed':'Pending'},task)
    change(check.checked?'Task completed':'Task reopened')
    const next=[...document.querySelectorAll('.task input')].find(n=>n.dataset.id===task.id)
    ;(next||$('#filter')).focus()
  }
  check.dataset.id=task.id
  const body=element('div')
  const title=element('h3',task.title)
  const due=deadline(task,today)
  const day=new Date(task.due+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  const date=element('span',(done(task)?'Due':due)+' · '+day,due)
  date.prepend(icon('Today'))
  const details=element('div','','details')
  details.append(date,element('span',task.status),element('span',task.priority+' priority',task.priority))
  body.append(title,element('small',[task.subject,task.category,task.demo?'Demo':''].filter(Boolean).join(' · ')))
  if(task.description)body.append(element('p',task.description))
  body.append(details)
  const actions=element('div','','tools')
  function action(label,handler){
    const b=button('',handler,label)
    b.title=label+' '+task.title
    b.setAttribute('aria-label',b.title)
    actions.append(b)
  }
  action('Edit',()=>edit(task))
  action('Delete',()=>{
    if(confirm('Delete “'+task.title+'”?')){
      data.tasks=data.tasks.filter(t=>t!==task)
      change('Task deleted')
      $('#filter').focus()
    }
  })
  article.append(check,body,actions)
  return article
}
function render(){
  today=localDay()
  const now=new Date()
  document.documentElement.classList.toggle('dark',data.dark)
  for(const b of [$('#theme'),$('#switch')]){
    b.replaceChildren(icon(data.dark?'sun':'moon'),data.dark?'Light mode':'Dark mode')
  }
  $('h1').textContent=page
  $('.hero').hidden=page!=='Dashboard'
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.page===page?'page':'false'))
  $('#date').replaceChildren(icon('Today'),now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}))
  const hour=now.getHours()
  $('#greeting').textContent='Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+', Student!'
  summary()
  const f={query:search.value.trim().toLowerCase(),sort:$('#sort').value}
  filters.forEach(key=>f[key]=$('#'+key).value)
  const results=selectTasks(data.tasks,f,today)
  $('#active').hidden=!f.query&&!filters.some(key=>f[key])&&f.sort===sorts[0]
  $('#active span').textContent=results.length+' matching'
  const list=$('#list')
  list.replaceChildren(...results.map(card))
  if(!results.length){
    const empty=element('div','','empty')
    const hasTasks=data.tasks.length>0
    empty.append(icon(hasTasks?'search':'All Tasks'),element('h3',hasTasks?'No matching tasks':'Your task list is empty'),element('p',hasTasks?'Try a different search or reset your filters.':'Add your first task or explore with demo tasks.'))
    if(!hasTasks)empty.append(button('Load Demo Tasks',demo,'plus'))
    list.append(empty)
  }
}
editor.onclose=()=>{if(editing)$('#filter').focus()}
render()
setInterval(()=>{if(today!==localDay())render()},30000)
