import logo from "../../assets/logo.png";
import "./Header.css";

export default function Header(){
  return (
    <div className="header">

      <div className="left">
        <img src={logo} className="logo"/>
      </div>

      <div className="center">
        <div className="title">STOCK NEXUS</div>
        <div className="subtitle">Inventory Intelligence</div>
      </div>

      <div className="right">
        <div className="user">
          <div className="name">Jana</div>
          <div className="role">Admin</div>
        </div>

        <button className="logout">
          Logout
        </button>
      </div>

    </div>
  );
}
