import React from "react";
import { format, parseISO } from "date-fns";
import Pagination from "./Pagination";

const getPaginatedData = (data, currentPage, itemsPerPage) => {
    if (!data || !Array.isArray(data)) return [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
};

const StockAdjustmentsReport = ({ data, dateLabel, currentPage, onPageChange, itemsPerPage }) => {
    if (!data) return null;
    const paginatedAdjustments = getPaginatedData(data.adjustments || [], currentPage, itemsPerPage);

    return (
        <div className="stock-adjustments-report">
            <div className="summary-cards">
                <div className="summary-card">
                    <h3>Total Manual Adjustments ({dateLabel})</h3>
                    <p className="card-value">{data.summary?.total_adjustments || 0}</p>
                </div>
                <div className="summary-card">
                    <h3>Stock Additions</h3>
                    <p className="card-value">{parseFloat(data.summary?.total_additions || 0).toFixed(2)} kg</p>
                </div>
                <div className="summary-card">
                    <h3>Stock Reductions</h3>
                    <p className="card-value">{parseFloat(data.summary?.total_reductions || 0).toFixed(2)} kg</p>
                </div>
                <div className="summary-card">
                    <h3>Affected Products</h3>
                    <p className="card-value">{data.summary?.affected_products || 0}</p>
                </div>
            </div>

            <div className="data-table">
                <h3>Top Manually Adjusted Products ({dateLabel})</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Adjustment Count</th>
                            <th>Net Change</th>
                            <th>Additions</th>
                            <th>Reductions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.top_products && data.top_products.length > 0 ? (
                            data.top_products.map((product, index) => (
                                <tr key={`top-adjusted-${product.product_id}-${index}`}>
                                    <td>{product.type}</td>
                                    <td>{product.category_name}</td>
                                    <td>{product.adjustment_count}</td>
                                    <td className={parseFloat(product.net_change) >= 0 ? 'positive-change' : 'negative-change'}>
                                        {parseFloat(product.net_change).toFixed(2)} kg
                                    </td>
                                    <td className="positive-change">{parseFloat(product.additions || 0).toFixed(2)} kg</td>
                                    <td className="negative-change">{parseFloat(Math.abs(product.reductions) || 0).toFixed(2)} kg</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="no-data">No top adjusted products data available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="data-table">
                <h3>Recent Manual Stock Adjustments ({dateLabel})</h3>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Adjustment Type</th>
                            <th>Quantity Change</th>
                            <th>Date</th>
                            <th>Reason</th>
                            <th>Notes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedAdjustments && paginatedAdjustments.length > 0 ? (
                            paginatedAdjustments.map((adjustment) => (
                                <tr key={adjustment.adjustment_id}>
                                    <td>{adjustment.adjustment_id}</td>
                                    <td>{adjustment.product_name}</td>
                                    <td>{adjustment.category_name}</td>
                                    <td>{parseFloat(adjustment.quantity_change) >= 0 ? 'Addition' : 'Reduction'}</td>
                                    <td className={parseFloat(adjustment.quantity_change) >= 0 ? 'positive-change' : 'negative-change'}>
                                        {parseFloat(Math.abs(adjustment.quantity_change)).toFixed(2)} kg
                                    </td>
                                    <td>{format(parseISO(adjustment.adjustment_date), 'MMM dd, yyyy h:mm a')}</td>
                                    <td>{adjustment.reason}</td>
                                    <td>{adjustment.notes}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="no-data">No adjustment data available</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                
                {data.adjustments && data.adjustments.length > 0 && (
                    <div className="pagination-container">
                        <Pagination 
                            totalItems={data.adjustments.length}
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

export default StockAdjustmentsReport;
