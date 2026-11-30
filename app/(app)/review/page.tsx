'use client'
import { useEffect, useState } from 'react'
import { trackView, supabase, fmt, ensureSubject, loadSubjects } from '@/lib/supabase'
import { useMe } from '@/components/AuthGate'
import PageHeader from '@/components/PageHeader'
import SubjectSelect from '@/components/SubjectSelect'
import EditDialog from '@/components/EditDialog'
const EX:any=[{k:'title',l:'Title',t:'text',req:1},{k:'subject',l:'Subject',t:'subject'},{k:'kind',l:'Type',t:'select',o:['exam','quiz','review']},{k:'exam_date',l:'Date & time',t:'datetime'},{k:'concepts',l:'Important concepts',t:'textarea'}]
import Attach from '@/components/Attach'
import Flashcards from '@/components/Flashcards'
const S:any={not_started:'Not started',reviewing:'Reviewing',needs_practice:'Needs practice',understood:'Understood'}
export default function Review(){
const {user,profile}=useMe();const [ex,setEx]=useState<any[]>([]);const [tp,setTp]=useState<any[]>([]);const [pg,setPg]=useState<any>({});const [subs,setSubs]=useState<any[]>([])
const [f,setF]=useState({subject:'Other / General',title:'',kind:'exam',exam_date:'',concepts:'',topics:''});const [open,setOpen]=useState<string|null>(null);const [nt,setNt]=useState('');const [editing,setEditing]=useState<any>(null)
const load=async()=>{const [e,t,p,s]=await Promise.all([supabase.from('exams').select('*,subjects(name)').order('exam_date',{nullsFirst:false}),supabase.from('exam_topics').select('*').is('deleted_at',null),supabase.from('topic_progress').select('topic_id,status'),loadSubjects()])
setEx(e.data||[]);setTp(t.data||[]);setPg(Object.fromEntries((p.data||[]).map((r:any)=>[r.topic_id,r.status])));setSubs(s)}
useEffect(()=>{load()},[])
const [showNew,setShowNew]=useState(false)
const add=async(e:any)=>{e.preventDefault();setShowNew(false);const sid=await ensureSubject(f.subject)
const {data}=await supabase.from('exams').insert({subject_id:sid,title:f.title,kind:f.kind,exam_date:f.exam_date?new Date(f.exam_date).toISOString():null,concepts:f.concepts}).select().single()
const L=f.topics.split('\n').map(s=>s.trim()).filter(Boolean);if(data&&L.length)await supabase.from('exam_topics').insert(L.map(title=>({exam_id:data.id,title})))
setF({subject:'Other / General',title:'',kind:'exam',exam_date:'',concepts:'',topics:''});load()}
const setSt=async(id:string,status:string)=>{await supabase.from('topic_progress').upsert({user_id:user.id,topic_id:id,status});load()}
const addT=async(id:string)=>{if(!nt.trim())return;await supabase.from('exam_topics').insert({exam_id:id,title:nt.trim()});setNt('');load()}
const del=async(id:string)=>{if(confirm('Delete for everyone?')){await supabase.from('exams').update({deleted_at:new Date().toISOString()}).eq('id',id);load()}}
return <div className="space-y-5"><PageHeader title="Review" badge="personal" label="Your progress is personal" newLabel="Exam" open={showNew} onNew={()=>setShowNew(!showNew)}/>
{showNew&&<form onSubmit={add} className="card space-y-2"><div className="grid gap-2 sm:grid-cols-2">
<SubjectSelect value={f.subject} onChange={(v:string)=>setF({...f,subject:v})}/>
<input className="input" required placeholder="Exam / quiz title" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
<select className="input" value={f.kind} onChange={e=>setF({...f,kind:e.target.value})}><option value="exam">Exam</option><option value="quiz">Quiz</option><option value="review">Review</option></select>
<input className="input" type="datetime-local" value={f.exam_date} onChange={e=>setF({...f,exam_date:e.target.value})}/></div>
<textarea className="input" rows={2} placeholder="Important concepts" value={f.concepts} onChange={e=>setF({...f,concepts:e.target.value})}/>
<textarea className="input" rows={3} placeholder="Topics to review — one per line" value={f.topics} onChange={e=>setF({...f,topics:e.target.value})}/>
<button className="btn">Add</button></form>}
<ul className="space-y-2">{ex.map(x=>{const ts=tp.filter(t=>t.exam_id===x.id);const u=ts.filter(t=>pg[t.id]==='understood').length
return <li key={x.id} className="card"><button className="w-full text-left" onClick={()=>setOpen(open===x.id?null:(trackView('exam',x.id),x.id))}>
<div className="font-medium">{x.title} <span className="text-xs text-mute">· {x.subjects?.name} · {x.kind}</span></div>
<div className="text-xs text-mute">{x.exam_date?fmt(x.exam_date):'No date'}{ts.length>0&&` · ${u}/${ts.length} understood`}</div>
{ts.length>0&&<div className="h-1 bg-line rounded mt-2"><div className="h-1 bg-accent rounded" style={{width:`${u/ts.length*100}%`}}/></div>}</button>
{open===x.id&&<div className="mt-3 space-y-3 text-sm">{x.concepts&&<p className="whitespace-pre-wrap"><span className="text-mute">Concepts:</span> {x.concepts}</p>}
<div className="h2">Topics (your progress is private)</div>
{ts.map(t=><div key={t.id} className="flex items-center gap-2 justify-between"><span>{t.title}</span>
<select className="input !w-auto" value={pg[t.id]||'not_started'} onChange={e=>setSt(t.id,e.target.value)}>{Object.keys(S).map(k=><option key={k} value={k}>{S[k]}</option>)}</select></div>)}
<div className="flex gap-2"><input className="input" placeholder="Add a topic…" value={nt} onChange={e=>setNt(e.target.value)}/><button className="btn" onClick={()=>addT(x.id)}>Add</button></div>
<Attach type="exam" id={x.id}/><Flashcards examId={x.id}/>
{(x.created_by===user.id||profile.role==='moderator')&&<div className="flex gap-3 text-xs"><button className="text-accent" onClick={()=>setEditing(x)}>Edit</button><button className="text-red-500" onClick={()=>del(x.id)}>Delete</button></div>}</div>}</li>})}
{!ex.length&&<p className="text-mute text-sm">No exams or quizzes yet.</p>}</ul>{editing&&<EditDialog table="exams" row={editing} fields={EX} onClose={()=>setEditing(null)} onSaved={load}/>}</div>}
