import React from "react";
import { ChevronRight, TrendingUp, DollarSign, Award, Receipt, Eye, Calendar, Package } from "lucide-react";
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
        <div className="p-6 space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-linear-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <TrendingUp className="w-5 h-5 text-green-600" />
                                <h3 className="text-lg font-semibold text-green-800">Total Sales</h3>
                            </div>
                            <p className="text-sm text-green-600 mb-2">{dateLabel}</p>
                            <p className="text-3xl font-bold text-green-700">
                                {data.summary?.total_sales || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-xl">
                            <Receipt className="w-8 h-8 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <DollarSign className="w-5 h-5 text-blue-600" />
                                <h3 className="text-lg font-semibold text-blue-800">Total Revenue</h3>
                            </div>
                            <p className="text-sm text-blue-600 mb-2">{dateLabel}</p>
                            <p className="text-3xl font-bold text-blue-700">
                                {formatCurrency(data.summary?.total_revenue || 0)}
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-xl">
                            <TrendingUp className="w-8 h-8 text-blue-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Selling Products */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-linear-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Award className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Top Selling Products</h3>
                            <p className="text-sm text-gray-600">{dateLabel}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left py-3 px-6 font-semibold text-gray-700">Product</th>
                                <th className="text-left py-3 px-6 font-semibold text-gray-700">Category</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Quantity Sold</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {data.top_products && data.top_products.length > 0 ? (
                                data.top_products.map((product, index) => (
                                    <tr key={`top-product-${product.product_id || product.type}-${index}`} 
                                        className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-linear-to-br from-purple-100 to-pink-100 rounded-lg">
                                                    <Package className="w-4 h-4 text-purple-600" />
                                                </div>
                                                <span className="font-medium text-gray-900">{product.type}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-gray-700">{product.category_name}</td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="font-semibold text-gray-900">
                                                {parseFloat(product.total_quantity).toFixed(2)} kg
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="font-bold text-green-700">
                                                {formatCurrency(product.total_revenue)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-gray-500">
                                        <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p className="font-medium">No top products data available</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Sales */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-linear-to-r from-rose-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Receipt className="w-5 h-5 text-rose-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Recent Sales</h3>
                            <p className="text-sm text-gray-600">{dateLabel}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left py-3 px-6 font-semibold text-gray-700">Receipt #</th>
                                <th className="text-left py-3 px-6 font-semibold text-gray-700">Date</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Total Amount</th>
                                <th className="text-center py-3 px-6 font-semibold text-gray-700">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {paginatedSales && paginatedSales.length > 0 ? (
                                paginatedSales.map((sale) => (
                                    <tr key={sale.sale_id} 
                                        className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                                        onClick={() => onSaleClick(sale.sale_id)}>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-linear-to-br from-rose-100 to-pink-100 rounded-lg">
                                                    <Receipt className="w-4 h-4 text-rose-600" />
                                                </div>
                                                <span className="font-medium text-gray-900">{sale.receipt_no}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-2 text-gray-700">
                                                <Calendar className="w-4 h-4 text-gray-500" />
                                                <span>{format(parseISO(sale.sale_date), 'MMM dd, yyyy h:mm a')}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="font-bold text-green-700">
                                                {formatCurrency(sale.total_amount)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <button 
                                                className="flex items-center space-x-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md mx-auto"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSaleClick(sale.sale_id);
                                                }}
                                            >
                                                <Eye className="w-4 h-4" />
                                                <span>View</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-gray-500">
                                        <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p className="font-medium">No sales data available</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {data.detailed_sales && data.detailed_sales.length > 0 && (
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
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
