import React from "react";
import { format, parseISO } from "date-fns";
import { Package, DollarSign, AlertTriangle, CheckCircle, Calendar, Scale, Truck, Tag } from "lucide-react";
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
        <div className="p-6 space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-linear-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <Package className="w-5 h-5 text-blue-600" />
                                <h3 className="text-lg font-semibold text-blue-800">Total Items</h3>
                            </div>
                            <p className="text-3xl font-bold text-blue-700">
                                {data.summary?.total_items || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-xl">
                            <Package className="w-8 h-8 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <DollarSign className="w-5 h-5 text-green-600" />
                                <h3 className="text-lg font-semibold text-green-800">Inventory Value</h3>
                            </div>
                            <p className="text-3xl font-bold text-green-700">
                                {formatCurrency(data.summary?.total_value || 0)}
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-xl">
                            <DollarSign className="w-8 h-8 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-red-50 to-rose-50 border border-red-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                                <h3 className="text-lg font-semibold text-red-800">Low Stock Items</h3>
                            </div>
                            <p className="text-3xl font-bold text-red-700">
                                {data.summary?.low_stock_count || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-red-100 rounded-xl">
                            <AlertTriangle className="w-8 h-8 text-red-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-linear-to-r from-purple-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Package className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Current Inventory</h3>
                            <p className="text-sm text-gray-600">Complete product inventory status</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Supplier</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Stock (kg)</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Price/kg</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Expiry</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Alert Level</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Value</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {paginatedProducts && paginatedProducts.length > 0 ? (
                                paginatedProducts.map((product) => {
                                    const isLowStock = parseFloat(product.current_stock) <= parseFloat(product.stock_alert);
                                    return (
                                        <tr key={product.product_id} 
                                            className={`hover:bg-gray-50 transition-colors duration-200 ${isLowStock ? 'bg-red-25' : ''}`}>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`p-2 rounded-lg ${isLowStock ? 'bg-red-100' : 'bg-blue-100'}`}>
                                                        <Package className={`w-4 h-4 ${isLowStock ? 'text-red-600' : 'text-blue-600'}`} />
                                                    </div>
                                                    <span className="font-medium text-gray-900">{product.type}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <Tag className="w-4 h-4 text-gray-500" />
                                                    <span className="text-gray-700">{product.category_name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <Truck className="w-4 h-4 text-gray-500" />
                                                    <span className="text-gray-700">{product.supplier}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <Scale className="w-4 h-4 text-gray-500" />
                                                    <span className={`font-semibold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                                                        {parseFloat(product.current_stock).toFixed(2)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className="font-semibold text-green-700">
                                                    {formatCurrency(product.price)}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {product.expiry_date ? (
                                                    <div className="flex items-center justify-center space-x-1">
                                                        <Calendar className="w-4 h-4 text-gray-500" />
                                                        <span className="text-sm text-gray-700">
                                                            {format(parseISO(product.expiry_date), 'MMM dd, yyyy')}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-500">N/A</span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className="text-sm text-gray-600">
                                                    {parseFloat(product.stock_alert).toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className="font-bold text-green-700">
                                                    {formatCurrency(product.inventory_value)}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                {isLowStock ? (
                                                    <div className="flex items-center justify-center space-x-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                                                        <AlertTriangle className="w-4 h-4" />
                                                        <span>Low Stock</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                                        <CheckCircle className="w-4 h-4" />
                                                        <span>OK</span>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-gray-500">
                                        <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p className="font-medium">No inventory data available</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {data.products && data.products.length > 0 && (
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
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
