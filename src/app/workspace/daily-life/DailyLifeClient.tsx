"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, Clock3, Flag, Plus, RefreshCw, ShieldCheck } from "lucide-react";

type AgendaItem={id:string;kind:"task"|"reminder";title:string;status:string;priority:string;at:string;timezone:string|null};
type Goal={id:string;title:string;status:string;current_value:number;target_value:number|null;unit:string;target_date:string|null};
type Routine={id:string;title:string;description:string;timezone:string;recurrence:Record<string,unknown>;today_status:string|null};
type Agenda={date:string;timezone:string;items:AgendaItem[];goals:Goal[];routines:Routine[]};
const zone="Asia/Kathmandu";
const localDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const field:React.CSSProperties={width:"100%",boxSizing:"border-box",background:"#101a2b",border:"1px solid rgba(160,184,220,.24)",borderRadius:10,padding:"12px 13px",color:"#f1f5ff",font:"inherit",fontSize:14};
const primary:React.CSSProperties={border:0,borderRadius:10,padding:"12px 16px",background:"#a5f0cd",color:"#10231d",fontWeight:750,cursor:"pointer",display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8};

export default function DailyLifeClient(){
 const [date,setDate]=useState(localDate());
 const [data,setData]=useState<Agenda|null>(null);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState("");
 const [title,setTitle]=useState("");
 const [dueAt,setDueAt]=useState("");
 const [goalTitle,setGoalTitle]=useState("");
 const [goalTarget,setGoalTarget]=useState("");
 const [routineTitle,setRoutineTitle]=useState("");
 const [routineFrequency,setRoutineFrequency]=useState("daily");
 const [routineWeekdays,setRoutineWeekdays]=useState<number[]>([1,2,3,4,5]);

 const load=useCallback(async()=>{
  setLoading(true);setError("");
  try{const r=await fetch("/api/daily-life/agenda?date="+encodeURIComponent(date)+"&timezone="+encodeURIComponent(zone),{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load your day.");setData(d);}
  catch(e){setError(e instanceof Error?e.message:"Could not load your day.");}
  finally{setLoading(false);}
 },[date]);
 useEffect(()=>{void load();},[load]);

 async function submit(path:string,body:unknown){
  setSaving(true);setError("");
  try{const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not save.");await load();return true;}
  catch(e){setError(e instanceof Error?e.message:"Could not save.");return false;}
  finally{setSaving(false);}
 }
 async function reminder(e:React.FormEvent){e.preventDefault();if(!dueAt)return;const ok=await submit("/api/daily-life/reminders",{title,dueAt:new Date(dueAt+":00+05:45").toISOString(),timezone:zone});if(ok){setTitle("");setDueAt("");}}
 async function goal(e:React.FormEvent){e.preventDefault();const ok=await submit("/api/daily-life/goals",{title:goalTitle,targetValue:goalTarget?Number(goalTarget):null,currentValue:0});if(ok){setGoalTitle("");setGoalTarget("");}}
 async function routine(e:React.FormEvent){e.preventDefault();const ok=await submit("/api/daily-life/routines",{title:routineTitle,timezone:zone,recurrence:{frequency:routineFrequency,interval:1,...(routineFrequency==="weekly"?{weekdays:routineWeekdays}:{})}});if(ok)setRoutineTitle("");}
 async function reminderAction(id:string,status:string){const r=await fetch("/api/daily-life/reminders",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status})});const d=await r.json();if(!r.ok){setError(d.error||"Could not update reminder.");return;}await load();}
 async function checkin(id:string,status="completed"){await submit("/api/daily-life/routines/occurrences",{routineId:id,localDate:date,status});}
 async function goalProgress(g:Goal){const next=prompt("Enter updated progress"+(g.unit?" ("+g.unit+")":""),String(g.current_value));if(next===null)return;const value=Number(next);if(!Number.isFinite(value)||value<0){setError("Progress must be a non-negative number.");return;}const r=await fetch("/api/daily-life/goals",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:g.id,currentValue:value})});const d=await r.json();if(!r.ok){setError(d.error||"Could not update goal.");return;}await load();}

 const panel:React.CSSProperties={background:"#111c2e",border:"1px solid rgba(160,184,220,.14)",borderRadius:16,padding:18};
 const label:React.CSSProperties={display:"grid",gap:7,fontSize:12,color:"#b2bfd4"};
 return <main style={{minHeight:"100vh",background:"#080e19",color:"#f1f5ff",padding:"clamp(18px,4vw,42px)",fontFamily:"'DM Sans',sans-serif"}}>
  <div style={{maxWidth:1100,margin:"0 auto"}}>
   <Link href="/workspace" style={{color:"#a8c7ff",fontSize:13,textDecoration:"none"}}>← Back to command centre</Link>
   <header style={{margin:"24px 0"}}>
    <div style={{color:"#9eacc4",fontSize:11,letterSpacing:2}}>PERSONAL OPERATING SYSTEM / DAILY LIFE</div>
    <h1 style={{fontSize:"clamp(28px,5vw,42px)",letterSpacing:"-.04em",margin:"9px 0"}}>Make today count.</h1>
    <p style={{color:"#a6b4ca",lineHeight:1.7,maxWidth:700,margin:0}}>Your tasks, reminders, goals and routines in one private daily view. All dates use Nepal time by default.</p>
   </header>
   {error&&<div role="alert" style={{padding:13,border:"1px solid rgba(255,145,145,.35)",borderRadius:10,color:"#ffaaaa",marginBottom:14}}>{error}</div>}
   <section style={{...panel,display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",marginBottom:16}}>
    <div style={{display:"flex",gap:10,alignItems:"center"}}><CalendarDays color="#a5f0cd"/><div><strong>Daily agenda</strong><div style={{fontSize:12,color:"#9eacc4"}}>Timezone: Asia/Kathmandu (UTC+05:45)</div></div></div>
    <div style={{display:"flex",gap:8,alignItems:"center"}}><input aria-label="Agenda date" type="date" value={date} onChange={e=>setDate(e.target.value)} style={{...field,width:"auto"}}/><button type="button" onClick={()=>void load()} aria-label="Refresh agenda" style={{...primary,padding:12}}><RefreshCw size={16}/></button></div>
   </section>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,310px),1fr))",gap:14,alignItems:"start"}}>
    <section style={panel}>
     <h2 style={{fontSize:18,margin:"0 0 14px",display:"flex",gap:8,alignItems:"center"}}><Clock3 size={18} color="#a5f0cd"/> Today&apos;s schedule</h2>
     {loading?<p style={{color:"#9eacc4"}}>Loading agenda…</p>:!data?.items.length?<p style={{color:"#9eacc4",fontSize:13}}>Nothing scheduled for this date. Add a reminder below or keep the day open.</p>:data.items.map(item=><article key={item.kind+item.id} style={{padding:"12px 0",borderTop:"1px solid rgba(160,184,220,.12)"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:10}}><div><div style={{fontSize:10,color:"#a5f0cd",textTransform:"uppercase"}}>{item.kind} · {item.status}</div><strong style={{display:"block",marginTop:5,overflowWrap:"anywhere"}}>{item.title}</strong></div><time style={{fontSize:12,color:"#b2bfd4",whiteSpace:"nowrap"}}>{new Date(item.at).toLocaleTimeString("en-NP",{timeZone:zone,hour:"2-digit",minute:"2-digit"})}</time></div>
      {item.kind==="reminder"&&item.status==="pending"&&<div style={{display:"flex",gap:7,marginTop:10}}><button onClick={()=>void reminderAction(item.id,"completed")} style={{...primary,padding:"7px 10px",fontSize:12}}><Check size={14}/> Done</button><button onClick={()=>void reminderAction(item.id,"dismissed")} style={{background:"transparent",border:"1px solid rgba(160,184,220,.25)",borderRadius:9,padding:"7px 10px",color:"#c2cde0",cursor:"pointer",fontSize:12}}>Dismiss</button></div>}
     </article>)}
    </section>
    <section style={panel}>
     <h2 style={{fontSize:18,margin:"0 0 14px",display:"flex",gap:8,alignItems:"center"}}><Plus size={18} color="#a5f0cd"/> Create a reminder</h2>
     <form onSubmit={reminder} style={{display:"grid",gap:11}}>
      <label style={label}>What should you remember?<input required maxLength={240} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Review robotics learning plan" style={field}/></label>
      <label style={label}>Date and time<input required type="datetime-local" value={dueAt} onChange={e=>setDueAt(e.target.value)} style={field}/></label>
      <button disabled={saving||!title.trim()||!dueAt} style={{...primary,opacity:saving?.6:1}}>Save reminder</button>
     </form>
     <p style={{fontSize:11,color:"#7f8da5",lineHeight:1.6,marginBottom:0}}>MVP reminders appear inside this workspace only. No email, SMS or WhatsApp is sent.</p>
    </section>
    <section style={panel}>
     <h2 style={{fontSize:18,margin:"0 0 14px",display:"flex",gap:8,alignItems:"center"}}><Flag size={18} color="#a5f0cd"/> Goals</h2>
     {data?.goals?.map(g=><div key={g.id} style={{padding:"11px 0",borderTop:"1px solid rgba(160,184,220,.12)"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:8}}><strong>{g.title}</strong><button onClick={()=>void goalProgress(g)} style={{background:"transparent",border:"1px solid rgba(160,184,220,.25)",color:"#b9d1ff",borderRadius:8,padding:"5px 8px",cursor:"pointer"}}>Update</button></div>
      <div style={{fontSize:12,color:"#9eacc4",marginTop:5}}>{g.current_value}{g.target_value!==null?" / "+g.target_value:""} {g.unit} · {g.status}</div>
      {g.target_value!==null&&<div style={{height:6,background:"#26334a",borderRadius:8,marginTop:9,overflow:"hidden"}}><div style={{height:"100%",width:Math.min(100,Number(g.current_value)/Number(g.target_value)*100)+"%",background:"#a5f0cd"}}/></div>}
     </div>)}
     <form onSubmit={goal} style={{display:"grid",gap:9,marginTop:12}}>
      <label style={label}>New goal<input required maxLength={240} value={goalTitle} onChange={e=>setGoalTitle(e.target.value)} placeholder="e.g. Finish Python course" style={field}/></label>
      <label style={label}>Target value (optional)<input type="number" min="0" step="any" value={goalTarget} onChange={e=>setGoalTarget(e.target.value)} placeholder="e.g. 20 lessons" style={field}/></label>
      <button disabled={saving||!goalTitle.trim()} style={primary}>Add goal</button>
     </form>
    </section>
    <section style={panel}>
     <h2 style={{fontSize:18,margin:"0 0 14px",display:"flex",gap:8,alignItems:"center"}}><RefreshCw size={18} color="#a5f0cd"/> Routines</h2>
     {data?.routines?.map(r=><div key={r.id} style={{padding:"11px 0",borderTop:"1px solid rgba(160,184,220,.12)",display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}>
      <div><strong>{r.title}</strong><div style={{fontSize:11,color:"#9eacc4",marginTop:4}}>{String(r.recurrence.frequency)} · {r.today_status||"Not checked in"}</div></div>
      <button disabled={r.today_status==="completed"} onClick={()=>void checkin(r.id)} style={{...primary,padding:"8px 10px",fontSize:12,opacity:r.today_status==="completed"?.55:1}}>{r.today_status==="completed"?"Done":"Check in"}</button>
     </div>)}
     <form onSubmit={routine} style={{display:"grid",gap:9,marginTop:12}}>
      <label style={label}>Routine name<input required maxLength={200} value={routineTitle} onChange={e=>setRoutineTitle(e.target.value)} placeholder="e.g. 30 minutes of robotics" style={field}/></label>
      <label style={label}>Repeat<select value={routineFrequency} onChange={e=>setRoutineFrequency(e.target.value)} style={field}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label>
      {routineFrequency==="weekly"&&<div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=><button type="button" key={day} onClick={()=>setRoutineWeekdays(v=>v.includes(i+1)?v.filter(x=>x!==i+1):[...v,i+1])} aria-pressed={routineWeekdays.includes(i+1)} style={{border:"1px solid rgba(160,184,220,.25)",borderRadius:8,padding:"7px 9px",background:routineWeekdays.includes(i+1)?"#a5f0cd":"transparent",color:routineWeekdays.includes(i+1)?"#10231d":"#d5deed"}}>{day}</button>)}</div>}
      <button disabled={saving||!routineTitle.trim()||(routineFrequency==="weekly"&&!routineWeekdays.length)} style={primary}>Add routine</button>
     </form>
     <p style={{fontSize:11,color:"#7f8da5",lineHeight:1.6,marginBottom:0}}>Routine check-ins are recorded per local date. No background scheduler is running.</p>
    </section>
   </div>
   <div style={{display:"flex",gap:8,alignItems:"center",color:"#8797af",fontSize:11,marginTop:16}}><ShieldCheck size={15}/> Private owner workspace · server-side owner checks · no external actions</div>
  </div>
 </main>;
}
