import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

export default function Clients() {
  const [search,   setSearch]   = useState("");
  const [sortBy,   setSortBy]   = useState("name");
  const [selected, setSelected] = useState(null);

  const { data: profiles, loading } = useQuery(
    () => sbFetch(supabase.from("profiles").select("id,name,email,phone,role,created_at,avatar_url").eq("role","client").order("name")),
    []
  );
  const { data: allBookings } = useQuery(
    () => sbFetch(supabase.from("bookings").select("id,user_id,client_email,service_name,date,time,status,total_price").order("date",{ascending:false})),
    []
  );

  // Enrich profiles with booking stats
  const clients = (profiles||[]).map(p => {
    const bkgs = (allBookings||[]).filter(b => b.user_id===p.id || b.client_email===p.email);
    const total_spent = bkgs.filter(b=>b.status==="completed"||b.status==="confirmed").reduce((s,b)=>s+Number(b.total_price||0),0);
    const last_visit  = bkgs[0]?.date || null;
    const status = bkgs.length >= 5 ? "vip" : bkgs.length === 0 ? "new" : "active";
    return { ...p, bookings: bkgs.length, total_spent, last_visit, status, _bkgs: bkgs };
  });

  const filtered = clients
    .filter(c => {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || (c.email||"").toLowerCase().includes(q) || (c.phone||"").includes(q);
    })
    .sort((a,b) => {
      if (sortBy==="name")        return a.name.localeCompare(b.name);
      if (sortBy==="bookings")    return b.bookings - a.bookings;
      if (sortBy==="total_spent") return b.total_spent - a.total_spent;
      if (sortBy==="last_visit")  return (b.last_visit||"") > (a.last_visit||"") ? 1 : -1;
      return 0;
    });

  const vipCount    = clients.filter(c=>c.status==="vip").length;
  const activeCount = clients.filter(c=>c.status==="active").length;
  const newCount    = clients.filter(c=>c.status==="new").length;

  return (
    <div>
      <Topbar title="Client Management"/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">All Clients</div>
          <div className="page-subtitle">{clients.length} registered clients</div>
        </div>

        {/* Summary pills */}
        <div className="flex gap-8" style={{marginBottom:20,flexWrap:"wrap"}}>
          {[
            {label:"All",    count:clients.length,  color:"var(--text-2)",  bg:"var(--bg)"},
            {label:"Active", count:activeCount,      color:"var(--green)",   bg:"var(--green-bg)"},
            {label:"New",    count:newCount,          color:"var(--blue)",    bg:"var(--blue-bg)"},
            {label:"VIP",    count:vipCount,          color:"var(--purple)",  bg:"var(--purple-bg)"},
          ].map(s=>(
            <div key={s.label} style={{padding:"6px 14px",borderRadius:20,background:s.bg,color:s.color,fontSize:12,fontWeight:500,border:"1px solid transparent"}}>
              {s.label}: {s.count}
            </div>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:selected?"1fr 340px":"1fr",gap:20,alignItems:"start"}}>
          <div className="card">
            <div className="card-header">
              <div className="filters">
                <div className="filter-search">
                  <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                  <input placeholder="Search by name, email, or phone…" value={search} onChange={e=>setSearch(e.target.value)}/>
                </div>
                <select className="filter-select" value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                  <option value="name">Sort: Name</option>
                  <option value="bookings">Sort: Most bookings</option>
                  <option value="total_spent">Sort: Highest spend</option>
                  <option value="last_visit">Sort: Recent visit</option>
                </select>
              </div>
            </div>
            {loading ? (
              <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading clients…</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Client</th><th>Phone</th><th>Bookings</th><th>Total Spent</th><th>Last Visit</th><th>Status</th><th></th>
                  </tr></thead>
                  <tbody>
                    {filtered.length===0 ? (
                      <tr><td colSpan={7} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No clients found</td></tr>
                    ) : filtered.map(c=>(
                      <tr key={c.id} style={{cursor:"pointer"}} onClick={()=>setSelected(c===selected?null:c)}>
                        <td>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <div style={{width:32,height:32,borderRadius:"50%",background:"var(--gold)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:12,fontWeight:600,flexShrink:0}}>
                              {c.name[0]}
                            </div>
                            <div>
                              <div className="td-name">{c.name}</div>
                              <div className="td-email">{c.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{c.phone||"—"}</td>
                        <td className="fw-500">{c.bookings}</td>
                        <td className="fw-500">₱{c.total_spent.toLocaleString()}</td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{c.last_visit ? new Date(c.last_visit+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"}) : "—"}</td>
                        <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                        <td><button className="btn btn-outline btn-sm" onClick={e=>{e.stopPropagation();setSelected(c);}}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Client detail panel */}
          {selected && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">Client Profile</div>
                <button className="modal-close" onClick={()=>setSelected(null)}>✕</button>
              </div>
              <div className="card-body">
                <div style={{textAlign:"center",marginBottom:20}}>
                  <div style={{width:56,height:56,borderRadius:"50%",background:"var(--gold)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:20,fontWeight:600,margin:"0 auto 10px"}}>
                    {selected.name[0]}
                  </div>
                  <div style={{fontWeight:600,fontSize:16,color:"var(--text-1)"}}>{selected.name}</div>
                  <span className={`badge badge-${selected.status}`} style={{marginTop:6}}>{selected.status}</span>
                </div>
                {[
                  ["Email",      selected.email||"—"],
                  ["Phone",      selected.phone||"—"],
                  ["Joined",     selected.created_at ? new Date(selected.created_at).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}) : "—"],
                  ["Last visit", selected.last_visit ? new Date(selected.last_visit+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}) : "—"],
                ].map(([label,val])=>(
                  <div key={label} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
                    <span style={{fontSize:12,color:"var(--text-3)"}}>{label}</span>
                    <span style={{fontSize:13,color:"var(--text-1)",fontWeight:500,textAlign:"right",maxWidth:"60%"}}>{val}</span>
                  </div>
                ))}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:16}}>
                  <div style={{textAlign:"center",padding:"12px",background:"var(--bg)",borderRadius:"var(--radius)"}}>
                    <div style={{fontSize:20,fontWeight:600,color:"var(--gold)"}}>{selected.bookings}</div>
                    <div style={{fontSize:11,color:"var(--text-3)"}}>Total bookings</div>
                  </div>
                  <div style={{textAlign:"center",padding:"12px",background:"var(--bg)",borderRadius:"var(--radius)"}}>
                    <div style={{fontSize:20,fontWeight:600,color:"var(--gold)"}}>₱{selected.total_spent.toLocaleString()}</div>
                    <div style={{fontSize:11,color:"var(--text-3)"}}>Total spent</div>
                  </div>
                </div>
                {selected._bkgs?.length > 0 && (
                  <div style={{marginTop:16}}>
                    <div style={{fontSize:12,fontWeight:600,color:"var(--text-2)",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:10}}>Booking history</div>
                    {selected._bkgs.slice(0,6).map(b=>(
                      <div key={b.id} style={{padding:"8px 0",borderBottom:"1px solid var(--border)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div>
                          <div style={{fontSize:12,fontWeight:500,color:"var(--text-1)"}}>{b.service_name}</div>
                          <div style={{fontSize:11,color:"var(--text-3)"}}>{b.date} · {b.time}</div>
                        </div>
                        <span className={`badge badge-${b.status}`}>{b.status.replace("_"," ")}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
