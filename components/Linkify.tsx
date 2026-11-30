export default function Linkify({text}:{text:string}){
const parts=(text||'').split(/(https?:\/\/[^\s<]+)/g)
return <>{parts.map((p,i)=>{if(!/^https?:\/\//.test(p))return p
const m=p.match(/[.,;:!?)\]]+$/);const url=m?p.slice(0,-m[0].length):p;const tail=m?m[0]:''
return <span key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline break-all">{url}</a>{tail}</span>})}</>}
