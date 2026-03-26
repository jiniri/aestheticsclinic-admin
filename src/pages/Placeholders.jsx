import Topbar from "../components/Topbar";

function Placeholder({ title, subtitle, icon }) {
  return (
    <div>
      <Topbar title={title} />
      <div className="admin-content">
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
          <div className="empty-state-title">{title}</div>
          <div className="empty-state-sub">{subtitle}</div>
          <div style={{marginTop:16,fontSize:12,color:"var(--text-3)"}}>
            Connect Supabase to activate this module.
          </div>
        </div>
      </div>
    </div>
  );
}

export function Staff()         { return <Placeholder title="Staff Management"   subtitle="Manage your team, availability, and assignments." icon="👥" />; }
export function Services()      { return <Placeholder title="Service Management" subtitle="Add, edit, and manage all clinic services and prices." icon="✨" />; }
export function Gallery()       { return <Placeholder title="Gallery Management" subtitle="Upload and manage before & after photos." icon="🖼" />; }
export function Reviews()       { return <Placeholder title="Reviews & Ratings"  subtitle="Manage and respond to client reviews." icon="⭐" />; }
export function Analytics()     { return <Placeholder title="Analytics & Reports" subtitle="Revenue trends, popular services, and client insights." icon="📊" />; }
export function Payments()      { return <Placeholder title="Payments"           subtitle="Track revenue, mark payments, and manage refunds." icon="💳" />; }
export function Notifications() { return <Placeholder title="Notifications"      subtitle="Send reminders and manage alerts." icon="🔔" />; }
export function Promos()        { return <Placeholder title="Promos & Discounts" subtitle="Create and manage promo codes and offers." icon="🏷" />; }
export function BlockedSlots()  { return <Placeholder title="Blocked Slots"      subtitle="Block dates, holidays, and unavailable times." icon="🚫" />; }
export function Settings()      { return <Placeholder title="Clinic Settings"    subtitle="Manage clinic info, hours, and policies." icon="⚙" />; }
export function AuditLog()      { return <Placeholder title="Audit Log"          subtitle="Track all admin actions and changes." icon="📋" />; }
