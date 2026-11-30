'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useMe } from './AuthGate'
import QuickAdd from './QuickAdd'
const groups:any[]=[['Plan',[['/','Today','◎'],['/tasks','Tasks','✓'],['/events','Events','◷'],['/calendar','Calendar','▦']]],
['Study',[['/review','Review','✎'],['/notes','Notes','☰'],['/library','Library','❖']]],
['Class',[['/announcements','Announcements','◈'],['/activity','Activity','↻']]]]
const top=[['/search','Search','⌕'],['/notifications','Notifications','●']]
export default function Shell({children}:{children:React.ReactNode}){
const p=usePathname();const r=useRouter();const {user,profile}=useMe();const [dark,setDark]=useState(false);const [un,setUn]=useState(0)
const count=async()=>{const {count}=await supabase.from('notifications').select('id',{count:'exact',head:true}).eq('read',false);setUn(count||0)}
useEffect(()=>{const d=localStorage.getItem('theme')==='dark';setDark(d);document.documentElement.classList.toggle('dark',d)
count();window.addEventListener('bcs-notif',count)
const ch=supabase.channel('n-'+user.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${user.id}`},count).subscribe()
return()=>{window.removeEventListener('bcs-notif',count);supabase.removeChannel(ch)}},[])
const toggle=()=>{const d=!dark;setDark(d);localStorage.setItem('theme',d?'dark':'light');document.documentElement.classList.toggle('dark',d)}
const out=async()=>{await supabase.auth.signOut();r.replace('/login')}
const link=(x:any,cls:string)=><Link key={x[0]} href={x[0]} aria-current={p===x[0]?'page':undefined} className={cls+(p===x[0]?' bg-accent/10 text-accent':' text-mute hover:text-ink')}><span>{x[2]}</span>{x[1]}{x[0]==='/notifications'&&un>0&&<span className="ml-auto bg-accent text-white text-[10px] rounded-full px-1.5">{un}</span>}</Link>
const extra=profile?.role==='moderator'?[['/members','Members','☺']]:[]
const flat=[...groups.flatMap(g=>g[1]),...top,...extra]
return <div className="md:flex min-h-screen"><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-2 focus:left-2 btn">Skip to content</a>
<aside className="hidden md:flex flex-col w-56 border-r border-line p-4 gap-1 sticky top-0 h-screen overflow-y-auto">
<div className="font-semibold text-lg mb-2 px-2">BCSpace</div>
{[...top,...extra].map(x=>link(x,'flex gap-2 px-3 py-2 rounded-lg text-sm'))}
{groups.map(g=><div key={g[0]} className="mt-3"><div className="h2 px-3">{g[0]}</div>{g[1].map((x:any)=>link(x,'flex gap-2 px-3 py-2 rounded-lg text-sm'))}</div>)}
<div className="mt-auto pt-4 space-y-2 text-sm"><div className="px-2"><div className="break-words text-ink">{profile?.full_name}</div><span className="inline-block mt-1 text-[11px] capitalize border border-line rounded-full px-2 py-0.5 text-mute">{profile?.role}</span></div>
<button onClick={toggle} className="btn-ghost w-full">{dark?'Light':'Dark'} mode</button><button onClick={out} className="btn-ghost w-full">Sign out</button></div></aside>
<main id="main" tabIndex={-1} className="flex-1 p-4 md:p-8 pb-24 max-w-4xl w-full mx-auto">{children}</main>
<nav aria-label="Main" className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t border-line flex overflow-x-auto py-2">
{flat.map(x=>link(x,'flex flex-col items-center text-xs px-3 py-1 shrink-0 rounded-lg'))}
<button onClick={toggle} className="flex flex-col items-center text-xs px-3 py-1 shrink-0 text-mute"><span>◐</span>Theme</button>
<button onClick={out} className="flex flex-col items-center text-xs px-3 py-1 shrink-0 text-mute"><span>⎋</span>Out</button></nav><QuickAdd/></div>}
