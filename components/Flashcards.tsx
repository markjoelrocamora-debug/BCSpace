'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useMe } from './AuthGate'
const shuf=(a:any[])=>[...a].sort(()=>Math.random()-.5)
export default function Flashcards({examId}:{examId:string}){
const {user}=useMe();const [cs,setCs]=useState<any[]>([]);const [mode,setMode]=useState('list');const [f,setF]=useState({front:'',back:'',visibility:'private'})
const [q,setQ]=useState<any[]>([]);const [flip,setFlip]=useState(false);const [qs,setQs]=useState<any>(null)
const load=async()=>{const {data}=await supabase.from('flashcards').select('*').eq('exam_id',examId).order('created_at');setCs(data||[])}
useEffect(()=>{load()},[examId])
const add=async(e:any)=>{e.preventDefault();await supabase.from('flashcards').insert({exam_id:examId,...f});setF({...f,front:'',back:''});load()}
const del=async(id:string)=>{await supabase.from('flashcards').delete().eq('id',id);load()}
const vis=async(c:any)=>{await supabase.from('flashcards').update({visibility:c.visibility==='private'?'shared':'private'}).eq('id',c.id);load()}
const mk=(order:any[],i:number)=>shuf([order[i].back,...shuf(Array.from(new Set(cs.filter(c=>c.id!==order[i].id).map(c=>c.back))).filter(b=>b!==order[i].back)).slice(0,3)])
const study=()=>{setQ(shuf(cs));setFlip(false);setMode('study')}
const quiz=()=>{const order=shuf(cs);setQs({order,i:0,score:0,picked:null,opts:mk(order,0)});setMode('quiz')}
const pick=(o:string)=>{if(qs.picked!==null)return;setQs({...qs,picked:o,score:qs.score+(o===qs.order[qs.i].back?1:0)})}
const next=()=>{const i=qs.i+1;setQs({...qs,i,picked:null,opts:i<qs.order.length?mk(qs.order,i):[]})}
const back=<button className="btn-ghost" onClick={()=>setMode('list')}>Back to cards</button>
if(mode==='study')return <div className="space-y-2"><div className="h2">Study · {q.length} left</div>
{q.length?<><button onClick={()=>setFlip(!flip)} aria-label="Flip card" className="card w-full min-h-[96px] text-center whitespace-pre-wrap">{flip?q[0].back:q[0].front}<div className="text-xs text-mute mt-2">{flip?'Answer':'Tap to reveal'}</div></button>
{flip&&<div className="flex gap-2"><button className="btn-ghost" onClick={()=>{setQ([...q.slice(1),q[0]]);setFlip(false)}}>Again</button><button className="btn" onClick={()=>{setQ(q.slice(1));setFlip(false)}}>Got it</button></div>}</>:<p>🎉 Deck finished!</p>}{back}</div>
if(mode==='quiz'&&qs){const done=qs.i>=qs.order.length;const cur=qs.order[qs.i]
return <div className="space-y-2"><div className="h2">Practice quiz</div>
{done?<p className="font-medium">Score: {qs.score} / {qs.order.length}</p>:<><p className="font-medium whitespace-pre-wrap">{qs.i+1}/{qs.order.length}. {cur.front}</p>
<div className="grid gap-2">{qs.opts.map((o:string)=><button key={o} onClick={()=>pick(o)} className={'card !p-3 text-left text-sm '+(qs.picked!==null?(o===cur.back?'border-emerald-500':o===qs.picked?'border-red-500':'opacity-60'):'hover:border-accent')}>{o}</button>)}</div>
{qs.picked!==null&&<button className="btn" onClick={next}>{qs.i+1===qs.order.length?'Finish':'Next'}</button>}</>}
<div className="flex gap-2">{done&&<button className="btn" onClick={quiz}>Try again</button>}{back}</div></div>}
return <div className="space-y-2"><div className="h2">Flashcards</div>
{cs.length>0&&<div className="flex gap-2 flex-wrap"><button className="btn" onClick={study}>Study cards</button><button className="btn-ghost" disabled={cs.length<2} onClick={quiz} title={cs.length<2?'Add at least 2 cards':''}>Practice quiz</button></div>}
<ul className="space-y-1">{cs.map(c=><li key={c.id} className="text-sm flex gap-2 items-start border-b border-line pb-1"><div className="flex-1 min-w-0"><b>{c.front}</b> → {c.back}<div className="text-xs text-mute">{c.visibility==='shared'?'👥 Shared':'🔒 Private'}{c.created_by!==user.id&&' · from a classmate'}</div></div>
{c.created_by===user.id&&<><button className="text-xs text-accent" onClick={()=>vis(c)}>{c.visibility==='private'?'Share':'Make private'}</button><button className="text-xs text-red-500" aria-label="Delete card" onClick={()=>del(c.id)}>✕</button></>}</li>)}</ul>
<form onSubmit={add} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]"><input className="input" required aria-label="Front" placeholder="Front (question)" value={f.front} onChange={e=>setF({...f,front:e.target.value})}/>
<input className="input" required aria-label="Back" placeholder="Back (answer)" value={f.back} onChange={e=>setF({...f,back:e.target.value})}/>
<select className="input" aria-label="Visibility" value={f.visibility} onChange={e=>setF({...f,visibility:e.target.value})}><option value="private">Private</option><option value="shared">Shared</option></select><button className="btn">Add</button></form></div>}
