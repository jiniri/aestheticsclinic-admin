import { useNavigate } from "react-router-dom";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import Topbar from "../components/Topbar";
import { supabase } from "../lib/supabase";
import { useQuery, sbFetch } from "../lib/useSupabase";

const COLORS = ["#C9A96E","#3D2B23","#8E44AD","#27AE60","#2980B9","#E74C3C"];

function StatCard({ label, value, sub, subColor, iconBg, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: iconBg }}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? "—"}</div>
      {sub && <div style={{ fontSize:12, color: subColor||"var(--text-3)", marginTop:4 }}>{sub}</div>}
    </div>
  );
}

function ActivityIcon({ type }) {
  const map = {
    booking:   { bg:"#EBF5FB", color:"#2980B9",  symbol:"+" },
    cancelled: { bg:"#FDEDEC", color:"#E74C3C",  symbol:"✕" },
    client:    { bg:"#EAF7F0", color:"#27AE60",  symbol:"★" },
    completed: { bg:"#F5EEF8", color:"#8E44AD",  symbol:"✓" },
    review:    { bg:"#FEF9EE", color:"#F39C12",  symbol:"★" },
  };
  const s = map[type] || map.booking;
  return (
    <div style={{ width:32,height:32,borderRadius:"50%",background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",color:s.color,fontSize:13,fontWeight:600,flexShrink:0 }}>
      {s.symbol}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];
  const thisMonth = today.slice(0,7);

  const { data: bookings } = useQuery(
    () => sbFetch(supabase.from("bookings").select("id,date,status,total_price,client_name,service_name,time,created_at").order("created_at",{ascending:false})),
    []
  );
  const { data: clients } = useQuery(
    () => sbFetch(supabase.from("profiles").select("id,created_at").eq("role","client")), []
  );
  const { data: reviews } = useQuery(
    () => sbFetch(supabase.from("reviews").select("rating,created_at")), []
  );

  const todayBookings   = (bookings||[]).filter(b => b.date === today);
  const monthBookings   = (bookings||[]).filter(b => (b.date||"").startsWith(thisMonth));
  const pendingCount    = (bookings||[]).filter(b => b.status === "pending").length;
  const newClientsMonth = (clients||[]).filter(c => (c.created_at||"").startsWith(thisMonth)).length;
  const monthRevenue    = monthBookings
    .filter(b => b.status==="completed"||b.status==="confirmed")
    .reduce((s,b) => s + Number(b.total_price||0), 0);
  const avgRating = reviews?.length
    ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : null;

  // Revenue chart — last 6 months
  const revenueByMonth = {};
  (bookings||[]).filter(b=>b.status==="completed"||b.status==="confirmed").forEach(b=>{
    if (!b.date) return;
    const key = b.date.slice(0,7);
    revenueByMonth[key] = (revenueByMonth[key]||0) + Number(b.total_price||0);
  });
  const revenueChart = Object.entries(revenueByMonth)
    .sort(([a],[b])=>a.localeCompare(b)).slice(-6)
    .map(([m,revenue])=>({ month: new Date(m+"-01").toLocaleDateString("en-US",{month:"short"}), revenue }));

  // Bookings by service (pie)
  const svcCount = {};
  (bookings||[]).forEach(b=>{ if(b.service_name) svcCount[b.service_name]=(svcCount[b.service_name]||0)+1; });
  const svcChart = Object.entries(svcCount).sort(([,a],[,b])=>b-a).slice(0,6).map(([name,value])=>({name,value}));

  // Recent activity from latest bookings
  const recentActivity = (bookings||[]).slice(0,6).map(b=>({
    id: b.id,
    type: b.status==="cancelled"?"cancelled":b.status==="completed"?"completed":"booking",
    message: b.status==="cancelled"
      ? `Booking cancelled — ${b.client_name} (${b.service_name})`
      : b.status==="completed"
      ? `Appointment completed — ${b.client_name} (${b.service_name})`
      : `Booking from ${b.client_name} — ${b.service_name}`,
    time: new Date(b.created_at).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),
  }));

  const dateLabel = new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"});

  return (
    <div>
      <Topbar title="Dashboard" actions={
        <span style={{fontSize:12,color:"var(--text-3)"}}>{dateLabel}</span>
      }/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Good morning, Admin 👋</div>
          <div className="page-subtitle">Here's what's happening at Lumière today</div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <StatCard label="Bookings today"    value={todayBookings.length}            sub={`${todayBookings.filter(b=>b.status==="confirmed").length} confirmed`} subColor="var(--green)" iconBg="#EBF5FB" icon={<CalIcon/>}/>
          <StatCard label="Revenue this month" value={`₱${monthRevenue.toLocaleString()}`} sub={`${monthBookings.length} bookings`} iconBg="#EAF7F0" icon={<DollarIcon/>}/>
          <StatCard label="Pending bookings"  value={pendingCount}                    sub="needs attention" subColor={pendingCount>0?"var(--amber)":"var(--text-3)"} iconBg="#FEF9EE" icon={<ClockIcon/>}/>
          <StatCard label="Avg rating"        value={avgRating ? `${avgRating} ★` : "—"} sub={`${reviews?.length||0} reviews`} iconBg="#F5EEF8" icon={<StarIcon/>}/>
        </div>

        {/* Charts row */}
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Monthly Revenue</div>
              <button className="card-action" onClick={()=>navigate("/analytics")}>View analytics →</button>
            </div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A96E" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#C9A96E" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0"/>
                  <XAxis dataKey="month" tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false} tickFormatter={v=>`₱${(v/1000).toFixed(0)}k`}/>
                  <Tooltip formatter={v=>[`₱${Number(v).toLocaleString()}`,"Revenue"]} contentStyle={{fontSize:12,borderRadius:8}}/>
                  <Area type="monotone" dataKey="revenue" stroke="#C9A96E" strokeWidth={2} fill="url(#revGrad)"/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Services breakdown</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={svcChart} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {svcChart.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                  <Tooltip formatter={(v,n)=>[`${v} bookings`,n]} contentStyle={{fontSize:12,borderRadius:8}}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Today's appointments</div>
              <button className="card-action" onClick={()=>navigate("/bookings")}>View all →</button>
            </div>
            {todayBookings.length === 0 ? (
              <div style={{padding:32,textAlign:"center",color:"var(--text-3)",fontSize:13}}>No appointments today</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Client</th><th>Service</th><th>Time</th><th>Status</th></tr></thead>
                  <tbody>
                    {todayBookings.map(b=>(
                      <tr key={b.id}>
                        <td className="td-name">{b.client_name}</td>
                        <td style={{fontSize:12,color:"var(--text-2)"}}>{b.service_name}</td>
                        <td style={{fontSize:12,color:"var(--text-3)"}}>{b.time}</td>
                        <td><span className={`badge badge-${b.status}`}>{b.status.replace("_"," ")}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Recent activity</div></div>
            <div className="card-body">
              {recentActivity.length===0 ? (
                <div style={{textAlign:"center",color:"var(--text-3)",fontSize:13}}>No recent activity</div>
              ) : (
                <div style={{display:"flex",flexDirection:"column",gap:14}}>
                  {recentActivity.map(a=>(
                    <div key={a.id} style={{display:"flex",alignItems:"flex-start",gap:12}}>
                      <ActivityIcon type={a.type}/>
                      <div>
                        <div style={{fontSize:13,color:"var(--text-1)",lineHeight:1.4}}>{a.message}</div>
                        <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalIcon()    { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="2" width="16" height="15" rx="2" stroke="#2980B9" strokeWidth="1.4"/><path d="M5 1v2M13 1v2M1 7h16" stroke="#2980B9" strokeWidth="1.4" strokeLinecap="round"/></svg> }
function DollarIcon() { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1v16M12.5 5H7a2.5 2.5 0 000 5h4a2.5 2.5 0 010 5H5.5" stroke="#27AE60" strokeWidth="1.4" strokeLinecap="round"/></svg> }
function ClockIcon()  { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" stroke="#F39C12" strokeWidth="1.4"/><path d="M9 5v4l3 2" stroke="#F39C12" strokeWidth="1.4" strokeLinecap="round"/></svg> }
function StarIcon()   { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1l2.1 5H17l-4.5 3.4 1.7 5.6L9 11.5l-4.2 3.5 1.7-5.6L2 6h5.9z" stroke="#8E44AD" strokeWidth="1.4" strokeLinejoin="round"/></svg> }
