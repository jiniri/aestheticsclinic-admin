import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Bookings from "./pages/Bookings";
import CalendarPage from "./pages/Calendar";
import Clients from "./pages/Clients";
import Staff from "./pages/Staff";
import Services from "./pages/Services";
import Gallery from "./pages/Gallery";
import Reviews from "./pages/Reviews";
import Analytics from "./pages/Analytics";
import Payments from "./pages/Payments";
import NotificationsPage from "./pages/NotificationsPage";
import Promos from "./pages/Promos";
import BlockedSlots from "./pages/BlockedSlots";
import Settings from "./pages/Settings";
import AuditLog from "./pages/AuditLog";

function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  if (!admin) return <Navigate to="/login" replace />;

  return (
    <div className="admin-layout">
      <Sidebar admin={admin} onLogout={logout} />
      <div className="admin-main">
        <Routes>
          <Route path="/"              element={<Dashboard />} />
          <Route path="/bookings"      element={<Bookings />} />
          <Route path="/calendar"      element={<CalendarPage />} />
          <Route path="/clients"       element={<Clients />} />
          <Route path="/staff"         element={<Staff />} />
          <Route path="/services"      element={<Services />} />
          <Route path="/gallery"       element={<Gallery />} />
          <Route path="/reviews"       element={<Reviews />} />
          <Route path="/analytics"     element={<Analytics />} />
          <Route path="/payments"      element={<Payments />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/promos"        element={<Promos />} />
          <Route path="/blocked"       element={<BlockedSlots />} />
          <Route path="/settings"      element={<Settings />} />
          <Route path="/audit"         element={<AuditLog />} />
          <Route path="*"              element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function AuthGate() {
  const { admin, loading } = useAdminAuth();
  if (loading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",color:"var(--text-3)",fontSize:13}}>
      Loading…
    </div>
  );
  return (
    <Routes>
      <Route path="/login" element={admin ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/*"     element={<AdminLayout />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <AuthGate />
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
