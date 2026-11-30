'use client'
export default function PageHeader({title,badge,label,newLabel,open,onNew,children}:any){
const sh=badge==='shared'
return <div className="flex items-start justify-between gap-2 flex-wrap"><div><h1 className="text-2xl font-semibold">{title}</h1>
{badge&&<span className="inline-flex items-center gap-1 mt-1 text-[11px] text-mute border border-line rounded-full px-2 py-0.5">{sh?'👥':'🔒'} {label||(sh?'Shared with class':'Personal')}</span>}</div>
<div className="flex gap-2 items-center">{children}{onNew&&<button className="btn" aria-expanded={!!open} onClick={onNew}>{open?'✕ Close':`+ New ${newLabel}`}</button>}</div></div>}
