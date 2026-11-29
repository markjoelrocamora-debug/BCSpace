'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useMe } from './AuthGate'
export default function Attach({type,id}:{type:string,id:string}){
const {user,profile}=useMe();const [rows,setRows]=useState<any[]>([]);const [busy,setBusy]=useState(false);const [err,setErr]=useState('')
const load=async()=>{const {data}=await supabase.from('attachments').select('*').eq('parent_type',type).eq('parent_id',id).order('created_at')
const list:any[]=data||[];if(list.length){const {data:s}=await supabase.storage.from('bcspace').createSignedUrls(list.map(r=>r.path),3600);list.forEach((r,i)=>r.url=s?.[i]?.signedUrl)};setRows(list)}
useEffect(()=>{load()},[id])
const up=async(e:any)=>{setBusy(true);setErr('')
for(const file of Array.from(e.target.files as FileList) as File[]){
if(file.size>20*1024*1024){setErr(file.name+' is over 20 MB');continue}
const path=`${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.\-]/g,'_')}`
const {error}=await supabase.storage.from('bcspace').upload(path,file);if(error){setErr(error.message);continue}
await supabase.from('attachments').insert({parent_type:type,parent_id:id,path,name:file.name,mime:file.type})}
e.target.value='';setBusy(false);load()}
const rm=async(r:any)=>{if(!confirm('Remove '+r.name+'?'))return;await supabase.storage.from('bcspace').remove([r.path]);await supabase.from('attachments').delete().eq('id',r.id);load()}
return <div className="space-y-2"><div className="h2">Attachments</div>
<div className="flex flex-wrap gap-2">{rows.map(r=><div key={r.id} className="border border-line rounded-lg p-2 text-xs flex items-center gap-2">
{r.mime?.startsWith('image/')?<a href={r.url} target="_blank"><img src={r.url} alt={r.name} className="h-14 w-14 object-cover rounded"/></a>:<a href={r.url} target="_blank" className="text-accent max-w-[160px] truncate">📄 {r.name}</a>}
{(r.created_by===user.id||profile.role==='moderator')&&<button aria-label={"Remove "+r.name} onClick={()=>rm(r)} className="text-mute hover:text-red-500">✕</button>}</div>)}</div>
<label className="btn-ghost inline-block cursor-pointer">{busy?'Uploading…':'+ Add files or images'}<input type="file" multiple hidden onChange={up} disabled={busy}/></label>
{err&&<p className="text-xs text-red-500">{err}</p>}</div>}
