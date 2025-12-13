import React from "react";
import { Calculator, Percent, DollarSign, CreditCard, ArrowRight, AlertCircle, CheckCircle, Loader2 } from "lucide-react";

const TotalsSection = ({ 
    subtotal,
    discount,
    discountError,
    discountPercentageForCalculation,
    discountAmount,
    totalAmount,
    amountPaid,
    change,
    insufficientPayment,
    onDiscountChange,
    onAmountPaidChange,
    onCompleteSale,
    isLoading,
    cartLength,
    hasCartErrors
}) => {
    const isDisabled = isLoading ||
        cartLength === 0 ||
        !!discountError ||
        hasCartErrors ||
        insufficientPayment ||
        amountPaid === "" ||
        parseFloat(amountPaid) < 0;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-rose-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Calculator className="w-5 h-5 text-rose-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Order Summary</h3>
                        <p className="text-sm text-gray-600">Calculate totals and process payment</p>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-6">
                {/* Subtotal */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-700">Subtotal:</span>
                    </div>
                    <span className="text-lg font-semibold text-gray-900">₱{subtotal.toFixed(2)}</span>
                </div>

                {/* Discount Section */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                    <div className="flex items-center space-x-2">
                        <Percent className="w-4 h-4 text-rose-600" />
                        <label htmlFor="discount" className="font-medium text-gray-700">
                            Discount (%)
                        </label>
                    </div>
                    
                    <div className="space-y-2">
                        <input
                            type="number"
                            id="discount"
                            value={discount}
                            onChange={onDiscountChange}
                            placeholder="0-100"
                            className={`
                                w-full px-4 py-3 border rounded-lg transition-colors text-center text-lg font-medium
                                ${discountError 
                                    ? 'border-red-300 bg-red-50 text-red-700 focus:border-red-500 focus:ring-red-500' 
                                    : 'border-gray-300 bg-white text-gray-900 focus:border-rose-500 focus:ring-rose-500'
                                }
                                focus:outline-none focus:ring-2 focus:ring-opacity-50
                            `}
                            aria-describedby="discount-error"
                        />
                        
                        {discountError && (
                            <div id="discount-error" className="flex items-center space-x-2 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <span className="text-sm font-medium">{discountError}</span>
                            </div>
                        )}
                    </div>

                    {discountAmount > 0 && !discountError && (
                        <div className="flex items-center justify-between py-2 text-green-700">
                            <span className="font-medium">
                                Discount ({discountPercentageForCalculation.toFixed(0)}%):
                            </span>
                            <span className="font-semibold">- ₱{discountAmount.toFixed(2)}</span>
                        </div>
                    )}
                </div>

                {/* Total Amount */}
                <div className="bg-linear-to-r from-rose-100 to-pink-100 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                        <span className="text-2xl font-bold text-rose-700">₱{totalAmount.toFixed(2)}</span>
                    </div>
                </div>

                {/* Payment Section */}
                <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <CreditCard className="w-4 h-4 text-rose-600" />
                        <label htmlFor="amount-paid" className="font-medium text-gray-700">
                            Amount Paid
                        </label>
                    </div>

                    <input
                        type="number"
                        id="amount-paid"
                        value={amountPaid}
                        onChange={onAmountPaidChange}
                        min="0"
                        step="0.01"
                        className={`
                            w-full px-4 py-3 border rounded-lg transition-colors text-center text-lg font-medium
                            ${insufficientPayment || parseFloat(amountPaid) < 0
                                ? 'border-red-300 bg-red-50 text-red-700 focus:border-red-500 focus:ring-red-500' 
                                : 'border-gray-300 bg-white text-gray-900 focus:border-rose-500 focus:ring-rose-500'
                            }
                            focus:outline-none focus:ring-2 focus:ring-opacity-50
                        `}
                        placeholder="Enter amount paid"
                        aria-describedby="payment-error"
                    />

                    {/* Payment Validation Messages */}
                    {insufficientPayment && amountPaid !== "" && parseFloat(amountPaid) >= 0 && (
                        <div id="payment-error" className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            <div className="text-red-700">
                                <p className="font-medium">Insufficient Payment!</p>
                                <p className="text-sm">
                                    Need ₱{(totalAmount - (parseFloat(amountPaid) || 0)).toFixed(2)} more.
                                </p>
                            </div>
                        </div>
                    )}

                    {parseFloat(amountPaid) < 0 && (
                        <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            <span className="text-red-700 font-medium">Amount paid cannot be negative.</span>
                        </div>
                    )}

                    {/* Change Display */}
                    {change > 0 && !insufficientPayment && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                    <span className="font-medium text-green-800">Change:</span>
                                </div>
                                <span className="text-xl font-bold text-green-700">₱{change.toFixed(2)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Complete Sale Button */}
                <button
                    onClick={onCompleteSale}
                    disabled={isDisabled}
                    className={`
                        w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300
                        ${isDisabled
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-linear-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                        }
                        focus:outline-none focus:ring-4 focus:ring-rose-500 focus:ring-opacity-50
                        disabled:transform-none disabled:shadow-none
                    `}
                    aria-busy={isLoading}
                >
                    <div className="flex items-center justify-center space-x-2">
                        {isLoading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Processing...</span>
                            </>
                        ) : (
                            <>
                                <span>Complete Sale</span>
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </div>
                </button>

                {/* Helper Text */}
                {cartLength === 0 && (
                    <p className="text-center text-sm text-gray-500">
                        Add items to cart to complete a sale
                    </p>
                )}
            </div>
        </div>
    );
};

export default TotalsSection;
