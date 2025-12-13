import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { parseISO } from "date-fns";
import Modal from "../Modal";
import { Package, Tag, Truck, Scale, DollarSign, Calendar, Bell, AlertCircle, ChevronDown } from "lucide-react";

const ProductForm = ({
    isOpen,
    onClose,
    onSubmit,
    formData,
    onChange,
    onDateChange,
    categories,
    isLoading,
    editingId,
    validationErrors,
    formError
}) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(e);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editingId ? "Edit Product Details" : "Add New Product"}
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
                    label: isLoading ? "Processing..." : (editingId ? "Update Product" : "Add Product"), 
                    type: "primary", 
                    onClick: onSubmit, 
                    isSubmit: true, 
                    disabled: isLoading,
                    className: "px-6 py-3 bg-linear-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:from-rose-600 hover:to-pink-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                }
            ]}
        >
            <div className="max-w-4xl">
                {/* Error Messages */}
                {(formError || validationErrors.length > 0) && (
                    <div className="mb-6">
                        {formError && (
                            <div className="bg-red-50 border-l-4 border-red-500 rounded-xl p-4 mb-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                                        <p className="text-sm text-red-700">{formError}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                        {validationErrors.length > 0 && (
                            <div className="bg-rose-50 border-l-4 border-rose-500 rounded-xl p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-semibold text-rose-900 mb-2">Please correct the following errors:</h3>
                                        <ul className="text-sm text-rose-700 space-y-1">
                                            {validationErrors.map((error, index) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <span className="text-rose-500 mt-1">•</span>
                                                    {error}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Product Basic Info */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Product Type */}
                        <div className="space-y-2">
                            <label htmlFor="type" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Package size={16} className="text-rose-500" />
                                Product Type *
                            </label>
                            <input 
                                type="text" 
                                id="type" 
                                name="type" 
                                placeholder="e.g., Chicken Breast, Beef Sirloin" 
                                value={formData.type} 
                                onChange={onChange} 
                                required 
                                disabled={isLoading} 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Category */}
                        <div className="space-y-2">
                            <label htmlFor="category_id" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Tag size={16} className="text-rose-500" />
                                Category *
                            </label>
                            <div className="relative">
                                <select 
                                    id="category_id" 
                                    name="category_id" 
                                    value={formData.category_id} 
                                    onChange={onChange} 
                                    required 
                                    disabled={isLoading}
                                    className="w-full appearance-none px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                                >
                                    <option value="" disabled>Select Category...</option>
                                    {Array.isArray(categories) && categories.map(cat => (
                                        <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                                    ))}
                                    <option value="custom">Other (Specify Below)</option>
                                </select>
                                <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                            {formData.category_id === "custom" && (
                                <input 
                                    type="text" 
                                    name="customCategory" 
                                    placeholder="Enter custom category name *" 
                                    value={formData.customCategory} 
                                    onChange={onChange} 
                                    required={formData.category_id === "custom"} 
                                    disabled={isLoading}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed mt-2"
                                />
                            )}
                        </div>
                    </div>

                    {/* Supplier and Weight */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Supplier */}
                        <div className="space-y-2">
                            <label htmlFor="supplier" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Truck size={16} className="text-rose-500" />
                                Supplier *
                            </label>
                            <input 
                                type="text" 
                                id="supplier" 
                                name="supplier" 
                                placeholder="Enter supplier name" 
                                value={formData.supplier} 
                                onChange={onChange} 
                                required 
                                disabled={isLoading} 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Weight */}
                        <div className="space-y-2">
                            <label htmlFor="weight" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Scale size={16} className="text-rose-500" />
                                {editingId ? 'Current Weight (kg)' : 'Initial Weight (kg) *'}
                            </label>
                            <input 
                                type="number" 
                                id="weight" 
                                name="weight" 
                                step="0.01" 
                                min={editingId ? undefined : "0.01"} 
                                placeholder={editingId ? "" : "e.g., 10.5"} 
                                value={formData.weight} 
                                onChange={onChange} 
                                required={!editingId} 
                                disabled={editingId !== null || isLoading} 
                                className={`w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 ${
                                    editingId !== null ? 'bg-gray-50 cursor-not-allowed text-gray-500' : 'disabled:bg-gray-50 disabled:cursor-not-allowed'
                                }`}
                            />
                            {editingId !== null && (
                                <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                                    💡 Adjust weight using '+ Stock' / '- Stock' buttons on the main table.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Price and Expiry Date */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Price */}
                        <div className="space-y-2">
                            <label htmlFor="price" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <DollarSign size={16} className="text-rose-500" />
                                Price (PHP/kg) *
                            </label>
                            <input 
                                type="number" 
                                id="price" 
                                name="price" 
                                step="0.01" 
                                min="0.01" 
                                placeholder="e.g., 180.50" 
                                value={formData.price} 
                                onChange={onChange} 
                                required 
                                disabled={isLoading} 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Expiry Date */}
                        <div className="space-y-2">
                            <label htmlFor="expiry_date" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Calendar size={16} className="text-rose-500" />
                                Expiry Date *
                            </label>
                            <DatePicker 
                                id="expiry_date" 
                                selected={formData.expiry_date ? parseISO(formData.expiry_date) : null} 
                                onChange={onDateChange} 
                                minDate={new Date()} 
                                dateFormat="yyyy-MM-dd" 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                                placeholderText="Select expiry date" 
                                required 
                                disabled={isLoading} 
                                showMonthDropdown 
                                showYearDropdown 
                                dropdownMode="select"
                                wrapperClassName="w-full"
                            />
                        </div>
                    </div>

                    {/* Stock Alert Level */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label htmlFor="stock_alert" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Bell size={16} className="text-rose-500" />
                                Stock Alert Level (kg)
                            </label>
                            <input 
                                type="number" 
                                id="stock_alert" 
                                name="stock_alert" 
                                step="0.01" 
                                min="0" 
                                placeholder="e.g., 5" 
                                value={formData.stock_alert} 
                                onChange={onChange} 
                                disabled={isLoading} 
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                                🔔 Receive alerts when stock falls to or below this level. Set 0 to disable.
                            </p>
                        </div>
                        <div></div>
                    </div>

                    {/* Required Fields Notice */}
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                        <p className="text-sm text-rose-700 font-medium">
                            * Required fields - Please fill out all required information to continue.
                        </p>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default ProductForm;
