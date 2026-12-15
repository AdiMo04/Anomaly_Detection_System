
import {
  LayoutDashboard,
  ScanSearch,
  History,
  BarChart3,
  Settings,
  Activity,
} from "lucide-react";

function Sidebar({ activePage, onNavigate }) {
  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "New Inspection",
      icon: ScanSearch,
    },
    {
      name: "Inspection History",
      icon: History,
    },
    {
      name: "Analytics",
      icon: BarChart3,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ScanSearch size={24} />
        </div>

        <div>
          <h2>VisionInspect</h2>
          <span>AI Quality Platform</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => onNavigate(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="system-status">
          <Activity size={18} />
          <div>
            <strong>System Status</strong>
            <span>Ready for inspection</span>
          </div>
          <span className="status-dot"></span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
