import {useState,useEffect} from 'react'
import {sb,toast,reroll} from './lib'
import {LANG} from './i18n'
const wipe=async full=>{const w=prompt('برای تأیید، کلمهٔ «حذف» (یا DELETE) را تایپ کنید. این کار برگشت‌ندارد.');if(!['حذف','DELETE'].includes((w||'').trim()))return
 const{data:{user}}=await sb.auth.getUser(),b=sb.storage.from('workout-videos'),{data:fl}=await b.list(user.id,{limit:1000});if(fl?.length)await b.remove(fl.map(f=>`${user.id}/${f.name}`))
 if(full){const{error}=await sb.rpc('delete_my_account');if(error)return toast(error.message,1)}
 else for(const t of ['activities','homework','exams','workouts','body_metrics']){const{error}=await sb.from(t).delete().eq('user_id',user.id);if(error)return toast(error.message,1)}
 ['roshd_notifs','roshd_fired','remind'].forEach(k=>localStorage.removeItem(k));toast(full?'حساب و همه اطلاعات حذف شد':'همه اطلاعات حذف شد')
 if(full)await sb.auth.signOut({scope:'local'});else setTimeout(()=>location.reload(),900)}
export function Auth(){
 const[m,setM]=useState('login'),[e,setE]=useState(''),[p,setP]=useState(''),[b,setB]=useState(false)
 const go=async ev=>{ev.preventDefault();setB(true);let r
  if(m==='login')r=await sb.auth.signInWithPassword({email:e,password:p})
  else if(m==='signup'){r=await sb.auth.signUp({email:e,password:p});if(!r.error&&!r.data.session)toast('ایمیل تأیید برای شما ارسال شد')}
  else{r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin});if(!r.error)toast('لینک بازیابی به ایمیل شما ارسال شد')}
  if(r.error)toast(r.error.message,1);else reroll();setB(false)}
 return <div className="min-h-screen flex items-center justify-center p-4"><form onSubmit={go} className="card w-full max-w-sm space-y-3"><img src={import.meta.env.BASE_URL+"logo.png"} alt="رُشد" className="mx-auto h-28"/><p className="text-center text-sm text-slate-500">{{login:'ورود به حساب',signup:'ساخت حساب جدید',reset:'بازیابی رمز عبور'}[m]}</p>
  <input className="inp" type="email" dir="ltr" placeholder="ایمیل" value={e} onChange={x=>setE(x.target.value)} required/>
  {m!=='reset'&&<input className="inp" type="password" dir="ltr" minLength={6} placeholder="رمز عبور (حداقل ۶ کاراکتر)" value={p} onChange={x=>setP(x.target.value)} required/>}
  <button className="btn w-full" disabled={b}>{{login:'ورود',signup:'ثبت‌نام',reset:'ارسال لینک بازیابی'}[m]}</button>
  <div className="flex justify-between text-sm text-violet-600"><button type="button" onClick={()=>setM(m==='login'?'signup':'login')}>{m==='login'?'ثبت‌نام':'ورود'}</button>{m==='login'&&<button type="button" onClick={()=>setM('reset')}>فراموشی رمز</button>}</div></form></div>}
export function SettingsPage(){
 const[u,setU]=useState(null),[name,setName]=useState(''),[em,setEm]=useState(''),[pw,setPw]=useState(''),[rem,setRem]=useState(localStorage.getItem('remind')||'0')
 useEffect(()=>{sb.auth.getUser().then(({data})=>{if(!data.user)return;setU(data.user);setName(data.user.user_metadata?.name||'');setEm(data.user.email)})},[])
 const upd=async(a,msg)=>{const{error}=await sb.auth.updateUser(a);toast(error?error.message:msg,!!error)}
 const saveRem=async()=>{localStorage.setItem('remind',rem);toast('یادآوری ذخیره شد')}
 if(!u)return null
 return <div className="space-y-4 max-w-md"><h1 className="text-xl font-bold">تنظیمات</h1>
  <div className="card space-y-2"><b>حساب کاربری</b><input className="inp" placeholder="نام" value={name} onChange={e=>setName(e.target.value)}/><button className="btn2" onClick={()=>upd({data:{name}},'نام ذخیره شد')}>ذخیره نام</button>
   <input className="inp" dir="ltr" type="email" value={em} onChange={e=>setEm(e.target.value)}/><button className="btn2" onClick={()=>upd({email:em},'برای تأیید ایمیل جدید، صندوق خود را بررسی کنید')}>تغییر ایمیل</button>
   <input className="inp" dir="ltr" type="password" minLength={6} placeholder="رمز عبور جدید" value={pw} onChange={e=>setPw(e.target.value)}/><button className="btn2" disabled={pw.length<6} onClick={()=>upd({password:pw},'رمز عبور تغییر کرد').then(()=>setPw(''))}>تغییر رمز</button></div>
  <div className="card space-y-2"><b>یادآوری فعالیت‌ها</b><select className="inp" value={rem} onChange={e=>setRem(e.target.value)}>{[[0,'غیرفعال'],[0.0001,'همزمان با شروع'],[5,'۵ دقیقه قبل'],[10,'۱۰ دقیقه قبل'],[30,'۳۰ دقیقه قبل']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><button className="btn2" onClick={saveRem}>ذخیره</button><p className="text-xs text-slate-400">یادآوری‌ها به صندوق پیام‌های برنامه (آیکون زنگ بالای صفحه) می‌آیند و فقط وقتی برنامه باز است کار می‌کنند.</p></div>
  <div className="card text-sm text-slate-500">منطقه زمانی: {Intl.DateTimeFormat().resolvedOptions().timeZone}</div>
  <div className="card space-y-2"><b>ظاهر و زبان</b><select className="inp" defaultValue={localStorage.getItem('theme')||'light'} onChange={e=>{localStorage.setItem('theme',e.target.value);document.documentElement.dataset.theme=e.target.value}}><option value="light">حالت روشن</option><option value="dark">حالت تاریک</option></select><select className="inp" defaultValue={LANG} onChange={e=>{localStorage.setItem('lang',e.target.value);location.reload()}}><option value="fa">فارسی</option><option value="en">English</option></select></div>
  <div className="card space-y-2 !border-rose-200"><b className="text-rose-600">حذف اطلاعات</b><p className="text-xs text-slate-500">این کارها برگشت‌پذیر نیست.</p><button className="btn2 !text-rose-600" onClick={()=>wipe(false)}>حذف همه اطلاعات (حساب باقی می‌ماند)</button><button className="btn !bg-none !bg-rose-600" onClick={()=>wipe(true)}>حذف کامل حساب و همه اطلاعات</button></div>
  <button className="btn !bg-none !bg-rose-500" onClick={()=>sb.auth.signOut()}>خروج از حساب</button></div>}
