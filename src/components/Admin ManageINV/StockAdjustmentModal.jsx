import React from "react";
import Modal from "../Modal";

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

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`${reason === "add" ? "Add to" : "Remove from"} Stock`}
            type="form"
            actionButtons={[
                { label: "Cancel", type: "secondary", onClick: onClose, disabled: isLoading },
                { 
                    label: isLoading ? "Processing..." : "Submit Adjustment", 
                    type: "primary", 
                    onClick: onSubmit, 
                    disabled: isLoading || !quantity || parseFloat(quantity) <= 0 
                }
            ]}
        >
            <form className="stock-adjustment-form" onSubmit={handleSubmit}>
                <p><strong>Product:</strong> {product?.type}</p>
                <p><strong>Current Stock:</strong> {product?.weight} kg</p>
                <div className="form-group">
                    <label htmlFor="quantity">Quantity to {reason} (kg) *:</label>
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
                    />
                    {error && (
                        <div className="error-message">{error}</div>
                    )}
                </div>
                <div className="form-group">
                    <label htmlFor="notes">Notes (optional):</label>
                    <textarea
                        id="notes"
                        name="notes"
                        placeholder="Reason for adjustment (e.g., Spoilage, New delivery, Correction)"
                        value={notes}
                        onChange={onChange}
                        rows="3"
                        disabled={isLoading}
                    />
                </div>
                <p><small>* Required fields</small></p>
            </form>
        </Modal>
    );
};

export default StockAdjustmentModal;
