'use client'
import { useEffect, useState } from 'react'
import { supabase, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
const D:any=[['events','Event'],['exams','Exam'],['resources','Resource'],['announcements','Announcement']]
export default function Members(){
const {user,profile}=useMe();const [ps,setPs]=useState<any[]>([]);const [dl,setDl]=useState<any[]>([]);const [err,setErr]=useState('')
const load=async()=>{const [p,...d]=await Promise.all([supabase.from('profiles').select('*').order('full_name'),...D.map((x:any)=>supabase.from(x[0]).select('id,title,deleted_at').not('deleted_at','is',null))])
setPs(p.data||[]);setDl(d.flatMap((r:any,i:number)=>(r.data||[]).map((x:any)=>({...x,table:D[i][0],label:D[i][1]}))))}
useEffect(()=>{if(profile.role==='moderator')load()},[])
const role=async(p:any,r:string)=>{if(!confirm(`Make ${p.full_name||'this member'} a ${r}?`))return;setErr('')
const {error}=await supabase.from('profiles').update({role:r}).eq('id',p.id);error?setErr(error.message):load()}
const restore=async(x:any)=>{await supabase.from(x.table).update({deleted_at:null}).eq('id',x.id);load()}
if(profile.role!=='moderator')return <p className="text-mute">Only moderators can open this page.</p>
return <div className="space-y-6"><h1 className="text-2xl font-semibold">Members</h1>
{err&&<p role="alert" className="text-sm text-red-500">{err}</p>}
<ul className="space-y-2">{ps.map(p=><li key={p.id} className="card !p-3 flex items-center gap-3 text-sm"><div className="flex-1 min-w-0"><div className="truncate">{p.full_name||'(no name)'}{p.id===user.id&&' (you)'}</div><div className="text-xs text-mute">Joined {fmt(p.created_at)}</div></div>
<label className="sr-only" htmlFor={'r'+p.id}>Role</label><select id={'r'+p.id} className="input !w-auto" value={p.role} onChange={e=>role(p,e.target.value)}><option value="student">Student</option><option value="moderator">Moderator</option></select></li>)}</ul>
<section><div className="h2">Recently deleted (restorable)</div><ul className="space-y-2">{dl.map(x=><li key={x.table+x.id} className="card !p-3 flex justify-between items-center text-sm"><span>{x.title} <span className="text-xs text-mute">· {x.label} · deleted {fmt(x.deleted_at)}</span></span><button className="text-accent text-xs" onClick={()=>restore(x)}>Restore</button></li>)}
{!dl.length&&<p className="text-mute text-sm">Nothing deleted.</p>}</ul></section></div>}
