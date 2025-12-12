import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { parseISO } from "date-fns";
import Modal from "../Modal";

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
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editingId ? "Edit Product Details" : "Add New Product"}
            type="form"
            actionButtons={[
                { label: "Cancel", type: "secondary", onClick: onClose, disabled: isLoading },
                { 
                    label: isLoading ? "Processing..." : (editingId ? "Update Details" : "Add Product"), 
                    type: "primary", 
                    onClick: onSubmit, 
                    isSubmit: true, 
                    disabled: isLoading 
                }
            ]}
        >
            <div className="form-errors">
                {formError && <div className="error-message">{formError}</div>}
                {validationErrors.length > 0 && (
                    <div className="validation-errors">
                        <p>Please correct the following errors:</p>
                        <ul>
                            {validationErrors.map((error, index) => <li key={index}>{error}</li>)}
                        </ul>
                    </div>
                )}
            </div>
            <form className="inventory-form" onSubmit={onSubmit} noValidate>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="type">Product Type *</label>
                        <input 
                            type="text" 
                            id="type" 
                            name="type" 
                            placeholder="e.g., Chicken Breast" 
                            value={formData.type} 
                            onChange={onChange} 
                            required 
                            disabled={isLoading} 
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="category_id">Category *</label>
                        <select 
                            id="category_id" 
                            name="category_id" 
                            value={formData.category_id} 
                            onChange={onChange} 
                            required 
                            disabled={isLoading}
                        >
                            <option value="" disabled>Select Category...</option>
                            {Array.isArray(categories) && categories.map(cat => (
                                <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
                            ))}
                            <option value="custom">Other (Specify Below)</option>
                        </select>
                        {formData.category_id === "custom" && (
                            <input 
                                type="text" 
                                name="customCategory" 
                                placeholder="Enter custom category name *" 
                                value={formData.customCategory} 
                                onChange={onChange} 
                                required={formData.category_id === "custom"} 
                                className="custom-category-input" 
                                disabled={isLoading} 
                            />
                        )}
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="supplier">Supplier *</label>
                        <input 
                            type="text" 
                            id="supplier" 
                            name="supplier" 
                            placeholder="Enter supplier name" 
                            value={formData.supplier} 
                            onChange={onChange} 
                            required 
                            disabled={isLoading} 
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="weight">{editingId ? 'Current Weight (kg)' : 'Initial Weight (kg) *'}</label>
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
                            className={editingId !== null ? "disabled-input" : ""} 
                        />
                        {editingId !== null && (
                            <small className="form-text text-muted">
                                Adjust weight using '+ Stock' / '- Stock' buttons on the main table.
                            </small>
                        )}
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="price">Price (PHP/kg) *</label>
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
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="expiry_date">Expiry Date *</label>
                        <DatePicker 
                            id="expiry_date" 
                            selected={formData.expiry_date ? parseISO(formData.expiry_date) : null} 
                            onChange={onDateChange} 
                            minDate={new Date()} 
                            dateFormat="yyyy-MM-dd" 
                            className="form-control" 
                            placeholderText="Select expiry date" 
                            required 
                            disabled={isLoading} 
                            showMonthDropdown 
                            showYearDropdown 
                            dropdownMode="select" 
                        />
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="stock_alert">Stock Alert Level (kg)</label>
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
                        />
                        <small className="form-text text-muted">
                            Receive alerts when stock falls to or below this level. Set 0 to disable.
                        </small>
                    </div>
                    <div className="form-group"></div>
                </div>
                <p><small>* Required fields</small></p>
            </form>
        </Modal>
    );
};

export default ProductForm;
