import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function ServiceForm({ initial, categories, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || {
    name:"", description:"", price:"", duration:"60 min", tag:"",
    category_id:"", is_active:true, sort_order:0
  });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="modal" style={{maxWidth:540}}>
        <div className="modal-header">
          <div className="modal-title">{initial?.id?"Edit Service":"Add Service"}</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Service Name *</label>
              <input className="form-input" value={form.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Powder Brows"/>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category_id||""} onChange={e=>set("category_id",e.target.value)}>
                <option value="">No category</option>
                {(categories||[]).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Price (₱)</label>
              <input className="form-input" type="number" value={form.price} onChange={e=>set("price",e.target.value)} placeholder="0"/>
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input className="form-input" value={form.duration} onChange={e=>set("duration",e.target.value)} placeholder="60 min"/>
            </div>
            <div className="form-group">
              <label className="form-label">Tag / Badge</label>
              <input className="form-input" value={form.tag||""} onChange={e=>set("tag",e.target.value)} placeholder="e.g. Bestseller"/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows={3} value={form.description||""} onChange={e=>set("description",e.target.value)} placeholder="Brief service description…"/>
            </div>
            <div className="form-group">
              <label className="form-label">Sort Order</label>
              <input className="form-input" type="number" value={form.sort_order} onChange={e=>set("sort_order",parseInt(e.target.value)||0)}/>
            </div>
            <div className="form-group" style={{display:"flex",alignItems:"center",gap:10,paddingTop:22}}>
              <input type="checkbox" id="svc_active" checked={form.is_active} onChange={e=>set("is_active",e.target.checked)} style={{width:16,height:16,cursor:"pointer"}}/>
              <label htmlFor="svc_active" style={{fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>Active (available for booking)</label>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.name} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Save Service"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Services() {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [search,   setSearch]   = useState("");
  const [catFilter,setCatFilter]= useState("all");
  const [err,      setErr]      = useState("");

  const { data: services, loading, refetch } = useQuery(
    () => sbFetch(supabase.from("services").select("*, categories(name)").order("sort_order").order("name")), []
  );
  const { data: categories } = useQuery(
    () => sbFetch(supabase.from("categories").select("*").order("sort_order")), []
  );

  const filtered = (services||[]).filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter==="all" || s.category_id===catFilter;
    return matchSearch && matchCat;
  });

  const handleSave = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true); setErr("");
    try {
      const payload = {
        name: form.name, description: form.description,
        price: parseFloat(form.price)||0, duration: form.duration,
        tag: form.tag, category_id: form.category_id||null,
        is_active: form.is_active, sort_order: form.sort_order
      };
      if (editing?.id) {
        await sbFetch(supabase.from("services").update(payload).eq("id", editing.id));
      } else {
        await sbFetch(supabase.from("services").insert(payload));
      }
      setShowForm(false); setEditing(null); refetch();
    } catch(e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  const toggleActive = async (s) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("services").update({ is_active: !s.is_active }).eq("id", s.id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this service?")) return;
    await sbFetch(supabase.from("services").delete().eq("id", id));
    refetch();
  };

  return (
    <div>
      <Topbar title="Service Management" actions={
        <button className="btn btn-primary" onClick={()=>{setEditing(null);setShowForm(true);}}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Add Service
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Services & Pricing</div>
          <div className="page-subtitle">{(services||[]).length} services · {(services||[]).filter(s=>s.is_active).length} active</div>
        </div>

        {err && <div style={{background:"var(--red-bg)",color:"var(--red)",padding:"10px 16px",borderRadius:"var(--radius)",marginBottom:16,fontSize:13}}>{err}</div>}

        <div className="card">
          <div className="card-header">
            <div className="filters">
              <div className="filter-search">
                <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search services…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              <select className="filter-select" value={catFilter} onChange={e=>setCatFilter(e.target.value)}>
                <option value="all">All categories</option>
                {(categories||[]).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Service</th><th>Category</th><th>Price</th><th>Duration</th><th>Tag</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No services found</td></tr>
                  ) : filtered.map(s=>(
                    <tr key={s.id}>
                      <td>
                        <div className="td-name">{s.name}</div>
                        {s.description && <div className="td-email" style={{maxWidth:200,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.description}</div>}
                      </td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{s.categories?.name||"—"}</td>
                      <td className="fw-500">₱{Number(s.price).toLocaleString()}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{s.duration}</td>
                      <td>{s.tag ? <span className="badge badge-vip">{s.tag}</span> : "—"}</td>
                      <td><span className={`badge ${s.is_active?"badge-active":"badge-cancelled"}`}>{s.is_active?"Active":"Inactive"}</span></td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn btn-outline btn-sm" onClick={()=>{setEditing(s);setShowForm(true);}}>Edit</button>
                          <button className="btn btn-outline btn-sm" onClick={()=>toggleActive(s)}>{s.is_active?"Hide":"Show"}</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(s.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <ServiceForm
          initial={editing}
          categories={categories}
          saving={saving}
          onSave={handleSave}
          onCancel={()=>{setShowForm(false);setEditing(null);}}
        />
      )}
    </div>
  );
}
