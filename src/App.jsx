import {useEffect,useState} from 'react'
import {Sparkles,Menu,Home,CalendarClock,BookOpen,GraduationCap,Dumbbell,Ruler,BarChart3,Settings as Cog} from 'lucide-react'
import {sb,notifs,today,slogan,runsOn} from './lib'
import Bell from './Bell'
import {Homework,Exams,Workouts,Body} from './pages'
import {Schedule} from './Week'
import Assistant from './Assistant'
import {Stats} from './Dash'
import {Dashboard} from './Home'
import {Auth,SettingsPage} from './Auth'
const NAV=[['home','خانه',Home,Dashboard],['schedule','برنامه',CalendarClock,Schedule],['homework','تکالیف',BookOpen,Homework],['exams','امتحانات',GraduationCap,Exams],['workout','ورزش',Dumbbell,Workouts],['body','قد و وزن',Ruler,Body],['stats','آمار',BarChart3,Stats],['ai','دستیار',Sparkles,Assistant],['settings','تنظیمات',Cog,SettingsPage]]
const MAIN=['home','schedule','homework','workout']
export default function App(){
 const[s,setS]=useState(undefined),[p,setP]=useState('home'),[t,setT]=useState(null),[more,setMore]=useState(false)
 useEffect(()=>{window.scrollTo(0,0)},[p])
 useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const{data}=sb.auth.onAuthStateChange((_,x)=>setS(x));
  const h=e=>{setT(e.detail);setTimeout(()=>setT(null),3000)};window.addEventListener('toast',h);return()=>{data.subscription.unsubscribe();window.removeEventListener('toast',h)}},[])
 useEffect(()=>{if(!s)return;const tick=async()=>{const lead=+localStorage.getItem('remind')||0;if(!lead)return
  const n=new Date(Date.now()+lead*6e4),hm=n.toTimeString().slice(0,5),k='roshd_fired',f=JSON.parse(localStorage.getItem(k)||'{}'),t=today()
  const{data}=await sb.from('activities').select('id,title,start_time,on_date')
  data?.filter(a=>a.start_time?.slice(0,5)===hm&&runsOn(a,n.toLocaleDateString('sv'))&&f[a.id]!==t).forEach(a=>{f[a.id]=t;notifs.add(`یادآوری: «${a.title}» ساعت ${a.start_time.slice(0,5)} شروع می‌شود`)})
  localStorage.setItem(k,JSON.stringify(f))};tick();const iv=setInterval(tick,30000);return()=>clearInterval(iv)},[s])
 const toastEl=t&&<div className={`fixed top-[calc(env(safe-area-inset-top)+0.75rem)] left-1/2 -translate-x-1/2 z-50 rounded-2xl px-4 py-2 text-white shadow-lg ${t.e?'bg-rose-500':'bg-emerald-500'}`}>{t.m}</div>
 if(s===undefined)return <p className="p-8 text-center text-slate-400">…</p>
 if(!s)return <>{toastEl}<Auth/></>
 const Page=NAV.find(n=>n[0]===p)[3]
 return <div className="min-h-screen md:flex">{toastEl}
  <aside className="sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] w-60 shrink-0 flex-col gap-1 rounded-3xl bg-white/80 p-3 shadow-lg shadow-violet-100/60 backdrop-blur md:flex"><img src={import.meta.env.BASE_URL+"logo.png"} alt="رُشد" className="mx-auto h-32 object-contain"/><p className="mb-3 text-center text-xs text-slate-500">برنامه‌ریزی، یادگیری، پیشرفت</p>
   {NAV.map(([k,l,I])=><button key={k} onClick={()=>setP(k)} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${p===k?'bg-linear-to-l from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-200':'text-slate-600 hover:bg-violet-50'}`}><I size={18}/>{l}</button>)}
   <div className="mt-auto rounded-2xl bg-violet-50 p-3 text-center text-sm text-violet-700">{slogan(1)} 🌱</div></aside>
  <header className="sticky top-0 z-30 flex items-center justify-between bg-white/80 px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] backdrop-blur md:hidden"><img src={import.meta.env.BASE_URL+"logo.png"} alt="رُشد" className="h-10 object-contain"/><Bell/></header><main className="mx-auto w-full max-w-5xl flex-1 p-3 pb-28 sm:p-4 md:p-8"><div className="mb-3 hidden justify-end md:flex"><Bell/></div><div key={p} className="page"><Page go={setP}/></div></main>
  <nav className="safe-b fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-violet-100 bg-white/95 backdrop-blur md:hidden">{NAV.filter(n=>MAIN.includes(n[0])).map(([k,l,I])=><button key={k} onClick={()=>setP(k)} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${p===k?'font-bold text-violet-600':'text-slate-500'}`}><I size={21}/>{l}</button>)}<button onClick={()=>setMore(true)} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${MAIN.includes(p)?'text-slate-500':'font-bold text-violet-600'}`}><Menu size={21}/>بیشتر</button></nav>
  {more&&<div className="fixed inset-0 z-40 bg-slate-900/30 md:hidden" onClick={()=>setMore(false)}><div className="sheet safe-b absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4" onClick={e=>e.stopPropagation()}><div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200"/><div className="grid grid-cols-2 gap-3">{NAV.filter(n=>!MAIN.includes(n[0])).map(([k,l,I])=><button key={k} onClick={()=>{setP(k);setMore(false)}} className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4 text-violet-700"><I size={22}/>{l}</button>)}</div></div></div>}</div>}
