import { useState } from "react";
import Topbar from "../components/Topbar";
import { supabase } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

const DAYS   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SCHED_KEYS = ["schedule_sun","schedule_mon","schedule_tue","schedule_wed","schedule_thu","schedule_fri","schedule_sat"];

function getDaysInMonth(y, m) { return new Date(y, m+1, 0).getDate(); }
function getFirstDay(y, m)    { return new Date(y, m, 1).getDay(); }

function parseHours(val) {
  if (!val || val === "closed") return null;
  const [open, close] = val.split("-");
  const fmt = (t) => {
    const [h, mn] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12  = h % 12 || 12;
    return `${h12}:${String(mn).padStart(2,"0")} ${ampm}`;
  };
  return { open, close, label: `${fmt(open)} – ${fmt(close)}` };
}

export default function CalendarPage() {
  const today = new Date();
  const [year,     setYear]     = useState(today.getFullYear());
  const [month,    setMonth]    = useState(today.getMonth());
  const [selected, setSelected] = useState(null);

  const prevMonth = () => { if (month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1); };
  const nextMonth = () => { if (month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1); };
  const goToday   = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); setSelected(today.getDate()); };

  // ── Data fetching ──────────────────────────────────────
  const { data: settingsRows } = useQuery(
    () => sbFetch(supabase.from("clinic_settings").select("key,value").like("key","schedule_%")), []
  );
  const { data: bookings, loading } = useQuery(
    () => sbFetch(
      supabase.from("bookings")
        .select("id,client_name,service_name,date,time,status,total_price,notes,staff(name)")
        .order("date").order("time")
    ), []
  );
  const { data: breaks } = useQuery(
    () => sbFetch(supabase.from("breaks").select("start_date,end_date,reason,staff(name)")), []
  );

  // ── Build schedule map from DB ─────────────────────────
  const schedule = {};
  SCHED_KEYS.forEach((key, dow) => {
    const row = (settingsRows||[]).find(r => r.key === key);
    schedule[dow] = row ? parseHours(row.value) : undefined;
  });

  // ── Helpers ────────────────────────────────────────────
  const getDateStr = (d) =>
    `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

  const getBookingsForDay = (d) => {
    if (!d || !bookings) return [];
    return bookings.filter(b => b.date === getDateStr(d));
  };

  const getBlock = (d) => {
    if (!d || !breaks) return null;
    const ds = getDateStr(d);
    return breaks.find(b => ds >= b.start_date && ds <= b.end_date) || null;
  };

  const getDow    = (d) => new Date(getDateStr(d)+"T12:00:00").getDay();
  const isToday   = (d) => d && year===today.getFullYear() && month===today.getMonth() && d===today.getDate();
  const isClosed  = (d) => { if (!d) return false; const h = schedule[getDow(d)]; return h === null; };

  // ── Calendar grid cells ────────────────────────────────
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay    = getFirstDay(year, month);
  const calCells    = [];
  for (let i=0; i<firstDay; i++) calCells.push({ day:null, otherMonth:true });
  for (let d=1; d<=daysInMonth; d++) calCells.push({ day:d, otherMonth:false });
  while (calCells.length % 7 !== 0) calCells.push({ day:null, otherMonth:true });

  // ── Selected day info ──────────────────────────────────
  const selectedDayBkgs = selected ? getBookingsForDay(selected) : [];
  const selectedBlock   = selected ? getBlock(selected) : null;
  const selectedHours   = selected ? schedule[getDow(selected)] : undefined;

  // ── Monthly stats ──────────────────────────────────────
  const monthStr  = `${year}-${String(month+1).padStart(2,"0")}`;
  const monthBkgs = (bookings||[]).filter(b => (b.date||"").startsWith(monthStr));
  const monthRev  = monthBkgs
    .filter(b => b.status==="confirmed"||b.status==="completed")
    .reduce((s,b) => s+Number(b.total_price||0), 0);

  // ── Render ─────────────────────────────────────────────
  return (
    <div>
      <Topbar title="Booking Calendar" actions={
        <div className="flex gap-8">
          <button className="btn btn-outline btn-sm" onClick={prevMonth}>← Prev</button>
          <button className="btn btn-outline btn-sm" onClick={goToday}>Today</button>
          <button className="btn btn-outline btn-sm" onClick={nextMonth}>Next →</button>
        </div>
      }/>

      <div className="admin-content">

        {/* Monthly stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
          {[
            { label:"Total bookings", value: monthBkgs.length,                                               color:"var(--text-1)" },
            { label:"Confirmed",      value: monthBkgs.filter(b=>b.status==="confirmed").length,             color:"var(--green)"  },
            { label:"Pending",        value: monthBkgs.filter(b=>b.status==="pending").length,               color:"var(--amber)"  },
            { label:"Month revenue",  value: `$${monthRev.toLocaleString()}`,                                color:"var(--gold)"   },
          ].map(s=>(
            <div key={s.label} className="card" style={{padding:"14px 18px"}}>
              <div style={{fontSize:11,color:"var(--text-3)",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:4}}>{s.label}</div>
              <div style={{fontSize:22,fontWeight:600,color:s.color}}>{loading ? "…" : s.value}</div>
            </div>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:20,alignItems:"start"}}>

          {/* ── Calendar grid ── */}
          <div className="card">
            <div className="card-header">
              <div style={{flex:1,textAlign:"center"}}>
                <div className="card-title" style={{fontSize:16}}>{MONTHS[month]} {year}</div>
              </div>
            </div>

            <div style={{padding:"0 16px 16px"}}>
              {/* Day headers */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:4}}>
                {DAYS.map((d,i)=>{
                  const hrs = schedule[i];
                  const closed = hrs === null;
                  return (
                    <div key={d} style={{padding:"6px 4px",textAlign:"center"}}>
                      <div style={{fontSize:11,fontWeight:600,color:closed?"var(--red)":"var(--text-3)",textTransform:"uppercase",letterSpacing:"0.06em"}}>{d}</div>
                      <div style={{fontSize:9,marginTop:1,color:closed?"var(--red)":"var(--text-3)"}}>
                        {closed ? "Closed" : hrs ? hrs.open : "—"}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cells */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,background:"var(--border)",border:"1px solid var(--border)",borderRadius:"var(--radius)",overflow:"hidden"}}>
                {calCells.map((cell,i)=>{
                  const bkgs   = getBookingsForDay(cell.day);
                  const block  = getBlock(cell.day);
                  const closed = cell.day ? isClosed(cell.day) : false;
                  const todayC = isToday(cell.day);

                  let bg = "white";
                  if (cell.otherMonth) bg = "#FAFAFA";
                  else if (block)      bg = "#FFF5F5";
                  else if (closed)     bg = "#F9F9F9";

                  return (
                    <div key={i}
                      onClick={()=>cell.day && setSelected(cell.day===selected ? null : cell.day)}
                      style={{
                        background: bg,
                        minHeight: 88, padding: 5,
                        cursor: cell.day ? "pointer" : "default",
                        borderLeft: selected===cell.day ? "2px solid var(--gold)" : "2px solid transparent",
                        opacity: cell.otherMonth ? 0.35 : 1,
                      }}>
                      {cell.day && (
                        <>
                          <div style={{
                            fontSize:12, fontWeight:500, marginBottom:3,
                            ...(todayC ? {
                              background:"var(--gold)", color:"white",
                              width:22, height:22, borderRadius:"50%",
                              display:"flex", alignItems:"center", justifyContent:"center", fontSize:11
                            } : { color: closed||block ? "var(--text-3)" : "var(--text-2)" }),
                          }}>{cell.day}</div>

                          {block && (
                            <div style={{fontSize:9,background:"var(--red-bg)",color:"var(--red)",padding:"1px 4px",borderRadius:2,marginBottom:2,fontWeight:600}}>
                              BLOCKED
                            </div>
                          )}
                          {!block && closed && (
                            <div style={{fontSize:9,color:"var(--text-3)",fontStyle:"italic"}}>Closed</div>
                          )}
                          {!block && !closed && bkgs.slice(0,3).map(b=>(
                            <div key={b.id} style={{
                              fontSize:10, padding:"2px 5px", borderRadius:3, marginBottom:2,
                              whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                              background: b.status==="confirmed" ? "#EAF7F0"
                                        : b.status==="pending"   ? "#FEF9EE"
                                        : b.status==="completed" ? "#EBF5FB" : "#F5F5F5",
                              color:      b.status==="confirmed" ? "#1E8449"
                                        : b.status==="pending"   ? "#B7770D"
                                        : b.status==="completed" ? "#1A5276" : "#999",
                            }}>
                              {b.time?.slice(0,5)} {b.client_name?.split(" ")[0]}
                            </div>
                          ))}
                          {!block && !closed && bkgs.length > 3 && (
                            <div style={{fontSize:10,color:"var(--text-3)",padding:"0 5px"}}>+{bkgs.length-3} more</div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{padding:"10px 16px",borderTop:"1px solid var(--border)",display:"flex",gap:14,flexWrap:"wrap"}}>
              {[
                {bg:"#EAF7F0",label:"Confirmed"},
                {bg:"#FEF9EE",label:"Pending"},
                {bg:"#EBF5FB",label:"Completed"},
                {bg:"#FFF5F5",label:"Blocked"},
                {bg:"#F9F9F9",label:"Closed"},
              ].map(l=>(
                <div key={l.label} style={{display:"flex",alignItems:"center",gap:5}}>
                  <div style={{width:12,height:12,borderRadius:2,background:l.bg,border:"1px solid #E8E8E8",flexShrink:0}}/>
                  <span style={{fontSize:11,color:"var(--text-3)"}}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                {selected ? `${MONTHS[month]} ${selected}, ${year}` : "Select a date"}
              </div>
              {selected && <button className="card-action" onClick={()=>setSelected(null)}>Clear</button>}
            </div>
            <div className="card-body">
              {!selected ? (
                <div style={{textAlign:"center",padding:"30px 0",color:"var(--text-3)"}}>
                  <svg width="40" height="40" viewBox="0 0 48 48" fill="none" style={{margin:"0 auto 10px",display:"block",opacity:0.3}}>
                    <rect x="4" y="8" width="40" height="36" rx="4" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M16 4v8M32 4v8M4 20h40" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <div style={{fontSize:13,fontWeight:500}}>No date selected</div>
                  <div style={{fontSize:12,marginTop:4}}>Click a day to see appointments</div>
                </div>
              ) : (
                <>
                  {/* Hours/status banner */}
                  <div style={{
                    padding:"10px 12px", borderRadius:"var(--radius)", marginBottom:14,
                    background: selectedBlock ? "var(--red-bg)" : selectedHours ? "var(--green-bg)" : "var(--bg)",
                    border: `1px solid ${selectedBlock ? "#FADBD8" : selectedHours ? "#ABEBC6" : "var(--border)"}`,
                  }}>
                    <div style={{fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:3,
                      color: selectedBlock ? "var(--red)" : selectedHours ? "var(--green)" : "var(--text-3)"}}>
                      {selectedBlock ? "🚫 Blocked" : selectedHours ? "🕘 Clinic Hours" : "🔴 Clinic Closed"}
                    </div>
                    <div style={{fontSize:13,fontWeight:500,color:"var(--text-1)"}}>
                      {selectedBlock
                        ? (selectedBlock.reason || "No reason given")
                        : selectedHours
                        ? selectedHours.label
                        : "No appointments today"}
                    </div>
                    {selectedBlock?.staff?.name && (
                      <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>Staff: {selectedBlock.staff.name}</div>
                    )}
                  </div>

                  {/* Bookings */}
                  {selectedDayBkgs.length === 0 ? (
                    <div style={{textAlign:"center",padding:"20px 0",color:"var(--text-3)"}}>
                      <div style={{fontSize:13,fontWeight:500}}>No appointments</div>
                      <div style={{fontSize:12,marginTop:4}}>This day is free</div>
                    </div>
                  ) : (
                    <>
                      {selectedDayBkgs.map(b=>(
                        <div key={b.id} style={{padding:"11px 0",borderBottom:"1px solid var(--border)"}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                            <div style={{fontWeight:500,fontSize:13,color:"var(--text-1)"}}>{b.client_name}</div>
                            <span className={`badge badge-${b.status}`}>{b.status.replace("_"," ")}</span>
                          </div>
                          <div style={{fontSize:12,color:"var(--text-2)",marginBottom:3}}>{b.service_name}</div>
                          <div style={{fontSize:12,color:"var(--gold)",fontWeight:500}}>
                            {b.time} · ${Number(b.total_price||0).toLocaleString()}
                          </div>
                          {b.staff?.name && (
                            <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>Staff: {b.staff.name}</div>
                          )}
                          {b.notes && (
                            <div style={{fontSize:11,color:"var(--text-3)",marginTop:3,fontStyle:"italic"}}>{b.notes}</div>
                          )}
                        </div>
                      ))}
                      <div style={{marginTop:12,padding:"8px 12px",background:"var(--bg)",borderRadius:"var(--radius)",display:"flex",justifyContent:"space-between",fontSize:12}}>
                        <span style={{color:"var(--text-3)"}}>{selectedDayBkgs.length} appointment{selectedDayBkgs.length!==1?"s":""}</span>
                        <span style={{fontWeight:600,color:"var(--gold)"}}>
                          ${selectedDayBkgs.reduce((s,b)=>s+Number(b.total_price||0),0).toLocaleString()} total
                        </span>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Weekly schedule summary */}
        <div className="card" style={{marginTop:20}}>
          <div className="card-header">
            <div className="card-title">Weekly Clinic Schedule</div>
            <span style={{fontSize:12,color:"var(--text-3)"}}>Edit in Settings → Weekly Clinic Schedule</span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)"}}>
            {DAYS.map((day,i)=>{
              const hrs = schedule[i];
              const closed = hrs === null;
              return (
                <div key={day} style={{
                  padding:"14px 12px", textAlign:"center",
                  borderRight: i<6 ? "1px solid var(--border)" : "none",
                  background: closed ? "#FAFAFA" : "white",
                }}>
                  <div style={{fontSize:12,fontWeight:600,color:"var(--text-2)",marginBottom:6}}>{day}</div>
                  {hrs ? (
                    <>
                      <div style={{fontSize:11,color:"var(--green)",fontWeight:500}}>Open</div>
                      <div style={{fontSize:10,color:"var(--text-3)",marginTop:3,lineHeight:1.6}}>
                        {hrs.open}<br/>–<br/>{hrs.close}
                      </div>
                    </>
                  ) : closed ? (
                    <div style={{fontSize:11,color:"var(--red)",fontWeight:500}}>Closed</div>
                  ) : (
                    <div style={{fontSize:11,color:"var(--text-3)"}}>Not set</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
