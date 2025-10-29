// import React from "react";
// import { Link, useNavigate } from "react-router-dom";
// import "../styles/Navbar.css";

// function Navbar() {
//   const navigate = useNavigate();

//   // ✅ Get user info from localStorage
//   const token = localStorage.getItem("token");
//   const fullName = localStorage.getItem("fullName");

//   const handleLogout = () => {
//     localStorage.clear(); // remove token + user data
//     navigate("/"); // redirect to home page
//   };

//   return (
//     <nav className="navbar">
//       <h1>💰 Expense Tracker</h1>
//       <div className="nav-links">
//         {!token ? (
//           <>
//             {/* Show Login/Signup if not logged in */}
//             <Link to="/login" className="nav-btn">Login</Link>
//             <Link to="/signup" className="nav-btn">Signup</Link>
//           </>
//         ) : (
//           <>
//             {/* Show user name + logout if logged in */}
            
//             <Link to="/dashboard" className="nav-btn">Dashboard</Link>
//             <Link to="/reports" className="nav-btn">Reports</Link>
//             <div>
//               <span className="welcome-text">Welcome, {fullName}</span>
//               <button onClick={handleLogout} className="nav-btn logout-btn">
//                 Logout
//             </button>
//             </div>
//           </>
//         )}
//       </div>
//     </nav>
//   );
// }

// export default Navbar;





import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  // ✅ Get user info from localStorage
  const token = localStorage.getItem("token");
  const fullName = localStorage.getItem("fullName");

  const handleLogout = () => {
    localStorage.clear(); // remove token + user data
    navigate("/"); // redirect to home page
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <h2>💰</h2>
        {!collapsed && <h2>Expense Tracker</h2>}
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      {/* Sidebar Links */}
      <div className="sidebar-links">
        {!token ? (
          <>
            <Link to="/login" className="nav-btn">🔑 {!collapsed && "Login"}</Link>
            <Link to="/signup" className="nav-btn">📝 {!collapsed && "Signup"}</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className="nav-btn">📊 {!collapsed && "Dashboard"}</Link>
            <Link to="/reports" className="nav-btn">📈 {!collapsed && "Reports"}</Link>
            <Link to="/settings" className="nav-btn">⚙️ {!collapsed && "Settings"}</Link>
            <Link to="/calendar" className="nav-btn">📅 {!collapsed && "Calendar"}</Link>

            <div className="user-section">
              {!collapsed && <span className="welcome-text">Welcome, {fullName}</span>}
              <button onClick={handleLogout} className="nav-btn logout-btn">
                🚪 {!collapsed && "Logout"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Navbar;
