'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, sameDay, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
const Card=({t,href,children}:any)=><section className="card"><div className="flex justify-between items-baseline mb-3"><h2 className="font-semibold text-sm">{t}</h2><Link href={href} className="text-xs text-accent">View all</Link></div>{children}</section>
const Empty=({t}:any)=><p className="text-sm text-mute">{t}</p>
export default function Today(){
const {profile}=useMe();const [d,setD]=useState<any>(null)
useEffect(()=>{(async()=>{const sod=new Date();sod.setHours(0,0,0,0)
const [t,c,e,x,a,r,items,prog]=await Promise.all([
supabase.from('tasks').select('*').eq('archived',false).not('due_at','is',null),supabase.from('task_completions').select('task_id'),
supabase.from('events').select('*').eq('archived',false).gte('starts_at',sod.toISOString()).order('starts_at').limit(6),
supabase.from('exams').select('*,subjects(name)').gte('exam_date',new Date().toISOString()).order('exam_date').limit(5),
supabase.from('announcements').select('*,profiles(full_name)').order('pinned',{ascending:false}).order('created_at',{ascending:false}).limit(4),
supabase.from('resources').select('*,subjects(name),profiles(full_name)').order('created_at',{ascending:false}).limit(4),
supabase.from('event_items').select('*'),supabase.from('event_progress').select('item_id')])
const done=new Set((c.data||[]).map((k:any)=>k.task_id)),got=new Set((prog.data||[]).map((k:any)=>k.item_id))
setD({tasks:(t.data||[]).filter((k:any)=>!done.has(k.id)),events:e.data||[],exams:x.data||[],ann:a.data||[],res:r.data||[],todo:(items.data||[]).filter((i:any)=>!got.has(i.id))})})()},[])
if(!d)return <p className="text-mute">Loading…</p>
const now=new Date(),tom=new Date(Date.now()+864e5)
const dueToday=d.tasks.filter((k:any)=>sameDay(new Date(k.due_at),now)),dueTom=d.tasks.filter((k:any)=>sameDay(new Date(k.due_at),tom))
const overdue=d.tasks.filter((k:any)=>new Date(k.due_at)<now&&!sameDay(new Date(k.due_at),now))
const evToday=d.events.filter((v:any)=>sameDay(new Date(v.starts_at),now))
const soon=d.events.filter((v:any)=>new Date(v.starts_at)>now&&new Date(v.starts_at)<new Date(Date.now()+7*864e5))
const bring=d.todo.filter((i:any)=>soon.some((v:any)=>v.id===i.event_id))
const dl=[...d.tasks.map((k:any)=>({id:'t'+k.id,title:k.title,at:new Date(k.due_at),kind:'Task',href:'/tasks'})),
...d.exams.map((k:any)=>({id:'x'+k.id,title:k.title,at:new Date(k.exam_date),kind:k.kind==='quiz'?'Quiz':'Exam',sub:k.subjects?.name,href:'/review'}))].sort((p,q)=>+p.at-+q.at).slice(0,5)
const rows=[['Overdue',overdue.map((k:any)=>k.title)],['Due today',dueToday.map((k:any)=>k.title)],['Happening today',evToday.map((v:any)=>`${v.title} · ${fmt(v.starts_at)}`)],
['Still to prepare (events this week)',bring.map((i:any)=>i.label)],['Due tomorrow',dueTom.map((k:any)=>k.title)]]
const any=rows.some(r=>r[1].length)
return <div className="space-y-5"><header><h1 className="text-2xl font-semibold">Hi, {profile?.full_name?.split(' ')[0]||'there'} 👋</h1>
<p className="text-mute text-sm">{now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})}</p></header>
<section className="card space-y-3"><h2 className="font-semibold">What do I need to know today?</h2>
{any?<div className="grid gap-4 sm:grid-cols-2">{rows.map(([t,i]:any)=>i.length?<div key={t}><div className="h2">{t}</div><ul className="space-y-1 text-sm">{i.map((x:string,n:number)=><li key={n}>{x}</li>)}</ul></div>:null)}</div>:<p className="text-mute text-sm">You're all caught up. 🎉</p>}</section>
<div className="grid gap-4 md:grid-cols-2">
<Card t="Upcoming deadlines" href="/tasks">{dl.length?<ul className="space-y-2">{dl.map(i=><li key={i.id}><Link href={i.href} className="flex justify-between gap-2 text-sm"><span className="min-w-0 truncate">{i.title}{i.sub&&<span className="text-xs text-mute"> · {i.sub}</span>}</span>
<span className={'text-xs shrink-0 '+(i.at<now?'text-red-500':'text-mute')}>{i.kind} · {i.at<now?'Overdue':fmt(i.at.toISOString())}</span></Link></li>)}</ul>:<Empty t="Nothing pending."/>}</Card>
<Card t="Today's & upcoming events" href="/events">{d.events.length?<ul className="space-y-2">{d.events.slice(0,5).map((v:any)=><li key={v.id} className="flex justify-between gap-2 text-sm"><span className="truncate">{v.title}{v.location&&<span className="text-xs text-mute"> · {v.location}</span>}</span>
<span className={'text-xs shrink-0 '+(sameDay(new Date(v.starts_at),now)?'text-accent font-medium':'text-mute')}>{sameDay(new Date(v.starts_at),now)?'Today · ':''}{fmt(v.starts_at)}</span></li>)}</ul>:<Empty t="No upcoming events."/>}</Card>
<Card t="Recent announcements" href="/announcements">{d.ann.length?<ul className="space-y-2">{d.ann.map((n:any)=><li key={n.id}><Link href="/announcements" className="block text-sm"><div className="truncate">{n.pinned&&'📌 '}{n.title}</div><div className="text-xs text-mute">{n.profiles?.full_name||'Member'} · {fmt(n.created_at)}</div></Link></li>)}</ul>:<Empty t="No announcements yet."/>}</Card>
<Card t="Recent library materials" href="/library">{d.res.length?<ul className="space-y-2">{d.res.map((m:any)=><li key={m.id}><Link href="/library" className="block text-sm"><div className="truncate">{m.title}</div><div className="text-xs text-mute">{[m.subjects?.name,m.category].filter(Boolean).join(' · ')} · {m.profiles?.full_name||'Member'} · {fmt(m.created_at)}</div></Link></li>)}</ul>:<Empty t="Nothing shared yet."/>}</Card>
</div></div>}
