import React from "react";
import Modal from "../Modal";
import { Package, Scale, Plus, Minus, FileText, AlertCircle } from "lucide-react";

const StockAdjustmentModal = ({
    isOpen,
    onClose,
    onSubmit,
    product,
    reason,
    quantity,
    notes,
    error,
    onChange,
    isLoading
}) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit();
    };

    const isAdding = reason === "add";
    const actionIcon = isAdding ? Plus : Minus;
    const actionColor = isAdding ? "green" : "orange";
    const bgGradient = isAdding ? "bg-linear-to-r from-green-500 to-emerald-600" : "bg-linear-to-r from-orange-500 to-red-500";

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${bgGradient} flex items-center justify-center`}>
                        <actionIcon size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {isAdding ? "Add Stock" : "Remove Stock"}
                        </h2>
                        <p className="text-sm text-gray-600">Adjust inventory levels</p>
                    </div>
                </div>
            }
            type="form"
            actionButtons={[
                { 
                    label: "Cancel", 
                    type: "secondary", 
                    onClick: onClose, 
                    disabled: isLoading,
                    className: "px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-200 disabled:opacity-50"
                },
                { 
                    label: isLoading ? "Processing..." : `${isAdding ? "Add" : "Remove"} Stock`, 
                    type: "primary", 
                    onClick: onSubmit, 
                    disabled: isLoading || !quantity || parseFloat(quantity) <= 0,
                    className: `px-6 py-3 ${bgGradient} text-white rounded-xl font-semibold hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`
                }
            ]}
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Product Information Card */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-linear-to-br from-rose-100 to-pink-100 flex items-center justify-center">
                            <Package size={16} className="text-rose-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">{product?.type}</h3>
                            <p className="text-sm text-gray-600">Current inventory details</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-500 mb-1">Current Stock</p>
                            <p className="font-bold text-gray-900 text-lg">{product?.weight} kg</p>
                        </div>
                        <div>
                            <p className="text-gray-500 mb-1">After Adjustment</p>
                            <p className={`font-bold text-lg ${
                                quantity && parseFloat(quantity) > 0 
                                    ? isAdding 
                                        ? "text-green-600" 
                                        : "text-orange-600"
                                    : "text-gray-400"
                            }`}>
                                {quantity && parseFloat(quantity) > 0
                                    ? `${isAdding 
                                        ? (parseFloat(product?.weight || 0) + parseFloat(quantity)).toFixed(2)
                                        : Math.max(0, parseFloat(product?.weight || 0) - parseFloat(quantity)).toFixed(2)
                                    } kg`
                                    : "-- kg"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-red-900 mb-1">Adjustment Error</h3>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Quantity Input */}
                <div className="space-y-2">
                    <label htmlFor="quantity" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <Scale size={16} className={`text-${actionColor}-500`} />
                        Quantity to {reason} (kg) *
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            min="0.01"
                            step="0.01"
                            placeholder="e.g., 2.5"
                            value={quantity}
                            onChange={onChange}
                            required
                            disabled={isLoading}
                            autoFocus
                            className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed ${
                                error 
                                    ? "border-red-300 focus:border-red-500 focus:ring-red-200" 
                                    : `border-${actionColor}-200 focus:border-${actionColor}-500 focus:ring-${actionColor}-200`
                            }`}
                        />
                        <div className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-${actionColor}-500`}>
                            <actionIcon size={18} />
                        </div>
                    </div>
                    <p className="text-xs text-gray-500">
                        {isAdding 
                            ? "Enter the amount to add to inventory" 
                            : `Enter the amount to remove (max: ${product?.weight || 0} kg)`}
                    </p>
                </div>

                {/* Notes Input */}
                <div className="space-y-2">
                    <label htmlFor="notes" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FileText size={16} className="text-gray-500" />
                        Notes (optional)
                    </label>
                    <textarea
                        id="notes"
                        name="notes"
                        placeholder={`Reason for ${reason === "add" ? "adding" : "removing"} stock (e.g., ${
                            isAdding 
                                ? "New delivery, Restocking, Inventory correction"
                                : "Spoilage, Sale, Damage, Expiry"
                        })`}
                        value={notes}
                        onChange={onChange}
                        rows="3"
                        disabled={isLoading}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-400 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed resize-none"
                    />
                </div>

                {/* Required Fields Notice */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm text-blue-700 font-medium flex items-center gap-2">
                        <AlertCircle size={16} />
                        * Required field - Quantity must be greater than 0
                    </p>
                </div>
            </form>
        </Modal>
    );
};

export default StockAdjustmentModal;
