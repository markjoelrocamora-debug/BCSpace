import { createClient } from '@supabase/supabase-js'
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
export const sameDay=(a:Date,b:Date)=>a.toDateString()===b.toDateString()
export const fmt=(d:string)=>new Date(d).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
export async function ensureSubject(name:string){name=name.trim();if(!name)return null
const {data}=await supabase.from('subjects').select('id').ilike('name',name).maybeSingle();if(data)return data.id
const {data:n}=await supabase.from('subjects').insert({name}).select('id').single();return n?.id||null}
export async function loadSubjects(){const {data}=await supabase.from('subjects').select('id,name').order('name');return data||[]}
export async function trackView(type:string,id:string){const {data}=await supabase.auth.getSession();const u=data.session?.user.id;if(!u)return
await supabase.from('recent_views').upsert({user_id:u,target_type:type,target_id:id,viewed_at:new Date().toISOString()},{onConflict:'user_id,target_type,target_id'})}
