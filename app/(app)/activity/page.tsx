'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, fmt } from '@/lib/supabase'
const T:any={events:['event','/events'],exams:['exam/quiz','/review'],resources:['resource','/library'],announcements:['announcement','/announcements'],event_items:['event requirement','/events'],tasks:['task','/tasks']}
export default function Activity(){
const [a,setA]=useState<any[]>([])
const load=async()=>{const {data}=await supabase.from('activity').select('*,profiles(full_name)').order('created_at',{ascending:false}).limit(50);setA(data||[])}
useEffect(()=>{load();const ch=supabase.channel('act').on('postgres_changes',{event:'INSERT',schema:'public',table:'activity'},load).subscribe();return()=>{supabase.removeChannel(ch)}},[])
return <div className="space-y-5"><h1 className="text-2xl font-semibold">Activity</h1>
<ul className="space-y-2">{a.map(x=>{const t=T[x.target_type]||[x.target_type,'/'];return <li key={x.id} className="card !p-3 text-sm">
<b>{x.profiles?.full_name||'Someone'}</b> {x.verb} {t[0]}: <Link href={t[1]} className="text-accent">{x.label}</Link><div className="text-xs text-mute">{fmt(x.created_at)}</div></li>})}
{!a.length&&<p className="text-mute text-sm">No activity yet.</p>}</ul></div>}
