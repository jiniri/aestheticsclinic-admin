import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function PromoForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || {
    code:"", description:"", discount:"", type:"percent",
    valid_from:"", valid_until:"", max_uses:"", is_active:true
  });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="modal" style={{maxWidth:480}}>
        <div className="modal-header">
          <div className="modal-title">{initial?.id?"Edit Promo":"Add Promo Code"}</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Promo Code *</label>
              <input className="form-input" value={form.code} onChange={e=>set("code",e.target.value.toUpperCase())} placeholder="e.g. WELCOME20" style={{textTransform:"uppercase"}}/>
            </div>
            <div className="form-group">
              <label className="form-label">Discount Type</label>
              <select className="form-select" value={form.type} onChange={e=>set("type",e.target.value)}>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₱)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Discount Value *</label>
              <input className="form-input" type="number" value={form.discount} onChange={e=>set("discount",e.target.value)} placeholder={form.type==="percent"?"e.g. 20":"e.g. 500"}/>
            </div>
            <div className="form-group">
              <label className="form-label">Max Uses</label>
              <input className="form-input" type="number" value={form.max_uses||""} onChange={e=>set("max_uses",e.target.value)} placeholder="Leave blank = unlimited"/>
            </div>
            <div className="form-group">
              <label className="form-label">Valid From</label>
              <input className="form-input" type="date" value={form.valid_from||""} onChange={e=>set("valid_from",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Valid Until</label>
              <input className="form-input" type="date" value={form.valid_until||""} onChange={e=>set("valid_until",e.target.value)}/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Description</label>
              <input className="form-input" value={form.description||""} onChange={e=>set("description",e.target.value)} placeholder="Optional description…"/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:10}}>
              <input type="checkbox" id="promo_active" checked={form.is_active} onChange={e=>set("is_active",e.target.checked)} style={{width:16,height:16,cursor:"pointer"}}/>
              <label htmlFor="promo_active" style={{fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>Active (usable by clients)</label>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.code||!form.discount} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Save Promo"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Promos() {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [search,   setSearch]   = useState("");

  const { data: promos, loading, refetch } = useQuery(
    () => sbFetch(supabase.from("promos").select("*").order("created_at",{ascending:false})), []
  );

  const filtered = (promos||[]).filter(p =>
    p.code.toLowerCase().includes(search.toLowerCase()) ||
    (p.description||"").toLowerCase().includes(search.toLowerCase())
  );

  const isExpired = (p) => p.valid_until && new Date(p.valid_until) < new Date();
  const isExhausted = (p) => p.max_uses && p.used_count >= p.max_uses;

  const handleSave = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true);
    try {
      const payload = {
        code: form.code, description: form.description,
        discount: parseFloat(form.discount), type: form.type,
        valid_from: form.valid_from||null, valid_until: form.valid_until||null,
        max_uses: form.max_uses ? parseInt(form.max_uses) : null,
        is_active: form.is_active
      };
      if (editing?.id) {
        await sbFetch(supabase.from("promos").update(payload).eq("id", editing.id));
      } else {
        await sbFetch(supabase.from("promos").insert({ ...payload, used_count:0 }));
      }
      setShowForm(false); setEditing(null); refetch();
    } finally { setSaving(false); }
  };

  const toggleActive = async (p) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("promos").update({ is_active: !p.is_active }).eq("id", p.id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this promo?")) return;
    await sbFetch(supabase.from("promos").delete().eq("id", id));
    refetch();
  };

  const getStatus = (p) => {
    if (!p.is_active) return { label:"Inactive", cls:"badge-cancelled" };
    if (isExpired(p))    return { label:"Expired",  cls:"badge-no_show"  };
    if (isExhausted(p))  return { label:"Exhausted",cls:"badge-no_show"  };
    return { label:"Active", cls:"badge-active" };
  };

  return (
    <div>
      <Topbar title="Promos & Discounts" actions={
        <button className="btn btn-primary" onClick={()=>{setEditing(null);setShowForm(true);}}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Add Promo
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Promo Codes</div>
          <div className="page-subtitle">{(promos||[]).filter(p=>p.is_active).length} active promos</div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="filter-search" style={{flex:1,maxWidth:280}}>
              <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              <input placeholder="Search codes…" value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
          </div>
          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Code</th><th>Discount</th><th>Usage</th><th>Valid Until</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.length===0 ? (
                    <tr><td colSpan={6} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No promos found</td></tr>
                  ) : filtered.map(p=>{
                    const st = getStatus(p);
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{fontWeight:600,fontSize:14,letterSpacing:"0.05em",fontFamily:"monospace",color:"var(--deep)"}}>{p.code}</div>
                          {p.description && <div className="td-email">{p.description}</div>}
                        </td>
                        <td className="fw-500">
                          {p.type==="percent" ? `${p.discount}%` : `₱${Number(p.discount).toLocaleString()}`}
                        </td>
                        <td style={{fontSize:12}}>
                          {p.used_count} used{p.max_uses ? ` / ${p.max_uses}` : " / ∞"}
                        </td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{p.valid_until||"No expiry"}</td>
                        <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                        <td>
                          <div className="flex gap-8">
                            <button className="btn btn-outline btn-sm" onClick={()=>{setEditing(p);setShowForm(true);}}>Edit</button>
                            <button className="btn btn-outline btn-sm" onClick={()=>toggleActive(p)}>{p.is_active?"Disable":"Enable"}</button>
                            <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(p.id)}>Del</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <PromoForm initial={editing} saving={saving} onSave={handleSave} onCancel={()=>{setShowForm(false);setEditing(null);}}/>
      )}
    </div>
  );
}
