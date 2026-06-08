import "./layout.header.css";
import UserPanel from "/src/apps/sync-ui/sync-nexus/panels/user/user.panel";

export default function Header() {
  return (
   <header className="header">

    <div className="header-top">
      <div className="header-left">Nexora Sync</div>
    </div>

    <div className="header-bottom">
      <div className="header-user">
        <UserPanel />
      </div>
    </div>

  </header>
  );
}