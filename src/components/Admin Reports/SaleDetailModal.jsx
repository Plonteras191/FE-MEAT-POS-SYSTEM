import React from "react";
import { Printer, XCircle } from "lucide-react";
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
        <div className="sale-detail-modal">
            <div className="sale-detail-content">
                <div className="sale-detail-header">
                    <h2>Sale Detail - Receipt #{sale.receipt_no}</h2>
                    <div className="header-actions no-print">
                        <button className="print-button" onClick={onPrint}>
                            <Printer size={20} />
                        </button>
                        <button className="close-button" onClick={onClose}>
                            <XCircle size={24} />
                        </button>
                    </div>
                </div>
                
                <div className="sale-detail-info">
                    <div className="sale-info-row">
                        <span className="sale-info-label">Date:</span>
                        <span className="sale-info-value">
                            {format(parseISO(sale.sale_date), 'MMM dd, yyyy h:mm a')}
                        </span>
                    </div>
                    
                    <div className="sale-info-row">
                        <span className="sale-info-label">Subtotal:</span>
                        <span className="sale-info-value">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="sale-info-row">
                        <span className="sale-info-label">Discount ({discountPercentage}%):</span>
                        <span className="sale-info-value">{formatCurrency(discountAmount)}</span>
                    </div>
                    
                    <div className="sale-info-row">
                        <span className="sale-info-label">Total Amount:</span>
                        <span className="sale-info-value">{formatCurrency(sale.total_amount)}</span>
                    </div>
                    <div className="sale-info-row">
                        <span className="sale-info-label">Amount Paid:</span>
                        <span className="sale-info-value">{formatCurrency(sale.amount_paid)}</span>
                    </div>
                    <div className="sale-info-row">
                        <span className="sale-info-label">Change:</span>
                        <span className="sale-info-value">
                            {formatCurrency(calculateChange(sale))}
                        </span>
                    </div>
                </div>
                
                <div className="sale-detail-items">
                    <h3>Products Sold</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity (kg)</th>
                                <th>Price per kg</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sale.items && sale.items.map((item, index) => (
                                <tr key={`item-${item.sale_item_id || index}`}>
                                    <td>{item.type}</td>
                                    <td>{parseFloat(item.quantity).toFixed(2)}</td>
                                    <td>{formatCurrency(item.price_per_kg)}</td>
                                    <td>{formatCurrency(item.quantity * item.price_per_kg)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SaleDetailModal;
