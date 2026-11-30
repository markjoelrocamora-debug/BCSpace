'use client'
import { useEffect, useState } from 'react'
import { trackView, supabase, ensureSubject, loadSubjects } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import PageHeader from '@/components/PageHeader'
import SubjectSelect from '@/components/SubjectSelect'
import EditDialog from '@/components/EditDialog'
const NT:any=[{k:'title',l:'Title',t:'text',req:1},{k:'subject',l:'Subject',t:'subject'},{k:'body',l:'Note',t:'textarea'},{k:'visibility',l:'Visibility',t:'select',o:['private','shared']}]
import Attach from '@/components/Attach'
const tabs=['All','Mine','Shared','Bookmarked']
export default function Notes(){
const {user,profile}=useMe();const [ns,setNs]=useState<any[]>([]);const [bm,setBm]=useState<Set<string>>(new Set());const [subs,setSubs]=useState<any[]>([]);const [tab,setTab]=useState('All')
const [f,setF]=useState({title:'',body:'',list:'',subject:'Other / General',visibility:'private'});const [open,setOpen]=useState<string|null>(null);const [editing,setEditing]=useState<any>(null)
const load=async()=>{const [n,b,s]=await Promise.all([supabase.from('notes').select('*,subjects(name)').order('created_at',{ascending:false}),supabase.from('bookmarks').select('target_id').eq('target_type','note'),loadSubjects()])
setNs(n.data||[]);setBm(new Set((b.data||[]).map((r:any)=>r.target_id)));setSubs(s)}
useEffect(()=>{load()},[])
const [showNew,setShowNew]=useState(false)
const add=async(e:any)=>{e.preventDefault();setShowNew(false);const sid=await ensureSubject(f.subject)
const checklist=f.list.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,done:false}))
await supabase.from('notes').insert({title:f.title,body:f.body,checklist,subject_id:sid,visibility:f.visibility});setF({...f,title:'',body:'',list:''});load()}
const star=async(id:string)=>{bm.has(id)?await supabase.from('bookmarks').delete().eq('target_type','note').eq('target_id',id):await supabase.from('bookmarks').insert({target_type:'note',target_id:id});load()}
const tick=async(n:any,i:number)=>{const c=n.checklist.map((x:any,j:number)=>j===i?{...x,done:!x.done}:x);await supabase.from('notes').update({checklist:c}).eq('id',n.id);load()}
const vis=async(n:any)=>{await supabase.from('notes').update({visibility:n.visibility==='private'?'shared':'private'}).eq('id',n.id);load()}
const del=async(id:string)=>{if(confirm('Delete this note?')){await supabase.from('notes').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
const show=ns.filter(n=>tab==='All'||(tab==='Mine'&&n.created_by===user.id)||(tab==='Shared'&&n.visibility==='shared')||(tab==='Bookmarked'&&bm.has(n.id)))
return <div className="space-y-5"><PageHeader title="Notes" badge="personal" label="Private unless you share" newLabel="Note" open={showNew} onNew={()=>setShowNew(!showNew)}/>
{showNew&&<form onSubmit={add} className="card space-y-2"><div className="grid gap-2 sm:grid-cols-3">
<input className="input sm:col-span-2" required placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<select className="input" value={f.visibility} onChange={e=>setF({...f,visibility:e.target.value})}><option value="private">🔒 Private</option><option value="shared">👥 Shared with class</option></select>
<div className="sm:col-span-3"><SubjectSelect value={f.subject} onChange={(v:string)=>setF({...f,subject:v})}/></div></div>
<textarea className="input" rows={3} placeholder="Write your note…" value={f.body} onChange={e=>setF({...f,body:e.target.value})}/>
<textarea className="input" rows={2} placeholder="Checklist items — one per line (optional)" value={f.list} onChange={e=>setF({...f,list:e.target.value})}/>
<button className="btn">Save note</button></form>}
<div className="flex gap-1 flex-wrap">{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={'px-3 py-1 rounded-full text-sm '+(tab===t?'bg-accent text-white':'text-mute border border-line')}>{t}</button>)}</div>
<ul className="space-y-2">{show.map(n=>{const mine=n.created_by===user.id;return <li key={n.id} className="card">
<div className="flex items-start gap-2"><button className="flex-1 text-left" onClick={()=>setOpen(open===n.id?null:(trackView('note',n.id),n.id))}><div className="font-medium">{n.title}</div>
<div className="text-xs text-mute">{n.visibility==='private'?'🔒 Private':'👥 Shared'}{n.subjects?.name&&' · '+n.subjects.name}{!mine&&' · from a classmate'}</div></button>
<button onClick={()=>star(n.id)} className={bm.has(n.id)?'text-amber-500':'text-mute'} aria-label="Bookmark">★</button></div>
{open===n.id&&<div className="mt-3 space-y-3 text-sm">{n.body&&<p className="whitespace-pre-wrap">{n.body}</p>}
{n.checklist?.map((c:any,i:number)=><label key={i} className="flex gap-2"><input type="checkbox" disabled={!mine} checked={c.done} onChange={()=>tick(n,i)} className="accent-[var(--accent)]"/><span className={c.done?'line-through text-mute':''}>{c.t}</span></label>)}
<Attach type="note" id={n.id}/>
<div className="flex gap-3 text-xs">{mine&&<button className="text-accent" onClick={()=>vis(n)}>Make {n.visibility==='private'?'shared':'private'}</button>}
{mine&&<button className="text-accent" onClick={()=>setEditing(n)}>Edit</button>}{(mine||(n.visibility==='shared'&&profile.role==='moderator'))&&<button className="text-red-500" onClick={()=>del(n.id)}>Delete</button>}</div></div>}</li>})}
{!show.length&&<p className="text-mute text-sm">No notes here.</p>}</ul>{editing&&<EditDialog table="notes" row={editing} fields={NT} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
