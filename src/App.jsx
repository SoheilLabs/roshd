import {useEffect,useState} from 'react'
import {Home,CalendarClock,BookOpen,GraduationCap,Dumbbell,Ruler,BarChart3,Settings as Cog} from 'lucide-react'
import {sb,notifs,today,slogan,runsOn} from './lib'
import Bell from './Bell'
import {Homework,Exams,Workouts,Body} from './pages'
import {Schedule} from './Week'
import {Stats} from './Dash'
import {Dashboard} from './Home'
import {Auth,SettingsPage} from './Auth'
const NAV=[['home','خانه',Home,Dashboard],['schedule','برنامه',CalendarClock,Schedule],['homework','تکالیف',BookOpen,Homework],['exams','امتحانات',GraduationCap,Exams],['workout','ورزش',Dumbbell,Workouts],['body','قد و وزن',Ruler,Body],['stats','آمار',BarChart3,Stats],['settings','تنظیمات',Cog,SettingsPage]]
export default function App(){
 const[s,setS]=useState(undefined),[p,setP]=useState('home'),[t,setT]=useState(null)
 useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const{data}=sb.auth.onAuthStateChange((_,x)=>setS(x));
  const h=e=>{setT(e.detail);setTimeout(()=>setT(null),3000)};window.addEventListener('toast',h);return()=>{data.subscription.unsubscribe();window.removeEventListener('toast',h)}},[])
 useEffect(()=>{if(!s)return;const tick=async()=>{const lead=+localStorage.getItem('remind')||0;if(!lead)return
  const n=new Date(Date.now()+lead*6e4),hm=n.toTimeString().slice(0,5),k='roshd_fired',f=JSON.parse(localStorage.getItem(k)||'{}'),t=today()
  const{data}=await sb.from('activities').select('id,title,start_time,on_date')
  data?.filter(a=>a.start_time?.slice(0,5)===hm&&runsOn(a,n.toLocaleDateString('sv'))&&f[a.id]!==t).forEach(a=>{f[a.id]=t;notifs.add(`یادآوری: «${a.title}» ساعت ${a.start_time.slice(0,5)} شروع می‌شود`)})
  localStorage.setItem(k,JSON.stringify(f))};tick();const iv=setInterval(tick,30000);return()=>clearInterval(iv)},[s])
 const toastEl=t&&<div className={`fixed top-3 left-1/2 -translate-x-1/2 z-50 rounded-2xl px-4 py-2 text-white shadow-lg ${t.e?'bg-rose-500':'bg-emerald-500'}`}>{t.m}</div>
 if(s===undefined)return <p className="p-8 text-center text-slate-400">…</p>
 if(!s)return <>{toastEl}<Auth/></>
 const Page=NAV.find(n=>n[0]===p)[3]
 return <div className="min-h-screen md:flex">{toastEl}
  <aside className="sticky top-3 m-3 hidden h-[calc(100vh-1.5rem)] w-60 shrink-0 flex-col gap-1 rounded-3xl bg-white/80 p-3 shadow-lg shadow-violet-100/60 backdrop-blur md:flex"><img src={import.meta.env.BASE_URL+"logo.png"} alt="رُشد" className="mx-auto h-32 object-contain"/><p className="mb-3 text-center text-xs text-slate-500">برنامه‌ریزی، یادگیری، پیشرفت</p>
   {NAV.map(([k,l,I])=><button key={k} onClick={()=>setP(k)} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${p===k?'bg-linear-to-l from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-200':'text-slate-600 hover:bg-violet-50'}`}><I size={18}/>{l}</button>)}
   <div className="mt-auto rounded-2xl bg-violet-50 p-3 text-center text-sm text-violet-700">{slogan(1)} 🌱</div></aside>
  <main className="mx-auto w-full max-w-5xl flex-1 p-4 pb-24 md:p-8"><div className="mb-3 flex justify-end"><Bell/></div><Page go={setP}/></main>
  <nav className="fixed inset-x-0 bottom-0 flex overflow-x-auto border-t border-violet-100 bg-white/95 backdrop-blur md:hidden">{NAV.map(([k,l,I])=><button key={k} onClick={()=>setP(k)} className={`flex min-w-[4.5rem] flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${p===k?'text-violet-600 font-bold':'text-slate-500'}`}><I size={20}/>{l}</button>)}</nav></div>}
