import {useState} from 'react'
import {ChevronRight,ChevronLeft,X,Pencil,Trash2,Plus,Check} from 'lucide-react'
import {useTable,today,isoOf,addDays,weekStart,jl,g2j,j2g,runsOn} from './lib'
const nf=new Intl.NumberFormat('fa'),WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'],P=s=>s?s.slice(0,5).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]):''
const CATS=['بیدار شدن','صبحانه','مدرسه','ناهار','استراحت','مطالعه','ورزش','خواب','سایر'],COL={'مطالعه':'#8b5cf6','ورزش':'#f97316','مدرسه':'#0ea5e9','ناهار':'#eab308','صبحانه':'#10b981','استراحت':'#14b8a6','خواب':'#6366f1','بیدار شدن':'#ec4899'}
const T0=today(),CUR=weekStart(T0),jy=g2j(...T0.split('-').map(Number))[0],G=j2g(jy,1,1),E2=j2g(jy+2,1,1),END=isoOf(new Date(E2[0],E2[1]-1,E2[2]))
const FIRST=weekStart(isoOf(new Date(G[0],G[1]-1,G[2]))),WEEKS=[];for(let w=FIRST;w<END;w=addDays(w,7))WEEKS.push(w)
const DEF=new Date(T0+'T00:00').getDay()===5?addDays(CUR,7):CUR
const tm=a=>a.start_time?`${P(a.start_time)}${a.end_time?` – ${P(a.end_time)}`:''}`:'بدون ساعت'
export function Schedule(){
 const{rows,save,del}=useTable('activities','start_time'),[ws,setWs]=useState(DEF),[sel,setSel]=useState(null),[form,setForm]=useState(null)
 const all=rows||[],days=Array.from({length:7},(_,i)=>addDays(ws,i)),locked=addDays(ws,6)<T0,i=WEEKS.indexOf(ws),isD=(a,k)=>(a.done_dates||[]).includes(k)
 const per=days.map(k=>({k,it:all.filter(a=>runsOn(a,k)).sort((a,b)=>(a.start_time||'~').localeCompare(b.start_time||'~'))}))
 const toggle=(a,k)=>save({...a,done_dates:isD(a,k)?a.done_dates.filter(x=>x!==k):[...(a.done_dates||[]),k]})
 const submit=async e=>{e.preventDefault();const{id,title,category,start_time,end_time,notes,on_date}=form;await save({...(id?{id}:{done_dates:[]}),title,category,start_time:start_time||null,end_time:end_time||null,notes:notes||null,on_date});setForm(null)}
 const lbl=w=>`${jl(w)} تا ${jl(addDays(w,6))}${w===CUR?' (هفته جاری)':addDays(w,6)<T0?' (منقضی)':''}`
 return <div className="space-y-3">
  <div className="card flex flex-wrap items-center gap-2"><button className="btn2" disabled={i<=0} onClick={()=>setWs(WEEKS[i-1])}><ChevronRight size={18}/></button>
   <select className="inp !w-auto min-w-0 flex-1" value={ws} onChange={e=>setWs(e.target.value)}>{WEEKS.map((w,j)=><option key={w} value={w}>هفته {nf.format(j+1)}: {lbl(w)}</option>)}</select>
   <button className="btn2" disabled={i>=WEEKS.length-1} onClick={()=>setWs(WEEKS[i+1])}><ChevronLeft size={18}/></button><button className="btn2" onClick={()=>setWs(CUR)}>هفته جاری</button></div>
  {locked?<p className="rounded-2xl bg-amber-50 p-2 text-sm text-amber-700">این هفته تمام شده و منقضی است؛ فقط می‌توانید آن را ببینید.</p>:<p className="text-xs text-slate-400">روی «+» هر روز بزنید تا برنامه اضافه شود؛ روی هر کادر بزنید تا توضیحات را ببینید؛ دایره را بزنید تا انجام‌شده شود.</p>}
  <div className="grid gap-3 lg:grid-cols-2">{per.map(({k,it},j)=>{const dn=it.filter(a=>isD(a,k)).length
   return <section key={k} className={`card !p-3 ${k===T0?'ring-2 ring-violet-300':''}`}>
    <div className="mb-2 flex items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-x-2"><b>{WD[j]}</b><span className="text-sm text-slate-400">{jl(k)}</span>{k===T0&&<span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] text-violet-600">امروز</span>}</div>
     <div className="flex items-center gap-2">{it.length>0&&<span className="text-xs text-slate-500">{nf.format(dn)} از {nf.format(it.length)} انجام شد</span>}{!locked&&<button aria-label="add" className="rounded-xl bg-violet-100 p-2 text-violet-600" onClick={()=>setForm({on_date:k,category:'مطالعه'})}><Plus size={16}/></button>}</div></div>
    {it.length>0&&<div className="mb-2 h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-emerald-400 transition-all duration-500" style={{width:100*dn/it.length+'%'}}/></div>}
    {it.length===0?<p className="py-2 text-center text-sm text-slate-300">برنامه‌ای ثبت نشده</p>:<div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">{it.map(a=>{const c=COL[a.category]||'#94a3b8',d=isD(a,k)
     return <div key={a.id} className="flex items-stretch overflow-hidden rounded-2xl shadow-sm" style={{background:c+'22',borderRight:`4px solid ${c}`}}>
      <button className="min-w-0 flex-1 p-2 text-right" onClick={()=>setSel({a,k})}><div className="text-[11px] font-medium" style={{color:c}}>{tm(a)}</div><div className={`truncate text-sm font-semibold ${d?'line-through opacity-50':''}`}>{a.title}</div>{a.notes&&<div className="truncate text-[11px] text-slate-500">{a.notes}</div>}</button>
      <button aria-label="done" disabled={locked} onClick={()=>toggle(a,k)} className={`m-2 flex h-7 w-7 shrink-0 items-center justify-center self-center rounded-full border-2 transition ${d?'border-emerald-500 bg-emerald-500 text-white':'border-slate-300 bg-white/50'}`}>{d&&<Check size={15}/>}</button></div>})}</div>}</section>})}</div>
  {sel&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-2 md:items-center" onClick={()=>setSel(null)}><div className="sheet safe-b w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-xl" onClick={e=>e.stopPropagation()}>
   <div className="p-4 text-white" style={{background:COL[sel.a.category]||'#64748b'}}><div className="flex items-start justify-between gap-2"><b className="text-lg">{sel.a.title}</b><button aria-label="close" onClick={()=>setSel(null)}><X/></button></div><div className="mt-1 text-sm opacity-90">{WD[days.indexOf(sel.k)]}، {jl(sel.k)}</div><div className="text-sm opacity-90">{sel.a.category} · {tm(sel.a)}</div></div>
   <div className="space-y-3 p-4"><p className="whitespace-pre-wrap rounded-2xl bg-violet-50 p-3 text-sm">{sel.a.notes||'توضیحاتی ثبت نشده است.'}</p>
    {!locked&&<div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>{toggle(sel.a,sel.k);setSel(null)}}>{isD(sel.a,sel.k)?'لغو انجام':'انجام شد ✓'}</button>
     <button className="btn2" onClick={()=>{setForm({...sel.a,notes:sel.a.notes||''});setSel(null)}}><Pencil size={14}/>ویرایش</button><button className="btn2 !text-rose-500" onClick={()=>{del(sel.a.id);setSel(null)}}><Trash2 size={14}/>حذف</button></div>}</div></div></div>}
  {form&&<div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-2 md:items-center" onClick={()=>setForm(null)}><form onSubmit={submit} onClick={e=>e.stopPropagation()} className="card sheet safe-b max-h-[92vh] w-full max-w-md space-y-3 overflow-auto">
   <div className="flex justify-between"><b>{form.id?'ویرایش':'افزودن'} فعالیت — {WD[(new Date(form.on_date+'T00:00').getDay()+1)%7]} {jl(form.on_date)}</b><button type="button" aria-label="close" onClick={()=>setForm(null)}><X/></button></div>
   <input className="inp" required autoFocus placeholder="عنوان" value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/>
   <div className="flex flex-wrap gap-1.5">{CATS.map(c=><button type="button" key={c} onClick={()=>setForm({...form,category:c})} className={`rounded-full px-3 py-1.5 text-sm ${form.category===c?'text-white':'bg-slate-100 text-slate-600'}`} style={form.category===c?{background:COL[c]||'#64748b'}:{}}>{c}</button>)}</div>
   <div className="grid grid-cols-2 gap-2"><label className="text-xs text-slate-500">شروع<input className="inp" type="time" value={form.start_time||''} onChange={e=>setForm({...form,start_time:e.target.value})}/></label><label className="text-xs text-slate-500">پایان<input className="inp" type="time" value={form.end_time||''} onChange={e=>setForm({...form,end_time:e.target.value})}/></label></div>
   <textarea className="inp" rows={3} placeholder="توضیحات" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})}/><button className="btn w-full">ذخیره</button></form></div>}</div>}
