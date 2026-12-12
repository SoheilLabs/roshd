import {useEffect,useState,useCallback} from 'react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid,ReferenceLine} from 'recharts'
import {TrendingUp,TrendingDown,Trash2} from 'lucide-react'
import {tr} from './i18n'
import {sb,toast,today,weekStart,addDays,jl,g2j,JM} from './lib'
import {JD} from './Crud'
const nf=n=>new Intl.NumberFormat('fa').format(Math.round(n*10)/10)
const wsums=(logs,n=12)=>{const cur=weekStart(today()),w=Array.from({length:n},(_,i)=>addDays(cur,-7*(n-1-i))),m=Object.fromEntries(w.map(x=>[x,0]));logs.forEach(l=>{const k=weekStart(l.log_date);if(k in m)m[k]+=+l.value});return w.map(k=>({l:jl(k),v:m[k]}))}
const jm=k=>g2j(...k.split('-').map(Number)).slice(0,2)
const msums=(logs,n=6)=>{const[cy,cm]=jm(today()),ms=Array.from({length:n},(_,i)=>{let m=cm-(n-1-i),y=cy;while(m<1){m+=12;y--}return[y,m]}),o=Object.fromEntries(ms.map(([y,m])=>[y+'-'+m,0]));logs.forEach(l=>{const[y,m]=jm(l.log_date);if(y+'-'+m in o)o[y+'-'+m]+=+l.value});return ms.map(([y,m])=>({l:JM[m-1],v:o[y+'-'+m]}))}
const Trend=({s,unit,prev})=>{const a=s[s.length-1]?.v||0,b=s[s.length-2]?.v||0,d=a-b
 return a===0&&b===0?<span className="text-sm text-slate-400">هنوز مقداری ثبت نشده است.</span>:d>0?<span className="flex items-center gap-1 text-sm text-emerald-600"><TrendingUp size={16}/>پیشرفت: {nf(d)} {unit} بیشتر از {prev} ({nf(b)} ← {nf(a)})</span>:d<0?<span className="flex items-center gap-1 text-sm text-rose-500"><TrendingDown size={16}/>پسرفت: {nf(-d)} {unit} کمتر از {prev} ({nf(b)} ← {nf(a)})</span>:<span className="text-sm text-slate-500">بدون تغییر نسبت به {prev} ({nf(a)} {unit})</span>}
export function SportProgress(){
 const[w,setW]=useState(null),[logs,setL]=useState([]),[id,setId]=useState(''),[v,setV]=useState('month'),[f,setF]=useState({log_date:today(),value:''})
 const load=useCallback(async()=>{const a=((await sb.from('workouts').select('id,name,unit,goal')).data||[]).filter(x=>x.unit),l=(await sb.from('workout_logs').select('*').order('log_date',{ascending:false})).data||[];setW(a);setL(l);setId(p=>p||a[0]?.id||'')},[])
 useEffect(()=>{load()},[load])
 if(!w)return null
 const cur=w.find(x=>x.id===id),mine=logs.filter(l=>l.workout_id===id),s=v==='week'?wsums(mine):msums(mine),ms=msums(mine),cm=ms[ms.length-1]?.v||0
 const add=async e=>{e.preventDefault();const{error}=await sb.from('workout_logs').insert({workout_id:id,log_date:f.log_date,value:+f.value});toast(error?error.message:'مقدار ثبت شد',!!error);if(!error){setF({...f,value:''});load()}}
 const rm=async x=>{if(!confirm(tr('حذف شود؟')))return;await sb.from('workout_logs').delete().eq('id',x);load()}
 return <div className="card space-y-3"><b>پیشرفت ورزشی</b>
  {w.length===0?<p className="text-sm text-slate-400">برای پیگیری پیشرفت، در بخش «ورزش» هنگام افزودن یا ویرایش حرکت، «واحد پیگیری» (مثل دور، کیلومتر، جلسه) و در صورت تمایل «هدف ماهانه» را پر کنید. سپس مقدارها را همین‌جا ثبت کنید.</p>:<>
  <select className="inp" value={id} onChange={e=>setId(e.target.value)}>{w.map(x=><option key={x.id} value={x.id}>{x.name} — {x.unit}</option>)}</select>
  {cur&&<><form onSubmit={add} className="grid gap-2 rounded-2xl bg-violet-50/70 p-2 md:grid-cols-[1fr_9rem_auto]"><JD v={f.log_date} on={x=>setF({...f,log_date:x})}/><input className="inp" type="number" step="any" min="0" required placeholder={`مقدار (${cur.unit})`} value={f.value} onChange={e=>setF({...f,value:e.target.value})}/><button className="btn">ثبت مقدار</button></form>
   {cur.goal>0&&<div><div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-violet-400" style={{width:Math.min(100,100*cm/cur.goal)+'%'}}/></div><span className="text-xs text-slate-500">این ماه {nf(cm)} از هدف ماهانه {nf(cur.goal)} {cur.unit} ({nf(100*cm/cur.goal)}٪)</span></div>}
   <div className="flex gap-1">{[['month','ماهانه'],['week','هفتگی']].map(([k,l])=><button key={k} onClick={()=>setV(k)} className={v===k?'btn !py-1':'btn2 !py-1'}>{l}</button>)}</div>
   <div className="h-60"><ResponsiveContainer><BarChart data={s}><CartesianGrid strokeDasharray="3 3" stroke="#eee"/><XAxis dataKey="l" fontSize={10}/><YAxis fontSize={11}/><Tooltip formatter={x=>[`${nf(x)} ${cur.unit}`,v==='week'?'مجموع هفته':'مجموع ماه']}/>{v==='month'&&cur.goal>0&&<ReferenceLine y={+cur.goal} stroke="#f97316" strokeDasharray="5 5" label={{value:'هدف ماهانه',fontSize:11,fill:'#f97316'}}/>}<Bar dataKey="v" fill="#8b5cf6" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>
   <Trend s={s} unit={cur.unit} prev={v==='week'?'هفته قبل':'ماه قبل'}/>
   {mine.slice(0,6).map(l=><div key={l.id} className="flex justify-between text-xs text-slate-500"><span>{jl(l.log_date)}: {nf(l.value)} {cur.unit}</span><button onClick={()=>rm(l.id)}><Trash2 size={12}/></button></div>)}</>}</>}</div>}
