'use client'
import { useEffect, useState } from 'react'
import { trackView, supabase, fmt } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import Linkify from '@/components/Linkify'
import PageHeader from '@/components/PageHeader'
import EditDialog from '@/components/EditDialog'
const EV:any=[{k:'title',l:'Name',t:'text',req:1},{k:'starts_at',l:'Date & time',t:'datetime',req:1},{k:'location',l:'Location',t:'text'},{k:'dress_code',l:'Dress code',t:'text'},{k:'description',l:'Description',t:'textarea'}]
export default function Events(){
const {user,profile}=useMe();const [ev,setEv]=useState<any[]>([]);const [items,setItems]=useState<any[]>([]);const [got,setGot]=useState<Set<string>>(new Set())
const [f,setF]=useState({title:'',starts_at:'',location:'',dress_code:'',description:'',list:''});const [open,setOpen]=useState<string|null>(null);const [nw,setNw]=useState('');const [showArch,setShowArch]=useState(false);const [editing,setEditing]=useState<any>(null)
const load=async()=>{const [e,i,p]=await Promise.all([supabase.from('events').select('*').order('starts_at'),supabase.from('event_items').select('*').is('deleted_at',null),supabase.from('event_progress').select('item_id')])
setEv(e.data||[]);setItems(i.data||[]);setGot(new Set((p.data||[]).map((r:any)=>r.item_id)))}
useEffect(()=>{load()},[])
const [showNew,setShowNew]=useState(false)
const add=async(e:any)=>{e.preventDefault();setShowNew(false)
const {data}=await supabase.from('events').insert({title:f.title,starts_at:new Date(f.starts_at).toISOString(),location:f.location,dress_code:f.dress_code,description:f.description}).select().single()
const labels=f.list.split('\n').map(s=>s.trim()).filter(Boolean)
if(data&&labels.length)await supabase.from('event_items').insert(labels.map(label=>({event_id:data.id,label})))
setF({title:'',starts_at:'',location:'',dress_code:'',description:'',list:''});load()}
const check=async(id:string)=>{got.has(id)?await supabase.from('event_progress').delete().eq('item_id',id):await supabase.from('event_progress').insert({item_id:id});load()}
const addItem=async(id:string)=>{if(!nw.trim())return;await supabase.from('event_items').insert({event_id:id,label:nw.trim()});setNw('');load()}
const arch=async(v:any)=>{await supabase.from('events').update({archived:!v.archived}).eq('id',v.id);load()}
const del=async(id:string)=>{if(confirm('Delete this event for everyone?')){await supabase.from('events').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
return <div className="space-y-5"><PageHeader title="Events" badge="shared" newLabel="Event" open={showNew} onNew={()=>setShowNew(!showNew)}><button className="btn-ghost" onClick={()=>setShowArch(!showArch)}>{showArch?'Back to events':'Archived'}</button></PageHeader>
{showNew&&<form onSubmit={add} className="card space-y-2"><div className="grid gap-2 sm:grid-cols-2">
<input className="input" required placeholder="Event name" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<input className="input" required type="datetime-local" value={f.starts_at} onChange={e=>setF({...f,starts_at:e.target.value})}/>
<input className="input" placeholder="Location" value={f.location} onChange={e=>setF({...f,location:e.target.value})}/>
<input className="input" placeholder="Dress code / uniform" value={f.dress_code} onChange={e=>setF({...f,dress_code:e.target.value})}/></div>
<textarea className="input" rows={2} aria-label="Description" placeholder="Description or links (optional)" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
<textarea className="input" rows={3} placeholder={"Things to bring — one per line\nID\nPrinted form"} value={f.list} onChange={e=>setF({...f,list:e.target.value})}/>
<button className="btn">Add event</button></form>}
<ul className="space-y-2">{ev.filter(v=>!!v.archived===showArch).map(v=>{const its=items.filter(i=>i.event_id===v.id);const n=its.filter(i=>got.has(i.id)).length
return <li key={v.id} className="card"><button className="w-full text-left" onClick={()=>setOpen(open===v.id?null:(trackView('event',v.id),v.id))}>
<div className="font-medium">{v.title}</div><div className="text-xs text-mute">{fmt(v.starts_at)}{v.location&&' · '+v.location}{its.length>0&&` · ${n}/${its.length} prepared`}</div></button>
{open===v.id&&<div className="mt-3 space-y-2 text-sm">{v.location&&<p><span className="text-mute">Location:</span> <Linkify text={v.location}/></p>}{v.dress_code&&<p><span className="text-mute">Dress code:</span> {v.dress_code}</p>}{v.description&&<p className="whitespace-pre-wrap"><Linkify text={v.description}/></p>}
<div className="h2">My checklist (only you see your checks)</div>
{its.map(i=><label key={i.id} className="flex gap-2 items-center"><input type="checkbox" checked={got.has(i.id)} onChange={()=>check(i.id)} className="accent-[var(--accent)]"/>{i.label}</label>)}
<div className="flex gap-2"><input className="input" placeholder="Add a requirement…" value={nw} onChange={e=>setNw(e.target.value)}/><button className="btn" onClick={()=>addItem(v.id)}>Add</button></div>
{(v.created_by===user.id||profile.role==='moderator')&&<div className="flex gap-3 text-xs"><button className="text-accent" onClick={()=>setEditing(v)}>Edit</button><button className="text-mute" onClick={()=>arch(v)}>{v.archived?'Restore':'Archive'}</button><button className="text-red-500" onClick={()=>del(v.id)}>Delete</button></div>}</div>}</li>})}
{!ev.length&&<p className="text-mute text-sm">No events yet.</p>}</ul>{editing&&<EditDialog table="events" row={editing} fields={EV} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
