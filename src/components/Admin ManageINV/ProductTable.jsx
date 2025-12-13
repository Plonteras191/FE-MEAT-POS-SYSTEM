import React from "react";
import { format, parseISO } from "date-fns";
import { 
    Edit, 
    Trash2, 
    RotateCcw, 
    Plus, 
    Minus, 
    Package, 
    Calendar,
    AlertTriangle,
    CheckCircle,
    Clock,
    ChevronLeft,
    ChevronRight,
    Loader
} from "lucide-react";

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
        if (product.is_deleted === '1') {
            return (
                <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-800 px-3 py-1.5 rounded-full text-xs font-bold">
                    <Trash2 size={12} />
                    REMOVED
                </span>
            );
        }
        
        const weight = parseFloat(product.weight);
        const stockAlert = parseFloat(product.stock_alert);
        const daysLeft = getDaysUntilExpiry(product.expiry_date);
        
        if (daysLeft !== null && daysLeft <= 0) {
            return (
                <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-800 px-3 py-1.5 rounded-full text-xs font-bold">
                    <AlertTriangle size={12} />
                    EXPIRED
                </span>
            );
        }
        
        if (weight === 0) {
            return (
                <span className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-800 px-3 py-1.5 rounded-full text-xs font-bold">
                    <AlertTriangle size={12} />
                    NO STOCK
                </span>
            );
        }
        
        if (daysLeft !== null && daysLeft <= expiryWarningDays) {
            return (
                <span className="inline-flex items-center gap-1.5 bg-yellow-100 text-yellow-800 px-3 py-1.5 rounded-full text-xs font-bold">
                    <Clock size={12} />
                    {daysLeft} day{daysLeft !== 1 ? 's' : ''}
                </span>
            );
        }
        
        if (weight > 0 && weight <= stockAlert) {
            return (
                <span className="inline-flex items-center gap-1.5 bg-orange-100 text-orange-800 px-3 py-1.5 rounded-full text-xs font-bold">
                    <AlertTriangle size={12} />
                    LOW STOCK
                </span>
            );
        }
        
        return (
            <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-bold">
                <CheckCircle size={12} />
                FRESH
            </span>
        );
    };

    return (
        <div className="w-full">
            {/* Header */}
            <div className="bg-linear-to-r from-rose-500 to-pink-600 px-6 py-5 rounded-t-2xl">
                <h3 className="text-white font-bold text-xl flex items-center gap-3">
                    <Package size={24} />
                    {showDeleted ? 'Removed Product Inventory' : 'Active Product Inventory'}
                    {categoryFilter !== "all" && categories.find(cat => cat.category_id === categoryFilter) && (
                        <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                            {categories.find(cat => cat.category_id === categoryFilter)?.category_name}
                        </span>
                    )}
                </h3>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="bg-white p-12 flex items-center justify-center">
                    <div className="text-center">
                        <Loader className="h-8 w-8 text-rose-500 animate-spin mx-auto mb-3" />
                        <p className="text-gray-600 font-medium">Loading products...</p>
                    </div>
                </div>
            )}

            {/* Table Content */}
            {!isLoading && (
                <>
                    {products.length === 0 ? (
                        <div className="bg-white p-12 text-center rounded-b-2xl">
                            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-gray-600 font-semibold text-lg mb-2">No Products Found</h3>
                            <p className="text-gray-500">
                                {showDeleted
                                    ? (categoryFilter !== "all" ? "No removed products found in this category" : "No removed products found")
                                    : (categoryFilter !== "all" ? "No active products found in this category" : "No active products found")}
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table */}
                            <div className="hidden lg:block bg-white overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-rose-100">
                                        <thead className="bg-rose-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Product</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Category</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Supplier</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Weight (kg)</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Price (PHP/kg)</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Expiry Date</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Status</th>
                                                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-rose-900 uppercase tracking-wider">Alert Level</th>
                                                <th scope="col" className="px-6 py-4 text-center text-xs font-bold text-rose-900 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-rose-100">
                                            {products.map((product) => (
                                                <tr key={product.product_id} className="hover:bg-rose-50 transition-colors duration-200">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-rose-100 to-pink-100 flex items-center justify-center mr-3">
                                                                <Package size={16} className="text-rose-600" />
                                                            </div>
                                                            <span className="font-semibold text-gray-900">{product.type}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{product.category_name || 'N/A'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{product.supplier || 'N/A'}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-sm font-semibold text-gray-900">{product.weight} kg</span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-sm font-semibold text-green-600">₱{product.price}</span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-1 text-sm text-gray-600">
                                                            <Calendar size={14} />
                                                            {formatDate(product.expiry_date)}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(product)}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{product.stock_alert} kg</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        {product.is_deleted === '1' ? (
                                                            <button
                                                                onClick={() => onRestore(product.product_id)}
                                                                disabled={isLoading}
                                                                className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-green-200 transition-all duration-200 disabled:opacity-50"
                                                            >
                                                                <RotateCcw size={14} />
                                                                Restore
                                                            </button>
                                                        ) : (
                                                            <div className="flex items-center justify-center gap-1">
                                                                <button
                                                                    onClick={() => onEdit(product)}
                                                                    disabled={isLoading}
                                                                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                                                                    title="Edit Product"
                                                                >
                                                                    <Edit size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => onSoftDelete(product.product_id)}
                                                                    disabled={isLoading}
                                                                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                                                                    title="Remove Product"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => onAddStock(product)}
                                                                    disabled={isLoading}
                                                                    className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                                                                    title="Add Stock"
                                                                >
                                                                    <Plus size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => onRemoveStock(product)}
                                                                    disabled={parseFloat(product.weight) <= 0 || isLoading}
                                                                    className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-all duration-200 disabled:opacity-50"
                                                                    title="Remove Stock"
                                                                >
                                                                    <Minus size={16} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Mobile Cards */}
                            <div className="lg:hidden bg-white">
                                <div className="divide-y divide-rose-100">
                                    {products.map((product) => (
                                        <div key={product.product_id} className="p-4 hover:bg-rose-50 transition-colors duration-200">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center">
                                                    <div className="w-12 h-12 rounded-xl bg-linear-to-br from-rose-100 to-pink-100 flex items-center justify-center mr-3">
                                                        <Package size={20} className="text-rose-600" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-gray-900">{product.type}</h3>
                                                        <p className="text-sm text-gray-600">{product.category_name || 'N/A'}</p>
                                                    </div>
                                                </div>
                                                {getStatusBadge(product)}
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                                                <div>
                                                    <p className="text-gray-500">Supplier</p>
                                                    <p className="font-medium text-gray-900">{product.supplier || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500">Weight</p>
                                                    <p className="font-medium text-gray-900">{product.weight} kg</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500">Price</p>
                                                    <p className="font-medium text-green-600">₱{product.price}/kg</p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500">Expiry</p>
                                                    <p className="font-medium text-gray-900">{formatDate(product.expiry_date)}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-500">Alert: {product.stock_alert} kg</span>
                                                <div className="flex items-center gap-2">
                                                    {product.is_deleted === '1' ? (
                                                        <button
                                                            onClick={() => onRestore(product.product_id)}
                                                            disabled={isLoading}
                                                            className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-semibold"
                                                        >
                                                            <RotateCcw size={14} />
                                                            Restore
                                                        </button>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => onEdit(product)}
                                                                disabled={isLoading}
                                                                className="p-2 text-blue-600 bg-blue-100 rounded-lg"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => onSoftDelete(product.product_id)}
                                                                disabled={isLoading}
                                                                className="p-2 text-red-600 bg-red-100 rounded-lg"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => onAddStock(product)}
                                                                disabled={isLoading}
                                                                className="p-2 text-green-600 bg-green-100 rounded-lg"
                                                            >
                                                                <Plus size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => onRemoveStock(product)}
                                                                disabled={parseFloat(product.weight) <= 0 || isLoading}
                                                                className="p-2 text-orange-600 bg-orange-100 rounded-lg disabled:opacity-50"
                                                            >
                                                                <Minus size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {products.length > 0 && (
                        <div className="bg-white px-6 py-4 border-t border-rose-100 rounded-b-2xl">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-gray-600">
                                    Showing page <span className="font-semibold text-gray-900">{currentPage}</span> of{' '}
                                    <span className="font-semibold text-gray-900">{totalPages}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onPageChange(currentPage - 1)}
                                        disabled={currentPage === 1 || isLoading}
                                        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                    >
                                        <ChevronLeft size={16} />
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => onPageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages || isLoading}
                                        className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                    >
                                        Next
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ProductTable;
