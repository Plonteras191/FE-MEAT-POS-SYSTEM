import React from "react";
import { Filter, RefreshCw, Tag, Receipt, Package, FileText } from "lucide-react";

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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="categoryId" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                                <Tag className="w-4 h-4" />
                                <span>Category</span>
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={filters.categoryId}
                                onChange={onFilterChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors bg-white text-gray-900"
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category.category_id} value={category.category_id}>
                                        {category.category_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="space-y-2">
                            <label htmlFor="receiptNo" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                                <Receipt className="w-4 h-4" />
                                <span>Receipt Number</span>
                            </label>
                            <input
                                type="text"
                                id="receiptNo"
                                name="receiptNo"
                                value={filters.receiptNo}
                                onChange={onFilterChange}
                                placeholder="Search by receipt number..."
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors bg-white text-gray-900"
                            />
                        </div>
                    </div>
                );
            
            case 'stock_adjustments':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="productId" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                                <Package className="w-4 h-4" />
                                <span>Product</span>
                            </label>
                            <select
                                id="productId"
                                name="productId"
                                value={filters.productId}
                                onChange={onFilterChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors bg-white text-gray-900"
                            >
                                <option value="">All Products</option>
                                {products.map(product => (
                                    <option key={product.product_id} value={product.product_id}>
                                        {product.type}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="space-y-2">
                            <label htmlFor="reason" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                                <FileText className="w-4 h-4" />
                                <span>Adjustment Type</span>
                            </label>
                            <select
                                id="reason"
                                name="reason"
                                value={filters.reason}
                                onChange={onFilterChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-colors bg-white text-gray-900"
                            >
                                <option value="">All Types</option>
                                <option value="add">Addition</option>
                                <option value="remove">Removal</option>
                            </select>
                        </div>
                    </div>
                );
            
            default:
                return (
                    <div className="text-center py-8 text-gray-500">
                        <Filter className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No additional filters available for this report</p>
                    </div>
                );
        }
    };

    const hasActiveFilters = activeTab === 'sales' 
        ? filters.categoryId || filters.receiptNo
        : activeTab === 'stock_adjustments'
        ? filters.productId || filters.reason
        : false;

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-linear-to-br from-purple-100 to-indigo-100 rounded-lg">
                        <Filter className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Additional Filters</h3>
                        <p className="text-sm text-gray-600">
                            {hasActiveFilters ? 'Filters applied' : 'Refine your report data'}
                        </p>
                    </div>
                </div>
                
                {hasActiveFilters && (
                    <button 
                        onClick={onResetFilters}
                        className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200 font-medium"
                    >
                        <RefreshCw className="w-4 h-4" />
                        <span>Reset</span>
                    </button>
                )}
            </div>
            
            <div className="space-y-4">
                {renderFilters()}
            </div>
        </div>
    );
};

export default ReportFilters;
