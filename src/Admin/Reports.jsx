import React, { useState, useEffect } from "react";
import { 
  Package, ArrowUpDown, Download, RefreshCw
} from "lucide-react";
import "../styles/Reports.css";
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
      }
    };

    const fetchProducts = async () => {
      try {
        const response = await apiClient.get('/products');
        setProducts(response.data);
      } catch (err) {
        console.error("Error fetching products:", err);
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
        alert("Could not load sale details. Please try again.");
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
      alert('No data to export');
      return;
    }
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab}_report.csv`;
    link.click();
  };

  const renderReportContent = () => {
    if (isLoading) return <div className="loading-indicator">Loading report data...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (!reportData) return <div className="no-data-message">No data available</div>;
  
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
    <div className="reports-container">
      <h1 className="reports-title">Reports Dashboard</h1>
      
      <div className="reports-tabs">
        <button 
          className={`tab-button ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          Sales Reports
        </button>
        <button 
          className={`tab-button ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Package size={16} />
          Inventory Status
        </button>
        <button 
          className={`tab-button ${activeTab === 'stock_adjustments' ? 'active' : ''}`}
          onClick={() => setActiveTab('stock_adjustments')}
        >
          <ArrowUpDown size={16} />
          Stock Adjustments
        </button>
      </div>
      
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
      
      <div className="report-actions">
        <button className="export-button" onClick={handleExportCSV}>
          <Download size={16} />
          Export CSV
        </button>
        <button className="refresh-button" onClick={() => fetchReport(activeTab)}>
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>
      
      <div className="report-content">
        {renderReportContent()}
      </div>

      <SaleDetailModal
        isOpen={showSaleDetail}
        sale={selectedSale}
        onClose={() => setShowSaleDetail(false)}
        onPrint={printReceipt}
        formatCurrency={formatCurrency}
      />
    </div>
  );
};

export default Reports;