import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AdminLogin from "./Admin/AdminLogin";
import Dashboard from "./Admin/Dashboard";
import PointOfSales from "./Admin/PointOfSales";
import ManageInventory from "./Admin/ManageInventory";
import Reports from "./Admin/Reports";
import Sidebar from "./components/Sidebar"
import { InventoryProvider } from "./context/InventoryContext";

const App = () => {
  // Check localStorage for authentication status on initial load
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const authenticated = localStorage.getItem("isAuthenticated") === "true";
    const tokenExpiry = localStorage.getItem("tokenExpiry");
    
    // Check if token has expired
    if (authenticated && tokenExpiry) {
      const expiryDate = new Date(tokenExpiry);
      const isExpired = expiryDate < new Date();
      
      if (isExpired) {
        // Token expired, clear auth data
        localStorage.removeItem("isAuthenticated");
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("tokenExpiry");
        return false;
      }
    }
    
    return authenticated;
  });

  // Update localStorage whenever authentication state changes
  useEffect(() => {
    localStorage.setItem("isAuthenticated", isAuthenticated);
  }, [isAuthenticated]);
  
  const handleLogout = () => {
    // Clear auth data
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiry");
    
    // Update state
    setIsAuthenticated(false);
    
    // Redirect to login page
    window.location.href = "/login";
  };

  console.log("Auth state:", isAuthenticated);

  return (
    <InventoryProvider>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#363636',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Router basename="/">
        {isAuthenticated ? (
          <div className="flex h-screen overflow-hidden bg-slate-50">
            <Sidebar onLogout={handleLogout} />
            <main className="flex-1 overflow-x-hidden overflow-y-auto">
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inventory" element={<ManageInventory />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/pos" element={<PointOfSales />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={
                  <div className="flex flex-col items-center justify-center min-h-screen p-8">
                    <div className="text-center">
                      <h1 className="text-6xl font-bold text-slate-900 mb-4">404</h1>
                      <p className="text-xl text-slate-600 mb-8">The page you're looking for doesn't exist.</p>
                      <button 
                        onClick={() => window.location.href = "/dashboard"}
                        className="px-6 py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                      >
                        Go to Dashboard
                      </button>
                    </div>
                  </div>
                } />
              </Routes>
            </main>
          </div>
        ) : (
          <Routes>
            <Route path="/login" element={<AdminLogin />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </Router>
    </InventoryProvider>
  );
};

export default App;