import React from "react";
import Modal from "../Modal";
import { Package2, Scale, DollarSign, Truck, AlertCircle, ShoppingCart } from "lucide-react";

const QuantityModal = ({ 
    isOpen,
    onClose,
    product,
    quantity,
    error,
    onQuantityChange,
    onConfirm,
    getSupplierName
}) => {
    const isDisabled = !!error || !quantity || parseFloat(quantity) <= 0;
    const calculatedSubtotal = quantity && product ? (parseFloat(quantity) * parseFloat(product.price)).toFixed(2) : '0.00';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title=""
            type="info"
        >
            <div className="p-6">
                {/* Header */}
                <div className="flex items-center space-x-3 mb-6">
                    <div className="p-3 bg-linear-to-br from-rose-100 to-pink-100 rounded-xl">
                        <ShoppingCart className="w-6 h-6 text-rose-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Add to Cart</h3>
                        <p className="text-gray-600">{product?.type || "Product"}</p>
                    </div>
                </div>

                {/* Product Information */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-linear-to-br from-rose-100 to-pink-100 rounded-lg">
                            <Package2 className="w-4 h-4 text-rose-600" />
                        </div>
                        <span className="font-semibold text-gray-900">{product?.type || "N/A"}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div className="flex items-center space-x-2">
                            <Scale className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-xs font-medium text-gray-600">Available</p>
                                <p className="font-semibold text-gray-900">{product?.weight || 0} kg</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <div>
                                <p className="text-xs font-medium text-gray-600">Price</p>
                                <p className="font-semibold text-green-700">₱{product?.price || 0}/kg</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Truck className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-xs font-medium text-gray-600">Supplier</p>
                                <p className="font-semibold text-gray-900">{product ? getSupplierName(product) : 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quantity Input */}
                <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                        <Scale className="w-5 h-5 text-rose-600" />
                        <label htmlFor="quantity-input" className="text-lg font-semibold text-gray-900">
                            Quantity (kg)
                        </label>
                    </div>

                    <input
                        type="number"
                        id="quantity-input"
                        value={quantity}
                        onChange={onQuantityChange}
                        min="0.01"
                        step="0.01"
                        className={`
                            w-full px-4 py-4 text-xl font-semibold text-center border rounded-xl transition-all duration-300
                            ${error 
                                ? 'border-red-300 bg-red-50 text-red-700 focus:border-red-500 focus:ring-red-500' 
                                : 'border-gray-300 bg-white text-gray-900 focus:border-rose-500 focus:ring-rose-500'
                            }
                            focus:outline-none focus:ring-4 focus:ring-opacity-50 focus:shadow-lg
                        `}
                        placeholder="Enter quantity"
                        autoFocus
                        aria-describedby="quantity-error"
                    />

                    {error && (
                        <div id="quantity-error" className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            <span className="text-red-700 font-medium">{error}</span>
                        </div>
                    )}

                    {/* Subtotal Preview */}
                    {quantity && !error && parseFloat(quantity) > 0 && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                            <div className="flex items-center justify-between">
                                <span className="text-green-800 font-medium">Subtotal:</span>
                                <span className="text-xl font-bold text-green-700">₱{calculatedSubtotal}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 mt-8">
                    <button
                        onClick={onClose}
                        className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50"
                    >
                        Cancel
                    </button>
                    
                    <button
                        onClick={onConfirm}
                        disabled={isDisabled}
                        className={`
                            flex-1 px-6 py-3 font-semibold rounded-xl transition-all duration-300
                            ${isDisabled
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-linear-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                            }
                            focus:outline-none focus:ring-4 focus:ring-rose-500 focus:ring-opacity-50
                            disabled:transform-none disabled:shadow-none
                        `}
                    >
                        <div className="flex items-center justify-center space-x-2">
                            <ShoppingCart className="w-5 h-5" />
                            <span>Add to Cart</span>
                        </div>
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default QuantityModal;
