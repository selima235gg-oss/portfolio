export const categories = ['Assignment','Exam','Study Session','Group Work','Personal','Other']
export const priorities = ['High','Medium','Low']
export const statuses = ['Pending','In Progress','Completed']

export function validTask(t){
  if(!t || typeof t.id !== 'string' || !t.id || !Number.isSafeInteger(t.created) || !Number.isSafeInteger(t.updated)) return false
  const date = new Date(t.due+'T00:00Z')
  return typeof t.title==='string' && t.title.trim() && t.title.length<=120 &&
  typeof t.description==='string' && t.description.length<=1000 &&
  typeof t.subject==='string' && t.subject.length<=80 &&
  categories.includes(t.category) && priorities.includes(t.priority) && statuses.includes(t.status) &&
  typeof t.due==='string' && t.due>='0001-01-01' && Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===t.due
}
