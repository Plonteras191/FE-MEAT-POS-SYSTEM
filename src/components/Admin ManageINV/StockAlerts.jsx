import React from "react";
import { format, parseISO } from "date-fns";

const StockAlerts = ({ 
    showLowStockAlert, 
    showNoStockAlert, 
    showExpiryAlert, 
    showExpiredAlert,
    lowStockItems, 
    noStockItems, 
    expiringItems, 
    expiredItems,
    onCloseLowStock,
    onCloseNoStock,
    onCloseExpiry,
    onCloseExpired,
    expiryWarningDays,
    getDaysUntilExpiry
}) => {
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        try {
            if (dateString === '0000-00-00' || dateString.startsWith('0000')) return "Invalid Date";
            return format(parseISO(dateString), 'MM/dd/yyyy');
        } catch (e) {
            console.error("Error formatting date:", dateString, e);
            return dateString;
        }
    };

    return (
        <>
            {showNoStockAlert && (
                <div className="stock-alert-container">
                    <div className="stock-alert no-stock-alert">
                        <div className="stock-alert-header">
                            <h3>No Stock Alert!</h3>
                            <button onClick={onCloseNoStock} className="close-btn">×</button>
                        </div>
                        <div className="stock-alert-content">
                            <p>The following products are out of stock:</p>
                            <ul>
                                {noStockItems.map(item => (
                                    <li key={item.product_id}>{item.type} - Current: {item.weight}kg</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {showLowStockAlert && (
                <div className="stock-alert-container">
                    <div className="stock-alert low-stock-alert">
                        <div className="stock-alert-header">
                            <h3>Low Stock Alert!</h3>
                            <button onClick={onCloseLowStock} className="close-btn">×</button>
                        </div>
                        <div className="stock-alert-content">
                            <p>The following products are below their stock alert level:</p>
                            <ul>
                                {lowStockItems.map(item => (
                                    <li key={item.product_id}>{item.type} - Current: {item.weight}kg (Alert level: {item.stock_alert}kg)</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {showExpiryAlert && (
                <div className="expiry-alert-container">
                    <div className="expiry-alert expiring-alert">
                        <div className="expiry-alert-header">
                            <h3>Products Expiring Soon!</h3>
                            <button onClick={onCloseExpiry} className="close-btn">×</button>
                        </div>
                        <div className="expiry-alert-content">
                            <p>The following products will expire within {expiryWarningDays} days:</p>
                            <ul>
                                {expiringItems.map(item => {
                                    const daysLeft = getDaysUntilExpiry(item.expiry_date);
                                    return (
                                        <li key={item.product_id}>{item.type} - Expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''} ({formatDate(item.expiry_date)})</li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {showExpiredAlert && (
                <div className="expiry-alert-container">
                    <div className="expiry-alert expired-alert">
                        <div className="expiry-alert-header">
                            <h3>Expired Products!</h3>
                            <button onClick={onCloseExpired} className="close-btn">×</button>
                        </div>
                        <div className="expiry-alert-content">
                            <p>The following products have expired:</p>
                            <ul>
                                {expiredItems.map(item => (
                                    <li key={item.product_id}>{item.type} - Expired on {formatDate(item.expiry_date)}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default StockAlerts;
