import React from "react";
import { ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";
import Pagination from "./Pagination";

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value);
};

const getPaginatedData = (data, currentPage, itemsPerPage) => {
    if (!data || !Array.isArray(data)) return [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
};

const SalesReport = ({ data, onSaleClick, dateLabel, currentPage, onPageChange, itemsPerPage }) => {
    if (!data) return null;
    const paginatedSales = getPaginatedData(data.detailed_sales || [], currentPage, itemsPerPage);

    return (
        <div className="sales-report">
            <div className="summary-cards">
                <div className="summary-card">
                    <h3>Total Sales ({dateLabel})</h3>
                    <p className="card-value">{data.summary?.total_sales || 0}</p>
                </div>
                <div className="summary-card">
                    <h3>Total Revenue ({dateLabel})</h3>
                    <p className="card-value">{formatCurrency(data.summary?.total_revenue || 0)}</p>
                </div>
            </div>

            <div className="data-table">
                <h3>Top Selling Products ({dateLabel})</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Quantity Sold</th>
                            <th>Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.top_products && data.top_products.length > 0 ? (
                            data.top_products.map((product, index) => (
                                <tr key={`top-product-${product.product_id || product.type}-${index}`}>
                                    <td>{product.type}</td>
                                    <td>{product.category_name}</td>
                                    <td>{parseFloat(product.total_quantity).toFixed(2)} kg</td>
                                    <td>{formatCurrency(product.total_revenue)}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="no-data">No top products data available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="data-table">
                <h3>Recent Sales ({dateLabel})</h3>
                <table className="clickable-table">
                    <thead>
                        <tr>
                            <th>Receipt #</th>
                            <th>Date</th>
                            <th>Total Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedSales && paginatedSales.length > 0 ? (
                            paginatedSales.map((sale) => (
                                <tr key={sale.sale_id} onClick={() => onSaleClick(sale.sale_id)}>
                                    <td>{sale.receipt_no}</td>
                                    <td>{format(parseISO(sale.sale_date), 'MMM dd, yyyy h:mm a')}</td>
                                    <td>{formatCurrency(sale.total_amount)}</td>
                                    <td>
                                        <button className="view-details-button" onClick={(e) => {
                                            e.stopPropagation();
                                            onSaleClick(sale.sale_id);
                                        }}>
                                            <ChevronRight size={16} />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="no-data">No sales data available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                
                {data.detailed_sales && data.detailed_sales.length > 0 && (
                    <div className="pagination-container">
                        <Pagination 
                            totalItems={data.detailed_sales.length}
                            itemsPerPage={itemsPerPage}
                            currentPage={currentPage}
                            onPageChange={onPageChange}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesReport;
