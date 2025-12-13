import React, { useState, useEffect } from "react";
import { 
  Package, ArrowUpDown, Download, RefreshCw, BarChart3, FileSpreadsheet, 
  TrendingUp, AlertTriangle, Calendar, Activity
} from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { reportsApi } from "../services/api";
import { format, parseISO } from "date-fns";
import DateFilter from "../components/Admin Reports/DateFilter";
import ReportFilters from "../components/Admin Reports/ReportFilters";
import SaleDetailModal from "../components/Admin Reports/SaleDetailModal";
import SalesReport from "../components/Admin Reports/SalesReport";
import InventoryReport from "../components/Admin Reports/InventoryReport";
import StockAdjustmentsReport from "../components/Admin Reports/StockAdjustmentsReport";

const Reports = () => {
  const [activeTab, setActiveTab] = useState("sales");
  const [reportData, setReportData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [showSaleDetail, setShowSaleDetail] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [filters, setFilters] = useState({
    categoryId: '',
    receiptNo: '',
    productId: '',
    reason: ''
  });
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateFilterType, setDateFilterType] = useState('calendar'); // 'calendar' or 'month'
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState({
    sales: 1,
    inventory: 1,
    stock_adjustments: 1
  });
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiClient.get('/categories');
        setCategories(response.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
        toast.error("Failed to load categories");
      }
    };

    const fetchProducts = async () => {
      try {
        const response = await apiClient.get('/products');
        setProducts(response.data);
      } catch (err) {
        console.error("Error fetching products:", err);
        toast.error("Failed to load products");
      }
    };

    fetchCategories();
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchReport(activeTab);
  }, [activeTab, filters, selectedDate, selectedMonth, dateFilterType]);

  useEffect(() => {
    setCurrentPage(prev => ({
      ...prev,
      [activeTab]: 1
    }));
  }, [activeTab]);

  const getDateForReport = () => {
    if (dateFilterType === 'calendar') {
      return { 
        start_date: selectedDate, 
        end_date: selectedDate 
      };
    } else if (dateFilterType === 'month') {
      const [year, month] = selectedMonth.split('-');
      const lastDay = new Date(year, month, 0).getDate();
      const startDate = `${selectedMonth}-01`;
      const endDate = `${selectedMonth}-${lastDay.toString().padStart(2, '0')}`;
      return {
        start_date: startDate,
        end_date: endDate
      };
    }
  };

  const fetchReport = async (reportType) => {
    setError(null);
    setIsLoading(true);
    setReportData(null);
  
    try {
      const dateParams = getDateForReport();
      const params = { ...dateParams };
      
      if (reportType === 'sales' && filters.categoryId) {
        params.category_id = filters.categoryId;
      }
      
      if (reportType === 'sales' && filters.receiptNo) {
        params.receipt_no = filters.receiptNo;
      }
  
      if (reportType === 'stock_adjustments') {
        if (filters.productId) {
          params.product_id = filters.productId;
        }
        if (filters.reason) {
          params.reason = filters.reason;
        }
      }
      
      const response = await reportsApi.getReport(reportType, params);
      
      if (response && response.data) {
        setReportData(response.data);
      } else {
        setError(`No data available for ${reportType} report`);
        setReportData(null);
      }
    } catch (err) {
      console.error(`Error fetching ${reportType} report:`, err);
      setError(`Failed to load ${reportType} report. Please try again.`);
      setReportData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateSelect = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleResetFilters = () => {
    setFilters({ categoryId: '', receiptNo: '', productId: '', reason: '' });
    setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
    setSelectedMonth(format(new Date(), 'yyyy-MM'));
    setDateFilterType('calendar');
    setTimeout(() => fetchReport(activeTab), 0);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value);
  };

  const getDateLabel = () => {
    if (dateFilterType === 'calendar') {
      return `Selected: ${format(parseISO(selectedDate), 'MMM dd, yyyy')}`;
    } else if (dateFilterType === 'month') {
      const [year, month] = selectedMonth.split('-');
      const date = new Date(year, month - 1, 1);
      return `Month: ${format(date, 'MMMM yyyy')}`;
    }
  };

  const fetchSaleDetails = (saleId) => {
    apiClient.get(`/sales/${saleId}`)
      .then(response => {
        setSelectedSale(response.data);
        setShowSaleDetail(true);
      })
      .catch(err => {
        console.error("Error fetching sale details:", err);
        toast.error("Could not load sale details. Please try again.");
      });
  };

  const handlePageChange = (tab, newPage) => {
    setCurrentPage(prev => ({
      ...prev,
      [tab]: newPage
    }));
  };

  const printReceipt = () => {
    if (!selectedSale) return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write('<html><head><title>Receipt</title>');
    printWindow.document.write('<style>');
    printWindow.document.write('@media print {');
    printWindow.document.write('  .no-print { display: none; }');
    printWindow.document.write('  body { font-family: Arial, sans-serif; margin: 20px; }');
    printWindow.document.write('  table { width: 100%; border-collapse: collapse; }');
    printWindow.document.write('  th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }');
    printWindow.document.write('  th { background-color: #f2f2f2; }');
    printWindow.document.write('}');
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(document.querySelector('.sale-detail-content').innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const getCSVConfig = (tab) => {
    switch (tab) {
      case 'sales':
        return {
          headers: ['Receipt #', 'Date', 'Total Amount'],
          data: reportData?.detailed_sales?.map(sale => [
            sale.receipt_no,
            format(parseISO(sale.sale_date), 'MMM dd, yyyy h:mm a'),
            formatCurrency(sale.total_amount)
          ]) || []
        };
      case 'inventory':
        return {
          headers: ['Product', 'Category', 'Supplier', 'Current Stock (kg)', 'Price per kg', 'Expiry Date', 'Alert Level', 'Value', 'Status'],
          data: reportData?.products?.map(product => [
            product.type,
            product.category_name,
            product.supplier,
            parseFloat(product.current_stock).toFixed(2),
            formatCurrency(product.price),
            product.expiry_date ? format(parseISO(product.expiry_date), 'MMM dd, yyyy') : 'N/A',
            parseFloat(product.stock_alert).toFixed(2),
            formatCurrency(product.inventory_value),
            parseFloat(product.current_stock) <= parseFloat(product.stock_alert) ? 'Low Stock' : 'OK'
          ]) || []
        };
      case 'stock_adjustments':
        return {
          headers: ['ID', 'Product', 'Category', 'Adjustment Type', 'Quantity Change', 'Date', 'Reason', 'Notes'],
          data: reportData?.adjustments?.map(adjustment => [
            adjustment.adjustment_id,
            adjustment.product_name,
            adjustment.category_name,
            parseFloat(adjustment.quantity_change) >= 0 ? 'Addition' : 'Reduction',
            parseFloat(Math.abs(adjustment.quantity_change)).toFixed(2),
            format(parseISO(adjustment.adjustment_date), 'MMM dd, yyyy h:mm a'),
            adjustment.reason,
            adjustment.notes
          ]) || []
        };
      default:
        return { headers: [], data: [] };
    }
  };

  const generateCSVData = () => {
    const { headers, data } = getCSVConfig(activeTab);
    if (data.length === 0) return '';

    const csvRows = [
      headers.join(','),
      ...data.map(row => row.map(cell => `"${cell}"`).join(','))
    ];

    return csvRows.join('\n');
  };

  const handleExportCSV = () => {
    const csvData = generateCSVData();
    if (!csvData) {
      toast.error('No data to export');
      return;
    }
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab}_report_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    toast.success(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} report exported successfully!`);
  };

  const renderReportContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <RefreshCw className="w-12 h-12 animate-spin mb-4 text-rose-500" />
          <p className="text-lg font-medium">Loading report data...</p>
          <p className="text-sm">Please wait while we fetch your data</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md">
            <div className="flex items-center space-x-3 mb-3">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <h3 className="text-lg font-bold text-red-800">Error Loading Report</h3>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <button 
              onClick={() => fetchReport(activeTab)}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    
    if (!reportData) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-gray-500">
          <FileSpreadsheet className="w-16 h-16 mb-4 opacity-50" />
          <p className="text-lg font-medium mb-2">No data available</p>
          <p className="text-sm">Try adjusting your filters or date range</p>
        </div>
      );
    };
  
    switch (activeTab) {
      case 'sales':
        return <SalesReport 
          data={reportData} 
          onSaleClick={fetchSaleDetails}
          dateLabel={getDateLabel()}
          currentPage={currentPage.sales}
          onPageChange={(newPage) => handlePageChange('sales', newPage)}
          itemsPerPage={ITEMS_PER_PAGE}
        />;
      case 'inventory':
        return <InventoryReport 
          data={reportData}
          currentPage={currentPage.inventory}
          onPageChange={(newPage) => handlePageChange('inventory', newPage)}
          itemsPerPage={ITEMS_PER_PAGE}
        />;
      case 'stock_adjustments':
        return <StockAdjustmentsReport 
          data={reportData}
          dateLabel={getDateLabel()}
          currentPage={currentPage.stock_adjustments}
          onPageChange={(newPage) => handlePageChange('stock_adjustments', newPage)}
          itemsPerPage={ITEMS_PER_PAGE}
        />;
      default:
        return <div>Select a report type</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 ml-64">
      <div className="p-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-linear-to-br from-rose-100 to-pink-100 rounded-xl">
                <BarChart3 className="w-8 h-8 text-rose-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Reports Dashboard</h1>
                <p className="text-gray-600 mt-1">Analytics and insights for your business</p>
              </div>
            </div>
            
            {/* Quick Stats Cards */}
            <div className="flex space-x-4">
              <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-rose-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Date Range</p>
                    <p className="text-lg font-bold text-gray-900">{getDateLabel()}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Status</p>
                    <p className="text-lg font-bold text-green-700">Live Data</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 p-2">
            <div className="flex space-x-2">
              <button 
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300
                  ${activeTab === 'sales' 
                    ? 'bg-linear-to-r from-rose-500 to-pink-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:text-rose-600 hover:bg-rose-50'
                  }
                `}
                onClick={() => setActiveTab('sales')}
              >
                <TrendingUp className="w-5 h-5" />
                <span>Sales Reports</span>
              </button>
              
              <button 
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300
                  ${activeTab === 'inventory' 
                    ? 'bg-linear-to-r from-rose-500 to-pink-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:text-rose-600 hover:bg-rose-50'
                  }
                `}
                onClick={() => setActiveTab('inventory')}
              >
                <Package className="w-5 h-5" />
                <span>Inventory Status</span>
              </button>
              
              <button 
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300
                  ${activeTab === 'stock_adjustments' 
                    ? 'bg-linear-to-r from-rose-500 to-pink-600 text-white shadow-lg' 
                    : 'text-gray-600 hover:text-rose-600 hover:bg-rose-50'
                  }
                `}
                onClick={() => setActiveTab('stock_adjustments')}
              >
                <ArrowUpDown className="w-5 h-5" />
                <span>Stock Adjustments</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <DateFilter
            dateFilterType={dateFilterType}
            onDateFilterTypeChange={setDateFilterType}
            selectedDate={selectedDate}
            onDateChange={handleDateSelect}
            selectedMonth={selectedMonth}
            onMonthChange={(e) => setSelectedMonth(e.target.value)}
          />

          <ReportFilters
            activeTab={activeTab}
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
            products={products}
            onResetFilters={handleResetFilters}
          />
        </div>
        
        {/* Action Buttons */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex space-x-3">
            <button 
              onClick={handleExportCSV}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            
            <button 
              onClick={() => fetchReport(activeTab)}
              disabled={isLoading}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors duration-200 font-medium shadow-sm hover:shadow-md
                ${isLoading 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
                }
              `}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>
          </div>
        </div>
        
        {/* Report Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {renderReportContent()}
        </div>

        {/* Sale Detail Modal */}
        <SaleDetailModal
          isOpen={showSaleDetail}
          sale={selectedSale}
          onClose={() => setShowSaleDetail(false)}
          onPrint={printReceipt}
          formatCurrency={formatCurrency}
        />
      </div>
    </div>
  );
};

export default Reports;