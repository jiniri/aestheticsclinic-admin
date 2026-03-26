export default function Topbar({ title, actions }) {
  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-actions">
        {actions}
        <button className="topbar-notif">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1a5 5 0 015 5v4l1 1H2l1-1V6a5 5 0 015-5z" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.3"/>
          </svg>
          <span className="topbar-notif-dot" />
        </button>
      </div>
    </div>
  );
}
