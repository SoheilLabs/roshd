import {useState,useRef,useEffect} from 'react'
import {Send,Settings2,Sparkles} from 'lucide-react'
import {ask,detectModel,PROV} from './ai'
const CFG='roshd_ai',load=()=>{try{const c=JSON.parse(localStorage.getItem(CFG)||'{}');if(c.provider==='gapgpt'){c.provider='custom';c.base=PROV.custom.base}if(c.provider==='openai'&&c.base&&c.base!==PROV.openai.base)c.provider='custom';return c}catch{return{}}},S={msgs:[],api:[]}
const LAB={list_items:'خواندن اطلاعات',create_activity:'ثبت فعالیت',create_homework:'ثبت تکلیف',create_exam:'ثبت امتحان',create_workout:'ثبت حرکت ورزشی',add_body_metric:'ثبت قد و وزن',log_workout_value:'ثبت مقدار تمرین',mark_done:'علامت انجام‌شده',update_item:'ویرایش',delete_item:'حذف',convert_jalali_date:'تبدیل تاریخ'}
const TIPS=['امروز چه برنامه‌ای دارم؟','یک تکلیف ریاضی برای شنبه آینده ثبت کن','فردا ساعت ۱۰ تا ۱۱ مطالعه فیزیک ثبت کن','امروز ۳ دور شنا ثبت کن']
export default function Assistant(){
 const[cfg,setCfg]=useState(()=>({provider:'custom',...load()})),[open,setOpen]=useState(!load().key),[msgs,setM]=useState(S.msgs),[t,setT]=useState(''),[busy,setB]=useState(false),[chk,setChk]=useState(false),[st,setSt]=useState(null),[ids,setIds]=useState([]),end=useRef()
 const P=PROV[cfg.provider]||PROV.custom
 useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth',block:'end'})},[msgs,busy])
 const keep=c=>{setCfg(c);localStorage.setItem(CFG,JSON.stringify(c))},add=m=>{S.msgs=[...S.msgs,m];setM(S.msgs)},set=k=>e=>setCfg({...cfg,[k]:e.target.value})
 const forget=()=>{localStorage.removeItem(CFG);setCfg({provider:cfg.provider});setIds([]);setSt(null);setOpen(true)}
 const connect=async()=>{const c={...cfg,key:(cfg.key||'').trim(),model:undefined};setSt(null);if(!c.key)return setSt({e:'کلید را وارد کنید.'})
  if(c.provider==='custom'){c.base=(c.base||PROV.custom.base).trim();if(!/^https:\/\//.test(c.base))return setSt({e:'آدرس باید با https:// شروع شود.'})}
  setChk(true);try{const d=await detectModel(c);keep({...c,model:d.model});setIds(d.ids);setSt({ok:'متصل شد ✓'});setOpen(false)}catch(e){setSt({e:e.message})}finally{setChk(false)}}
 const send=async x=>{const q=(x??t).trim();if(!q||busy)return;if(!cfg.key){setOpen(true);return}
  add({r:'u',t:q});setT('');setB(true);const go=c=>ask(c,S.api,q,(n,_,o)=>add({r:'s',n,e:o?.error}))
  try{let c=cfg;if(!c.model){c={...c,model:(await detectModel(c)).model};keep(c)}
   let a;try{a=await go(c)}catch(e){if(!/model|not found|does not exist|404/i.test(e.message))throw e;const d=await detectModel(c);if(d.model===c.model)throw e;c={...c,model:d.model};keep(c);a=await go(c)}
   add({r:'a',t:a||'…'})}catch(e){add({r:'e',t:e.message})}finally{setB(false)}}
 return <div className="space-y-3"><div className="flex items-center justify-between"><div><h1 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="text-violet-500"/>دستیار هوشمند</h1>{cfg.key&&cfg.model&&<p dir="ltr" className="text-start text-[11px] text-slate-400">{P.name} · {cfg.model}</p>}</div>
  <div className="flex gap-2">{msgs.length>0&&<button className="btn2" onClick={()=>{S.msgs=[];S.api.length=0;setM([])}}>گفتگوی جدید</button>}<button className="btn2" aria-label="settings" onClick={()=>setOpen(!open)}><Settings2 size={18}/></button></div></div>
  {open&&<div className="card space-y-2"><b>اتصال به هوش مصنوعی</b>
   <select className="inp" value={cfg.provider} onChange={e=>setCfg({provider:e.target.value})}>{Object.entries(PROV).map(([k,p])=><option key={k} value={k}>{p.name}</option>)}</select>
   {cfg.provider==='custom'?<input className="inp" dir="ltr" placeholder={PROV.custom.base} value={cfg.base??PROV.custom.base} onChange={set('base')}/>:P.base&&<p dir="ltr" className="text-start text-xs text-slate-400">{P.base}</p>}
   <input className="inp" dir="ltr" type="password" autoComplete="off" placeholder="API Key" value={cfg.key||''} onChange={set('key')}/>
   <div className="flex gap-2"><button className="btn flex-1" disabled={chk} onClick={connect}>{chk?'در حال اتصال…':'اتصال و ذخیره'}</button>{load().key&&<button className="btn2 !text-rose-600" onClick={forget}>حذف کلید</button>}</div>
   {st&&<p dir="auto" className={`text-sm ${st.e?'text-rose-500':'text-emerald-600'}`}>{st.e||st.ok}</p>}
   {ids.length>0&&<details className="text-sm"><summary className="cursor-pointer text-slate-500">پیشرفته: انتخاب دستی مدل</summary><select className="inp mt-2" dir="ltr" value={cfg.model} onChange={e=>keep({...cfg,model:e.target.value})}>{ids.map(x=><option key={x}>{x}</option>)}</select></details>}
   <p className="text-xs text-slate-500">مدل به‌صورت خودکار انتخاب می‌شود. کلید را از سایت همان سرویس‌دهنده بگیرید؛ فقط روی همین دستگاه ذخیره می‌شود و فقط به همان سرویس فرستاده می‌شود. با عوض کردن سرویس، کلید پاک می‌شود. هزینه را سرویس‌دهنده از حساب خودتان می‌گیرد.</p></div>}
  <div className="card min-h-[45vh] space-y-2">{msgs.length===0&&<div className="space-y-2 py-4 text-center text-sm text-slate-500"><p>از من بخواهید کارها را ثبت کنم یا درباره برنامه‌تان بپرسم.</p><div className="flex flex-wrap justify-center gap-2">{TIPS.map(x=><button key={x} className="btn2 !py-1 text-sm" onClick={()=>send(x)}>{x}</button>)}</div></div>}
   {msgs.map((m,i)=>m.r==='s'?<div key={i} className={`flex items-center gap-1 text-xs ${m.e?'text-rose-500':'text-emerald-600'}`}><span>{m.e?'✗':'✓'}</span><span>{LAB[m.n]||m.n}</span>{m.e&&<span dir="auto">: {m.e}</span>}</div>
    :<div key={i} className={`flex ${m.r==='u'?'justify-start':'justify-end'}`}><div dir="auto" className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.r==='u'?'bg-linear-to-l from-violet-500 to-indigo-500 text-white':m.r==='e'?'bg-rose-50 text-rose-600':'bg-violet-50'}`}>{m.t}</div></div>)}
   {busy&&<p className="animate-pulse text-xs text-slate-400">در حال فکر کردن…</p>}<div ref={end}/></div>
  <form className="flex gap-2" onSubmit={e=>{e.preventDefault();send()}}><input className="inp flex-1" placeholder="پیام خود را بنویسید…" value={t} onChange={e=>setT(e.target.value)}/><button className="btn" disabled={busy} aria-label="send"><Send size={18}/></button></form></div>}
