import {LANG,tr} from './i18n'
import {createClient} from '@supabase/supabase-js'
import {useEffect,useState,useCallback} from 'react'
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL||'http://localhost',import.meta.env.VITE_SUPABASE_ANON_KEY||'x')
export const today=()=>new Date().toLocaleDateString('sv')
export const fa=(d,o={dateStyle:'medium'})=>new Intl.DateTimeFormat(LANG==='en'?'en-US-u-ca-persian':'fa-IR-u-ca-persian',o).format(new Date(d))
export const DAYS=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'] // index = Date.getDay()
export const toast=(m,e)=>window.dispatchEvent(new CustomEvent('toast',{detail:{m,e}}))
export const daysLeft=d=>Math.ceil((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5)
export const mins=(a,b)=>a&&b?Math.max(0,(+b.slice(0,2)*60+ +b.slice(3,5))-(+a.slice(0,2)*60+ +a.slice(3,5))):0
export function useTable(t,order='created_at'){
 const[rows,set]=useState(null)
 const load=useCallback(async()=>{const{data,error}=await sb.from(t).select('*').order(order);if(error)toast(error.message,1);set(data||[])},[t,order])
 useEffect(()=>{load()},[load])
 const save=async r=>{const{id,...v}=r;const{error}=await(id?sb.from(t).update(v).eq('id',id):sb.from(t).insert(v));toast(error?error.message:'با موفقیت ذخیره شد',!!error);load()}
 const del=async(id,pre)=>{if(!confirm(tr('حذف شود؟')))return;await pre?.();const{error}=await sb.from(t).delete().eq('id',id);toast(error?error.message:'حذف شد',!!error);load()}
 return{rows,save,del}
}
export const JM=LANG==='en'?['Farvardin','Ordibehesht','Khordad','Tir','Mordad','Shahrivar','Mehr','Aban','Azar','Dey','Bahman','Esfand']:['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']
export const g2j=(gy,gm,gd)=>{const q=[0,31,59,90,120,151,181,212,243,273,304,334],y2=gm>2?gy+1:gy
 let d=355666+365*gy+Math.floor((y2+3)/4)-Math.floor((y2+99)/100)+Math.floor((y2+399)/400)+gd+q[gm-1]
 let jy=-1595+33*Math.floor(d/12053);d%=12053;jy+=4*Math.floor(d/1461);d%=1461
 if(d>365){jy+=Math.floor((d-1)/365);d=(d-1)%365}
 return d<186?[jy,1+Math.floor(d/31),1+d%31]:[jy,7+Math.floor((d-186)/30),1+(d-186)%30]}
export const j2g=(jy,jm,jd)=>{jy+=1595
 let d=-355668+365*jy+Math.floor(jy/33)*8+Math.floor(((jy%33)+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186)
 let gy=400*Math.floor(d/146097);d%=146097
 if(d>36524){gy+=100*Math.floor(--d/36524);d%=36524;if(d>=365)d++}
 gy+=4*Math.floor(d/1461);d%=1461
 if(d>365){gy+=Math.floor((d-1)/365);d=(d-1)%365}
 let gd=d+1;const s=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31];let gm
 for(gm=0;gm<13&&gd>s[gm];gm++)gd-=s[gm]
 return[gy,gm,gd]}
export const SLOGANS=['امروز هم می‌توانی بهتر از دیروز باشی.','قدم‌های کوچک، موفقیت‌های بزرگ می‌سازند.','هر روز یک قدم، تا قله‌ای که می‌خواهی.','استمرار از استعداد مهم‌تر است.','پیشرفت یعنی امروز را جدی گرفتن.','کوه را قدم‌به‌قدم می‌توان فتح کرد.','کار امروز را به فردا نینداز.','کم‌کم، ولی هر روز.']
export const R=[Math.random(),Math.random(),Math.random()]
export const reroll=()=>{for(let i=0;i<3;i++)R[i]=Math.random()}
export const slogan=(o=0)=>SLOGANS[(Math.floor(R[2]*SLOGANS.length)+o)%SLOGANS.length]
const NK='roshd_notifs',rd=()=>{try{return JSON.parse(localStorage.getItem(NK)||'[]')}catch{return[]}},wr=l=>{try{localStorage.setItem(NK,JSON.stringify(l.slice(0,50)))}catch{};window.dispatchEvent(new Event('notifs'))}
export const notifs={get:rd,add:t=>{wr([{id:Date.now()+Math.random(),title:t,at:new Date().toISOString(),read:false},...rd()]);toast('🔔 '+t)},readAll:()=>wr(rd().map(x=>({...x,read:true}))),clear:()=>wr([])}
export const pd=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)}
export const isoOf=d=>d.toLocaleDateString('sv')
export const addDays=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return isoOf(d)}
export const weekStart=k=>addDays(k,-((pd(k).getDay()+1)%7))
export const jl=k=>{const[,m,d]=g2j(...k.split('-').map(Number));return `${new Intl.NumberFormat('fa').format(d)} ${JM[m-1]}`}
export const runsOn=(a,k)=>a.on_date===k
