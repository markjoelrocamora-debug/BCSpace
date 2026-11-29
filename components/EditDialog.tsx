'use client'
import { useEffect, useState } from 'react'
import { supabase, ensureSubject, loadSubjects } from '@/lib/supabase'
const loc=(iso?:string)=>{if(!iso)return '';const d=new Date(iso);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)}
export default function EditDialog({table,row,fields,onClose,onSaved}:any){
const [v,setV]=useState<any>(()=>Object.fromEntries(fields.map((f:any)=>[f.k,f.t==='subject'?(row.subjects?.name||''):f.t==='datetime'?loc(row[f.k]):(row[f.k]??'')])));const [err,setErr]=useState('');const [busy,setBusy]=useState(false);const [subs,setSubs]=useState<any[]>([]);useEffect(()=>{loadSubjects().then(setSubs)},[])
const set=(k:string)=>(e:any)=>setV({...v,[k]:e.target.value})
const save=async(e:any)=>{e.preventDefault();setBusy(true);const p:any={}
for(const f of fields){if(f.t==='subject'){p.subject_id=await ensureSubject(v[f.k])}else p[f.k]=f.t==='datetime'?(v[f.k]?new Date(v[f.k]).toISOString():null):(v[f.k]===''&&f.nullable?null:v[f.k])}
const {error}=await supabase.from(table).update(p).eq('id',row.id);setBusy(false);if(error)return setErr(error.message);onSaved();onClose()}
return <div className="fixed inset-0 z-40 bg-black/40 grid place-items-center p-4" onClick={onClose} onKeyDown={e=>e.key==='Escape'&&onClose()}>
<form role="dialog" aria-modal="true" aria-label="Edit item" onClick={e=>e.stopPropagation()} onSubmit={save} className="card w-full max-w-md space-y-3 max-h-[90vh] overflow-y-auto">
<h2 className="font-semibold">Edit</h2>
{fields.map((f:any,i:number)=><label key={f.k} className="block text-xs text-mute">{f.l}
{f.t==='textarea'?<textarea autoFocus={i===0} className="input mt-1" rows={4} value={v[f.k]} onChange={set(f.k)}/>
:f.t==='select'?<select className="input mt-1" value={v[f.k]} onChange={set(f.k)}>{f.o.map((o:string)=><option key={o}>{o}</option>)}</select>
:f.t==='subject'?<><input list="esubs" className="input mt-1" value={v[f.k]} onChange={set(f.k)}/><datalist id="esubs">{subs.map((s:any)=><option key={s.id} value={s.name}/>)}</datalist></>:<input autoFocus={i===0} required={!!f.req} className="input mt-1" type={f.t==='datetime'?'datetime-local':'text'} value={v[f.k]} onChange={set(f.k)}/>}</label>)}
{err&&<p role="alert" className="text-xs text-red-500">{err}</p>}
<div className="flex gap-2 justify-end"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}>{busy?'Saving…':'Save'}</button></div></form></div>}
