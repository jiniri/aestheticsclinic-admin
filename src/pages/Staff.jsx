import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function AvatarCircle({ name, url, size=36 }) {
  if (url) return <img src={url} alt={name} style={{width:size,height:size,borderRadius:"50%",objectFit:"cover",flexShrink:0}}/>;
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:"var(--gold)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:size*0.38,fontWeight:600,flexShrink:0}}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

function StaffForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || { name:"", role:"", bio:"", avatar_url:"", is_active:true });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="card" style={{marginTop:20}}>
      <div className="card-header">
        <div className="card-title">{initial?.id ? "Edit Staff Member" : "Add Staff Member"}</div>
        <button className="modal-close" onClick={onCancel}>✕</button>
      </div>
      <div className="card-body">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" value={form.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Ana Reyes"/>
          </div>
          <div className="form-group">
            <label className="form-label">Role / Title *</label>
            <input className="form-input" value={form.role} onChange={e=>set("role",e.target.value)} placeholder="e.g. PMU Artist"/>
          </div>
          <div className="form-group" style={{gridColumn:"1/-1"}}>
            <label className="form-label">Bio</label>
            <textarea className="form-textarea" rows={3} value={form.bio||""} onChange={e=>set("bio",e.target.value)} placeholder="Short description…"/>
          </div>
          <div className="form-group">
            <label className="form-label">Avatar URL</label>
            <input className="form-input" value={form.avatar_url||""} onChange={e=>set("avatar_url",e.target.value)} placeholder="https://…"/>
          </div>
          <div className="form-group" style={{display:"flex",alignItems:"center",gap:10,paddingTop:22}}>
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={e=>set("is_active",e.target.checked)} style={{width:16,height:16,cursor:"pointer"}}/>
            <label htmlFor="is_active" style={{fontSize:13,color:"var(--text-2)",cursor:"pointer"}}>Active (visible for bookings)</label>
          </div>
        </div>
        <div style={{display:"flex",gap:8,marginTop:20}}>
          <button className="btn btn-primary" disabled={saving||!form.name||!form.role} onClick={()=>onSave(form)}>
            {saving ? "Saving…" : "Save Staff Member"}
          </button>
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function Staff() {
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [saving,   setSaving]   = useState(false);
  const [err,      setErr]      = useState("");
  const [selected, setSelected] = useState(null);
  const [search,   setSearch]   = useState("");

  const { data: staff, loading, refetch } = useQuery(
    () => sbFetch(supabase.from("staff").select("*, availability(*)").order("created_at")),
    []
  );

  const filtered = (staff||[]).filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true); setErr("");
    try {
      if (editing?.id) {
        await sbFetch(supabase.from("staff").update({
          name: form.name, role: form.role, bio: form.bio,
          avatar_url: form.avatar_url, is_active: form.is_active
        }).eq("id", editing.id));
      } else {
        await sbFetch(supabase.from("staff").insert({
          name: form.name, role: form.role, bio: form.bio,
          avatar_url: form.avatar_url, is_active: form.is_active
        }));
      }
      setShowForm(false); setEditing(null);
      refetch();
    } catch(e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  const toggleActive = async (s) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("staff").update({ is_active: !s.is_active }).eq("id", s.id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this staff member?")) return;
    await sbFetch(supabase.from("staff").delete().eq("id", id));
    setSelected(null); refetch();
  };

  const selectedAvail = selected?.availability || [];

  return (
    <div>
      <Topbar title="Staff Management" actions={
        <button className="btn btn-primary" onClick={()=>{setEditing(null);setShowForm(true);}}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Add Staff
        </button>
      }/>

      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Staff Members</div>
          <div className="page-subtitle">{(staff||[]).length} team members · {(staff||[]).filter(s=>s.is_active).length} active</div>
        </div>

        {err && <div style={{background:"var(--red-bg)",color:"var(--red)",padding:"10px 16px",borderRadius:"var(--radius)",marginBottom:16,fontSize:13}}>{err}</div>}

        {showForm && (
          <StaffForm
            initial={editing}
            saving={saving}
            onSave={handleSave}
            onCancel={()=>{setShowForm(false);setEditing(null);}}
          />
        )}

        <div style={{display:"grid",gridTemplateColumns:selected?"1fr 320px":"1fr",gap:20,alignItems:"start",marginTop:20}}>
          <div className="card">
            <div className="card-header">
              <div className="filter-search" style={{flex:1,maxWidth:280}}>
                <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search staff…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
            </div>
            {loading ? (
              <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Name</th><th>Role</th><th>Availability</th><th>Status</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={5} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No staff found</td></tr>
                    ) : filtered.map(s=>(
                      <tr key={s.id} style={{cursor:"pointer"}} onClick={()=>setSelected(s===selected?null:s)}>
                        <td>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <AvatarCircle name={s.name} url={s.avatar_url}/>
                            <div>
                              <div className="td-name">{s.name}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{s.role}</td>
                        <td style={{fontSize:12}}>
                          {(s.availability||[]).length > 0
                            ? (s.availability||[]).sort((a,b)=>a.day_of_week-b.day_of_week).map(a=>DAYS[a.day_of_week]).join(", ")
                            : <span style={{color:"var(--text-3)"}}>Not set</span>
                          }
                        </td>
                        <td>
                          <span className={`badge ${s.is_active?"badge-active":"badge-cancelled"}`}>
                            {s.is_active?"Active":"Inactive"}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-8" onClick={e=>e.stopPropagation()}>
                            <button className="btn btn-outline btn-sm" onClick={()=>{setEditing(s);setShowForm(true);}}>Edit</button>
                            <button className="btn btn-outline btn-sm" onClick={()=>toggleActive(s)}>
                              {s.is_active?"Deactivate":"Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selected && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">Staff Profile</div>
                <button className="modal-close" onClick={()=>setSelected(null)}>✕</button>
              </div>
              <div className="card-body">
                <div style={{textAlign:"center",marginBottom:20}}>
                  <AvatarCircle name={selected.name} url={selected.avatar_url} size={56}/>
                  <div style={{fontWeight:600,fontSize:16,marginTop:10}}>{selected.name}</div>
                  <div style={{fontSize:12,color:"var(--text-3)",marginTop:2}}>{selected.role}</div>
                  <span className={`badge ${selected.is_active?"badge-active":"badge-cancelled"}`} style={{marginTop:8}}>
                    {selected.is_active?"Active":"Inactive"}
                  </span>
                </div>
                {selected.bio && (
                  <p style={{fontSize:13,color:"var(--text-2)",lineHeight:1.6,marginBottom:16}}>{selected.bio}</p>
                )}
                <div style={{fontSize:12,fontWeight:600,color:"var(--text-2)",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:8}}>Weekly Availability</div>
                {selectedAvail.length === 0 ? (
                  <p style={{fontSize:13,color:"var(--text-3)"}}>No availability set.</p>
                ) : (
                  selectedAvail.sort((a,b)=>a.day_of_week-b.day_of_week).map(a=>(
                    <div key={a.id} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--border)",fontSize:13}}>
                      <span style={{color:"var(--text-2)"}}>{DAYS[a.day_of_week]}</span>
                      <span style={{color:"var(--text-1)",fontWeight:500}}>{a.start_time} – {a.end_time}</span>
                    </div>
                  ))
                )}
                <div style={{display:"flex",gap:8,marginTop:16}}>
                  <button className="btn btn-outline" style={{flex:1}} onClick={()=>{setEditing(selected);setShowForm(true);}}>Edit Profile</button>
                  <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(selected.id)}>Delete</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
