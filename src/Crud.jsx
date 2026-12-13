import {useState} from 'react'
import {Plus,Pencil,Trash2,X} from 'lucide-react'
import {useTable,DAYS,g2j,j2g,JM,today,sb,toast} from './lib'
function FileF({v,on}){const[b,setB]=useState(false)
 const pick=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>50*1048576)return toast('حجم فیلم بیشتر از ۵۰ مگابایت است',1);setB(true)
  const{data:{user}}=await sb.auth.getUser(),p=`${user.id}/${Date.now()}.${(f.name.split('.').pop()||'mp4').replace(/[^a-z0-9]/gi,'')}`
  const{error}=await sb.storage.from('workout-videos').upload(p,f);setB(false);if(error)return toast(error.message,1);on(p);toast('فیلم بارگذاری شد؛ برای ثبت نهایی «ذخیره» را بزنید')}
 return <div className="space-y-1"><input type="file" accept="video/*" onChange={pick} disabled={b} className="block w-full text-sm"/>{b&&<p className="text-xs text-violet-600">در حال بارگذاری…</p>}{v&&!b&&<p className="text-xs text-emerald-600">فیلم آماده است <button type="button" className="text-rose-500" onClick={()=>on(null)}>حذف</button></p>}</div>}
const nf=new Intl.NumberFormat('fa'),iso=a=>a.map((x,i)=>String(x).padStart(i?2:4,'0')).join('-')
export function JD({v,on}){const[y,m,d]=g2j(...(v||today()).split('-').map(Number)),cy=g2j(...today().split('-').map(Number))[0],set=(Y,M,D)=>on(iso(j2g(Y,M,Math.min(D,M<7?31:M<12?30:29))))
 const len=m<7?31:m<12?30:29,y0=Math.min(cy-1,y),y1=Math.max(cy+5,y)
 return <div className="grid grid-cols-3 gap-2"><select className="inp" value={d} onChange={e=>set(y,m,+e.target.value)}>{Array.from({length:len},(_,i)=><option key={i} value={i+1}>{nf.format(i+1)}</option>)}</select><select className="inp" value={m} onChange={e=>set(y,+e.target.value,d)}>{JM.map((n,i)=><option key={i} value={i+1}>{n}</option>)}</select><select className="inp" value={y} onChange={e=>set(+e.target.value,m,d)}>{Array.from({length:y1-y0+1},(_,i)=><option key={i} value={y0+i}>{String(y0+i)}</option>)}</select></div>}
function Field({f,v,on}){
 const c={className:'inp',value:v??'',onChange:e=>on(f.type==='number'?(e.target.value===''?null:+e.target.value):e.target.value),required:f.req}
 if(f.type==='file')return <FileF v={v} on={on}/>
 if(f.type==='jdate')return <JD v={v} on={on}/>
 if(f.type==='textarea')return <textarea rows={3} {...c}/>
 if(f.type==='select')return <select {...c}>{f.options.map(([a,b])=><option key={a} value={a}>{b}</option>)}</select>
 if(f.type==='days')return <div className="flex flex-wrap gap-1">{DAYS.map((d,i)=>{const s=(v||[]).includes(i);return <button type="button" key={i} onClick={()=>on(s?v.filter(x=>x!==i):[...(v||[]),i])} className={`rounded-lg px-2 py-1 text-sm ${s?'bg-violet-500 text-white':'bg-slate-100'}`}>{d}</button>})}</div>
 return <input type={f.type||'text'} {...c}/>
}
export default function Crud({filter,beforeDelete,title,table,order,fields,empty,render,defaults={},extra}){
 const T=useTable(table,order),{save,del}=T,rows=T.rows&&filter?T.rows.filter(filter):T.rows;const[form,setForm]=useState(null)
 const open=r=>setForm({...Object.fromEntries(fields.filter(f=>f.type==='jdate').map(f=>[f.k,today()])),...defaults,...Object.fromEntries(Object.entries(r).filter(([,x])=>x!==null))})
 const submit=async e=>{e.preventDefault();await save(form);setForm(null)}
 return <div className="space-y-4">
  <div className="flex items-center justify-between"><h1 className="text-xl font-bold">{title}</h1><button className="btn" onClick={()=>open({})}><Plus size={18}/>افزودن</button></div>
  {extra?.(rows)}
  {rows===null?<p className="text-slate-400">در حال بارگذاری…</p>:rows.length===0?<div className="card text-center text-slate-500 py-10">{empty}</div>:
  <div className="grid gap-3 md:grid-cols-2">{rows.map(r=><div key={r.id} className="card flex gap-3"><div className="flex-1 min-w-0">{render(r,save)}</div>
   <div className="flex flex-col gap-1"><button className="btn2" onClick={()=>open(r)}><Pencil size={16}/></button><button className="btn2 !text-rose-500" onClick={()=>del(r.id,()=>beforeDelete?.(r))}><Trash2 size={16}/></button></div></div>)}</div>}
  {form&&<div className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-slate-900/30 p-2" onClick={()=>setForm(null)}>
   <form onSubmit={submit} onClick={e=>e.stopPropagation()} className="card sheet w-full max-w-md max-h-[90vh] overflow-auto space-y-3">
    <div className="flex justify-between"><b>{form.id?'ویرایش':'افزودن'} {title}</b><button type="button" onClick={()=>setForm(null)}><X/></button></div>
    {fields.map(f=><label key={f.k} className="block text-sm"><span className="text-slate-500">{f.label}</span><Field f={f} v={form[f.k]} on={v=>setForm({...form,[f.k]:v})}/></label>)}
    <button className="btn w-full">ذخیره</button></form></div>}
 </div>
}
