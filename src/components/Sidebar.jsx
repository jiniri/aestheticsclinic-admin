import { NavLink, useNavigate } from "react-router-dom";

const NAV = [
  {
    section: "Overview",
    links: [
      { to: "/",          label: "Dashboard",         icon: <IconGrid /> },
      { to: "/bookings",  label: "Bookings",           icon: <IconCalCheck />, badge: 5 },
      { to: "/calendar",  label: "Calendar",           icon: <IconCal /> },
    ],
  },
  {
    section: "Clients & Staff",
    links: [
      { to: "/clients",   label: "Clients",            icon: <IconUsers /> },
      { to: "/staff",     label: "Staff",              icon: <IconUser /> },
      { to: "/reviews",   label: "Reviews",            icon: <IconStar /> },
    ],
  },
  {
    section: "Clinic",
    links: [
      { to: "/services",  label: "Services",           icon: <IconList /> },
      { to: "/gallery",   label: "Gallery",            icon: <IconImg /> },
      { to: "/promos",    label: "Promos",             icon: <IconTag /> },
      { to: "/blocked",   label: "Blocked Slots",      icon: <IconBlock /> },
    ],
  },
  {
    section: "Finance",
    links: [
      { to: "/analytics", label: "Analytics",          icon: <IconChart /> },
      { to: "/payments",  label: "Payments",           icon: <IconDollar /> },
    ],
  },
  {
    section: "System",
    links: [
      { to: "/notifications", label: "Notifications",  icon: <IconBell /> },
      { to: "/settings",      label: "Settings",       icon: <IconSettings /> },
      { to: "/audit",         label: "Audit Log",      icon: <IconLog /> },
    ],
  },
];

export default function Sidebar({ admin, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-text">Lumière <span>Admin</span></div>
        <div className="sidebar-logo-sub">Management Console</div>
      </div>

      <nav className="sidebar-nav">
        {NAV.map((section) => (
          <div key={section.section}>
            <div className="sidebar-section-label">{section.section}</div>
            {section.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                {link.icon}
                {link.label}
                {link.badge ? (
                  <span className="sidebar-badge">{link.badge}</span>
                ) : null}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {admin?.name?.[0] || "A"}
          </div>
          <div>
            <div className="sidebar-user-name">{admin?.name || "Admin"}</div>
            <div className="sidebar-user-role">Administrator</div>
          </div>
          <button className="sidebar-logout" onClick={onLogout} title="Sign out">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 12H3a1 1 0 01-1-1V3a1 1 0 011-1h2M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ── Icons ── */
function IconGrid()     { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/></svg> }
function IconCalCheck() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M5 1v2M11 1v2M1 6h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M5 10l2 2 4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function IconCal()      { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M5 1v2M11 1v2M1 6h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconUsers()    { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5" r="3" stroke="currentColor" strokeWidth="1.3"/><path d="M1 14c0-3 2-5 5-5s5 2 5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M11 7a3 3 0 000-6M15 14c0-2.5-1.5-4-4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconUser()     { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.3"/><path d="M2 14c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconStar()     { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1l1.8 4H14l-3.5 2.8 1.3 4.2L8 9.5 4.2 12l1.3-4.2L2 5h4.2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg> }
function IconList()     { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconImg()      { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.3"/><circle cx="5.5" cy="6.5" r="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M1 11l4-3 3 3 2-2 5 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg> }
function IconTag()      { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9 1H4L1 4v5l7 7 7-7-6-8z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><circle cx="5" cy="6" r="1" fill="currentColor"/></svg> }
function IconBlock()    { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.3"/><path d="M3 13L13 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconChart()    { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 13h14M3 13V7M6 13V5M9 13V8M12 13V3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconDollar()   { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1v14M11 4H6.5a2.5 2.5 0 000 5h3a2.5 2.5 0 010 5H5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconBell()     { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1a5 5 0 015 5v4l1 1H2l1-1V6a5 5 0 015-5z" stroke="currentColor" strokeWidth="1.3"/><path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.3"/></svg> }
function IconSettings() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.1 3.1l1.4 1.4M11.5 11.5l1.4 1.4M3.1 12.9l1.4-1.4M11.5 4.5l1.4-1.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
function IconLog()      { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 1h10a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V2a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.3"/><path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> }
