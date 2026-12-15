
import { Bell, Search } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div>
        <h1>Dashboard</h1>
        <p>Monitor and manage your quality inspections</p>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search inspections..."
          />
        </div>

        <button className="notification-button">
          <Bell size={20} />
        </button>

        <div className="profile">
          <div className="profile-avatar">VI</div>
          <div>
            <strong>Inspector</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
