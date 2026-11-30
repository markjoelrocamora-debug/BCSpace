'use client'
import { COURSES } from '@/lib/subjects'
export default function SubjectSelect({value,onChange,cls=''}:any){
const opts=value&&!COURSES.includes(value)?[value,...COURSES]:COURSES
return <select aria-label="Subject" className={'input '+cls} value={value||'Other / General'} onChange={e=>onChange(e.target.value)}>{opts.map((o:string)=><option key={o}>{o}</option>)}</select>}
