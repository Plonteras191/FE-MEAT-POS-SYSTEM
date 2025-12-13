import React from "react";
import { Printer, X, Receipt, Calendar, DollarSign, Percent, Package, Scale } from "lucide-react";
import { format, parseISO } from "date-fns";

const SaleDetailModal = ({ 
    isOpen, 
    sale, 
    onClose, 
    onPrint,
    formatCurrency 
}) => {
    if (!isOpen || !sale) return null;

    const calculateSubtotal = (saleData) => {
        const discountPercentage = parseFloat(saleData.discount || 0);
        const totalAmount = parseFloat(saleData.total_amount);
        return discountPercentage > 0 
            ? totalAmount / (1 - (discountPercentage / 100))
            : totalAmount;
    };

    const calculateDiscountAmount = (saleData) => {
        const subtotal = calculateSubtotal(saleData);
        const totalAmount = parseFloat(saleData.total_amount);
        return subtotal - totalAmount;
    };

    const calculateChange = (saleData) => {
        return saleData.change_amount || 
            parseFloat(saleData.amount_paid) - parseFloat(saleData.total_amount);
    };

    const subtotal = calculateSubtotal(sale);
    const discountAmount = calculateDiscountAmount(sale);
    const discountPercentage = parseFloat(sale.discount || 0);

    return (
        <>
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300"
                onClick={onClose}
            />
            
            {/* Modal */}
            <div className="fixed inset-0 z-50 overflow-y-auto">
                <div className="flex items-center justify-center min-h-full p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="bg-linear-to-r from-rose-50 to-pink-50 px-8 py-6 border-b border-gray-200 rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-white rounded-xl shadow-sm">
                                        <Receipt className="w-6 h-6 text-rose-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900">
                                            Sale Details
                                        </h2>
                                        <p className="text-rose-600 font-semibold">
                                            Receipt #{sale.receipt_no}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center space-x-3 print:hidden">
                                    <button 
                                        onClick={onPrint}
                                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm"
                                    >
                                        <Printer className="w-4 h-4" />
                                        <span>Print</span>
                                    </button>
                                    <button 
                                        onClick={onClose}
                                        className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-8 space-y-8">
                            {/* Sale Information */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                                        <Calendar className="w-5 h-5 text-gray-600" />
                                        <span>Transaction Details</span>
                                    </h3>
                                    
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                            <span className="font-medium text-gray-700">Date & Time:</span>
                                            <span className="text-gray-900">
                                                {format(parseISO(sale.sale_date), 'MMM dd, yyyy h:mm a')}
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                            <span className="font-medium text-gray-700">Receipt Number:</span>
                                            <span className="font-mono text-gray-900">{sale.receipt_no}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h3 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                                        <DollarSign className="w-5 h-5 text-gray-600" />
                                        <span>Payment Summary</span>
                                    </h3>
                                    
                                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700">Subtotal:</span>
                                            <span className="font-semibold text-gray-900">{formatCurrency(subtotal)}</span>
                                        </div>
                                        
                                        {discountPercentage > 0 && (
                                            <div className="flex items-center justify-between text-red-600">
                                                <div className="flex items-center space-x-1">
                                                    <Percent className="w-4 h-4" />
                                                    <span>Discount ({discountPercentage}%):</span>
                                                </div>
                                                <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                                            </div>
                                        )}
                                        
                                        <div className="border-t border-gray-200 pt-3">
                                            <div className="flex items-center justify-between text-lg font-bold">
                                                <span className="text-gray-900">Total Amount:</span>
                                                <span className="text-green-700">{formatCurrency(sale.total_amount)}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700">Amount Paid:</span>
                                            <span className="font-semibold text-blue-700">{formatCurrency(sale.amount_paid)}</span>
                                        </div>
                                        
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700">Change:</span>
                                            <span className="font-semibold text-gray-900">
                                                {formatCurrency(calculateChange(sale))}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Products Sold */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                                    <Package className="w-5 h-5 text-gray-600" />
                                    <span>Products Sold</span>
                                </h3>
                                
                                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-200">
                                                <th className="text-left py-3 px-6 font-semibold text-gray-700">Product</th>
                                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Quantity</th>
                                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Price/kg</th>
                                                <th className="text-right py-3 px-6 font-semibold text-gray-700">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {sale.items && sale.items.length > 0 ? (
                                                sale.items.map((item, index) => (
                                                    <tr key={`item-${item.sale_item_id || index}`} 
                                                        className="hover:bg-gray-50 transition-colors duration-200">
                                                        <td className="py-4 px-6">
                                                            <div className="flex items-center space-x-3">
                                                                <div className="p-2 bg-blue-100 rounded-lg">
                                                                    <Package className="w-4 h-4 text-blue-600" />
                                                                </div>
                                                                <span className="font-medium text-gray-900">{item.type}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-6 text-right">
                                                            <div className="flex items-center justify-end space-x-2">
                                                                <Scale className="w-4 h-4 text-gray-500" />
                                                                <span className="font-semibold text-gray-900">
                                                                    {parseFloat(item.quantity).toFixed(2)} kg
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-6 text-right">
                                                            <span className="font-medium text-gray-700">
                                                                {formatCurrency(item.price_per_kg)}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-6 text-right">
                                                            <span className="font-bold text-green-700">
                                                                {formatCurrency(item.quantity * item.price_per_kg)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="py-8 text-center text-gray-500">
                                                        <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                        <p>No items found</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SaleDetailModal;
