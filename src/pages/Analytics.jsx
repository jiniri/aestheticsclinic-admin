import { useQuery, sbFetch } from "../lib/useSupabase";
import { supabase } from "../lib/supabase";
import Topbar from "../components/Topbar";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const COLORS = ["#C9A96E","#3D2B23","#8E44AD","#27AE60","#2980B9","#E74C3C","#F39C12"];

export default function Analytics() {
  const { data: bookings, loading } = useQuery(
    () => sbFetch(supabase.from("bookings").select("id,date,total_price,status,service_name,staff_id,staff(name)").order("date")),
    []
  );
  const { data: reviews } = useQuery(
    () => sbFetch(supabase.from("reviews").select("rating,created_at")), []
  );
  const { data: clients } = useQuery(
    () => sbFetch(supabase.from("profiles").select("id,created_at").eq("role","client")), []
  );

  if (loading) return (
    <div><Topbar title="Analytics"/>
    <div style={{padding:60,textAlign:"center",color:"var(--text-3)"}}>Loading analytics…</div></div>
  );

  const completed = (bookings||[]).filter(b => b.status==="completed" || b.status==="confirmed");

  // Revenue by month
  const revenueByMonth = {};
  completed.forEach(b => {
    if (!b.date) return;
    const key = b.date.slice(0,7); // YYYY-MM
    revenueByMonth[key] = (revenueByMonth[key]||0) + Number(b.total_price||0);
  });
  const revenueChart = Object.entries(revenueByMonth)
    .sort(([a],[b])=>a.localeCompare(b))
    .slice(-6)
    .map(([month,revenue]) => ({
      month: new Date(month+"-01").toLocaleDateString("en-US",{month:"short",year:"2-digit"}),
      revenue
    }));

  // Bookings by status
  const statusCount = {};
  (bookings||[]).forEach(b => { statusCount[b.status] = (statusCount[b.status]||0)+1; });
  const statusChart = Object.entries(statusCount).map(([name,value])=>({name,value}));

  // Top services
  const serviceCount = {};
  (bookings||[]).forEach(b => {
    if (b.service_name) serviceCount[b.service_name] = (serviceCount[b.service_name]||0)+1;
  });
  const topServices = Object.entries(serviceCount)
    .sort(([,a],[,b])=>b-a).slice(0,6)
    .map(([name,value])=>({name,value}));

  // New clients by month
  const clientsByMonth = {};
  (clients||[]).forEach(c => {
    if (!c.created_at) return;
    const key = c.created_at.slice(0,7);
    clientsByMonth[key] = (clientsByMonth[key]||0)+1;
  });
  const clientChart = Object.entries(clientsByMonth)
    .sort(([a],[b])=>a.localeCompare(b))
    .slice(-6)
    .map(([month,count])=>({
      month: new Date(month+"-01").toLocaleDateString("en-US",{month:"short",year:"2-digit"}),
      count
    }));

  const avgRating = reviews?.length
    ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : "—";
  const totalRevenue = completed.reduce((s,b)=>s+Number(b.total_price||0),0);

  return (
    <div>
      <Topbar title="Analytics & Reports"/>
      <div className="admin-content">
        <div className="page-header">
          <div className="page-title">Analytics Overview</div>
          <div className="page-subtitle">Performance metrics and trends</div>
        </div>

        {/* KPI row */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{(bookings||[]).length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">₱{totalRevenue.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Clients</div>
            <div className="stat-value">{(clients||[]).length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Rating</div>
            <div className="stat-value">{avgRating} ★</div>
          </div>
        </div>

        {/* Revenue + Clients charts */}
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
          <div className="card">
            <div className="card-header"><div className="card-title">Revenue (last 6 months)</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenueChart}>
                  <defs>
                    <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A96E" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#C9A96E" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0"/>
                  <XAxis dataKey="month" tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false} tickFormatter={v=>`₱${(v/1000).toFixed(0)}k`}/>
                  <Tooltip formatter={v=>[`₱${Number(v).toLocaleString()}`,"Revenue"]} contentStyle={{fontSize:12,borderRadius:8}}/>
                  <Area type="monotone" dataKey="revenue" stroke="#C9A96E" strokeWidth={2} fill="url(#revGrad2)"/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">Booking Status</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={statusChart} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={2}>
                    {statusChart.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                  </Pie>
                  <Tooltip formatter={(v,n)=>[v+" bookings",n]} contentStyle={{fontSize:12,borderRadius:8}}/>
                  <Legend iconSize={10} wrapperStyle={{fontSize:11}}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Top services + new clients */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div className="card">
            <div className="card-header"><div className="card-title">Top Services by Bookings</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topServices} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" horizontal={false}/>
                  <XAxis type="number" tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false}/>
                  <YAxis type="category" dataKey="name" tick={{fontSize:11,fill:"#666"}} axisLine={false} tickLine={false} width={110}/>
                  <Tooltip contentStyle={{fontSize:12,borderRadius:8}}/>
                  <Bar dataKey="value" fill="#C9A96E" radius={[0,4,4,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">New Clients (last 6 months)</div></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={clientChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0"/>
                  <XAxis dataKey="month" tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:11,fill:"#999"}} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={{fontSize:12,borderRadius:8}}/>
                  <Bar dataKey="count" fill="#3D2B23" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
