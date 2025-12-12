import React from "react";
import Modal from "../Modal";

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
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Enter Quantity for ${product?.type || ""}`}
            type="info"
            actionButtons={[
                { 
                    label: "Add", 
                    onClick: onConfirm, 
                    type: "primary", 
                    disabled: !!error || !quantity || parseFloat(quantity) <= 0 
                },
                { label: "Cancel", onClick: onClose, type: "secondary" }
            ]}
        >
            <div className="quantity-modal-content">
                <p>Available: {product?.weight || 0} kg</p>
                <p>Price: ₱{product?.price || 0}/kg</p>
                <p>Supplier: {product ? getSupplierName(product) : 'N/A'}</p>
                
                <div className="form-group">
                    <label htmlFor="quantity-input">Quantity (kg):</label>
                    <input
                        type="number"
                        id="quantity-input"
                        value={quantity}
                        onChange={onQuantityChange}
                        min="0.01"
                        step="0.01"
                        className={error ? "quantity-input input-error" : "quantity-input"}
                        autoFocus
                        aria-describedby="quantity-error"
                    />
                    {error && (
                        <div id="quantity-error" className="inline-error">{error}</div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default QuantityModal;
