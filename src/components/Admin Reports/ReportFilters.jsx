import React from "react";
import { RefreshCw } from "lucide-react";

const ReportFilters = ({ 
    activeTab, 
    filters, 
    onFilterChange, 
    categories, 
    products, 
    onResetFilters 
}) => {
    const renderFilters = () => {
        switch (activeTab) {
            case 'sales':
                return (
                    <>
                        <div className="filter-group">
                            <label htmlFor="categoryId">Category:</label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={filters.categoryId}
                                onChange={onFilterChange}
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category.category_id} value={category.category_id}>
                                        {category.category_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="receiptNo">Receipt #:</label>
                            <input
                                type="text"
                                id="receiptNo"
                                name="receiptNo"
                                value={filters.receiptNo}
                                onChange={onFilterChange}
                                placeholder="Search receipt..."
                            />
                        </div>
                    </>
                );
            
            case 'stock_adjustments':
                return (
                    <>
                        <div className="filter-group">
                            <label htmlFor="productId">Product:</label>
                            <select
                                id="productId"
                                name="productId"
                                value={filters.productId}
                                onChange={onFilterChange}
                            >
                                <option value="">All Products</option>
                                {products.map(product => (
                                    <option key={product.product_id} value={product.product_id}>
                                        {product.type}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="filter-group">
                            <label htmlFor="reason">Reason:</label>
                            <select
                                id="reason"
                                name="reason"
                                value={filters.reason}
                                onChange={onFilterChange}
                            >
                                <option value="">All Reasons</option>
                                <option value="add">Addition</option>
                                <option value="remove">Removal</option>
                            </select>
                        </div>
                    </>
                );
            
            default:
                return null;
        }
    };

    return (
        <div className="filter-container">
            <div className="additional-filters">
                {renderFilters()}
            </div>
            
            <div className="filter-actions">
                <button className="reset-button" onClick={onResetFilters}>
                    <RefreshCw size={16} />
                    Reset Filters
                </button>
            </div>
        </div>
    );
};

export default ReportFilters;
