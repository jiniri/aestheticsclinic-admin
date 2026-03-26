import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function SendModal({ clients, onClose, onSend, sending }) {
  const [form, setForm] = useState({ user_id:"", type:"info", title:"", message:"" });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{maxWidth:460}}>
        <div className="modal-header">
          <div className="modal-title">Send Notification</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Recipient</label>
              <select className="form-select" value={form.user_id} onChange={e=>set("user_id",e.target.value)}>
                <option value="">All clients</option>
                {(clients||[]).map(c=><option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e=>set("type",e.target.value)}>
                <option value="info">Info</option>
                <option value="reminder">Reminder</option>
                <option value="promo">Promo</option>
                <option value="alert">Alert</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" value={form.title} onChange={e=>set("title",e.target.value)} placeholder="Notification title"/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Message *</label>
              <textarea className="form-textarea" rows={3} value={form.message} onChange={e=>set("message",e.target.value)} placeholder="Your message…"/>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={sending||!form.title||!form.message} onClick={()=>onSend(form)}>
            {sending?"Sending…":"Send Notification"}
          </button>
        </div>
      </div>
    </div>
  );
}

const TYPE_COLORS = { info:"badge-new", reminder:"badge-active", promo:"badge-vip", alert:"badge-cancelled" };

export default function NotificationsPage() {
  const [showModal, setShowModal] = useState(false);
  const [sending,   setSending]   = useState(false);
  const [filter,    setFilter]    = useState("all");

  const { data: notifications, loading, refetch } = useQuery(
    () => sbFetch(
      supabase.from("notifications")
        .select("*, profiles(name,email)")
        .order("created_at", { ascending:false })
    ), []
  );
  const { data: clients } = useQuery(
    () => sbFetch(supabase.from("profiles").select("id,name,email").eq("role","client").order("name")), []
  );

  const filtered = (notifications||[]).filter(n =>
    filter==="all" || n.type===filter
  );

  const handleSend = async (form) => {
    if (!isSupabaseReady) return;
    setSending(true);
    try {
      if (form.user_id) {
        await sbFetch(supabase.from("notifications").insert({
          user_id: form.user_id, type: form.type,
          title: form.title, message: form.message
        }));
      } else {
        const inserts = (clients||[]).map(c=>({
          user_id: c.id, type: form.type, title: form.title, message: form.message
        }));
        if (inserts.length) await sbFetch(supabase.from("notifications").insert(inserts));
      }
      setShowModal(false); refetch();
    } finally { setSending(false); }
  };

  const markRead = async (id) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("notifications").update({ is_read:true }).eq("id", id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("notifications").delete().eq("id", id));
    refetch();
  };

  const unread = (notifications||[]).filter(n=>!n.is_read).length;

  return (
    <div>
      <Topbar title="Notifications" actions={
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Send Notification
        </button>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Notifications</div>
          <div className="page-subtitle">{unread} unread · {(notifications||[]).length} total</div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-8" style={{marginBottom:16}}>
          {["all","info","reminder","promo","alert"].map(t=>(
            <button key={t} onClick={()=>setFilter(t)}
              style={{padding:"6px 14px",borderRadius:20,fontSize:12,fontWeight:500,cursor:"pointer",border:"1px solid",
                borderColor:filter===t?"var(--gold)":"var(--border-md)",
                background:filter===t?"var(--gold)":"white",
                color:filter===t?"white":"var(--text-2)",fontFamily:"Inter,sans-serif"}}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>

        <div className="card">
          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Recipient</th><th>Title</th><th>Type</th><th>Status</th><th>Date</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {filtered.length===0 ? (
                    <tr><td colSpan={6} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No notifications</td></tr>
                  ) : filtered.map(n=>(
                    <tr key={n.id} style={{opacity:n.is_read?0.7:1}}>
                      <td>
                        <div className="td-name">{n.profiles?.name||"—"}</div>
                        <div className="td-email">{n.profiles?.email}</div>
                      </td>
                      <td>
                        <div style={{fontWeight:n.is_read?400:600,fontSize:13}}>{n.title}</div>
                        <div style={{fontSize:12,color:"var(--text-3)",maxWidth:200,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.message}</div>
                      </td>
                      <td><span className={`badge ${TYPE_COLORS[n.type]||"badge-new"}`}>{n.type}</span></td>
                      <td><span className={`badge ${n.is_read?"badge-no_show":"badge-active"}`}>{n.is_read?"Read":"Unread"}</span></td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{new Date(n.created_at).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</td>
                      <td>
                        <div className="flex gap-8">
                          {!n.is_read && <button className="btn btn-outline btn-sm" onClick={()=>markRead(n.id)}>Mark Read</button>}
                          <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(n.id)}>Del</button>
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

      {showModal && (
        <SendModal clients={clients} sending={sending} onClose={()=>setShowModal(false)} onSend={handleSend}/>
      )}
    </div>
  );
}
