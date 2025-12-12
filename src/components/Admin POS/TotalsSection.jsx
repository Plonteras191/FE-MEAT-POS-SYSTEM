import React from "react";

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
    return (
        <div className="totals-section">
            <div className="totals">
                <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₱{subtotal.toFixed(2)}</span>
                </div>
                
                <div className="cart-discount">
                    <div className="form-group">
                        <label htmlFor="discount">Discount (%):</label>
                        <input
                            type="number"
                            id="discount"
                            value={discount}
                            onChange={onDiscountChange}
                            placeholder="0-100"
                            className={discountError ? "input-error" : ""}
                            aria-describedby="discount-error"
                        />
                        {discountError && (
                            <div id="discount-error" className="inline-error">{discountError}</div>
                        )}
                    </div>
                </div>
                
                <div className="total-row">
                    <span>Discount ({discountPercentageForCalculation.toFixed(0)}%):</span>
                    <span>- ₱{discountAmount.toFixed(2)}</span>
                </div>
                
                <div className="total-row total">
                    <span>Total:</span>
                    <span>₱{totalAmount.toFixed(2)}</span>
                </div>
                
                <div className="payment-row form-group">
                    <label htmlFor="amount-paid">Amount Paid:</label>
                    <input
                        type="number"
                        id="amount-paid"
                        value={amountPaid}
                        onChange={onAmountPaidChange}
                        min="0"
                        step="0.01"
                        className={insufficientPayment ? "input-error" : ""}
                        placeholder="Enter amount"
                        aria-describedby="payment-error"
                    />
                </div>
                
                {insufficientPayment && amountPaid !== "" && parseFloat(amountPaid) >= 0 && (
                    <div id="payment-error" className="payment-warning inline-error">
                        Insufficient amount! Need ₱{(totalAmount - (parseFloat(amountPaid) || 0)).toFixed(2)} more.
                    </div>
                )}
                
                {parseFloat(amountPaid) < 0 && (
                    <div className="payment-warning inline-error">
                        Amount paid cannot be negative.
                    </div>
                )}
                
                {change > 0 && !insufficientPayment && (
                    <div className="total-row change">
                        <span>Change:</span>
                        <span>₱{change.toFixed(2)}</span>
                    </div>
                )}
            </div>

            <button
                className="complete-sale"
                onClick={onCompleteSale}
                disabled={
                    isLoading ||
                    cartLength === 0 ||
                    !!discountError ||
                    hasCartErrors ||
                    insufficientPayment ||
                    amountPaid === "" ||
                    parseFloat(amountPaid) < 0
                }
                aria-busy={isLoading}
            >
                {isLoading ? "Processing..." : "Complete Sale"}
            </button>
        </div>
    );
};

export default TotalsSection;
