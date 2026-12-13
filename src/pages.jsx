import {useState} from 'react'
import {Play,X as XI} from 'lucide-react'
import {sb,toast} from './lib'
import {Check,Circle} from 'lucide-react'
import {LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts'
import Crud from './Crud'
import {today,fa,DAYS,daysLeft} from './lib'
const Tgl=({on,fn})=><button onClick={fn} className={`mt-0.5 h-6 w-6 shrink-0 rounded-full border flex items-center justify-center ${on?'bg-emerald-500 border-emerald-500 text-white':'border-slate-300'}`}>{on&&<Check size={14}/>}</button>
const toggleDate=(r,save)=>{const d=today(),a=r.done_dates||[];save({...r,done_dates:a.includes(d)?a.filter(x=>x!==d):[...a,d]})}
const CATS=['بیدار شدن','صبحانه','مدرسه','ناهار','استراحت','مطالعه','ورزش','خواب','سایر'].map(x=>[x,x])
const PR=[['کم','کم'],['متوسط','متوسط'],['زیاد','زیاد']]
export const Homework=()=><Crud title="تکالیف" table="homework" order="due" empty="تکلیفی ثبت نشده است." fields={[{k:'title',label:'عنوان',req:1},{k:'course',label:'درس'},{k:'due',label:'تاریخ تحویل',type:'jdate'},{k:'priority',label:'اولویت',type:'select',options:PR},{k:'notes',label:'توضیحات',type:'textarea'}]}
 extra={rows=>rows?.length>0&&<div className="card"><div className="text-sm text-slate-500 mb-1">انجام‌شده: {rows.filter(r=>r.done).length} از {rows.length} ({Math.round(100*rows.filter(r=>r.done).length/rows.length)}٪)</div><div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-emerald-400" style={{width:100*rows.filter(r=>r.done).length/rows.length+'%'}}/></div></div>}
 render={(r,s)=><div className="flex gap-3"><Tgl on={r.done} fn={()=>s({...r,done:!r.done})}/><div className={r.done?'opacity-50':''}><b className={r.done?'line-through':''}>{r.title}</b><div className="text-sm text-slate-500">{r.course} · اولویت {r.priority}{r.due&&` · تحویل ${fa(r.due)}`}</div>{r.notes&&<p className="text-sm">{r.notes}</p>}</div></div>}/>
const PJ=new Intl.DateTimeFormat('en-u-ca-persian',{month:'numeric',day:'numeric'})
const pj=d=>{const o={};PJ.formatToParts(d).forEach(x=>o[x.type]=x.value);return{m:+o.month,d:+o.day}}
const Cal=({rows})=>{
 const n=new Date(),{m,d}=pj(n),first=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(d-1)),cells=[]
 for(let i=0;;i++){const x=new Date(first.getFullYear(),first.getMonth(),first.getDate()+i);if(pj(x).m!==m)break;cells.push({k:x.toLocaleDateString('sv'),n:i+1})}
 const ex={};rows.forEach(r=>(ex[r.exam_date]??=[]).push(r.course))
 const nf=new Intl.NumberFormat('fa'),t=today()
 return <div className="card"><div className="mb-2 font-medium">{fa(n,{month:'long',year:'numeric'})}</div><div className="grid grid-cols-7 gap-1 text-center text-xs">{['ش','ی','د','س','چ','پ','ج'].map(x=><b key={x} className="text-slate-400">{x}</b>)}
 {Array.from({length:(first.getDay()+1)%7}).map((_,i)=><i key={'e'+i}/>)}{cells.map(c=><div key={c.k} title={ex[c.k]?.join('، ')} className={`rounded-lg py-1 ${ex[c.k]?'bg-rose-100 text-rose-600 font-bold':c.k===t?'bg-violet-100':''}`}>{nf.format(c.n)}</div>)}</div>
 <p className="mt-2 text-xs text-slate-400">روزهای قرمز، روز امتحان هستند.</p></div>}
export const Exams=()=><Crud title="امتحانات" table="exams" order="exam_date" empty="امتحانی ثبت نشده است." defaults={{readiness:0}}
 fields={[{k:'course',label:'درس',req:1},{k:'exam_date',label:'تاریخ امتحان',type:'jdate',req:1},{k:'topics',label:'مباحث',type:'textarea'},{k:'readiness',label:'میزان آمادگی (۰ تا ۱۰۰)',type:'number'},{k:'notes',label:'توضیحات',type:'textarea'}]}
 extra={rows=>rows&&<Cal rows={rows}/>}
 render={r=>{const d=daysLeft(r.exam_date);return <div><b>{r.course}</b> <span className="text-sm text-rose-500">{d>=0?`${d} روز مانده`:'گذشته'}</span><div className="text-sm text-slate-500">{fa(r.exam_date)}</div>{r.topics&&<p className="text-sm">{r.topics}</p>}<div className="h-2 mt-2 rounded bg-slate-100"><div className="h-2 rounded bg-violet-400" style={{width:(r.readiness||0)+'%'}}/></div><div className="text-xs text-slate-400">آمادگی {r.readiness||0}٪</div></div>}}/>
const YT=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/,VM=/vimeo\.com\/(?:video\/)?(\d+)/,AP=/aparat\.com\/v\/(\w+)/
export const embedOf=u=>{if(!/^https:\/\//.test(u||''))return null;let m
 if(m=u.match(YT))return{k:'f',s:`https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1`}
 if(m=u.match(VM))return{k:'f',s:`https://player.vimeo.com/video/${m[1]}`}
 if(m=u.match(AP))return{k:'f',s:`https://www.aparat.com/video/video/embed/videohash/${m[1]}/vt/frame`}
 if(/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(u))return{k:'v',s:u}
 return{k:'f',s:u,g:1}}
function VideoBtn({r}){const[p,setP]=useState(null),e=embedOf(r.video_url)
 const file=async()=>{const{data,error}=await sb.storage.from('workout-videos').createSignedUrl(r.video_path,3600);if(error)return toast(error.message,1);setP({k:'v',s:data.signedUrl})}
 return <div className="mt-1 flex flex-wrap gap-2">{e&&<button className="btn2 !py-1 text-sm" onClick={()=>setP(e)}><Play size={14}/>پخش فیلم راهنما</button>}{r.video_path&&<button className="btn2 !py-1 text-sm" onClick={file}><Play size={14}/>پخش فیلم</button>}
  {r.video_url&&!e&&/^http:\/\//.test(r.video_url)&&<a className="btn2 !py-1 text-sm" href={r.video_url} target="_blank" rel="noopener noreferrer"><Play size={14}/>باز کردن لینک فیلم</a>}
  {p&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3" onClick={()=>setP(null)}><div className="w-full max-w-2xl" onClick={x=>x.stopPropagation()}><button className="mb-2 rounded-xl bg-white p-1" onClick={()=>setP(null)}><XI/></button>
   {p.k==='v'?<video src={p.s} controls autoPlay playsInline className="w-full rounded-2xl bg-black"/>:<><div className="aspect-video w-full overflow-hidden rounded-2xl bg-black"><iframe src={p.s} title="video" className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/></div><a className="mt-2 block text-sm text-white underline" href={p.s} target="_blank" rel="noopener noreferrer">اگر ویدیو پخش نشد، در برگه جدید باز کنید</a></>}</div></div>}</div>}
export const Workouts=()=><Crud title="برنامه ورزشی" table="workouts" order="name" empty="هنوز حرکتی تعریف نکرده‌اید." defaults={{days:[]}} beforeDelete={r=>r.video_path&&sb.storage.from('workout-videos').remove([r.video_path])}
 fields={[{k:'name',label:'نام حرکت',req:1},{k:'days',label:'روزهای تمرین در هفته (می‌توانید چند روز انتخاب کنید)',type:'days'},{k:'duration_min',label:'مدت (دقیقه)',type:'number'},{k:'unit',label:'واحد پیگیری پیشرفت (اختیاری)، مثلاً: دور، کیلومتر، جلسه',type:'text'},{k:'goal',label:'هدف ماهانه (اختیاری)',type:'number'},{k:'guide',label:'راهنمای اجرای صحیح',type:'textarea'},{k:'video_url',label:'لینک فیلم راهنما (یوتیوب، آپارات و…) — اختیاری',type:'url'},{k:'video_path',label:'یا بارگذاری فیلم از دستگاه (تا ۵۰ مگابایت)',type:'file'}]}
 render={(r,s)=><div className="flex gap-3"><Tgl on={(r.done_dates||[]).includes(today())} fn={()=>toggleDate(r,s)}/><div><b>{r.name}</b><div className="text-sm text-slate-500">{(r.days||[]).map(d=>DAYS[d]).join('، ')||'بدون روز'} · {r.duration_min?`${r.duration_min} دقیقه`:''}</div>{r.guide&&<p className="text-sm">{r.guide}</p>}<VideoBtn r={r}/><div className="text-xs text-slate-400 mt-1">سابقه: {(r.done_dates||[]).length} جلسه{(r.done_dates||[]).length>0&&` · آخرین: ${fa([...r.done_dates].sort().pop())}`}</div></div></div>}/>
const dt=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16)
export const Body=()=><Crud title="قد و وزن" table="body_metrics" order="measured_at" empty="ثبت قد و وزن اختیاری است؛ هر زمان خواستید اولین اندازه‌گیری را وارد کنید." defaults={{measured_at:dt()}}
 fields={[{k:'measured_at',label:'تاریخ و ساعت',type:'datetime-local',req:1},{k:'height',label:'قد (سانتی‌متر)',type:'number'},{k:'weight',label:'وزن (کیلوگرم)',type:'number'}]}
 extra={rows=>rows?.length>0&&<BodyChart rows={rows}/>}
 render={r=><div><b>{fa(r.measured_at,{dateStyle:'medium',timeStyle:'short'})}</b><div className="text-sm text-slate-500">قد: {r.height??'—'} سانتی‌متر · وزن: {r.weight??'—'} کیلوگرم</div></div>}/>
export const BodyChart=({rows})=>{const r=[...rows].sort((a,b)=>a.measured_at.localeCompare(b.measured_at)),mk=(k,t,c,u)=>{const d=r.filter(x=>x[k]!=null).map(x=>({t:fa(x.measured_at,{month:'short',day:'numeric'}),v:+x[k]}));return <div className="card"><b className="text-sm">{t}</b>{d.length<2?<p className="py-6 text-center text-sm text-slate-400">{d.length?'برای رسم روند، حداقل دو اندازه‌گیری لازم است.':'هنوز مقداری ثبت نشده است.'}</p>:<div className="h-52"><ResponsiveContainer><LineChart data={d}><CartesianGrid strokeDasharray="3 3" stroke="#8884"/><XAxis dataKey="t" fontSize={11}/><YAxis domain={['auto','auto']} fontSize={11}/><Tooltip formatter={x=>[`${x} ${u}`,t]}/><Line dataKey="v" stroke={c} strokeWidth={2.5} dot={{r:3}}/></LineChart></ResponsiveContainer></div>}</div>}
 return <div className="grid gap-3 md:grid-cols-2">{mk('height','قد (سانتی‌متر)','#8b5cf6','cm')}{mk('weight','وزن (کیلوگرم)','#10b981','kg')}</div>}
