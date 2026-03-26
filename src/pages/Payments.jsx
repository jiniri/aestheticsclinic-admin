import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function PaymentModal({ booking, onClose, onSave, saving }) {
  const [form, setForm] = useState({ amount: booking.total_price||"", method:"cash", notes:"", reference:"" });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{maxWidth:440}}>
        <div className="modal-header">
          <div className="modal-title">Record Payment</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{padding:"10px 14px",background:"var(--bg)",borderRadius:"var(--radius)",marginBottom:16}}>
            <div style={{fontSize:13,fontWeight:500}}>{booking.client_name}</div>
            <div style={{fontSize:12,color:"var(--text-3)"}}>{booking.service_name} · {booking.date}</div>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Amount (₱) *</label>
              <input className="form-input" type="number" value={form.amount} onChange={e=>set("amount",e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-select" value={form.method} onChange={e=>set("method",e.target.value)}>
                {["cash","gcash","maya","card","bank_transfer","others"].map(m=>(
                  <option key={m} value={m}>{m.replace("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Reference / Receipt No.</label>
              <input className="form-input" value={form.reference} onChange={e=>set("reference",e.target.value)} placeholder="Optional"/>
            </div>
            <div className="form-group" style={{gridColumn:"1/-1"}}>
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" rows={2} value={form.notes} onChange={e=>set("notes",e.target.value)} placeholder="Optional notes…"/>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving||!form.amount} onClick={()=>onSave(form)}>
            {saving?"Saving…":"Mark as Paid"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Payments() {
  const [search,     setSearch]     = useState("");
  const [statusFilter, setStatus]   = useState("all");
  const [showModal,  setShowModal]  = useState(null);
  const [saving,     setSaving]     = useState(false);

  const { data: payments, loading, refetch } = useQuery(
    () => sbFetch(
      supabase.from("payments")
        .select("*, bookings(client_name,service_name,date,total_price,status)")
        .order("created_at", { ascending:false })
    ), []
  );

  const { data: unpaid } = useQuery(
    () => sbFetch(
      supabase.from("bookings")
        .select("id,client_name,service_name,date,total_price,status")
        .in("status",["confirmed","completed"])
        .order("date", { ascending:false })
    ), []
  );

  const filtered = (payments||[]).filter(p => {
    const name = p.bookings?.client_name||"";
    const matchSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter==="all" || p.status===statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = (payments||[]).filter(p=>p.status==="paid").reduce((s,p)=>s+Number(p.amount),0);
  const pendingCount = (payments||[]).filter(p=>p.status==="pending").length;

  const handlePayment = async (form) => {
    if (!isSupabaseReady) return;
    setSaving(true);
    try {
      await sbFetch(supabase.from("payments").insert({
        booking_id: showModal.id,
        amount: parseFloat(form.amount),
        method: form.method,
        status: "paid",
        reference: form.reference,
        notes: form.notes,
        paid_at: new Date().toISOString(),
      }));
      setShowModal(null); refetch();
    } finally { setSaving(false); }
  };

  const METHOD_COLORS = { cash:"badge-active", gcash:"badge-new", maya:"badge-vip", card:"badge-confirmed", bank_transfer:"badge-pending", others:"badge-no_show" };

  return (
    <div>
      <Topbar title="Payments"/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Payment Management</div>
          <div className="page-subtitle">Track revenue and record payments</div>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{gridTemplateColumns:"repeat(3,1fr)"}}>
          <div className="stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">₱{totalRevenue.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Payments</div>
            <div className="stat-value">{pendingCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Transactions</div>
            <div className="stat-value">{(payments||[]).filter(p=>p.status==="paid").length}</div>
          </div>
        </div>

        {/* Unpaid bookings needing payment */}
        {(unpaid||[]).length > 0 && (
          <div className="card" style={{marginBottom:20}}>
            <div className="card-header">
              <div className="card-title">Bookings Needing Payment</div>
              <span style={{fontSize:12,color:"var(--amber)",fontWeight:500}}>{unpaid.length} pending</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Client</th><th>Service</th><th>Date</th><th>Amount</th><th>Action</th></tr></thead>
                <tbody>
                  {unpaid.map(b=>(
                    <tr key={b.id}>
                      <td className="td-name">{b.client_name}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{b.service_name}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{b.date}</td>
                      <td className="fw-500">₱{Number(b.total_price).toLocaleString()}</td>
                      <td><button className="btn btn-gold btn-sm" onClick={()=>setShowModal(b)}>Record Payment</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payment history */}
        <div className="card">
          <div className="card-header">
            <div className="filters">
              <div className="filter-search">
                <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search client…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              <select className="filter-select" value={statusFilter} onChange={e=>setStatus(e.target.value)}>
                <option value="all">All statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>
          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Client</th><th>Service</th><th>Amount</th><th>Method</th><th>Status</th><th>Date Paid</th><th>Ref</th></tr></thead>
                <tbody>
                  {filtered.length===0 ? (
                    <tr><td colSpan={7} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No payments found</td></tr>
                  ) : filtered.map(p=>(
                    <tr key={p.id}>
                      <td className="td-name">{p.bookings?.client_name||"—"}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{p.bookings?.service_name||"—"}</td>
                      <td className="fw-500">₱{Number(p.amount).toLocaleString()}</td>
                      <td><span className={`badge ${METHOD_COLORS[p.method]||"badge-new"}`}>{p.method}</span></td>
                      <td><span className={`badge ${p.status==="paid"?"badge-active":p.status==="refunded"?"badge-cancelled":"badge-pending"}`}>{p.status}</span></td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{p.paid_at?new Date(p.paid_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"—"}</td>
                      <td style={{fontSize:12,color:"var(--text-3)"}}>{p.reference||"—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <PaymentModal booking={showModal} saving={saving} onClose={()=>setShowModal(null)} onSave={handlePayment}/>
      )}
    </div>
  );
}
