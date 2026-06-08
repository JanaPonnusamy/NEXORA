import "./user.panel.css";

export default function UserPanel() {
  return (
    <div className="panel user-panel">

      <div className="panel-title">USER SESSION</div>

      <div className="panel-content">

        <div className="user-row">
          <div className="icon">👤</div>
          <div className="text">
            <div className="name">Admin</div>
            <div className="sub">System Administrator</div>
          </div>
        </div>

        <div className="user-row role">
          <div className="icon">★</div>
          <span>ACTIVE ROLE: ADMIN</span>
        </div>

        <div className="actions">
          <button className="logout">Logout</button>
        </div>

      </div>
    </div>
  );
}
