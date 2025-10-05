import { Link, Outlet, useNavigate } from "react-router-dom";
import { auth } from "../lib/auth";

export default function Layout() {
  const nav = useNavigate();
  const profile = auth.profile();

  return (
    <div style={{minHeight:"100vh", display:"flex", flexDirection:"column"}}>
      <nav className="nav">
        <div className="nav__inner">
          <strong>Expense Claims</strong>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/claims">Claims</Link>
          <Link to="/users">Users</Link>
          <Link to="/roles">Roles</Link>
          <div className="spacer" />
          {profile && <span style={{color:"#64748b", fontSize:14, marginRight:8}}>{profile.fullName}</span>}
          {profile
            ? <button className="btn" onClick={()=>{auth.clear(); nav("/login");}}>Logout</button>
            : <Link to="/login">Login</Link>}
        </div>
      </nav>
      <main className="container" style={{flex:1}}>
        <Outlet />
      </main>
    </div>
  );
}
