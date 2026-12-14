import {useState,useRef,useEffect} from 'react'
import {Send,Settings2,Sparkles} from 'lucide-react'
import {ask} from './ai'
const CFG='roshd_ai',load=()=>{try{return JSON.parse(localStorage.getItem(CFG)||'{}')}catch{return{}}},S={msgs:[],api:[]}
const LAB={list_items:'خواندن اطلاعات',create_activity:'ثبت فعالیت',create_homework:'ثبت تکلیف',create_exam:'ثبت امتحان',create_workout:'ثبت حرکت ورزشی',add_body_metric:'ثبت قد و وزن',log_workout_value:'ثبت مقدار تمرین',mark_done:'علامت انجام‌شده',update_item:'ویرایش',delete_item:'حذف',convert_jalali_date:'تبدیل تاریخ'}
const TIPS=['امروز چه برنامه‌ای دارم؟','یک تکلیف ریاضی برای شنبه آینده ثبت کن','فردا ساعت ۱۰ تا ۱۱ مطالعه فیزیک ثبت کن','امروز ۳ دور شنا ثبت کن']
export default function Assistant(){
 const[cfg,setCfg]=useState(()=>({provider:'anthropic',model:'claude-sonnet-5-5',...load()})),[open,setOpen]=useState(!load().key),[msgs,setM]=useState(S.msgs),[t,setT]=useState(''),[busy,setB]=useState(false),end=useRef()
 useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth',block:'end'})},[msgs,busy])
 const save=()=>{localStorage.setItem(CFG,JSON.stringify(cfg));setOpen(false)},forget=()=>{localStorage.removeItem(CFG);setCfg({provider:'anthropic',model:'claude-sonnet-5-5'});setOpen(true)}
 const add=m=>{S.msgs=[...S.msgs,m];setM(S.msgs)}
 const send=async x=>{const q=(x??t).trim();if(!q||busy)return;if(!cfg.key||!cfg.model){setOpen(true);return}
  add({r:'u',t:q});setT('');setB(true)
  try{const a=await ask(cfg,S.api,q,(n,_,o)=>add({r:'s',n,e:o?.error}));add({r:'a',t:a||'…'})}catch(e){add({r:'e',t:e.message})}finally{setB(false)}}
 const set=k=>e=>setCfg({...cfg,[k]:e.target.value})
 return <div className="space-y-3"><div className="flex items-center justify-between"><h1 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="text-violet-500"/>دستیار هوشمند</h1>
  <div className="flex gap-2">{msgs.length>0&&<button className="btn2" onClick={()=>{S.msgs=[];S.api.length=0;setM([])}}>گفتگوی جدید</button>}<button className="btn2" aria-label="settings" onClick={()=>setOpen(!open)}><Settings2 size={18}/></button></div></div>
  {open&&<div className="card space-y-2"><b>تنظیمات دستیار</b>
   <select className="inp" value={cfg.provider} onChange={e=>setCfg({...cfg,provider:e.target.value,model:e.target.value==='anthropic'?'claude-sonnet-5-5':''})}><option value="anthropic">Anthropic (Claude)</option><option value="openai">OpenAI یا سرویس سازگار</option></select>
   <input className="inp" dir="ltr" type="password" autoComplete="off" placeholder="API Key" value={cfg.key||''} onChange={set('key')}/>
   <input className="inp" dir="ltr" placeholder="Model" value={cfg.model||''} onChange={set('model')}/>
   {cfg.provider==='openai'&&<input className="inp" dir="ltr" placeholder="https://api.openai.com/v1" value={cfg.base||''} onChange={set('base')}/>}
   <div className="flex gap-2"><button className="btn flex-1" onClick={save}>ذخیره</button>{load().key&&<button className="btn2 !text-rose-600" onClick={forget}>حذف کلید</button>}</div>
   <p className="text-xs text-slate-500">کلید فقط روی همین دستگاه (در مرورگر) ذخیره می‌شود و به GitHub یا دیتابیس نمی‌رود. هزینه استفاده را سرویس‌دهنده از حساب خودتان می‌گیرد.</p></div>}
  <div className="card min-h-[45vh] space-y-2">{msgs.length===0&&<div className="space-y-2 py-4 text-center text-sm text-slate-500"><p>از من بخواهید کارها را ثبت کنم یا درباره برنامه‌تان بپرسم.</p><div className="flex flex-wrap justify-center gap-2">{TIPS.map(x=><button key={x} className="btn2 !py-1 text-sm" onClick={()=>send(x)}>{x}</button>)}</div></div>}
   {msgs.map((m,i)=>m.r==='s'?<div key={i} className={`flex items-center gap-1 text-xs ${m.e?'text-rose-500':'text-emerald-600'}`}><span>{m.e?'✗':'✓'}</span><span>{LAB[m.n]||m.n}</span>{m.e&&<span dir="auto">: {m.e}</span>}</div>
    :<div key={i} className={`flex ${m.r==='u'?'justify-start':'justify-end'}`}><div dir="auto" className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.r==='u'?'bg-linear-to-l from-violet-500 to-indigo-500 text-white':m.r==='e'?'bg-rose-50 text-rose-600':'bg-violet-50'}`}>{m.t}</div></div>)}
   {busy&&<p className="animate-pulse text-xs text-slate-400">در حال فکر کردن…</p>}<div ref={end}/></div>
  <form className="flex gap-2" onSubmit={e=>{e.preventDefault();send()}}><input className="inp flex-1" placeholder="پیام خود را بنویسید…" value={t} onChange={e=>setT(e.target.value)}/><button className="btn" disabled={busy} aria-label="send"><Send size={18}/></button></form></div>}
