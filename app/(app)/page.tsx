'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, sameDay, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
export default function Today(){
const {user,profile}=useMe();const [d,setD]=useState<any>(null)
useEffect(()=>{(async()=>{
const [t,c,e,x,a,items,prog]=await Promise.all([
supabase.from('tasks').select('*').eq('archived',false),supabase.from('task_completions').select('task_id'),
supabase.from('events').select('*').eq('archived',false).gte('starts_at',new Date(Date.now()-864e5).toISOString()).order('starts_at'),
supabase.from('exams').select('*,subjects(name)').gte('exam_date',new Date().toISOString()).order('exam_date').limit(5),
supabase.from('announcements').select('*').order('pinned',{ascending:false}).order('created_at',{ascending:false}).limit(3),
supabase.from('event_items').select('*'),supabase.from('event_progress').select('item_id')])
const done=new Set((c.data||[]).map((r:any)=>r.task_id));const got=new Set((prog.data||[]).map((r:any)=>r.item_id))
setD({tasks:(t.data||[]).filter((k:any)=>!done.has(k.id)&&k.due_at),events:e.data||[],exams:x.data||[],ann:a.data||[],
todo:(items.data||[]).filter((i:any)=>!got.has(i.id))})})()},[])
if(!d)return <p className="text-mute">Loading…</p>
const now=new Date(),tom=new Date(Date.now()+864e5)
const dueToday=d.tasks.filter((k:any)=>sameDay(new Date(k.due_at),now)),dueTom=d.tasks.filter((k:any)=>sameDay(new Date(k.due_at),tom))
const overdue=d.tasks.filter((k:any)=>new Date(k.due_at)<now&&!sameDay(new Date(k.due_at),now))
const evToday=d.events.filter((v:any)=>sameDay(new Date(v.starts_at),now))
const soon=d.events.filter((v:any)=>new Date(v.starts_at)>now&&new Date(v.starts_at)<new Date(Date.now()+7*864e5))
const bring=d.todo.filter((i:any)=>soon.some((v:any)=>v.id===i.event_id))
const Sec=({t,items,href}:any)=>items.length?<div><div className="h2">{t}</div><ul className="space-y-1 text-sm">{items.map((i:any,n:number)=><li key={n}>{i}</li>)}</ul></div>:null
const rows=[['Overdue',overdue.map((k:any)=>k.title)],['Due today',dueToday.map((k:any)=>k.title)],['Happening today',evToday.map((v:any)=>`${v.title} · ${fmt(v.starts_at)}`)],
['Still to prepare (events this week)',bring.map((i:any)=>i.label)],['Due tomorrow',dueTom.map((k:any)=>k.title)],
['Exams & quizzes ahead',d.exams.map((x:any)=>`${x.title} (${x.subjects?.name||'—'}) · ${fmt(x.exam_date)}`)],['New announcements',d.ann.map((n:any)=>n.title)]]
const any=rows.some(r=>r[1].length)
return <div className="space-y-6"><header><h1 className="text-2xl font-semibold">Hi, {profile?.full_name?.split(' ')[0]||'there'} 👋</h1>
<p className="text-mute text-sm">{now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})}</p></header>
<section className="card space-y-4"><h2 className="font-semibold">What do I need to know today?</h2>
{any?rows.map(([t,i]:any)=><Sec key={t} t={t} items={i}/>):<p className="text-mute text-sm">You're all caught up. Add a <Link className="text-accent" href="/tasks">task</Link> or <Link className="text-accent" href="/events">event</Link>.</p>}</section></div>}
