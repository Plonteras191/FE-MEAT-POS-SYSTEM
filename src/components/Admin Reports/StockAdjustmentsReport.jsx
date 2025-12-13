import React from "react";
import { format, parseISO } from "date-fns";
import { ArrowUpDown, TrendingUp, TrendingDown, Package, Calendar, FileText, Hash, Plus, Minus } from "lucide-react";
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
        <div className="p-6 space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-linear-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <ArrowUpDown className="w-5 h-5 text-blue-600" />
                                <h3 className="text-sm font-semibold text-blue-800">Total Adjustments</h3>
                            </div>
                            <p className="text-xs text-blue-600 mb-1">{dateLabel}</p>
                            <p className="text-2xl font-bold text-blue-700">
                                {data.summary?.total_adjustments || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-xl">
                            <ArrowUpDown className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <TrendingUp className="w-5 h-5 text-green-600" />
                                <h3 className="text-sm font-semibold text-green-800">Stock Additions</h3>
                            </div>
                            <p className="text-2xl font-bold text-green-700">
                                {parseFloat(data.summary?.total_additions || 0).toFixed(2)} kg
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 rounded-xl">
                            <Plus className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-red-50 to-rose-50 border border-red-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <TrendingDown className="w-5 h-5 text-red-600" />
                                <h3 className="text-sm font-semibold text-red-800">Stock Reductions</h3>
                            </div>
                            <p className="text-2xl font-bold text-red-700">
                                {parseFloat(data.summary?.total_reductions || 0).toFixed(2)} kg
                            </p>
                        </div>
                        <div className="p-3 bg-red-100 rounded-xl">
                            <Minus className="w-6 h-6 text-red-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-linear-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-2 mb-2">
                                <Package className="w-5 h-5 text-purple-600" />
                                <h3 className="text-sm font-semibold text-purple-800">Affected Products</h3>
                            </div>
                            <p className="text-2xl font-bold text-purple-700">
                                {data.summary?.affected_products || 0}
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-xl">
                            <Package className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Adjusted Products */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-linear-to-r from-orange-50 to-yellow-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <TrendingUp className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Top Manually Adjusted Products</h3>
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
                                <th className="text-center py-3 px-6 font-semibold text-gray-700">Count</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Net Change</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Additions</th>
                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Reductions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {data.top_products && data.top_products.length > 0 ? (
                                data.top_products.map((product, index) => (
                                    <tr key={`top-adjusted-${product.product_id}-${index}`} 
                                        className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-blue-100 rounded-lg">
                                                    <Package className="w-4 h-4 text-blue-600" />
                                                </div>
                                                <span className="font-medium text-gray-900">{product.type}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-gray-700">{product.category_name}</td>
                                        <td className="py-4 px-6 text-center">
                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                {product.adjustment_count}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className={`font-bold ${parseFloat(product.net_change) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                                                {parseFloat(product.net_change) >= 0 ? '+' : ''}{parseFloat(product.net_change).toFixed(2)} kg
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="font-semibold text-green-700">
                                                +{parseFloat(product.additions || 0).toFixed(2)} kg
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <span className="font-semibold text-red-700">
                                                -{parseFloat(Math.abs(product.reductions) || 0).toFixed(2)} kg
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-gray-500">
                                        <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p className="font-medium">No top adjusted products data available</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Adjustments */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-linear-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                            <ArrowUpDown className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Recent Manual Stock Adjustments</h3>
                            <p className="text-sm text-gray-600">{dateLabel}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">ID</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Type</th>
                                <th className="text-right py-3 px-4 font-semibold text-gray-700">Change</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Date</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Reason</th>
                                <th className="text-center py-3 px-4 font-semibold text-gray-700">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {paginatedAdjustments && paginatedAdjustments.length > 0 ? (
                                paginatedAdjustments.map((adjustment) => {
                                    const isAddition = parseFloat(adjustment.quantity_change) >= 0;
                                    return (
                                        <tr key={adjustment.adjustment_id} 
                                            className="hover:bg-gray-50 transition-colors duration-200">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <Hash className="w-4 h-4 text-gray-500" />
                                                    <span className="font-mono text-sm text-gray-700">
                                                        {adjustment.adjustment_id}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center space-x-2">
                                                    <Package className="w-4 h-4 text-gray-500" />
                                                    <span className="font-medium text-gray-900">
                                                        {adjustment.product_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-gray-700">{adjustment.category_name}</td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                                                    isAddition 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {isAddition ? (
                                                        <>
                                                            <Plus className="w-3 h-3 mr-1" />
                                                            Addition
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Minus className="w-3 h-3 mr-1" />
                                                            Reduction
                                                        </>
                                                    )}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <span className={`font-bold ${isAddition ? 'text-green-700' : 'text-red-700'}`}>
                                                    {isAddition ? '+' : '-'}{parseFloat(Math.abs(adjustment.quantity_change)).toFixed(2)} kg
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center space-x-1">
                                                    <Calendar className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-700">
                                                        {format(parseISO(adjustment.adjustment_date), 'MMM dd, yyyy h:mm a')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center space-x-1">
                                                    <FileText className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-700">{adjustment.reason}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span className="text-sm text-gray-600 max-w-xs truncate">
                                                    {adjustment.notes || 'N/A'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center text-gray-500">
                                        <ArrowUpDown className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p className="font-medium">No adjustment data available</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {data.adjustments && data.adjustments.length > 0 && (
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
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
