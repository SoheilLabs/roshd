import {useState} from 'react'
import {ChevronRight,ChevronLeft,X,Pencil,Trash2,Plus,ZoomIn,ZoomOut} from 'lucide-react'
import {useTable,today,isoOf,addDays,weekStart,jl,g2j,j2g,runsOn} from './lib'
const nf=new Intl.NumberFormat('fa'),WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'],AB=['ش','ی','د','س','چ','پ','ج'],H=52
const P=s=>s?s.slice(0,5).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]):''
const CATS=['بیدار شدن','صبحانه','مدرسه','ناهار','استراحت','مطالعه','ورزش','خواب','سایر'],COL={'مطالعه':'#8b5cf6','ورزش':'#f97316','مدرسه':'#0ea5e9','ناهار':'#eab308','صبحانه':'#10b981','استراحت':'#14b8a6','خواب':'#6366f1','بیدار شدن':'#ec4899'}
const T0=today(),CUR=weekStart(T0),jy=g2j(...T0.split('-').map(Number))[0],G=j2g(jy,1,1),E2=j2g(jy+2,1,1),END=isoOf(new Date(E2[0],E2[1]-1,E2[2]))
const FIRST=weekStart(isoOf(new Date(G[0],G[1]-1,G[2]))),WEEKS=[];for(let w=FIRST;w<END;w=addDays(w,7))WEEKS.push(w)
const DEF=new Date(T0+'T00:00').getDay()===5?addDays(CUR,7):CUR
const mm=t=>t?+t.slice(0,2)*60+ +t.slice(3,5):null
const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
function layout(ev){const res=[];let cl=[],end=-1,ln=[]
 const flush=()=>{cl.forEach(x=>res.push({...x,n:ln.length}));cl=[];ln=[]}
 ev.forEach(x=>{if(cl.length&&x.s>=end)flush();if(!cl.length)end=-1
  let i=ln.findIndex(e=>e<=x.s);if(i<0){i=ln.length;ln.push(0)};ln[i]=x.e;cl.push({...x,i});end=Math.max(end,x.e)})
 flush();return res}
