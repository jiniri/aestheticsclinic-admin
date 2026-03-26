import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function GalleryForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || { title:"", category:"", image_url:"", badge:"", is_visible:true, sort_order:0 });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="modal" style={{maxWidth:480}}>
        <div className="modal-header">
          <div className="modal-title">{initial?.id?"Edit Image":"Add Gallery Image"}</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Image URL *</label>
              <input className="form-input" value={form.image_url} onChange={e=>set("image_url",e.target.value)} placeholder="https://…"/>
            </div>
            {form.image_url && (
              <div style={{gridColumn:"1/-1"}}>
                <img src={form.image_url} alt="preview" style={{width:"100%",height:160,objectFit:"cover",borderRadius:"var(--radius)",border:"1px solid var(--border)"}} onError={e=>{e.target.style.display="none"}}/>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title||""} onChange={e=>set("title",e.target.value)} placeholder="e.g. Powder Brows Result"/>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-input" value={form.category||""} onChange={e=>set("category",e.target.value)} placeholder="e.g. Before & After"/>
            </div>
            <div className="form-group">
              <label className="form-label">Badge</label>
              <input className="form-input" value={form.badge||""} onChange={e=>set("badge",e.target.value)} placeholder="e.g. Featured"/>
            </div>
            <div className="form-group">
              <label className="form-label">Sort Order</label>
              <input className="form-input" type="number" value={form.sort_order} onChange={e=>set("sort_order",parseInt(e.target.value)||0)}/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:10}}>
              <input type="checkbox" id="gal_vis" checked={form.is_visible} onChange={e=>set("is_visible",e.target.checked)} style={{width:16,height:16,cursor:"pointer"}}/>
              <label htmlFor="gal_vis" style={{fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>Visible on website</label>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.image_url} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Save Image"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Gallery() {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [catFilter,setCatFilter]= useState("all");

  const { data: gallery, loading, refetch } = useQuery(
    () => sbFetch(supabase.from("gallery").select("*").order("sort_order").order("created_at")), []
  );

  const categories = [...new Set((gallery||[]).map(g=>g.category).filter(Boolean))];
  const filtered = (gallery||[]).filter(g => catFilter==="all" || g.category===catFilter);

  const handleSave = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true);
    try {
      const payload = { title:form.title, category:form.category, image_url:form.image_url, badge:form.badge, is_visible:form.is_visible, sort_order:form.sort_order };
      if (editing?.id) {
        await sbFetch(supabase.from("gallery").update(payload).eq("id", editing.id));
      } else {
        await sbFetch(supabase.from("gallery").insert(payload));
      }
      setShowForm(false); setEditing(null); refetch();
    } finally { setSaving(false); }
  };

  const toggleVisible = async (g) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("gallery").update({ is_visible: !g.is_visible }).eq("id", g.id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this image?")) return;
    await sbFetch(supabase.from("gallery").delete().eq("id", id));
    refetch();
  };

  return (
    <div>
      <Topbar title="Gallery Management" actions={
        <button className="btn btn-primary" onClick={()=>{setEditing(null);setShowForm(true);}}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Add Image
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Gallery</div>
          <div className="page-subtitle">{(gallery||[]).length} images · {(gallery||[]).filter(g=>g.is_visible).length} visible</div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-8" style={{marginBottom:20,flexWrap:"wrap"}}>
          {["all",...categories].map(c=>(
            <button key={c} onClick={()=>setCatFilter(c)}
              style={{padding:"6px 14px",borderRadius:20,fontSize:12,fontWeight:500,cursor:"pointer",border:"1px solid",
                borderColor:catFilter===c?"var(--gold)":"var(--border-md)",
                background:catFilter===c?"var(--gold)":"white",
                color:catFilter===c?"white":"var(--text-2)",
                fontFamily:"Inter,sans-serif"}}>
              {c==="all"?"All":c}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:16}}>
            {filtered.map(g=>(
              <div key={g.id} className="card" style={{overflow:"hidden"}}>
                <div style={{position:"relative"}}>
                  <img src={g.image_url} alt={g.title||"gallery"} style={{width:"100%",height:180,objectFit:"cover",display:"block"}}
                    onError={e=>{e.target.style.background="#eee";e.target.style.minHeight="180px";}}/>
                  {g.badge && (
                    <span style={{position:"absolute",top:8,left:8,background:"var(--gold)",color:"white",fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:20}}>
                      {g.badge}
                    </span>
                  )}
                  {!g.is_visible && (
                    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.4)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      <span style={{color:"white",fontSize:12,fontWeight:600,background:"rgba(0,0,0,0.6)",padding:"4px 10px",borderRadius:20}}>Hidden</span>
                    </div>
                  )}
                </div>
                <div style={{padding:"12px 14px"}}>
                  <div style={{fontSize:13,fontWeight:500,color:"var(--text-1)",marginBottom:2}}>{g.title||"Untitled"}</div>
                  <div style={{fontSize:11,color:"var(--text-3)"}}>{g.category||"No category"}</div>
                  <div style={{display:"flex",gap:6,marginTop:10}}>
                    <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>{setEditing(g);setShowForm(true);}}>Edit</button>
                    <button className="btn btn-outline btn-sm" onClick={()=>toggleVisible(g)}>{g.is_visible?"Hide":"Show"}</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(g.id)}>✕</button>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length===0 && (
              <div style={{gridColumn:"1/-1",textAlign:"center",padding:60,color:"var(--text-3)"}}>No images found</div>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <GalleryForm initial={editing} saving={saving} onSave={handleSave} onCancel={()=>{setShowForm(false);setEditing(null);}}/>
      )}
    </div>
  );
}
