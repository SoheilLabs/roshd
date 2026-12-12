import {useEffect,useState} from 'react'
import {Bell as B} from 'lucide-react'
import {notifs,fa} from './lib'
export default function Bell(){
 const[l,setL]=useState(notifs.get()),[o,setO]=useState(false),n=l.filter(x=>!x.read).length
 useEffect(()=>{const h=()=>setL(notifs.get());window.addEventListener('notifs',h);return()=>window.removeEventListener('notifs',h)},[])
 return <div className="relative"><button onClick={()=>{setO(!o);if(!o)notifs.readAll()}} className="relative rounded-2xl bg-white/80 p-2 text-violet-600 shadow"><B size={20}/>{n>0&&<i className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] not-italic text-white">{new Intl.NumberFormat('fa').format(n)}</i>}</button>
  {o&&<div className="card absolute left-0 ltr:left-auto ltr:right-0 z-30 mt-2 w-72 max-h-80 overflow-auto space-y-2"><div className="flex justify-between text-sm"><b>پیام‌ها</b>{l.length>0&&<button className="text-rose-500" onClick={()=>notifs.clear()}>پاک کردن همه</button>}</div>
   {l.length===0?<p className="text-sm text-slate-400">هنوز پیامی ندارید. از «تنظیمات» یادآوری را فعال کنید.</p>:l.map(x=><div key={x.id} className="rounded-2xl bg-violet-50 p-2 text-sm">{x.title}<div className="text-xs text-slate-400">{fa(x.at,{dateStyle:'short',timeStyle:'short'})}</div></div>)}</div>}</div>}