const tmx=a=>{const s=mm(a.start_time);let e=mm(a.end_time)??s+60;if(e<=s)e=s+30;return{a,s,e:Math.min(e,1440)}}
const tl=a=>a.start_time?`${P(a.start_time)}${a.end_time?` – ${P(a.end_time)}`:''}`:'بدون ساعت'
const jd=k=>nf.format(g2j(...k.split('-').map(Number))[2])
export function Schedule(){
 const{rows,save,del}=useTable('activities','start_time'),[ws,setWs]=useState(DEF),[sel,setSel]=useState(null),[form,setForm]=useState(null),[wide,setWide]=useState(false)
 const all=rows||[],days=Array.from({length:7},(_,i)=>addDays(ws,i)),locked=addDays(ws,6)<T0,i=WEEKS.indexOf(ws),isD=(a,k)=>(a.done_dates||[]).includes(k)
 const per=days.map(k=>{const it=all.filter(a=>runsOn(a,k));return{k,timed:it.filter(a=>a.start_time).map(tmx).sort((x,y)=>x.s-y.s),free:it.filter(a=>!a.start_time)}})
 const ts=per.flatMap(d=>d.timed),gs=Math.min(360,Math.floor(Math.min(...ts.map(x=>x.s),360)/60)*60),ge=Math.min(1440,Math.max(1380,Math.ceil(Math.max(...ts.map(x=>x.e),0)/60)*60)),hrs=(ge-gs)/60
 const nw=new Date(),nowM=nw.getHours()*60+nw.getMinutes(),gt='grid-cols-[28px_repeat(7,minmax(0,1fr))] sm:grid-cols-[44px_repeat(7,minmax(0,1fr))]'
 const toggle=(a,k)=>save({...a,done_dates:isD(a,k)?a.done_dates.filter(x=>x!==k):[...(a.done_dates||[]),k]})
 const submit=async e=>{e.preventDefault();const{id,title,category,start_time,end_time,notes,on_date}=form;await save({...(id?{id}:{done_dates:[]}),title,category,start_time:start_time||null,end_time:end_time||null,notes:notes||null,on_date});setForm(null)}
 const lbl=w=>`${jl(w)} تا ${jl(addDays(w,6))}${w===CUR?' (هفته جاری)':addDays(w,6)<T0?' (منقضی)':''}`
 const Blk=({x,k})=>{const a=x.a,c=COL[a.category]||'#94a3b8',d=isD(a,k),h=(x.e-x.s)/60*H
  return <button onClick={e=>{e.stopPropagation();setSel({a,k})}} className="absolute z-10 overflow-hidden rounded-md px-0.5 text-right leading-tight shadow-sm sm:rounded-lg sm:px-1" style={{top:(x.s-gs)/60*H+1,height:Math.max(20,h-2),right:`${100/x.n*x.i}%`,width:`calc(${100/x.n}% - 2px)`,background:c+'38',borderRight:`3px solid ${c}`}}>
   <span className={`block break-words text-[9px] font-semibold sm:text-xs ${d?'line-through opacity-60':''}`}>{d&&'✓ '}{a.title}</span>{h>=44&&<span className="hidden text-[10px] text-slate-500 sm:block">{P(a.start_time)}</span>}</button>}
 return <div className="space-y-3">
  <div className="card flex flex-wrap items-center gap-2"><button className="btn2" disabled={i<=0} onClick={()=>setWs(WEEKS[i-1])}><ChevronRight size={18}/></button>
   <select className="inp !w-auto min-w-0 flex-1" value={ws} onChange={e=>setWs(e.target.value)}>{WEEKS.map((w,j)=><option key={w} value={w}>هفته {nf.format(j+1)}: {lbl(w)}</option>)}</select>
   <button className="btn2" disabled={i>=WEEKS.length-1} onClick={()=>setWs(WEEKS[i+1])}><ChevronLeft size={18}/></button></div>
  <div className="flex flex-wrap items-center gap-2"><button className="btn2" onClick={()=>setWs(CUR)}>هفته جاری</button>{!locked&&<button className="btn" onClick={()=>setForm({on_date:days.includes(T0)?T0:days[0],category:'مطالعه'})}><Plus size={16}/>افزودن</button>}
   <button className="btn2 mr-auto" onClick={()=>setWide(!wide)}>{wide?<ZoomOut size={16}/>:<ZoomIn size={16}/>}{wide?'جا شدن در صفحه':'نمای بزرگ‌تر'}</button></div>
  {locked?<p className="rounded-2xl bg-amber-50 p-2 text-sm text-amber-700">این هفته تمام شده و منقضی است؛ فقط می‌توانید آن را ببینید.</p>:<p className="text-xs text-slate-400">روی ساعت خالی یا دکمه «افزودن» بزنید تا برنامه اضافه شود، و روی هر کادر بزنید تا توضیحات را ببینید.</p>}
  <div className="card overflow-x-auto !p-0"><div className={wide?'min-w-[820px]':''}>
   <div className={`grid ${gt} border-b border-violet-100`}><div/>{per.map((d,j)=><div key={d.k} className="min-w-0 p-0.5 text-center sm:p-1"><div className={`mx-auto rounded-lg py-0.5 ${d.k===T0?'bg-violet-500 text-white':''}`}><b className="text-xs sm:hidden">{AB[j]}</b><b className="hidden text-sm sm:inline">{WD[j]}</b><div className={`text-[10px] sm:text-xs ${d.k===T0?'':'text-slate-400'}`}><span className="sm:hidden">{jd(d.k)}</span><span className="hidden sm:inline">{jl(d.k)}</span></div></div>
    {d.free.map(a=><button key={a.id} onClick={()=>setSel({a,k:d.k})} className="mt-0.5 block w-full truncate rounded px-0.5 text-[9px] sm:text-[11px]" style={{background:(COL[a.category]||'#94a3b8')+'38'}}>{a.title}</button>)}</div>)}</div>
   <div className={`grid ${gt}`}><div>{Array.from({length:hrs},(_,r)=><div key={r} style={{height:H}} className="pt-0.5 text-center text-[9px] text-slate-400 sm:text-[10px]"><span className="sm:hidden">{nf.format(gs/60+r)}</span><span className="hidden sm:inline">{nf.format(gs/60+r)}:۰۰</span></div>)}</div>
    {per.map(d=><div key={d.k} className="relative border-r border-violet-100" style={{height:hrs*H}}>{Array.from({length:hrs},(_,r)=><div key={r} style={{height:H}} onClick={()=>!locked&&setForm({on_date:d.k,category:'مطالعه',start_time:hh(gs+r*60),end_time:hh(Math.min(gs+r*60+60,1439))})} className={`border-t border-violet-100 ${locked?'':'cursor-pointer hover:bg-violet-50'}`}/>)}
     {d.k===T0&&nowM>=gs&&nowM<=ge&&<div className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-rose-500" style={{top:(nowM-gs)/60*H}}><i className="absolute -top-1 right-0 h-2 w-2 rounded-full bg-rose-500"/></div>}
     {layout(d.timed).map(x=><Blk key={x.a.id} x={x} k={d.k}/>)}</div>)}</div></div></div>
  {sel&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-2 md:items-center" onClick={()=>setSel(null)}><div className="sheet safe-b w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-xl" onClick={e=>e.stopPropagation()}>
   <div className="p-4 text-white" style={{background:COL[sel.a.category]||'#64748b'}}><div className="flex items-start justify-between gap-2"><b className="text-lg">{sel.a.title}</b><button aria-label="close" onClick={()=>setSel(null)}><X/></button></div><div className="mt-1 text-sm opacity-90">{WD[days.indexOf(sel.k)]}، {jl(sel.k)}</div><div className="text-sm opacity-90">{sel.a.category} · {tl(sel.a)}</div></div>
   <div className="space-y-3 p-4"><p className="whitespace-pre-wrap rounded-2xl bg-violet-50 p-3 text-sm">{sel.a.notes||'توضیحاتی ثبت نشده است.'}</p>
    {!locked&&<div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>{toggle(sel.a,sel.k);setSel(null)}}>{isD(sel.a,sel.k)?'لغو انجام':'انجام شد ✓'}</button>
     <button className="btn2" onClick={()=>{setForm({...sel.a,notes:sel.a.notes||''});setSel(null)}}><Pencil size={14}/>ویرایش</button><button className="btn2 !text-rose-500" onClick={()=>{del(sel.a.id);setSel(null)}}><Trash2 size={14}/>حذف</button></div>}</div></div></div>}
  {form&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-2 md:items-center" onClick={()=>setForm(null)}><form onSubmit={submit} onClick={e=>e.stopPropagation()} className="card sheet safe-b max-h-[92vh] w-full max-w-md space-y-3 overflow-auto">
   <div className="flex justify-between"><b>{form.id?'ویرایش':'افزودن'} فعالیت</b><button type="button" aria-label="close" onClick={()=>setForm(null)}><X/></button></div>
   <input className="inp" required autoFocus placeholder="عنوان" value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/>
   <select className="inp" value={form.on_date} onChange={e=>setForm({...form,on_date:e.target.value})}>{days.map((k,j)=><option key={k} value={k}>{WD[j]} — {jl(k)}</option>)}</select>
   <div className="flex flex-wrap gap-1.5">{CATS.map(c=><button type="button" key={c} onClick={()=>setForm({...form,category:c})} className={`rounded-full px-3 py-1.5 text-sm ${form.category===c?'text-white':'bg-slate-100 text-slate-600'}`} style={form.category===c?{background:COL[c]||'#64748b'}:{}}>{c}</button>)}</div>
   <div className="grid grid-cols-2 gap-2"><label className="text-xs text-slate-500">شروع<input className="inp" type="time" value={form.start_time||''} onChange={e=>setForm({...form,start_time:e.target.value})}/></label><label className="text-xs text-slate-500">پایان<input className="inp" type="time" value={form.end_time||''} onChange={e=>setForm({...form,end_time:e.target.value})}/></label></div>
   <textarea className="inp" rows={3} placeholder="توضیحات" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/><button className="btn w-full">ذخیره</button></form></div>}</div>}
