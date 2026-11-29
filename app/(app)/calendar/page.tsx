'use client'
import { useEffect, useState } from 'react'
import { supabase, sameDay } from '@/lib/supabase'
const dot:any={event:'bg-emerald-500',exam:'bg-amber-500',task:'bg-rose-500',reminder:'bg-sky-500'}
const lab:any={event:'Event',exam:'Exam/Quiz',task:'Deadline',reminder:'Reminder'}
const addD=(d:Date,n:number)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x}
const wk=(d:Date)=>addD(d,-d.getDay())
const ics=(d:Date)=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
export default function Cal(){
const [it,setIt]=useState<any[]>([]);const [view,setView]=useState('month');const [cur,setCur]=useState(new Date())
useEffect(()=>{(async()=>{const [e,x,t,r]=await Promise.all([supabase.from('events').select('id,title,starts_at,ends_at,location').eq('archived',false),supabase.from('exams').select('id,title,exam_date'),supabase.from('tasks').select('id,title,due_at').eq('archived',false).not('due_at','is',null),supabase.from('reminders').select('id,title,remind_at')])
setIt([...(e.data||[]).map((v:any)=>({id:'e'+v.id,title:v.title,at:new Date(v.starts_at),end:v.ends_at&&new Date(v.ends_at),loc:v.location,type:'event'})),
...(x.data||[]).filter((v:any)=>v.exam_date).map((v:any)=>({id:'x'+v.id,title:v.title,at:new Date(v.exam_date),type:'exam'})),
...(t.data||[]).map((v:any)=>({id:'t'+v.id,title:v.title,at:new Date(v.due_at),type:'task'})),
...(r.data||[]).map((v:any)=>({id:'r'+v.id,title:v.title,at:new Date(v.remind_at),type:'reminder'}))].sort((a,b)=>+a.at-+b.at))})()},[])
const first=new Date(cur.getFullYear(),cur.getMonth(),1)
const days=view==='month'?Array.from({length:42},(_,i)=>addD(wk(first),i)):view==='week'?Array.from({length:7},(_,i)=>addD(wk(cur),i)):[cur]
const step=(n:number)=>view==='month'?setCur(new Date(cur.getFullYear(),cur.getMonth()+n,1)):setCur(addD(cur,n*(view==='week'?7:1)))
const on=(d:Date)=>it.filter(i=>sameDay(i.at,d))
const exp=()=>{const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BCSpace//EN']
it.forEach(i=>L.push('BEGIN:VEVENT',`UID:${i.id}@bcspace`,`DTSTAMP:${ics(new Date())}`,`DTSTART:${ics(i.at)}`,`DTEND:${ics(i.end||new Date(+i.at+36e5))}`,`SUMMARY:${lab[i.type]}: ${i.title.replace(/[,;\n]/g,' ')}`,...(i.loc?[`LOCATION:${i.loc.replace(/[,;\n]/g,' ')}`]:[]),'END:VEVENT'))
L.push('END:VCALENDAR');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download='bcspace.ics';a.click()}
const title=view==='day'?cur.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric',year:'numeric'}):cur.toLocaleDateString([], {month:'long',year:'numeric'})
const Row=({i}:any)=><div className="flex items-center gap-2 text-sm py-1"><span className={`w-2 h-2 rounded-full ${dot[i.type]}`}/><span className="text-mute text-xs w-14">{i.at.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</span>{i.title}</div>
return <div className="space-y-4"><div className="flex items-center justify-between flex-wrap gap-2"><h1 className="text-2xl font-semibold">Calendar</h1><button className="btn-ghost" onClick={exp}>Export .ics</button></div>
<div className="flex items-center gap-2 flex-wrap"><button className="btn-ghost" onClick={()=>step(-1)}>‹</button><button className="btn-ghost" onClick={()=>setCur(new Date())}>Today</button><button className="btn-ghost" onClick={()=>step(1)}>›</button>
<span className="font-medium flex-1">{title}</span>{['month','week','day'].map(v=><button key={v} onClick={()=>setView(v)} className={'px-3 py-1 rounded-full text-sm capitalize '+(view===v?'bg-accent text-white':'text-mute border border-line')}>{v}</button>)}</div>
<div className="flex gap-3 text-xs text-mute">{Object.keys(dot).map(k=><span key={k} className="flex items-center gap-1"><span className={`w-2 h-2 rounded-full ${dot[k]}`}/>{lab[k]}</span>)}</div>
{view==='month'?<div className="grid grid-cols-7 gap-px bg-line border border-line rounded-xl overflow-hidden">
{['S','M','T','W','T','F','S'].map((d,i)=><div key={i} className="bg-card text-center text-xs text-mute py-1">{d}</div>)}
{days.map(d=>{const x=on(d);return <button key={+d} onClick={()=>{setCur(d);setView('day')}} className={'bg-card min-h-[64px] md:min-h-[88px] p-1 text-left align-top '+(d.getMonth()!==cur.getMonth()?'opacity-40':'')}>
<div className={'text-xs mb-1 '+(sameDay(d,new Date())?'text-accent font-bold':'text-mute')}>{d.getDate()}</div>
<div className="hidden md:block space-y-0.5">{x.slice(0,3).map(i=><div key={i.id} className="flex items-center gap-1 text-[11px] truncate"><span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot[i.type]}`}/>{i.title}</div>)}{x.length>3&&<div className="text-[11px] text-mute">+{x.length-3} more</div>}</div>
<div className="md:hidden flex flex-wrap gap-0.5">{x.map(i=><span key={i.id} className={`w-1.5 h-1.5 rounded-full ${dot[i.type]}`}/>)}</div></button>})}</div>
:<div className="space-y-3">{days.map(d=><div key={+d} className="card !p-3"><div className={'text-sm font-medium mb-1 '+(sameDay(d,new Date())?'text-accent':'')}>{d.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'})}</div>
{on(d).map(i=><Row key={i.id} i={i}/>)}{!on(d).length&&<p className="text-xs text-mute">Nothing scheduled.</p>}</div>)}</div>}</div>}
