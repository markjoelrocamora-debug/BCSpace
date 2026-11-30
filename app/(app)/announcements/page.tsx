'use client'
import { useEffect, useState } from 'react'
import { trackView, supabase, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import PageHeader from '@/components/PageHeader'
import Linkify from '@/components/Linkify'
import EditDialog from '@/components/EditDialog'
const AN:any=[{k:'title',l:'Title',t:'text',req:1},{k:'body',l:'Message',t:'textarea'}]
import Attach from '@/components/Attach'
import Comments from '@/components/Comments'
export default function Ann(){
const {user,profile}=useMe();const mod=profile.role==='moderator';const [as,setAs]=useState<any[]>([]);const [f,setF]=useState({title:'',body:''});const [open,setOpen]=useState<string|null>(null);const [editing,setEditing]=useState<any>(null)
const load=async()=>{const {data}=await supabase.from('announcements').select('*,profiles(full_name)').order('pinned',{ascending:false}).order('created_at',{ascending:false});setAs(data||[])}
useEffect(()=>{load()},[])
const [showNew,setShowNew]=useState(false)
const add=async(e:any)=>{e.preventDefault();setShowNew(false);await supabase.from('announcements').insert(f);setF({title:'',body:''});load()}
const pin=async(a:any)=>{await supabase.from('announcements').update({pinned:!a.pinned}).eq('id',a.id);load()}
const del=async(id:string)=>{if(confirm('Delete this announcement?')){await supabase.from('announcements').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
return <div className="space-y-5"><PageHeader title="Announcements" badge="shared" newLabel="Announcement" open={showNew} onNew={()=>setShowNew(!showNew)}/>
{showNew&&<form onSubmit={add} className="card space-y-2"><input className="input" required placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<textarea className="input" rows={3} placeholder="What does the class need to know?" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/><button className="btn">Post</button></form>}
<ul className="space-y-2">{as.map(a=><li key={a.id} className="card"><button className="w-full text-left" onClick={()=>setOpen(open===a.id?null:(trackView('announcement',a.id),a.id))}>
<div className="font-medium">{a.pinned&&'📌 '}{a.title}</div><div className="text-xs text-mute">{a.profiles?.full_name||'Member'} · {fmt(a.created_at)}</div>
{open!==a.id&&a.body&&<p className="text-sm text-mute mt-1 line-clamp-2">{a.body}</p>}</button>
{open===a.id&&<div className="mt-3 space-y-4 text-sm">{a.body&&<p className="whitespace-pre-wrap"><Linkify text={a.body}/></p>}<Attach type="announcement" id={a.id}/><Comments type="announcement" id={a.id}/>
<div className="flex gap-3 text-xs">{mod&&<button className="text-accent" onClick={()=>pin(a)}>{a.pinned?'Unpin':'Pin'}</button>}{(a.created_by===user.id||mod)&&<button className="text-accent" onClick={()=>setEditing(a)}>Edit</button>}{(a.created_by===user.id||mod)&&<button className="text-red-500" onClick={()=>del(a.id)}>Delete</button>}</div></div>}</li>)}
{!as.length&&<p className="text-mute text-sm">No announcements yet.</p>}</ul>{editing&&<EditDialog table="announcements" row={editing} fields={AN} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
