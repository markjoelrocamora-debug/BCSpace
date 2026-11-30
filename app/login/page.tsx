'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
export default function Login(){
const r=useRouter();const [mode,setMode]=useState('in');const [f,setF]=useState({name:'',email:'',pw:''});const [msg,setMsg]=useState('')
const go=async(e:any)=>{e.preventDefault();setMsg('')
const cleanEmail=f.email.trim().toLowerCase()
if(mode==='in'){const {error}=await supabase.auth.signInWithPassword({email:cleanEmail,password:f.pw});error?setMsg(error.message):r.replace('/')}
else{
if(!cleanEmail.endsWith('@dlsud.edu.ph')){setMsg('Please use your @dlsud.edu.ph email address.');return}
const {data,error}=await supabase.auth.signUp({email:cleanEmail,password:f.pw,options:{data:{full_name:f.name}}})
if(error)setMsg(error.message);else if(data.session)r.replace('/');else setMsg('Check your email to confirm your account, then sign in.')}}
return <main className="min-h-screen grid place-items-center p-4"><form onSubmit={go} className="card w-full max-w-sm space-y-3">
<h1 className="text-xl font-semibold">BCSpace</h1><p className="text-sm text-mute">BCS11 class workspace</p>
{mode==='up'&&<input className="input" placeholder="Full name" required value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>}
<input className="input" type="email" placeholder="you@dlsud.edu.ph" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
<input className="input" type="password" placeholder="Password (6+ chars)" minLength={6} required value={f.pw} onChange={e=>setF({...f,pw:e.target.value})}/>
{msg&&<p className="text-sm text-accent">{msg}</p>}
<button className="btn w-full">{mode==='in'?'Sign in':'Create account'}</button>
<button type="button" className="text-sm text-mute w-full" onClick={()=>setMode(mode==='in'?'up':'in')}>{mode==='in'?'New here? Create an account':'Have an account? Sign in'}</button>
</form></main>}