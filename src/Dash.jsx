import {useCallback,useEffect,useState} from 'react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts'
import {runsOn,sb,today,fa,DAYS,daysLeft,mins} from './lib'
import {BodyChart} from './pages'
import {SportProgress} from './Track'
const get=async t=>(await sb.from(t).select('*')).data||[]
export function useData(){const[d,s]=useState(null),load=useCallback(()=>Promise.all(['activities','homework','exams','workouts','body_metrics'].map(get)).then(([a,h,e,w,b])=>s({a,h,e,w,b})),[])
 useEffect(()=>{load();const f=()=>document.visibilityState==='visible'&&load();document.addEventListener('visibilitychange',f);window.addEventListener('focus',f);return()=>{document.removeEventListener('visibilitychange',f);window.removeEventListener('focus',f)}},[load]);return{d,s,load}}
export const useAll=()=>useData().d
const Stat=({l,v,c='text-violet-600'})=><div className="card"><div className="text-sm text-slate-500">{l}</div><div className={`text-2xl font-bold ${c}`}>{v}</div></div>
const nf=n=>new Intl.NumberFormat('fa').format(n)
function StatsMain(){
 const d=useAll(),[r,setR]=useState(7);if(!d)return <p className="text-slate-400">در حال بارگذاری…</p>
 const days=Array.from({length:r},(_,i)=>{const x=new Date();x.setDate(x.getDate()-(r-1-i));return{k:x.toLocaleDateString('sv'),dow:x.getDay(),l:fa(x,{month:'numeric',day:'numeric'})}})
 const study=days.map(x=>({l:x.l,ساعت:+(d.a.filter(a=>a.category==='مطالعه'&&(a.done_dates||[]).includes(x.k)).reduce((s,a)=>s+mins(a.start_time,a.end_time),0)/60).toFixed(1)}))
 const sess=days.map(x=>({l:x.l,جلسه:d.w.filter(w=>(w.done_dates||[]).includes(x.k)).length}))
 let plan=0,did=0,streak=0;days.forEach(x=>d.a.forEach(a=>{if(runsOn(a,x.k)){plan++;if((a.done_dates||[]).includes(x.k))did++}}))
 for(let i=days.length-1;i>=0;i--){if(d.a.some(a=>(a.done_dates||[]).includes(days[i].k))||d.w.some(w=>(w.done_dates||[]).includes(days[i].k)))streak++;else break}
 const hw=d.h.filter(h=>h.done).length,Ch=({t,data,k,c})=><div className="card h-60"><b className="text-sm">{t}</b><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#eee"/><XAxis dataKey="l" fontSize={11}/><YAxis fontSize={11}/><Tooltip/><Bar dataKey={k} fill={c} radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>
 return <div className="space-y-4"><div className="flex justify-between"><h1 className="text-xl font-bold">پیشرفت و آمار</h1><div className="flex gap-1">{[[7,'هفتگی'],[30,'ماهانه']].map(([v,l])=><button key={v} onClick={()=>setR(v)} className={r===v?'btn':'btn2'}>{l}</button>)}</div></div>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><Stat l="پایبندی به برنامه" v={plan?nf(Math.round(100*did/plan))+'٪':'—'} c="text-emerald-600"/><Stat l="روزهای متوالی فعال" v={nf(streak)}/><Stat l="تکالیف تکمیل‌شده" v={`${nf(hw)} از ${nf(d.h.length)}`}/><Stat l="جلسات ورزشی" v={nf(sess.reduce((s,x)=>s+x.جلسه,0))}/></div>
 <div className="grid md:grid-cols-2 gap-3"><Ch t="ساعات مطالعه" data={study} k="ساعت" c="#6366f1"/><Ch t="جلسات ورزشی" data={sess} k="جلسه" c="#10b981"/></div>
 <div className="card"><b className="text-sm">آمادگی امتحانات</b>{d.e.length===0?<p className="text-slate-400 text-sm">امتحانی ثبت نشده.</p>:d.e.map(e=><div key={e.id} className="mt-2 text-sm">{e.course} — {nf(e.readiness||0)}٪<div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-violet-400" style={{width:(e.readiness||0)+'%'}}/></div></div>)}</div>
 {d.b.length>0&&<BodyChart rows={[...d.b].sort((a,b)=>a.measured_at.localeCompare(b.measured_at))}/>}</div>}

export const Stats=()=><div className="space-y-4"><StatsMain/><SportProgress/></div>
