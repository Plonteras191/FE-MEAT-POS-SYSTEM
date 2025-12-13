import React from "react";
import { format, parseISO } from "date-fns";
import { AlertTriangle, ShoppingCart, Clock, X, Package, Calendar } from "lucide-react";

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

    const AlertCard = ({ type, title, description, items, onClose, icon: Icon, colorClass, bgClass, borderClass }) => (
        <div className={`${bgClass} ${borderClass} rounded-2xl shadow-lg mb-4 overflow-hidden animate-fadeIn`}>
            <div className={`${colorClass} px-6 py-4 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                        <Icon size={18} className="text-white" />
                    </div>
                    <h3 className="text-white font-bold text-lg">{title}</h3>
                </div>
                <button
                    onClick={onClose}
                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-all duration-200"
                    aria-label="Close alert"
                >
                    <X size={20} />
                </button>
            </div>
            <div className="bg-white p-6">
                <p className="text-gray-700 font-medium mb-4">{description}</p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                    {items.map(item => (
                        <div key={item.product_id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <div className={`w-10 h-10 ${bgClass} rounded-lg flex items-center justify-center shrink-0`}>
                                <Package size={16} className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 truncate">{item.type}</p>
                                {type === 'noStock' && (
                                    <p className="text-sm text-gray-600">Current: <span className="font-medium text-red-600">{item.weight}kg</span></p>
                                )}
                                {type === 'lowStock' && (
                                    <p className="text-sm text-gray-600">
                                        Current: <span className="font-medium text-orange-600">{item.weight}kg</span> 
                                        <span className="mx-1">•</span> 
                                        Alert: <span className="font-medium">{item.stock_alert}kg</span>
                                    </p>
                                )}
                                {type === 'expiring' && (
                                    <div className="flex items-center gap-1 text-sm">
                                        <Clock size={14} className="text-yellow-500" />
                                        <span className="text-gray-600">
                                            Expires in <span className="font-medium text-yellow-600">{getDaysUntilExpiry(item.expiry_date)} day{getDaysUntilExpiry(item.expiry_date) !== 1 ? 's' : ''}</span>
                                        </span>
                                    </div>
                                )}
                                {type === 'expired' && (
                                    <div className="flex items-center gap-1 text-sm">
                                        <Calendar size={14} className="text-red-500" />
                                        <span className="text-gray-600">
                                            Expired: <span className="font-medium text-red-600">{formatDate(item.expiry_date)}</span>
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold text-white ${colorClass}`}>
                                {type === 'noStock' && 'OUT'}
                                {type === 'lowStock' && 'LOW'}
                                {type === 'expiring' && 'SOON'}
                                {type === 'expired' && 'EXPIRED'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-4 mb-6">
            {showNoStockAlert && (
                <AlertCard
                    type="noStock"
                    title="Out of Stock Alert"
                    description="The following products are completely out of stock and need immediate restocking:"
                    items={noStockItems}
                    onClose={onCloseNoStock}
                    icon={ShoppingCart}
                    colorClass="bg-linear-to-r from-red-500 to-rose-600"
                    bgClass="bg-linear-to-br from-red-100 to-rose-100"
                    borderClass="border border-red-200"
                />
            )}

            {showLowStockAlert && (
                <AlertCard
                    type="lowStock"
                    title="Low Stock Alert"
                    description="The following products are below their stock alert level and should be restocked soon:"
                    items={lowStockItems}
                    onClose={onCloseLowStock}
                    icon={AlertTriangle}
                    colorClass="bg-linear-to-r from-orange-500 to-red-500"
                    bgClass="bg-linear-to-br from-orange-100 to-red-100"
                    borderClass="border border-orange-200"
                />
            )}

            {showExpiryAlert && (
                <AlertCard
                    type="expiring"
                    title="Products Expiring Soon"
                    description={`The following products will expire within ${expiryWarningDays} days:`}
                    items={expiringItems}
                    onClose={onCloseExpiry}
                    icon={Clock}
                    colorClass="bg-linear-to-r from-yellow-500 to-orange-500"
                    bgClass="bg-linear-to-br from-yellow-100 to-orange-100"
                    borderClass="border border-yellow-200"
                />
            )}

            {showExpiredAlert && (
                <AlertCard
                    type="expired"
                    title="Expired Products"
                    description="The following products have already expired and should be removed from inventory:"
                    items={expiredItems}
                    onClose={onCloseExpired}
                    icon={AlertTriangle}
                    colorClass="bg-linear-to-r from-red-600 to-rose-700"
                    bgClass="bg-linear-to-br from-red-100 to-rose-100"
                    borderClass="border border-red-300"
                />
            )}
        </div>
    );
};

export default StockAlerts;
