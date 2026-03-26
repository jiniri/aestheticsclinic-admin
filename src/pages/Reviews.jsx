import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase, isSupabaseReady } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

function Stars({ rating }) {
  return (
    <div style={{display:"flex",gap:2}}>
      {[1,2,3,4,5].map(i=>(
        <svg key={i} width="14" height="14" viewBox="0 0 14 14" fill={i<=rating?"#C9A96E":"#E0E0E0"}>
          <path d="M7 1l1.6 3.5H12l-2.9 2.4 1.1 3.8L7 8.5 3.8 10.7l1.1-3.8L2 4.5h3.4z"/>
        </svg>
      ))}
    </div>
  );
}

export default function Reviews() {
  const [filter,   setFilter]   = useState("all");
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState(null);

  const { data: reviews, loading, refetch } = useQuery(
    () => sbFetch(
      supabase.from("reviews")
        .select("*, profiles(name,email), bookings(service_name,date)")
        .order("created_at", { ascending: false })
    ), []
  );

  const filtered = (reviews||[]).filter(r => {
    const name = r.profiles?.name||"";
    const comment = r.comment||"";
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) || comment.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter==="all"
      || (filter==="visible" && r.is_visible)
      || (filter==="hidden"  && !r.is_visible)
      || (filter==="5star"   && r.rating===5)
      || (filter==="negative"&& r.rating<=2);
    return matchSearch && matchFilter;
  });

  const avgRating = reviews?.length
    ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1)
    : "—";

  const toggleVisible = async (r) => {
    if (!isSupabaseReady) return;
    await sbFetch(supabase.from("reviews").update({ is_visible: !r.is_visible }).eq("id", r.id));
    refetch();
  };

  const handleDelete = async (id) => {
    if (!isSupabaseReady || !window.confirm("Delete this review?")) return;
    await sbFetch(supabase.from("reviews").delete().eq("id", id));
    setSelected(null); refetch();
  };

  return (
    <div>
      <Topbar title="Reviews & Ratings"/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Client Reviews</div>
          <div className="page-subtitle">{(reviews||[]).length} reviews · avg rating {avgRating} ★</div>
        </div>

        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:20}}>
          {[1,2,3,4,5].map(star=>{
            const count = (reviews||[]).filter(r=>r.rating===star).length;
            const pct   = reviews?.length ? Math.round(count/reviews.length*100) : 0;
            return (
              <div key={star} className="card" style={{padding:14,textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:600,color:"var(--gold)"}}>{star}★</div>
                <div style={{fontSize:18,fontWeight:600,marginTop:4}}>{count}</div>
                <div style={{fontSize:11,color:"var(--text-3)"}}>{pct}%</div>
              </div>
            );
          })}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-8" style={{marginBottom:16,flexWrap:"wrap"}}>
          {[
            {k:"all",     label:"All"},
            {k:"visible", label:"Visible"},
            {k:"hidden",  label:"Hidden"},
            {k:"5star",   label:"5 Stars"},
            {k:"negative",label:"Negative (≤2)"},
          ].map(f=>(
            <button key={f.k} onClick={()=>setFilter(f.k)}
              style={{padding:"6px 14px",borderRadius:20,fontSize:12,fontWeight:500,cursor:"pointer",border:"1px solid",
                borderColor:filter===f.k?"var(--gold)":"var(--border-md)",
                background:filter===f.k?"var(--gold)":"white",
                color:filter===f.k?"white":"var(--text-2)",fontFamily:"Inter,sans-serif"}}>
              {f.label}
            </button>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:selected?"1fr 320px":"1fr",gap:20,alignItems:"start"}}>
          <div className="card">
            <div className="card-header">
              <div className="filter-search" style={{flex:1,maxWidth:300}}>
                <svg viewBox="0 0 14 14" fill="none" width="14" height="14"><circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <input placeholder="Search by client or comment…" value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
            </div>
            {loading ? (
              <div style={{padding:40,textAlign:"center",color:"var(--text-3)"}}>Loading…</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Client</th><th>Rating</th><th>Service</th><th>Date</th><th>Status</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {filtered.length===0 ? (
                      <tr><td colSpan={6} style={{textAlign:"center",padding:40,color:"var(--text-3)"}}>No reviews found</td></tr>
                    ) : filtered.map(r=>(
                      <tr key={r.id} style={{cursor:"pointer"}} onClick={()=>setSelected(r===selected?null:r)}>
                        <td>
                          <div className="td-name">{r.profiles?.name||"Unknown"}</div>
                          <div className="td-email">{r.profiles?.email}</div>
                        </td>
                        <td><Stars rating={r.rating}/></td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{r.bookings?.service_name||"—"}</td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{new Date(r.created_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</td>
                        <td><span className={`badge ${r.is_visible?"badge-active":"badge-cancelled"}`}>{r.is_visible?"Visible":"Hidden"}</span></td>
                        <td onClick={e=>e.stopPropagation()}>
                          <div className="flex gap-8">
                            <button className="btn btn-outline btn-sm" onClick={()=>toggleVisible(r)}>{r.is_visible?"Hide":"Show"}</button>
                            <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(r.id)}>Del</button>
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
                <div className="card-title">Review Detail</div>
                <button className="modal-close" onClick={()=>setSelected(null)}>✕</button>
              </div>
              <div className="card-body">
                <div style={{textAlign:"center",marginBottom:16}}>
                  <div style={{width:44,height:44,borderRadius:"50%",background:"var(--gold)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:16,fontWeight:600,margin:"0 auto 8px"}}>
                    {selected.profiles?.name?.[0]||"?"}
                  </div>
                  <div style={{fontWeight:600,fontSize:15}}>{selected.profiles?.name||"Unknown"}</div>
                  <div style={{fontSize:12,color:"var(--text-3)"}}>{selected.profiles?.email}</div>
                  <div style={{marginTop:8}}><Stars rating={selected.rating}/></div>
                </div>
                {[
                  ["Service", selected.bookings?.service_name||"—"],
                  ["Date",    new Date(selected.created_at).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})],
                  ["Status",  selected.is_visible?"Visible":"Hidden"],
                ].map(([label,val])=>(
                  <div key={label} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
                    <span style={{fontSize:12,color:"var(--text-3)"}}>{label}</span>
                    <span style={{fontSize:13,fontWeight:500}}>{val}</span>
                  </div>
                ))}
                {selected.comment && (
                  <div style={{marginTop:16,padding:12,background:"var(--bg)",borderRadius:"var(--radius)"}}>
                    <div style={{fontSize:11,fontWeight:600,color:"var(--text-3)",textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:6}}>Comment</div>
                    <p style={{fontSize:13,color:"var(--text-2)",lineHeight:1.6}}>{selected.comment}</p>
                  </div>
                )}
                <div style={{display:"flex",gap:8,marginTop:16}}>
                  <button className="btn btn-outline" style={{flex:1}} onClick={()=>toggleVisible(selected)}>
                    {selected.is_visible?"Hide Review":"Show Review"}
                  </button>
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
