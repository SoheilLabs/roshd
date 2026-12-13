import {useState,useEffect} from 'react'
import {ChevronRight,ChevronLeft,X,Pencil,Trash2} from 'lucide-react'
import {useTable,today,isoOf,addDays,weekStart,jl,g2j,j2g,runsOn} from './lib'
const nf=new Intl.NumberFormat('fa'),WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'],H=48
const CATS=['بیدار شدن','صبحانه','مدرسه','ناهار','استراحت','مطالعه','ورزش','خواب','سایر'],COL={'مطالعه':'#8b5cf6','ورزش':'#f97316','مدرسه':'#0ea5e9','ناهار':'#eab308','صبحانه':'#10b981','استراحت':'#14b8a6','خواب':'#6366f1','بیدار شدن':'#ec4899'}
const T0=today(),CUR=weekStart(T0),jy=g2j(...T0.split('-').map(Number))[0],G=j2g(jy,1,1),E2=j2g(jy+2,1,1),END=isoOf(new Date(E2[0],E2[1]-1,E2[2]))
const FIRST=weekStart(isoOf(new Date(G[0],G[1]-1,G[2]))),WEEKS=[];for(let w=FIRST;w<END;w=addDays(w,7))WEEKS.push(w)
const DEF=new Date(T0+'T00:00').getDay()===5?addDays(CUR,7):CUR
export const mm=t=>t?+t.slice(0,2)*60+ +t.slice(3,5):null
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
export function layout(ev){const res=[];let cl=[],end=-1,ln=[]
 const flush=()=>{cl.forEach(x=>res.push({...x,n:ln.length}));cl=[];ln=[]}
 ev.forEach(x=>{if(cl.length&&x.s>=end)flush();if(!cl.length)end=-1
  let i=ln.findIndex(e=>e<=x.s);if(i<0){i=ln.length;ln.push(0)};ln[i]=x.e;cl.push({...x,i});end=Math.max(end,x.e)})
 flush();return res}
