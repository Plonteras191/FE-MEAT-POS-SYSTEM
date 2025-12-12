import React from "react";

const CartItems = ({ 
    cart, 
    cartErrors, 
    onQuantityChange, 
    onRemoveFromCart 
}) => {
    return (
        <div className="cart-items">
            {cart.length === 0 ? (
                <p className="no-data">No items in cart.</p>
            ) : (
                <table className="pos-table">
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Supplier</th>
                            <th>Quantity (kg)</th>
                            <th>Price (₱/kg)</th>
                            <th>Subtotal</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cart.map(item => {
                            const itemSubtotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
                            return (
                                <tr key={item.product_id}>
                                    <td>{item.type}</td>
                                    <td>{item.supplier_name || 'N/A'}</td>
                                    <td>
                                        <div className="quantity-field">
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                min="0.01"
                                                step="0.01"
                                                onChange={(e) => onQuantityChange(item.product_id, e.target.value)}
                                                className={cartErrors[item.product_id] ? "quantity-input input-error" : "quantity-input"}
                                                aria-label={`Quantity for ${item.type}`}
                                            />
                                            {cartErrors[item.product_id] && (
                                                <div className="inline-error">{cartErrors[item.product_id]}</div>
                                            )}
                                        </div>
                                    </td>
                                    <td>{item.price}</td>
                                    <td>{itemSubtotal.toFixed(2)}</td>
                                    <td>
                                        <button 
                                            onClick={() => onRemoveFromCart(item.product_id)}
                                            aria-label={`Remove ${item.type} from cart`}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default CartItems;
