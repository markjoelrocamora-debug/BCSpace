'use client'
import { useEffect, useState } from 'react'
import { supabase, fmt } from '@/lib/supabase'
import { useMe } from './AuthGate'
export default function Comments({type,id}:{type:string,id:string}){
const {user,profile}=useMe();const [cs,setCs]=useState<any[]>([]);const [t,setT]=useState('')
const load=async()=>{const {data}=await supabase.from('comments').select('*,profiles(full_name)').eq('target_type',type).eq('target_id',id).is('deleted_at',null).order('created_at');setCs(data||[])}
useEffect(()=>{load()},[id])
const add=async(e:any)=>{e.preventDefault();if(!t.trim())return;await supabase.from('comments').insert({target_type:type,target_id:id,body:t.trim()});setT('');load()}
const del=async(c:any)=>{if(confirm('Delete this comment?')){await supabase.from('comments').update({deleted_at:new Date().toISOString()}).eq('id',c.id);load()}}
return <div className="space-y-2"><div className="h2">Discussion</div>
{cs.map(c=><div key={c.id} className="text-sm border-l-2 border-line pl-3"><div className="text-xs text-mute">{c.profiles?.full_name||'Member'} · {fmt(c.created_at)}
{(c.created_by===user.id||profile.role==='moderator')&&<button aria-label="Delete comment" className="ml-2 hover:text-red-500" onClick={()=>del(c)}>✕</button>}</div><p className="whitespace-pre-wrap">{c.body}</p></div>)}
<form onSubmit={add} className="flex gap-2"><input className="input" placeholder="Write a comment…" value={t} onChange={e=>setT(e.target.value)}/><button className="btn">Post</button></form></div>}
