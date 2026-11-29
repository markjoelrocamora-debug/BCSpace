'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
const P:any=[['announcements','New announcements'],['event_updates','Event & schedule changes'],['deadlines','Deadlines'],['materials','New shared materials']]
export default function Notifs(){
const {user}=useMe();const r=useRouter();const [n,setN]=useState<any[]>([]);const [due,setDue]=useState<any[]>([]);const [pr,setPr]=useState<any>({announcements:true,event_updates:true,deadlines:true,materials:true})
const bump=()=>window.dispatchEvent(new Event('bcs-notif'))
const load=async()=>{const [a,p,t,c]=await Promise.all([supabase.from('notifications').select('*').order('created_at',{ascending:false}).limit(50),supabase.from('notification_prefs').select('*').maybeSingle(),
supabase.from('tasks').select('*').eq('archived',false).gte('due_at',new Date().toISOString()).lte('due_at',new Date(Date.now()+864e5).toISOString()),supabase.from('task_completions').select('task_id')])
setN(a.data||[]);if(p.data)setPr(p.data);const done=new Set((c.data||[]).map((x:any)=>x.task_id));setDue((t.data||[]).filter((x:any)=>!done.has(x.id)))}
useEffect(()=>{load()},[])
const open=async(x:any)=>{if(!x.read){await supabase.from('notifications').update({read:true}).eq('id',x.id);bump()};r.push(x.link||'/')}
const all=async()=>{await supabase.from('notifications').update({read:true}).eq('read',false);bump();load()}
const tog=async(k:string)=>{const v={...pr,[k]:!pr[k]};setPr(v);await supabase.from('notification_prefs').upsert({user_id:user.id,announcements:v.announcements,event_updates:v.event_updates,deadlines:v.deadlines,materials:v.materials})}
return <div className="space-y-5"><div className="flex justify-between items-center"><h1 className="text-2xl font-semibold">Notifications</h1><button className="btn-ghost" onClick={all}>Mark all read</button></div>
{due.length>0&&<div className="card"><div className="h2">Due in the next 24 hours</div>{due.map(t=><div key={t.id} className="text-sm">{t.title} <span className="text-xs text-mute">· {fmt(t.due_at)}</span></div>)}</div>}
<ul className="space-y-2">{n.map(x=><li key={x.id}><button onClick={()=>open(x)} className={'card !p-3 w-full text-left text-sm '+(x.read?'opacity-60':'border-accent')}>{x.message}<div className="text-xs text-mute">{fmt(x.created_at)}</div></button></li>)}
{!n.length&&<p className="text-mute text-sm">You're all caught up.</p>}</ul>
<div className="card space-y-2"><div className="h2">Notify me about</div>{P.map(([k,l]:any)=><label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={!!pr[k]} onChange={()=>tog(k)} className="accent-[var(--accent)]"/>{l}</label>)}</div></div>}
