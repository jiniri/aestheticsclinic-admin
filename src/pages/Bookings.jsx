import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

const STATUS_OPTIONS = ["all","pending","confirmed","completed","cancelled","no_show"];

function BookingForm({ services, staff, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    client_name:"", client_email:"", client_phone:"",
    service_id:"", staff_id:"", date:"", time:"",
    notes:"", status:"pending", total_price:""
  });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleServiceChange = (id) => {
    const svc = (services||[]).find(s=>s.id===id);
    setForm(f=>({...f, service_id:id, service_name:svc?.name||"", total_price: svc?.price!=null ? svc.price : f.total_price }));
  };

  const activeServices = (services||[]).filter(s=>s.is_active);

  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onCancel()}>
      <div className="modal" style={{maxWidth:560}}>
        <div className="modal-header">
          <div className="modal-title">New Booking</div>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Client Name *</label>
              <input className="form-input" value={form.client_name} onChange={e=>set("client_name",e.target.value)} placeholder="Full name"/>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.client_email} onChange={e=>set("client_email",e.target.value)} placeholder="email@example.com"/>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.client_phone} onChange={e=>set("client_phone",e.target.value)} placeholder="+63 917…"/>
            </div>
            <div className="form-group">
              <label className="form-label">Service *</label>
              <select className="form-select" value={form.service_id} onChange={e=>handleServiceChange(e.target.value)}>
                <option value="">
                  {activeServices.length === 0 ? "No services found — check RLS policies" : "Select service…"}
                </option>
                {activeServices.map(s=>(
                  <option key={s.id} value={s.id}>
                    {s.name} — ${Number(s.price).toLocaleString()}
                  </option>
                ))}
              </select>
              {activeServices.length === 0 && services !== null && (
                <div style={{fontSize:11,color:"var(--red)",marginTop:4}}>
                  ⚠ Services not loading. Run fix_rls_policies.sql in Supabase SQL Editor.
                </div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Staff</label>
              <select className="form-select" value={form.staff_id} onChange={e=>set("staff_id",e.target.value)}>
                <option value="">Any available</option>
                {(staff||[]).filter(s=>s.is_active).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input className="form-input" type="date" value={form.date} onChange={e=>set("date",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Time *</label>
              <input className="form-input" type="time" value={form.time} onChange={e=>set("time",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Price (₱)</label>
              <input className="form-input" type="number" value={form.total_price} onChange={e=>set("total_price",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e=>set("status",e.target.value)}>
                {["pending","confirmed","completed","cancelled","no_show"].map(s=><option key={s} value={s}>{s.replace("_"," ")}</option>)}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" rows={2} value={form.notes} onChange={e=>set("notes",e.target.value)} placeholder="Optional notes…"/>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.client_name||!form.service_id||!form.date||!form.time} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Create Booking"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Bookings() {
  const [search,    setSearch]    = useState("");
  const [status,    setStatus]    = useState("all");
  const [selected,  setSelected]  = useState(null);
  const [showForm,  setShowForm]  = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const { data: bookings, loading, refetch } = useQuery(
    () => sbFetch(
      supabase.from("bookings")
        .select("*, services(name,price), staff(name)")
        .order("date", {ascending:false})
        .order("time", {ascending:false})
    ), []
  );
  const { data: services, error: servicesError } = useQuery(
    () => sbFetch(supabase.from("services").select("id,name,price,is_active").order("sort_order").order("name")), []
  );
  const { data: staff } = useQuery(
    () => sbFetch(supabase.from("staff").select("id,name").eq("is_active",true).order("name")), []
  );

  const filtered = (bookings||[]).filter(b => {
    const matchSearch = (b.client_name||"").toLowerCase().includes(search.toLowerCase()) ||
                        (b.service_name||b.services?.name||"").toLowerCase().includes(search.toLowerCase()) ||
                        (b.client_email||"").toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "all" || b.status === status;
    return matchSearch && matchStatus;
  });

  const updateStatus = async (id, newStatus) => {
    if (!isSupabaseReady) return;
    setUpdatingId(id);
    try {
      await sbFetch(supabase.from("bookings").update({ status: newStatus, updated_at: new Date().toISOString() }).eq("id", id));
      if (selected?.id === id) setSelected(prev=>({...prev, status: newStatus}));
      refetch();
    } finally { setUpdatingId(null); }
  };

  const handleCreate = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true);
    try {
      const svc = (services||[]).find(s=>s.id===form.service_id);
      await sbFetch(supabase.from("bookings").insert({
        client_name: form.client_name, client_email: form.client_email, client_phone: form.client_phone,
        service_id: form.service_id, service_name: svc?.name||"",
        staff_id: form.staff_id||null, date: form.date,
        time: form.time, notes: form.notes, status: form.status,
        total_price: parseFloat(form.total_price)||svc?.price||0,
      }));
      setShowForm(false); refetch();
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this booking?")) return;
    await sbFetch(supabase.from("bookings").delete().eq("id", id));
    setSelected(null); refetch();
  };

  const statusCounts = STATUS_OPTIONS.slice(1).reduce((acc,s)=>({...acc,[s]:(bookings||[]).filter(b=>b.status===s).length}),{});

  return (
    <div>
      <Topbar title="Bookings" actions={
        <button className="btn btn-primary" onClick={()=>setShowForm(true)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          New Booking
        </button>
      }/>

      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">All Bookings</div>
          <div className="page-subtitle">{(bookings||[]).length} total appointments</div>
        </div>

        {/* Summary pills */}
        <div className="flex gap-8" style={{marginBottom:20,flexWrap:"wrap"}}>
          {[
            {label:"Pending",   key:"pending",   color:"var(--amber)", bg:"var(--amber-bg)"},
            {label:"Confirmed", key:"confirmed", color:"var(--green)", bg:"var(--green-bg)"},
            {label:"Completed", key:"completed", color:"var(--blue)",  bg:"var(--blue-bg)"},
            {label:"Cancelled", key:"cancelled", color:"var(--red)",   bg:"var(--red-bg)"},
          ].map(s=>(
            <div key={s.key} style={{padding:"6px 14px",borderRadius:20,background:s.bg,color:s.color,fontSize:12,fontWeight:500}}>
              {s.label}: {statusCounts[s.key]||0}
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="filters">
              <div className="filter-search">
                <svg viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search client, service, email…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              <select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}>
                {STATUS_OPTIONS.map(s=><option key={s} value={s}>{s==="all"?"All statuses":s.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading bookings…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Client</th><th>Service</th><th>Staff</th><th>Date</th><th>Time</th>
                  <th>Price</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No bookings found</td></tr>
                  ) : filtered.map(b=>(
                    <tr key={b.id}>
                      <td>
                        <div className="td-name">{b.client_name}</div>
                        <div className="td-email">{b.client_email}</div>
                      </td>
                      <td style={{fontSize:12,color:"var(--text-2)"}}>{b.service_name||b.services?.name}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{b.staff?.name||"—"}</td>
                      <td style={{fontSize:12}}>{new Date(b.date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{b.time}</td>
                      <td className="fw-500">₱{Number(b.total_price||0).toLocaleString()}</td>
                      <td><span className={`badge badge-${b.status}`}>{b.status.replace("_"," ")}</span></td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn btn-outline btn-sm" onClick={()=>setSelected(b===selected?null:b)}>View</button>
                          {b.status==="pending" && (
                            <button className="btn btn-gold btn-sm" disabled={updatingId===b.id} onClick={()=>updateStatus(b.id,"confirmed")}>
                              Confirm
                            </button>
                          )}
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

      {/* Detail panel */}
      {selected && (
        <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setSelected(null)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Booking Details</div>
              <button className="modal-close" onClick={()=>setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                {[
                  ["Client",  selected.client_name],
                  ["Email",   selected.client_email||"—"],
                  ["Phone",   selected.client_phone||"—"],
                  ["Service", selected.service_name||selected.services?.name||"—"],
                  ["Staff",   selected.staff?.name||"—"],
                  ["Date",    new Date(selected.date+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"long",day:"numeric",year:"numeric"})],
                  ["Time",    selected.time],
                  ["Price",   `₱${Number(selected.total_price||0).toLocaleString()}`],
                  ["Status",  selected.status.replace("_"," ")],
                  ["Created", new Date(selected.created_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})],
                ].map(([label,val])=>(
                  <div key={label}>
                    <div style={{fontSize:11,fontWeight:600,color:"var(--text-3)",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:3}}>{label}</div>
                    <div style={{fontSize:13,color:"var(--text-1)"}}>{val}</div>
                  </div>
                ))}
              </div>
              {selected.notes && (
                <div style={{marginTop:16,padding:12,background:"var(--bg)",borderRadius:"var(--radius)"}}>
                  <div style={{fontSize:11,fontWeight:600,color:"var(--text-3)",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:4}}>Notes</div>
                  <div style={{fontSize:13,color:"var(--text-2)"}}>{selected.notes}</div>
                </div>
              )}
            </div>
            <div className="modal-footer" style={{flexWrap:"wrap",gap:8}}>
              <button className="btn btn-outline" onClick={()=>setSelected(null)}>Close</button>
              {selected.status==="pending" && (
                <button className="btn btn-gold" disabled={!!updatingId} onClick={()=>updateStatus(selected.id,"confirmed")}>✓ Confirm</button>
              )}
              {selected.status==="confirmed" && (
                <button className="btn btn-primary" disabled={!!updatingId} onClick={()=>updateStatus(selected.id,"completed")}>Mark Completed</button>
              )}
              {!["cancelled","completed","no_show"].includes(selected.status) && (
                <button className="btn btn-danger" disabled={!!updatingId} onClick={()=>updateStatus(selected.id,"cancelled")}>Cancel Booking</button>
              )}
              <button className="btn btn-danger" style={{marginLeft:"auto"}} onClick={()=>handleDelete(selected.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <BookingForm services={services} staff={staff} saving={saving} onSave={handleCreate} onCancel={()=>setShowForm(false)}/>
      )}
    </div>
  );
}
