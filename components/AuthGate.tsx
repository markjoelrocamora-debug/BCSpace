'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
const Ctx=createContext<any>(null)
export const useMe=()=>useContext(Ctx)
export default function AuthGate({children}:{children:React.ReactNode}){
const r=useRouter();const [me,setMe]=useState<any>(null)
useEffect(()=>{
const load=async()=>{const {data}=await supabase.auth.getSession()
if(!data.session){r.replace('/login');return}
const {data:p}=await supabase.from('profiles').select('*').eq('id',data.session.user.id).single()
setMe({user:data.session.user,profile:p})}
load();const {data:s}=supabase.auth.onAuthStateChange((_e,ses)=>{if(!ses)r.replace('/login')})
return()=>s.subscription.unsubscribe()},[])
if(!me)return <div className="p-10 text-mute">Loading…</div>
return <Ctx.Provider value={me}>{children}</Ctx.Provider>}
