'use client'
import { useEffect, useState } from 'react'
import { supabase, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import PageHeader from '@/components/PageHeader'
import EditDialog from '@/components/EditDialog'
const tabs=['All','Pending','Completed','Overdue','Upcoming','Archived']
const FIELDS=[{k:'title',l:'Title',t:'text',req:1},{k:'due_at',l:'Deadline',t:'datetime'},{k:'priority',l:'Priority',t:'select',o:['low','medium','high']},{k:'description',l:'Description',t:'textarea'},{k:'notes',l:'Notes',t:'textarea'}]
export default function Tasks(){
const {user,profile}=useMe();const [tasks,setT]=useState<any[]>([]);const [done,setDone]=useState<Set<string>>(new Set());const [tab,setTab]=useState('Pending');const [editing,setEditing]=useState<any>(null)
const [f,setF]=useState({title:'',due_at:'',priority:'medium',scope:'personal'})
const load=async()=>{const [t,c]=await Promise.all([supabase.from('tasks').select('*').order('due_at',{nullsFirst:false}),supabase.from('task_completions').select('task_id')])
setT(t.data||[]);setDone(new Set((c.data||[]).map((r:any)=>r.task_id)))}
useEffect(()=>{load()},[])
const add=async(e:any)=>{e.preventDefault();await supabase.from('tasks').insert({...f,due_at:f.due_at?new Date(f.due_at).toISOString():null});setF({...f,title:'',due_at:''});load()}
const toggle=async(id:string)=>{done.has(id)?await supabase.from('task_completions').delete().eq('task_id',id):await supabase.from('task_completions').insert({task_id:id});load()}
const arch=async(t:any)=>{await supabase.from('tasks').update({archived:!t.archived}).eq('id',t.id);load()}
const del=async(id:string)=>{if(confirm('Delete this task?')){await supabase.from('tasks').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
const now=new Date()
const show=tasks.filter(t=>tab==='Archived'?t.archived:!t.archived).filter(t=>{const d=done.has(t.id),due=t.due_at&&new Date(t.due_at)
return tab==='All'||tab==='Archived'||(tab==='Pending'&&!d)||(tab==='Completed'&&d)||(tab==='Overdue'&&!d&&due&&due<now)||(tab==='Upcoming'&&!d&&due&&due>=now)})
const pc:any={high:'text-red-500',medium:'text-amber-500',low:'text-mute'}
return <div className="space-y-5"><PageHeader title="Tasks" badge="personal" label="Personal · or shared per task"/>
<form onSubmit={add} className="card grid gap-2 sm:grid-cols-[1fr_auto_auto_auto_auto]">
<input className="input" required aria-label="Task title" placeholder="Add a task…" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<input className="input" type="datetime-local" aria-label="Deadline" value={f.due_at} onChange={e=>setF({...f,due_at:e.target.value})}/>
<select className="input" aria-label="Priority" value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}><option>low</option><option>medium</option><option>high</option></select>
<select className="input" aria-label="Visibility" value={f.scope} onChange={e=>setF({...f,scope:e.target.value})}><option value="personal">Personal</option><option value="class">Shared with class</option></select>
<button className="btn">Add</button></form>
<div className="flex gap-1 flex-wrap" role="tablist">{tabs.map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)} className={'px-3 py-1 rounded-full text-sm '+(tab===t?'bg-accent text-white':'text-mute border border-line')}>{t}</button>)}</div>
<ul className="space-y-2">{show.map(t=>{const can=t.created_by===user.id||(t.scope==='class'&&profile.role==='moderator');return <li key={t.id} className="card flex items-center gap-3 !p-3">
<input type="checkbox" aria-label={'Mark done: '+t.title} checked={done.has(t.id)} onChange={()=>toggle(t.id)} className="w-5 h-5 accent-[var(--accent)]"/>
<div className="flex-1 min-w-0"><div className={done.has(t.id)?'line-through text-mute':''}>{t.title}</div>
<div className="text-xs text-mute">{t.due_at?fmt(t.due_at):'No deadline'} · <span className={pc[t.priority]}>{t.priority}</span> · {t.scope==='class'?'Shared':'Personal'}</div></div>
{can&&<div className="flex gap-3 text-xs"><button className="text-accent" onClick={()=>setEditing(t)}>Edit</button><button className="text-mute" onClick={()=>arch(t)}>{t.archived?'Restore':'Archive'}</button><button className="text-red-500" aria-label={'Delete '+t.title} onClick={()=>del(t.id)}>Delete</button></div>}</li>})}
{!show.length&&<p className="text-mute text-sm">Nothing here.</p>}</ul>
{editing&&<EditDialog table="tasks" row={editing} fields={FIELDS} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
