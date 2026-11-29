'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
const TB:any={event:['events','/events'],exam:['exams','/review'],note:['notes','/notes'],announcement:['announcements','/announcements'],resource:['resources','/library']}
export default function Recent(){
const [rv,setRv]=useState<any[]>([]);const [bm,setBm]=useState<any[]>([])
useEffect(()=>{(async()=>{const [a,b]=await Promise.all([supabase.from('recent_views').select('target_type,target_id').order('viewed_at',{ascending:false}).limit(8),supabase.from('bookmarks').select('target_type,target_id')])
const all=[...(a.data||[]),...(b.data||[])];const titles:any={}
await Promise.all(Object.keys(TB).map(async t=>{const ids=Array.from(new Set(all.filter(x=>x.target_type===t).map(x=>x.target_id)));if(!ids.length)return
const {data}=await supabase.from(TB[t][0]).select('id,title').in('id',ids);(data||[]).forEach((r:any)=>titles[t+r.id]=r.title)}))
const fin=(l:any[])=>l.filter(x=>TB[x.target_type]&&titles[x.target_type+x.target_id]).map(x=>({...x,title:titles[x.target_type+x.target_id]}))
setRv(fin(a.data||[]));setBm(fin(b.data||[]))})()},[])
const L=({t,items}:any)=>items.length?<div><div className="h2">{t}</div><ul className="space-y-1">{items.map((x:any)=><li key={x.target_type+x.target_id}><Link href={TB[x.target_type][1]} className="card !p-3 flex justify-between text-sm hover:border-accent"><span>{x.title}</span><span className="text-xs text-mute capitalize">{x.target_type}</span></Link></li>)}</ul></div>:null
return <div className="space-y-4"><L t="Recently viewed" items={rv}/><L t="Bookmarks" items={bm}/>
{!rv.length&&!bm.length&&<p className="text-mute text-sm">Type at least 2 characters to search. Items you open will show up here.</p>}</div>}
