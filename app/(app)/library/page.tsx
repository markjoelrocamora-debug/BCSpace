'use client'
import { useEffect, useState } from 'react'
import { trackView, supabase, ensureSubject, loadSubjects } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import PageHeader from '@/components/PageHeader'
import SubjectSelect from '@/components/SubjectSelect'
import EditDialog from '@/components/EditDialog'
const RS:any=[{k:'title',l:'Title',t:'text',req:1},{k:'subject',l:'Subject',t:'subject'},{k:'category',l:'Category',t:'select',o:['Reviewer','Presentation','Document','Image','Instructions','Link','Other']},{k:'period',l:'Academic period',t:'text',nullable:1},{k:'url',l:'Link',t:'text',nullable:1},{k:'description',l:'Description',t:'textarea'}]
import Attach from '@/components/Attach'
import Comments from '@/components/Comments'
const cats=['Reviewer','Presentation','Document','Image','Instructions','Link','Other']
export default function Lib(){
const {user,profile}=useMe();const [rs,setRs]=useState<any[]>([]);const [bm,setBm]=useState<Set<string>>(new Set());const [subs,setSubs]=useState<any[]>([])
const [f,setF]=useState({title:'',subject:'Other / General',category:'Reviewer',period:'',url:'',description:''});const [q,setQ]=useState('');const [fs,setFs]=useState('');const [fc,setFc]=useState('');const [onlyBm,setOnlyBm]=useState(false);const [open,setOpen]=useState<string|null>(null);const [editing,setEditing]=useState<any>(null)
const load=async()=>{const [r,b,s]=await Promise.all([supabase.from('resources').select('*,subjects(name)').order('created_at',{ascending:false}),supabase.from('bookmarks').select('target_id').eq('target_type','resource'),loadSubjects()])
setRs(r.data||[]);setBm(new Set((b.data||[]).map((x:any)=>x.target_id)));setSubs(s)}
useEffect(()=>{load()},[])
const [showNew,setShowNew]=useState(false)
const add=async(e:any)=>{e.preventDefault();setShowNew(false);const sid=await ensureSubject(f.subject)
await supabase.from('resources').insert({title:f.title,subject_id:sid,category:f.category,period:f.period||null,url:f.url||null,description:f.description});setF({...f,title:'',url:'',description:''});load()}
const star=async(id:string)=>{bm.has(id)?await supabase.from('bookmarks').delete().eq('target_type','resource').eq('target_id',id):await supabase.from('bookmarks').insert({target_type:'resource',target_id:id});load()}
const del=async(id:string)=>{if(confirm('Delete this resource for everyone?')){await supabase.from('resources').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
const show=rs.filter(r=>(!q||(r.title+' '+(r.description||'')).toLowerCase().includes(q.toLowerCase()))&&(!fs||r.subjects?.name===fs)&&(!fc||r.category===fc)&&(!onlyBm||bm.has(r.id)))
return <div className="space-y-5"><PageHeader title="Class library" badge="shared" newLabel="Resource" open={showNew} onNew={()=>setShowNew(!showNew)}/>
{showNew&&<form onSubmit={add} className="card space-y-2"><div className="grid gap-2 sm:grid-cols-2">
<input className="input" required placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<SubjectSelect value={f.subject} onChange={(v:string)=>setF({...f,subject:v})}/>
<select className="input" value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{cats.map(c=><option key={c}>{c}</option>)}</select>
<input className="input" placeholder="Academic period (e.g. Q2)" value={f.period} onChange={e=>setF({...f,period:e.target.value})}/>
<input className="input sm:col-span-2" type="url" placeholder="Link (optional)" value={f.url} onChange={e=>setF({...f,url:e.target.value})}/></div>
<textarea className="input" rows={2} placeholder="Description" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
<button className="btn">Add resource</button><p className="text-xs text-mute">Open a resource after adding it to attach files.</p></form>}
<div className="flex gap-2 flex-wrap"><input className="input !w-48" placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)}/>
<select className="input !w-auto" value={fs} onChange={e=>setFs(e.target.value)}><option value="">All subjects</option>{subs.map(s=><option key={s.id}>{s.name}</option>)}</select>
<select className="input !w-auto" value={fc} onChange={e=>setFc(e.target.value)}><option value="">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
<button onClick={()=>setOnlyBm(!onlyBm)} className={'px-3 py-1 rounded-full text-sm '+(onlyBm?'bg-accent text-white':'text-mute border border-line')}>★ Bookmarked</button></div>
<ul className="space-y-2">{show.map(r=><li key={r.id} className="card"><div className="flex gap-2"><button className="flex-1 text-left" onClick={()=>setOpen(open===r.id?null:(trackView('resource',r.id),r.id))}>
<div className="font-medium">{r.title}</div><div className="text-xs text-mute">{r.subjects?.name} · {r.category}{r.period&&' · '+r.period}</div></button>
<button onClick={()=>star(r.id)} className={bm.has(r.id)?'text-amber-500':'text-mute'} aria-label="Bookmark">★</button></div>
{open===r.id&&<div className="mt-3 space-y-4 text-sm">{r.description&&<p className="whitespace-pre-wrap">{r.description}</p>}{r.url&&<a href={r.url} target="_blank" className="text-accent break-all">{r.url}</a>}
<Attach type="resource" id={r.id}/><Comments type="resource" id={r.id}/>{(r.created_by===user.id||profile.role==='moderator')&&<div className="flex gap-3 text-xs"><button className="text-accent" onClick={()=>setEditing(r)}>Edit</button><button className="text-red-500" onClick={()=>del(r.id)}>Delete</button></div>}</div>}</li>)}
{!show.length&&<p className="text-mute text-sm">Nothing found.</p>}</ul>{editing&&<EditDialog table="resources" row={editing} fields={RS} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
