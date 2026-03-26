import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function BreakForm({ staff, onSave, onCancel, saving }) {
  const [form, setForm] = useState({ staff_id:"", start_date:"", end_date:"", reason:"" });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="modal" style={{maxWidth:420}}>
        <div className="modal-header">
          <div className="modal-title">Block Dates</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Staff Member (optional)</label>
              <select className="form-select" value={form.staff_id} onChange={e=>set("staff_id",e.target.value)}>
                <option value="">All staff / Clinic-wide</option>
                {(staff||[]).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input className="form-input" type="date" value={form.start_date} onChange={e=>set("start_date",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input className="form-input" type="date" value={form.end_date} onChange={e=>set("end_date",e.target.value)}/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Reason</label>
              <input className="form-input" value={form.reason} onChange={e=>set("reason",e.target.value)} placeholder="e.g. Holiday, Training, Vacation…"/>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.start_date||!form.end_date} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Block Dates"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BlockedSlots() {
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);

  const { data: breaks, loading, refetch } = useQuery(
    () => sbFetch(supabase.from("breaks").select("*, staff(name)").order("start_date")), []
  );
  const { data: staff } = useQuery(
    () => sbFetch(supabase.from("staff").select("id,name").eq("is_active",true).order("name")), []
  );

  const today = new Date().toISOString().split("T")[0];
  const upcoming = (breaks||[]).filter(b => b.end_date >= today);
  const past     = (breaks||[]).filter(b => b.end_date < today);

  const handleSave = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true);
    try {
      await sbFetch(supabase.from("breaks").insert({
        staff_id: form.staff_id||null,
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason
      }));
      setShowForm(false); refetch();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Remove this block?")) return;
    await sbFetch(supabase.from("breaks").delete().eq("id", id));
    refetch();
  };

  const BreakTable = ({ data, title }) => (
    <div className="card" style={{marginBottom:20}}>
      <div className="card-header">
        <div className="card-title">{title}</div>
        <span style={{fontSize:12,color:"var(--text-3)"}}>{data.length} entries</span>
      </div>
      {data.length===0 ? (
        <div style={{padding:32,textAlign:"center",color:"var(--text-3)",fontSize:13}}>None found</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Staff</th><th>Start</th><th>End</th><th>Reason</th><th>Action</th></tr></thead>
            <tbody>
              {data.map(b=>(
                <tr key={b.id}>
                  <td className="td-name">{b.staff?.name||"All Staff (Clinic-wide)"}</td>
                  <td style={{fontSize:12}}>{new Date(b.start_date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td>
                  <td style={{fontSize:12}}>{new Date(b.end_date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td>
                  <td style={{fontSize:12,color:"var(--text-3)"}}>{b.reason||"—"}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={()=>handleDelete(b.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div>
      <Topbar title="Blocked Slots" actions={
        <button className="btn btn-primary" onClick={()=>setShowForm(true)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Block Dates
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Blocked Dates & Breaks</div>
          <div className="page-subtitle">Manage holidays, vacations, and staff leaves</div>
        </div>
        {loading ? (
          <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
        ) : (
          <>
            <BreakTable data={upcoming} title="Upcoming & Current Blocks"/>
            <BreakTable data={past} title="Past Blocks"/>
          </>
        )}
      </div>

      {showForm && (
        <BreakForm staff={staff} saving={saving} onSave={handleSave} onCancel={()=>setShowForm(false)}/>
      )}
    </div>
  );
}
