import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { format, subDays } from "date-fns";
import apiClient from "../services/api.js";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    total_products: 0,
    low_stock_count: 0,
    today_sales_count: 0,
    today_sales_amount: 0,
    inventory_value: 0,
    last_7_days_sales: [],
    top_products: [],
    low_stock_items: []
  });
  const [error, setError] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const dataInterval = setInterval(fetchDashboardData, 300000); // every 5 min
    const dateInterval = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => {
      clearInterval(dataInterval);
      clearInterval(dateInterval);
    };
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch all dashboard data from Laravel backend
      const dashboardRes = await apiClient.get("/dashboard");
      
      setDashboardData(dashboardRes.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2
    }).format(value);

  const prepareSalesChartData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const day = subDays(new Date(), i);
      const key = format(day, "yyyy-MM-dd");
      const rec = dashboardData.last_7_days_sales.find(r => r.date === key);
      data.push({
        date: key,
        sales: rec ? parseFloat(rec.sales_amount) : 0,
        formattedDate: format(day, "EEE, MMM d")
      });
    }
    return data;
  };

  const preparePieChartData = () => {
    return (dashboardData.top_products || []).map(p => ({
      name: p.type,
      value: parseInt(p.total_quantity, 10)
    }));
  };

  const COLORS = ['#fb7185', '#fda4af', '#fecdd3', '#ffe4e6', '#fff1f2'];

  const formattedDate = format(currentDate, "EEEE, MMMM d, yyyy");
  const formattedTime = format(currentDate, "h:mm:ss a");

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-linear-to-br from-rose-50 to-white">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-rose-200 rounded-full animate-ping"></div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-t-rose-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-rose-600 font-semibold text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-rose-50 via-white to-pink-50 ml-64">
      <div className="w-full px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold bg-linear-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Dashboard Overview
              </h1>
              <p className="text-gray-600 text-sm">Monitor your business performance in real-time</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg px-6 py-4 border border-rose-100">
              <p className="text-sm font-medium text-rose-600 mb-1">Live Time</p>
              <p className="text-lg font-bold text-gray-900">{formattedDate}</p>
              <p className="text-2xl font-bold text-rose-600 tabular-nums">{formattedTime}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-white border-l-4 border-rose-500 rounded-xl p-5 mb-6 shadow-md">
            <div className="flex items-start gap-3">
              <div className="shrink-0">
                <svg className="h-6 w-6 text-rose-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-rose-900 mb-1">Error Loading Data</h3>
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards - Modern Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Products Card */}
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-100 hover:border-rose-300 hover:scale-105">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-linear-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-rose-600 bg-rose-100 px-3 py-1 rounded-full">Active</span>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-2">Total Products</p>
            <p className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.total_products}</p>
            <p className="text-xs text-gray-500">Items in inventory</p>
          </div>
          
          {/* Low Stock Card */}
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-100 hover:border-rose-300 hover:scale-105">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-linear-to-br from-rose-400 to-orange-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Alert</span>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-2">Low Stock Items</p>
            <p className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.low_stock_count}</p>
            <p className="text-xs text-gray-500">Needs restocking</p>
          </div>
          
          {/* Today's Sales Card */}
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-100 hover:border-rose-300 hover:scale-105">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-linear-to-br from-rose-500 to-rose-700 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full">Today</span>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-2">Today's Sales</p>
            <p className="text-3xl font-bold text-gray-900 mb-1">{dashboardData.today_sales_count}</p>
            <p className="text-xs text-rose-600 font-semibold">{formatCurrency(dashboardData.today_sales_amount)}</p>
          </div>
          
          {/* Inventory Value Card */}
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-100 hover:border-rose-300 hover:scale-105">
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-xl bg-linear-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <svg className="h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-rose-600 bg-rose-100 px-3 py-1 rounded-full">Total</span>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-2">Inventory Value</p>
            <p className="text-2xl font-bold text-gray-900 mb-1">{formatCurrency(dashboardData.inventory_value)}</p>
            <p className="text-xs text-gray-500">Stock worth</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          {/* Sales Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-rose-100">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Sales Trend</h2>
              <p className="text-sm text-gray-600">Last 7 days performance</p>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prepareSalesChartData()} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fecdd3" />
                  <XAxis 
                    dataKey="formattedDate" 
                    angle={-45} 
                    textAnchor="end" 
                    height={60} 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                  />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip 
                    formatter={(value) => [formatCurrency(value), 'Sales']} 
                    labelFormatter={(label) => `Date: ${label}`} 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      borderRadius: '12px', 
                      border: '1px solid #fda4af',
                      boxShadow: '0 4px 6px rgba(251, 113, 133, 0.1)' 
                    }} 
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="sales" name="Sales Amount" fill="#fb7185" radius={[8,8,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Products Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-rose-100">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Top Products</h2>
              <p className="text-sm text-gray-600">Best sellers last 30 days</p>
            </div>
            <div className="h-80">
              {dashboardData.top_products.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={preparePieChartData()} 
                      cx="50%" 
                      cy="50%" 
                      labelLine={true} 
                      outerRadius={90} 
                      dataKey="value" 
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {preparePieChartData().map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [`${value} units`, 'Quantity Sold']} 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        borderRadius: '12px',
                        border: '1px solid #fda4af',
                        boxShadow: '0 4px 6px rgba(251, 113, 133, 0.1)' 
                      }} 
                    />
                    <Legend layout="vertical" verticalAlign="middle" align="right" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <svg className="h-16 w-16 text-rose-200 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-gray-500">No sales data available</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Low Stock Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-rose-100 overflow-hidden">
          <div className="bg-linear-to-r from-rose-500 to-pink-600 px-6 py-5">
            <h2 className="text-xl font-bold text-white">Low Stock Alert</h2>
            <p className="text-rose-100 text-sm mt-1">Items requiring immediate attention</p>
          </div>
          {dashboardData.low_stock_items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-rose-100">
                <thead className="bg-rose-50">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Product</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Current Stock (kg)</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Alert Level (kg)</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-rose-100">
                  {dashboardData.low_stock_items.map(item => (
                    <tr key={item.product_id} className="hover:bg-rose-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-lg bg-linear-to-br from-rose-100 to-pink-100 flex items-center justify-center mr-3">
                            <span className="text-rose-600 font-bold text-lg">{item.type.charAt(0)}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{item.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{parseFloat(item.weight).toFixed(2)} kg</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">{parseFloat(item.stock_alert).toFixed(2)} kg</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {parseFloat(item.weight) < parseFloat(item.stock_alert)*0.5 ? (
                          <span className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                            <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
                            Critical
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-800 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                            Low
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <svg className="h-20 w-20 text-rose-200 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-600 font-medium mb-1">All stock levels are healthy</p>
              <p className="text-gray-500 text-sm">No items need restocking at this time</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;