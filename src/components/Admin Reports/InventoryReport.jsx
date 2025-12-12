import React from "react";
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

const InventoryReport = ({ data, currentPage, onPageChange, itemsPerPage }) => {
    if (!data) return null;
    const paginatedProducts = getPaginatedData(data.products || [], currentPage, itemsPerPage);

    return (
        <div className="inventory-report">
            <div className="summary-cards">
                <div className="summary-card">
                    <h3>Total Items</h3>
                    <p className="card-value">{data.summary?.total_items || 0}</p>
                </div>
                <div className="summary-card">
                    <h3>Inventory Value</h3>
                    <p className="card-value">{formatCurrency(data.summary?.total_value || 0)}</p>
                </div>
                <div className="summary-card">
                    <h3>Low Stock Items</h3>
                    <p className="card-value">{data.summary?.low_stock_count || 0}</p>
                </div>
            </div>

            <div className="data-table">
                <h3>Current Inventory</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Supplier</th>
                            <th>Current Stock (kg)</th>
                            <th>Price per kg</th>
                            <th>Expiry Date</th>
                            <th>Alert Level</th>
                            <th>Value</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedProducts && paginatedProducts.length > 0 ? (
                            paginatedProducts.map((product) => (
                                <tr 
                                    key={product.product_id} 
                                    className={parseFloat(product.current_stock) <= parseFloat(product.stock_alert) ? 'low-stock' : ''}
                                >
                                    <td>{product.type}</td>
                                    <td>{product.category_name}</td>
                                    <td>{product.supplier}</td>
                                    <td>{parseFloat(product.current_stock).toFixed(2)}</td>
                                    <td>{formatCurrency(product.price)}</td>
                                    <td>{product.expiry_date ? format(parseISO(product.expiry_date), 'MMM dd, yyyy') : 'N/A'}</td>
                                    <td>{parseFloat(product.stock_alert).toFixed(2)}</td>
                                    <td>{formatCurrency(product.inventory_value)}</td>
                                    <td>
                                        {parseFloat(product.current_stock) <= parseFloat(product.stock_alert) ? (
                                            <span className="status-indicator low">Low Stock</span>
                                        ) : (
                                            <span className="status-indicator ok">OK</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="9" className="no-data">No inventory data available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                
                {data.products && data.products.length > 0 && (
                    <div className="pagination-container">
                        <Pagination 
                            totalItems={data.products.length}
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

export default InventoryReport;
