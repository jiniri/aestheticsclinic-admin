import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

const ACTION_COLORS = {
  INSERT: "badge-active", UPDATE: "badge-new", DELETE: "badge-cancelled",
  LOGIN:  "badge-vip",   LOGOUT: "badge-no_show",
};

export default function AuditLog() {
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("all");
  const [expanded, setExpanded] = useState(null);

  const { data: logs, loading } = useQuery(
    () => sbFetch(
      supabase.from("audit_log")
        .select("*, profiles(name,email)")
        .order("created_at", { ascending: false })
        .limit(200)
    ), []
  );

  const filtered = (logs||[]).filter(l => {
    const name = l.profiles?.name||"System";
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) ||
      (l.table_name||"").toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase());
    const matchAction = action==="all" || l.action===action;
    return matchSearch && matchAction;
  });

  const actions = [...new Set((logs||[]).map(l=>l.action))];

  return (
    <div>
      <Topbar title="Audit Log"/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Audit Log</div>
          <div className="page-subtitle">Track all admin actions — last 200 entries</div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="filters">
              <div className="filter-search">
                <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search admin, table, action…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
              <select className="filter-select" value={action} onChange={e=>setAction(e.target.value)}>
                <option value="all">All actions</option>
                {actions.map(a=><option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Admin</th><th>Action</th><th>Table</th><th>Record ID</th><th>Date</th><th>Details</th>
                </tr></thead>
                <tbody>
                  {filtered.length===0 ? (
                    <tr><td colSpan={6} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No audit entries found</td></tr>
                  ) : filtered.map(l=>(
                    <>
                      <tr key={l.id}>
                        <td>
                          <div className="td-name">{l.profiles?.name||"System"}</div>
                          <div className="td-email">{l.profiles?.email}</div>
                        </td>
                        <td><span className={`badge ${ACTION_COLORS[l.action]||"badge-new"}`}>{l.action}</span></td>
                        <td style={{fontFamily:"monospace",fontSize:12,color:"var(--text-2)"}}>{l.table_name||"—"}</td>
                        <td style={{fontFamily:"monospace",fontSize:11,color:"var(--text-3)",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                          {l.record_id||"—"}
                        </td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>
                          {new Date(l.created_at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}
                        </td>
                        <td>
                          {(l.old_data||l.new_data) && (
                            <button className="btn btn-outline btn-sm" onClick={()=>setExpanded(expanded===l.id?null:l.id)}>
                              {expanded===l.id?"Hide":"View"}
                            </button>
                          )}
                        </td>
                      </tr>
                      {expanded===l.id && (
                        <tr key={l.id+"_exp"}>
                          <td colSpan={6} style={{background:"var(--bg)",padding:"12px 16px"}}>
                            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                              {l.old_data && (
                                <div>
                                  <div style={{fontSize:11,fontWeight:600,color:"var(--red)",marginBottom:4,textTransform:"uppercase",letterSpacing:"0.05em"}}>Before</div>
                                  <pre style={{fontSize:11,background:"white",padding:10,borderRadius:"var(--radius)",overflow:"auto",maxHeight:200,border:"1px solid var(--border)"}}>{JSON.stringify(l.old_data,null,2)}</pre>
                                </div>
                              )}
                              {l.new_data && (
                                <div>
                                  <div style={{fontSize:11,fontWeight:600,color:"var(--green)",marginBottom:4,textTransform:"uppercase",letterSpacing:"0.05em"}}>After</div>
                                  <pre style={{fontSize:11,background:"white",padding:10,borderRadius:"var(--radius)",overflow:"auto",maxHeight:200,border:"1px solid var(--border)"}}>{JSON.stringify(l.new_data,null,2)}</pre>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
