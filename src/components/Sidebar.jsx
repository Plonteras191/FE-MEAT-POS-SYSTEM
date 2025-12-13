import React from "react";
import { NavLink } from "react-router-dom";
import HeaderLogo from "./HeaderLogo";
import { Home, Package, PieChart, LogOut } from "lucide-react";
// Import the Philippine Peso icon from react-icons
import { FaPesoSign } from "react-icons/fa6";

const Sidebar = ({ onLogout }) => {
  const handleLogout = (e) => {
    e.preventDefault();
    
    // Call the logout function from props
    if (typeof onLogout === 'function') {
      onLogout();
    } else {
      // Fallback logout functionality if onLogout prop is not provided
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("tokenExpiry");
      
      // Redirect to login page
      window.location.href = "/login";
    }
  };

  const navLinkClasses = ({ isActive }) => `
    flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm
    transition-all duration-200 ease-in-out
    ${isActive 
      ? 'bg-[#16a085] text-white shadow-md border-l-4 border-white' 
      : 'text-gray-200 hover:bg-[#16a085]/80 hover:text-white hover:translate-x-1'
    }
  `;

  return (
    <aside className="w-64 bg-[#2c3e50] text-white min-h-screen flex flex-col shadow-xl fixed top-0 left-0 bottom-0">
      {/* Header Section */}
      <div className="px-5 py-6 border-b border-white/10 shrink-0">
        <HeaderLogo />
      </div>
      
      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <ul className="space-y-2">
          <li>
            <NavLink to="/dashboard" className={navLinkClasses}>
              <Home size={20} className="shrink-0" />
              <span className="font-semibold tracking-wide">Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/inventory" className={navLinkClasses}>
              <Package size={20} className="shrink-0" />
              <span className="font-semibold tracking-wide">Manage Inventory</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/pos" className={navLinkClasses}>
              <FaPesoSign size={20} className="shrink-0" />
              <span className="font-semibold tracking-wide">POS</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/reports" className={navLinkClasses}>
              <PieChart size={20} className="shrink-0" />
              <span className="font-semibold tracking-wide">Reports</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* Logout Section - Always at bottom */}
      <div className="px-4 py-6 border-t border-white/10 shrink-0 mt-auto">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm
                     text-gray-200 transition-all duration-200 ease-in-out
                     hover:bg-red-600/90 hover:text-white hover:shadow-lg hover:translate-x-1
                     active:bg-red-700 active:translate-x-0"
        >
          <LogOut size={20} className="shrink-0" />
          <span className="font-semibold tracking-wide">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;