'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import Recent from '@/components/Recent'
const PG:any={task:'/tasks',event:'/events',announcement:'/announcements',note:'/notes',exam:'/review',resource:'/library'}
export default function Search(){
const [q,setQ]=useState('');const [res,setRes]=useState<any[]>([]);const [ty,setTy]=useState('all');const [sort,setSort]=useState('new');const [busy,setBusy]=useState(false)
useEffect(()=>{const s=q.replace(/[,()%]/g,' ').trim();if(s.length<2){setRes([]);return}
const h=setTimeout(async()=>{setBusy(true);const l=`%${s}%`
const [t,e,a,n,x,r,f]=await Promise.all([supabase.from('tasks').select('id,title,created_at').or(`title.ilike.${l},description.ilike.${l}`),
supabase.from('events').select('id,title,created_at').or(`title.ilike.${l},description.ilike.${l},location.ilike.${l}`),
supabase.from('announcements').select('id,title,created_at').or(`title.ilike.${l},body.ilike.${l}`),
supabase.from('notes').select('id,title,created_at').or(`title.ilike.${l},body.ilike.${l}`),
supabase.from('exams').select('id,title,created_at').or(`title.ilike.${l},concepts.ilike.${l}`),
supabase.from('resources').select('id,title,created_at').or(`title.ilike.${l},description.ilike.${l}`),
supabase.from('attachments').select('id,name,parent_type,created_at').ilike('name',l)])
const m=(d:any,type:string)=>(d.data||[]).map((i:any)=>({id:type+i.id,type,title:i.title,at:i.created_at}))
setRes([...m(t,'task'),...m(e,'event'),...m(a,'announcement'),...m(n,'note'),...m(x,'exam'),...m(r,'resource'),
...(f.data||[]).map((i:any)=>({id:'f'+i.id,type:'file',title:i.name,at:i.created_at,page:PG[i.parent_type==='exam'?'exam':i.parent_type]}))]);setBusy(false)},300)
return()=>clearTimeout(h)},[q])
const types=['all',...Array.from(new Set(res.map(r=>r.type)))]
const show=res.filter(r=>ty==='all'||r.type===ty).sort((a,b)=>sort==='az'?a.title.localeCompare(b.title):+new Date(b.at)-+new Date(a.at))
return <div className="space-y-4"><h1 className="text-2xl font-semibold">Search</h1>
<input autoFocus className="input" placeholder="Search tasks, events, announcements, notes, materials, files…" value={q} onChange={e=>setQ(e.target.value)}/>
{res.length>0&&<div className="flex gap-2 flex-wrap items-center">{types.map(t=><button key={t} onClick={()=>setTy(t)} className={'px-3 py-1 rounded-full text-sm capitalize '+(ty===t?'bg-accent text-white':'text-mute border border-line')}>{t}</button>)}
<select className="input !w-auto ml-auto" value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Newest</option><option value="az">A–Z</option></select></div>}
<ul className="space-y-2">{show.map(r=><li key={r.id}><Link href={r.page||PG[r.type]||'/'} className="card !p-3 flex justify-between text-sm hover:border-accent"><span>{r.title}</span><span className="text-xs text-mute capitalize">{r.type}</span></Link></li>)}</ul>
{q.trim().length>=2&&!busy&&!show.length&&<p className="text-mute text-sm">No results.</p>}
{q.trim().length<2&&<Recent/>}</div>}