const tm=a=>{const s=mm(a.start_time);let e=mm(a.end_time)??s+60;if(e<=s)e=s+30;return{a,s,e:Math.min(e,1440)}}
const useMedia=q=>{const[m,setM]=useState(()=>matchMedia(q).matches);useEffect(()=>{const l=matchMedia(q),f=()=>setM(l.matches);l.addEventListener('change',f);return()=>l.removeEventListener('change',f)},[q]);return m}
export function Schedule(){
 const{rows,save,del}=useTable('activities','start_time'),[ws,setWs]=useState(DEF),[sel,setSel]=useState(null),[form,setForm]=useState(null),mob=useMedia('(max-width: 767px)'),[di,setDi]=useState((new Date().getDay()+1)%7),[sx,setSx]=useState(null)
 const all=rows||[],days=Array.from({length:7},(_,i)=>addDays(ws,i)),locked=addDays(ws,6)<T0,i=WEEKS.indexOf(ws)
 const per=days.map(k=>{const it=all.filter(a=>runsOn(a,k));return{k,timed:it.filter(a=>a.start_time).map(tm).sort((x,y)=>x.s-y.s),free:it.filter(a=>!a.start_time)}})
 const ts=per.flatMap(d=>d.timed),gs=Math.min(360,Math.floor(Math.min(...ts.map(x=>x.s),360)/60)*60),ge=Math.min(1440,Math.max(1380,Math.ceil(Math.max(...ts.map(x=>x.e),0)/60)*60)),hrs=(ge-gs)/60
 const shown=mob?[per[di]]:per,gt={gridTemplateColumns:`44px repeat(${shown.length},minmax(0,1fr))`}
 const submit=async e=>{e.preventDefault();const{id,title,category,start_time,end_time,notes,on_date}=form;await save({...(id?{id}:{done_dates:[]}),title,category,start_time:start_time||null,end_time:end_time||null,notes:notes||null,on_date});setForm(null)}
 const lbl=w=>`${jl(w)} تا ${jl(addDays(w,6))}${w===CUR?' (هفته جاری)':addDays(w,6)<T0?' (منقضی)':''}`
 const Blk=({a,k,style})=>{const c=COL[a.category]||'#94a3b8',d=(a.done_dates||[]).includes(k);return <button onClick={e=>{e.stopPropagation();setSel({a,k})}} className="absolute z-10 overflow-hidden rounded-lg px-1 text-right text-[11px] leading-tight shadow-sm" style={{...style,background:c+'33',borderRight:`3px solid ${c}`}}><span className={d?'line-through opacity-60':''}>{d&&'✓ '}{a.title}</span></button>}
 return <div className="space-y-3">
  <div className="card flex flex-wrap items-center gap-2"><button className="btn2" disabled={i<=0} onClick={()=>setWs(WEEKS[i-1])}><ChevronRight size={18}/></button>
   <select className="inp !w-auto flex-1" value={ws} onChange={e=>setWs(e.target.value)}>{WEEKS.map((w,j)=><option key={w} value={w}>هفته {nf.format(j+1)}: {lbl(w)}</option>)}</select>
   <button className="btn2" disabled={i>=WEEKS.length-1} onClick={()=>setWs(WEEKS[i+1])}><ChevronLeft size={18}/></button><button className="btn2" onClick={()=>setWs(CUR)}>هفته جاری</button></div>
  {locked?<p className="rounded-2xl bg-amber-50 p-2 text-sm text-amber-700">این هفته تمام شده و منقضی است؛ فقط می‌توانید آن را ببینید.</p>:<p className="text-xs text-slate-400">روی هر ساعتِ خالی کلیک کنید تا فعالیت اضافه شود، و روی هر فعالیت کلیک کنید تا توضیحات را ببینید.</p>}
  {mob&&<div className="flex gap-1 overflow-x-auto pb-1">{per.map((d,j)=><button key={d.k} onClick={()=>setDi(j)} className={`min-w-[3.6rem] flex-1 rounded-2xl px-2 py-2 text-center text-xs ${j===di?'bg-linear-to-l from-violet-500 to-indigo-500 text-white shadow':'bg-white/80 text-slate-600'}`}><div className="font-bold">{WD[j]}</div><div>{jl(d.k)}</div><i className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full bg-current ${d.timed.length+d.free.length?'opacity-70':'opacity-0'}`}/></button>)}</div>}
  <div className="card overflow-x-auto !p-0" onTouchStart={e=>setSx(e.touches[0].clientX)} onTouchEnd={e=>{if(!mob||sx==null)return;const dx=e.changedTouches[0].clientX-sx;setSx(null);if(Math.abs(dx)>70)setDi(v=>Math.min(6,Math.max(0,v+(dx<0?1:-1))))}}><div className={mob?'':'min-w-[780px]'}><div style={gt} className="grid border-b border-violet-100">
   <div/>{shown.map(d=><div key={d.k} className={`p-1 text-center ${d.k===T0?'bg-violet-100':''}`}><b className="text-sm">{WD[days.indexOf(d.k)]}</b><div className="text-xs text-slate-400">{jl(d.k)}</div>{d.free.map(a=><button key={a.id} onClick={()=>setSel({a,k:d.k})} className="mt-1 block w-full truncate rounded-lg bg-slate-100 px-1 text-[11px]">{a.title}</button>)}</div>)}</div>
   <div style={gt} className="grid"><div>{Array.from({length:hrs},(_,r)=><div key={r} style={{height:H}} className="pr-1 pt-0.5 text-[10px] text-slate-400">{nf.format(gs/60+r)}:۰۰</div>)}</div>
    {shown.map(d=><div key={d.k} className="relative border-r border-violet-100" style={{height:hrs*H}}>{Array.from({length:hrs},(_,r)=><div key={r} style={{height:H}} onClick={()=>!locked&&setForm({on_date:d.k,category:'مطالعه',start_time:hh(gs+r*60),end_time:hh(Math.min(gs+r*60+60,1439))})} className={`border-t border-violet-100 ${locked?'':'cursor-pointer hover:bg-violet-50'}`}/>)}
     {layout(d.timed).map(x=><Blk key={x.a.id} a={x.a} k={d.k} style={{top:(x.s-gs)/60*H,height:Math.max(22,(x.e-x.s)/60*H-2),right:`${100/x.n*x.i}%`,width:`calc(${100/x.n}% - 2px)`}}/>)}</div>)}</div></div></div>
  {sel&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/30 p-2 md:items-center" onClick={()=>setSel(null)}><div className="card sheet w-full max-w-sm space-y-2" onClick={e=>e.stopPropagation()}>
   <div className="flex justify-between"><b>{sel.a.title}</b><button onClick={()=>setSel(null)}><X/></button></div>
   <div className="text-sm text-slate-500">{WD[days.indexOf(sel.k)]}، {jl(sel.k)} · {sel.a.category}{sel.a.start_time&&` · ${sel.a.start_time.slice(0,5)}${sel.a.end_time?` تا ${sel.a.end_time.slice(0,5)}`:''}`}</div>
   <p className="whitespace-pre-wrap rounded-2xl bg-violet-50 p-2 text-sm">{sel.a.notes||'توضیحاتی ثبت نشده است.'}</p>
   {!locked&&<div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>{const a=sel.a,h=(a.done_dates||[]).includes(sel.k);save({...a,done_dates:h?a.done_dates.filter(x=>x!==sel.k):[...(a.done_dates||[]),sel.k]});setSel(null)}}>{(sel.a.done_dates||[]).includes(sel.k)?'لغو انجام':'انجام شد ✓'}</button>
    <button className="btn2" onClick={()=>{setForm({...sel.a,notes:sel.a.notes||''});setSel(null)}}><Pencil size={14}/>ویرایش</button><button className="btn2 !text-rose-500" onClick={()=>{del(sel.a.id);setSel(null)}}><Trash2 size={14}/>حذف</button></div>}</div></div>}
  {form&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/30 p-2 md:items-center" onClick={()=>setForm(null)}><form onSubmit={submit} onClick={e=>e.stopPropagation()} className="card sheet w-full max-w-md space-y-3">
   <div className="flex justify-between"><b>{form.id?'ویرایش':'افزودن'} فعالیت — {WD[(new Date(form.on_date+'T00:00').getDay()+1)%7]} {jl(form.on_date)}</b><button type="button" onClick={()=>setForm(null)}><X/></button></div>
   <input className="inp" required autoFocus placeholder="عنوان" value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/>
   <select className="inp" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select>
   <div className="grid grid-cols-2 gap-2"><label className="text-xs text-slate-500">شروع<input className="inp" type="time" value={form.start_time||''} onChange={e=>setForm({...form,start_time:e.target.value})}/></label><label className="text-xs text-slate-500">پایان<input className="inp" type="time" value={form.end_time||''} onChange={e=>setForm({...form,end_time:e.target.value})}/></label></div>
   <textarea className="inp" rows={3} placeholder="توضیحات" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/><button className="btn w-full">ذخیره</button></form></div>}</div>}
