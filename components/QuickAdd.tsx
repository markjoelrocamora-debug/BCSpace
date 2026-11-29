'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
const T=[['task','Task','/tasks'],['event','Event','/events'],['note','Note','/notes'],['reminder','Reminder','/calendar']]
export default function QuickAdd(){
const [open,setOpen]=useState(false);const [t,setT]=useState('task');const [f,setF]=useState({title:'',when:'',body:''});const [err,setErr]=useState('')
const iso=()=>new Date(f.when).toISOString()
const go=async(e:any)=>{e.preventDefault();setErr('');let r:any
if(t==='task')r=await supabase.from('tasks').insert({title:f.title,due_at:f.when?iso():null})
if(t==='event')r=await supabase.from('events').insert({title:f.title,starts_at:iso()})
if(t==='note')r=await supabase.from('notes').insert({title:f.title,body:f.body})
if(t==='reminder')r=await supabase.from('reminders').insert({title:f.title,remind_at:iso()})
if(r.error)return setErr(r.error.message);location.href=T.find(x=>x[0]===t)![2]}
return <>
<button onClick={()=>setOpen(true)} aria-label="Quick add" className="fixed z-20 bottom-20 right-4 md:bottom-6 md:right-6 w-12 h-12 rounded-full bg-accent text-white text-2xl shadow-lg hover:scale-105 transition">+</button>
{open&&<div className="fixed inset-0 z-30 bg-black/40 grid place-items-center p-4" onClick={()=>setOpen(false)} onKeyDown={e=>e.key==='Escape'&&setOpen(false)}>
<form role="dialog" aria-modal="true" aria-label="Quick add" onClick={e=>e.stopPropagation()} onSubmit={go} className="card w-full max-w-sm space-y-3">
<div className="flex gap-1">{T.map(([k,l])=><button type="button" key={k} onClick={()=>setT(k)} className={'px-3 py-1 rounded-full text-sm '+(t===k?'bg-accent text-white':'text-mute border border-line')}>{l}</button>)}</div>
<input autoFocus required className="input" placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
{t!=='note'&&<input className="input" type="datetime-local" required={t!=='task'} value={f.when} onChange={e=>setF({...f,when:e.target.value})}/>}
{t==='note'&&<textarea className="input" rows={3} placeholder="Write something…" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/>}
{err&&<p className="text-xs text-red-500">{err}</p>}
<div className="flex gap-2 justify-end"><button type="button" className="btn-ghost" onClick={()=>setOpen(false)}>Cancel</button><button className="btn">Add</button></div></form></div>}</>}
