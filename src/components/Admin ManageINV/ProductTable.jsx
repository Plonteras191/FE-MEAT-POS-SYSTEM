import React from "react";
import { format, parseISO } from "date-fns";

const ProductTable = ({
    products,
    isLoading,
    showDeleted,
    categoryFilter,
    categories,
    currentPage,
    totalPages,
    onPageChange,
    onEdit,
    onRestore,
    onSoftDelete,
    onAddStock,
    onRemoveStock,
    expiryWarningDays
}) => {
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            if (dateString === '0000-00-00' || dateString.startsWith('0000')) return "Invalid Date";
            return format(parseISO(dateString), 'MM/dd/yyyy');
        } catch (e) {
            console.error("Error formatting date:", dateString, e);
            return dateString;
        }
    };

    const getDaysUntilExpiry = (expiryDate) => {
        if (!expiryDate || expiryDate === '0000-00-00' || expiryDate.startsWith('0000')) return null;
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expiry = parseISO(expiryDate);
            expiry.setHours(0, 0, 0, 0);
            return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        } catch (e) {
            console.error("Error calculating days until expiry:", expiryDate, e);
            return null;
        }
    };

    const getRowClassName = (product) => {
        if (product.is_deleted === '1') return "deleted";
        const weight = parseFloat(product.weight);
        const stockAlert = parseFloat(product.stock_alert);
        const daysLeft = getDaysUntilExpiry(product.expiry_date);
        if (daysLeft !== null && daysLeft <= 0) return "expired";
        if (daysLeft !== null && daysLeft <= expiryWarningDays) return "near-expiry";
        if (weight === 0) return "no-stock";
        if (weight > 0 && weight <= stockAlert) return "low-stock";
        return "";
    };

    const getStatusBadge = (product) => {
        if (product.is_deleted === '1') return <span className="status-badge removed-badge">REMOVED</span>;
        const weight = parseFloat(product.weight);
        const stockAlert = parseFloat(product.stock_alert);
        const daysLeft = getDaysUntilExpiry(product.expiry_date);
        if (daysLeft !== null && daysLeft <= 0) return <span className="status-badge expired-badge">EXPIRED</span>;
        if (weight === 0) return <span className="status-badge no-stock-badge">NO STOCK</span>;
        if (daysLeft !== null && daysLeft <= expiryWarningDays) {
            return <span className="status-badge expiring-badge">Expiring in {daysLeft} day{daysLeft !== 1 ? 's' : ''}</span>;
        }
        if (weight > 0 && weight <= stockAlert) return <span className="status-badge low-stock-badge">LOW STOCK</span>;
        return <span className="status-badge good-status-badge">FRESH</span>;
    };

    return (
        <div className="table-container">
            <h3>
                {showDeleted ? 'Removed Product Inventory' : 'Active Product Inventory'}
                {categoryFilter !== "all" && categories.find(cat => cat.category_id === categoryFilter) &&
                    ` - ${categories.find(cat => cat.category_id === categoryFilter)?.category_name}`}
            </h3>
            {isLoading && <div className="loading-indicator"><p>Loading data...</p></div>}
            {!isLoading && (
                <>
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Category</th>
                                <th>Supplier</th>
                                <th>Weight (kg)</th>
                                <th>Price (PHP/kg)</th>
                                <th>Expiry Date</th>
                                <th>Status</th>
                                <th>Stock Alert(kg)</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="no-data">
                                        {showDeleted
                                            ? (categoryFilter !== "all" ? "No removed products found in this category" : "No removed products found")
                                            : (categoryFilter !== "all" ? "No active products found in this category" : "No active products found")}
                                    </td>
                                </tr>
                            ) : (
                                products.map((p) => (
                                    <tr key={p.product_id} className={getRowClassName(p)}>
                                        <td>{p.type}</td>
                                        <td>{p.category_name || 'N/A'}</td>
                                        <td>{p.supplier || 'N/A'}</td>
                                        <td>{p.weight}</td>
                                        <td>{p.price}</td>
                                        <td>{formatDate(p.expiry_date)}</td>
                                        <td>{getStatusBadge(p)}</td>
                                        <td>{p.stock_alert} kg</td>
                                        <td className="action-cell">
                                            {p.is_deleted === '1' ? (
                                                <div className="action-buttons-inline">
                                                    <button 
                                                        className="restore-btn icon-button" 
                                                        onClick={() => onRestore(p.product_id)} 
                                                        disabled={isLoading}
                                                        aria-label="Restore"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                                                            <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>
                                                        </svg>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="action-buttons-stacked">
                                                    <div className="action-buttons-inline">
                                                        <button 
                                                            className="edit-btn icon-button" 
                                                            onClick={() => onEdit(p)} 
                                                            disabled={isLoading}
                                                            aria-label="Edit"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                                                                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                                                            </svg>
                                                        </button>
                                                        <button 
                                                            className="remove-btn icon-button" 
                                                            onClick={() => onSoftDelete(p.product_id)} 
                                                            disabled={isLoading}
                                                            aria-label="Remove"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                                                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                                                            </svg>
                                                        </button>
                                                    </div>
                                                    <div className="stock-actions action-buttons-inline">
                                                        <button 
                                                            className="add-stock-btn icon-button" 
                                                            onClick={() => onAddStock(p)} 
                                                            disabled={isLoading}
                                                            aria-label="Add stock"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                                                                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                                                            </svg>
                                                        </button>
                                                        <button 
                                                            className="remove-stock-btn icon-button" 
                                                            onClick={() => onRemoveStock(p)} 
                                                            disabled={parseFloat(p.weight) <= 0 || isLoading}
                                                            aria-label="Remove stock"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                                                                <path d="M19 13H5v-2h14v2z"/>
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    {products.length > 0 && (
                        <div className="pagination">
                            <button 
                                onClick={() => onPageChange(currentPage - 1)} 
                                disabled={currentPage === 1 || isLoading}
                            >
                                Previous
                            </button>
                            <span>Page {currentPage} of {totalPages}</span>
                            <button 
                                onClick={() => onPageChange(currentPage + 1)} 
                                disabled={currentPage === totalPages || isLoading}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ProductTable;
