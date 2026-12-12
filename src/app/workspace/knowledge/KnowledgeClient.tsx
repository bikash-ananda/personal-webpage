"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, FileText, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";

type KnowledgeItem = {
  id: string; title: string; body: string; content_type: string;
  source_uri: string | null; sensitivity: string; tags: string[];
  project_id: string | null; updated_at: string;
};

export default function KnowledgeClient() {
  const [items,setItems] = useState<KnowledgeItem[]>([]);
  const [query,setQuery] = useState("");
  const [title,setTitle] = useState("");
  const [body,setBody] = useState("");
  const [tags,setTags] = useState("");
  const [sourceUri,setSourceUri] = useState("");
  const [editingId,setEditingId] = useState<string | null>(null);
  const [contentType,setContentType] = useState("note");
  const [sensitivity,setSensitivity] = useState("private");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [signedOut,setSignedOut] = useState(false);

  const load = useCallback(async (q="") => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/knowledge?q="+encodeURIComponent(q),{cache:"no-store"});
      const data = await response.json();
      if (response.status===401) { setSignedOut(true); setItems([]); return; }
      if (!response.ok) throw new Error(data.error || "Could not load knowledge.");
      setSignedOut(false); setItems(data.items || []);
    } catch (e) { setError(e instanceof Error?e.message:"Could not load knowledge."); }
    finally { setLoading(false); }
  },[]);

  useEffect(()=>{ void load(); },[load]);
  useEffect(()=>{ const timer=setTimeout(()=>{void load(query);},250); return ()=>clearTimeout(timer); },[query,load]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response=await fetch("/api/knowledge",{method:editingId?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        ...(editingId?{id:editingId}:{}),title,body,contentType,sensitivity,sourceUri:sourceUri.trim()||null,tags:tags.split(",").map(t=>t.trim()).filter(Boolean)
      })});
      const data=await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save this note.");
      setTitle("");setBody("");setTags("");setSourceUri("");setEditingId(null);setContentType("note");setSensitivity("private");
      await load(query);
    } catch(e) { setError(e instanceof Error?e.message:"Could not save this note."); }
    finally { setSaving(false); }
  }

  function beginEdit(item:KnowledgeItem) {
    setEditingId(item.id);setTitle(item.title);setBody(item.body);setTags(item.tags?.join(", ")||"");
    setSourceUri(item.source_uri||"");setContentType(item.content_type);setSensitivity(item.sensitivity);
    window.scrollTo({top:0,behavior:"smooth"});
  }

  async function archive(id:string) {
    if (!window.confirm("Archive this knowledge item?")) return;
    try {
      const response=await fetch("/api/knowledge",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});
      const data=await response.json();
      if (!response.ok) throw new Error(data.error || "Could not archive this item.");
      setItems(current=>current.filter(item=>item.id!==id));
    } catch(e) { setError(e instanceof Error?e.message:"Could not archive this item."); }
  }

  const field: React.CSSProperties={width:"100%",background:"#0b1322",border:"1px solid rgba(165,184,218,.2)",borderRadius:10,padding:"12px 13px",color:"#edf3ff",font:"inherit",fontSize:14};
  const button: React.CSSProperties={border:0,borderRadius:10,padding:"12px 16px",background:"#9bf0c7",color:"#0a1820",fontWeight:700,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:8};

  return <main style={{minHeight:"100vh",background:"#090d18",color:"#edf3ff",padding:"clamp(18px,4vw,42px)",fontFamily:"'DM Sans',sans-serif"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <Link href="/workspace" style={{color:"#91baff",fontSize:12,textDecoration:"none"}}>← Back to command centre</Link>
      <header style={{margin:"25px 0 26px"}}>
        <div style={{color:"#91a0b9",fontSize:11,letterSpacing:2,textTransform:"uppercase"}}>PERSONAL KNOWLEDGE</div>
        <h1 style={{fontSize:"clamp(27px,5vw,40px)",margin:"9px 0 7px",letterSpacing:"-.04em"}}>Your second brain.</h1>
        <p style={{color:"#91a0b9",maxWidth:650,lineHeight:1.7,margin:0}}>Capture notes, decisions, research and ideas. Keep sources and sensitivity attached so your assistant can retrieve the right knowledge safely.</p>
      </header>

      {error&&<div role="alert" style={{padding:13,border:"1px solid rgba(244,154,154,.35)",borderRadius:10,color:"#f49a9a",marginBottom:15}}>{error}</div>}
      {signedOut&&<section style={{padding:20,border:"1px solid rgba(145,186,255,.2)",borderRadius:14,background:"#101727",marginBottom:18}}>
        <ShieldCheck size={22} color="#91baff"/>
        <h2 style={{fontSize:16}}>Sign in to access your private knowledge</h2>
        <p style={{color:"#91a0b9",lineHeight:1.6,fontSize:13}}>Your notes are private and are never shown in the public preview.</p>
        <Link href="/login" style={{color:"#91baff"}}>Go to owner sign-in →</Link>
      </section>}

      {!signedOut&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",gap:16,alignItems:"start"}}>
        <form onSubmit={save} style={{background:"#101727",border:"1px solid rgba(165,184,218,.12)",borderRadius:14,padding:18,display:"grid",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}><Plus size={17} color="#9bf0c7"/><strong>Capture knowledge</strong></div>
          <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Title<input required maxLength={300} value={title} onChange={e=>setTitle(e.target.value)} placeholder="A new idea or decision…" style={field}/></label>
          <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Notes<textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={100000} rows={6} placeholder="Write the details, context or learning…" style={{...field,resize:"vertical"}}/></label>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Type<select value={contentType} onChange={e=>setContentType(e.target.value)} style={field}>{["note","document","url","conversation","research","file"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
            <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Privacy<select value={sensitivity} onChange={e=>setSensitivity(e.target.value)} style={field}>{["normal","private","sensitive","restricted"].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
          </div>
          <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Source URL (optional)<input type="url" value={sourceUri} onChange={e=>setSourceUri(e.target.value)} placeholder="https://…" style={field}/></label>
          <label style={{display:"grid",gap:6,fontSize:12,color:"#aab8ce"}}>Tags, comma separated<input value={tags} onChange={e=>setTags(e.target.value)} placeholder="robotics, learning, decision" style={field}/></label>
          <button disabled={saving||!title.trim()} style={{...button,justifyContent:"center",opacity:saving?0.65:1}}>{saving?"Saving…":editingId?"Update knowledge":"Save to my knowledge"}</button>
          {editingId&&<button type="button" onClick={()=>{setEditingId(null);setTitle("");setBody("");setTags("");setSourceUri("");}} style={{...button,background:"transparent",border:"1px solid rgba(165,184,218,.25)",color:"#edf3ff",justifyContent:"center"}}>Cancel editing</button>}
          <small style={{color:"#64738d",lineHeight:1.5}}>Records are private to your owner account. Saving creates an activity entry without copying note contents into the activity log.</small>
        </form>

        <section style={{display:"grid",gap:12}}>
          <div style={{display:"flex",alignItems:"center",gap:9,background:"#101727",border:"1px solid rgba(165,184,218,.12)",borderRadius:11,padding:"0 12px"}}>
            <Search size={17} color="#91a0b9"/><input aria-label="Search personal knowledge" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes, ideas and decisions…" style={{...field,border:0,background:"transparent",padding:"14px 0"}}/>
          </div>
          {loading?<p style={{color:"#91a0b9"}}>Loading your knowledge…</p>:items.length===0?<div style={{padding:24,textAlign:"center",border:"1px dashed rgba(165,184,218,.2)",borderRadius:13,color:"#91a0b9"}}><BookOpen size={24}/><p>No matching knowledge yet. Capture your first note.</p></div>:items.map(item=><article key={item.id} style={{background:"#101727",border:"1px solid rgba(165,184,218,.12)",borderRadius:13,padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"start"}}>
              <div style={{minWidth:0}}><div style={{display:"flex",gap:7,alignItems:"center",color:"#91a0b9",fontSize:10,textTransform:"uppercase"}}><FileText size={13}/>{item.content_type} · {item.sensitivity}</div><h2 style={{fontSize:16,margin:"9px 0",overflowWrap:"anywhere"}}>{item.title}</h2></div>
              <div style={{display:"flex",gap:6}}><button type="button" aria-label={"Edit "+item.title} onClick={()=>beginEdit(item)} style={{background:"transparent",border:"1px solid rgba(145,186,255,.25)",color:"#91baff",borderRadius:8,padding:8,cursor:"pointer"}}>Edit</button><button type="button" aria-label={"Archive "+item.title} onClick={()=>void archive(item.id)} style={{background:"transparent",border:"1px solid rgba(244,154,154,.25)",color:"#f49a9a",borderRadius:8,padding:8,cursor:"pointer"}}><Trash2 size={15}/></button></div>
            </div>
            {item.body&&<p style={{color:"#aab8ce",fontSize:13,lineHeight:1.65,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{item.body.length>600?item.body.slice(0,600)+"…":item.body}</p>}
            {item.source_uri&&<a href={item.source_uri} target="_blank" rel="noreferrer" style={{display:"inline-block",color:"#91baff",fontSize:12,overflowWrap:"anywhere"}}>Open source ↗</a>}
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:10}}>{item.tags?.map(tag=><span key={tag} style={{background:"rgba(145,186,255,.09)",color:"#a9c9ff",borderRadius:20,padding:"4px 8px",fontSize:10}}>#{tag}</span>)}</div>
            <div style={{color:"#64738d",fontSize:10,marginTop:12}}>Updated {new Date(item.updated_at).toLocaleString()}</div>
          </article>)}
        </section>
      </div>}
    </div>
  </main>;
}
