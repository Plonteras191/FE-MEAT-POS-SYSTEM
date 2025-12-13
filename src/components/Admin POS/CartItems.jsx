import React from "react";
import { ShoppingCart, Package2, Truck, Scale, DollarSign, Trash2, AlertCircle } from "lucide-react";

const CartItems = ({ 
    cart, 
    cartErrors, 
    onQuantityChange, 
    onRemoveFromCart 
}) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-linear-to-r from-rose-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                        <ShoppingCart className="w-5 h-5 text-rose-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Shopping Cart</h3>
                        <p className="text-sm text-gray-600">
                            {cart.length === 0 ? 'No items' : `${cart.length} item${cart.length > 1 ? 's' : ''}`}
                        </p>
                    </div>
                </div>
            </div>

            {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <ShoppingCart className="w-16 h-16 mb-4 opacity-50" />
                    <p className="text-lg font-medium mb-2">No items in cart</p>
                    <p className="text-sm">Add products to start building your order</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    {/* Desktop Table View */}
                    <div className="hidden lg:block">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left py-3 px-6 font-semibold text-gray-700">Product</th>
                                    <th className="text-left py-3 px-6 font-semibold text-gray-700">Supplier</th>
                                    <th className="text-center py-3 px-6 font-semibold text-gray-700">Quantity (kg)</th>
                                    <th className="text-right py-3 px-6 font-semibold text-gray-700">Price</th>
                                    <th className="text-right py-3 px-6 font-semibold text-gray-700">Subtotal</th>
                                    <th className="text-center py-3 px-6 font-semibold text-gray-700">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {cart.map(item => {
                                    const itemSubtotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
                                    return (
                                        <tr key={item.product_id} className="hover:bg-gray-50 transition-colors duration-200">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center space-x-3">
                                                    <div className="p-2 bg-linear-to-br from-rose-100 to-pink-100 rounded-lg">
                                                        <Package2 className="w-4 h-4 text-rose-600" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">{item.type}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center space-x-2">
                                                    <Truck className="w-4 h-4 text-gray-500" />
                                                    <span className="text-gray-700">{item.supplier_name || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex flex-col items-center space-y-1">
                                                    <div className="flex items-center space-x-2">
                                                        <Scale className="w-4 h-4 text-gray-500" />
                                                        <input
                                                            type="number"
                                                            value={item.quantity}
                                                            min="0.01"
                                                            step="0.01"
                                                            onChange={(e) => onQuantityChange(item.product_id, e.target.value)}
                                                            className={`
                                                                w-20 px-2 py-1 text-center border rounded-lg text-sm transition-colors
                                                                ${cartErrors[item.product_id] 
                                                                    ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500' 
                                                                    : 'border-gray-300 bg-white focus:border-rose-500 focus:ring-rose-500'
                                                                }
                                                                focus:outline-none focus:ring-2 focus:ring-opacity-50
                                                            `}
                                                            aria-label={`Quantity for ${item.type}`}
                                                        />
                                                    </div>
                                                    {cartErrors[item.product_id] && (
                                                        <div className="flex items-center space-x-1 text-xs text-red-600">
                                                            <AlertCircle className="w-3 h-3" />
                                                            <span>{cartErrors[item.product_id]}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <div className="flex items-center justify-end space-x-1">
                                                    <DollarSign className="w-4 h-4 text-green-600" />
                                                    <span className="font-medium text-gray-900">₱{item.price}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <span className="text-lg font-bold text-green-700">
                                                    ₱{itemSubtotal.toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                <button 
                                                    onClick={() => onRemoveFromCart(item.product_id)}
                                                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                                    aria-label={`Remove ${item.type} from cart`}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="lg:hidden p-4 space-y-4">
                        {cart.map(item => {
                            const itemSubtotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
                            return (
                                <div key={item.product_id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 bg-linear-to-br from-rose-100 to-pink-100 rounded-lg">
                                                <Package2 className="w-4 h-4 text-rose-600" />
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-900">{item.type}</h4>
                                                <div className="flex items-center space-x-1 text-sm text-gray-600">
                                                    <Truck className="w-3 h-3" />
                                                    <span>{item.supplier_name || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => onRemoveFromCart(item.product_id)}
                                            className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-lg transition-colors"
                                            aria-label={`Remove ${item.type} from cart`}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">Quantity (kg)</label>
                                            <div className="flex items-center space-x-1">
                                                <Scale className="w-3 h-3 text-gray-500" />
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    min="0.01"
                                                    step="0.01"
                                                    onChange={(e) => onQuantityChange(item.product_id, e.target.value)}
                                                    className={`
                                                        w-full px-2 py-1 text-sm border rounded-lg transition-colors
                                                        ${cartErrors[item.product_id] 
                                                            ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500' 
                                                            : 'border-gray-300 bg-white focus:border-rose-500 focus:ring-rose-500'
                                                        }
                                                        focus:outline-none focus:ring-1 focus:ring-opacity-50
                                                    `}
                                                />
                                            </div>
                                            {cartErrors[item.product_id] && (
                                                <div className="flex items-center space-x-1 text-xs text-red-600 mt-1">
                                                    <AlertCircle className="w-3 h-3" />
                                                    <span>{cartErrors[item.product_id]}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">Price</label>
                                            <div className="flex items-center space-x-1">
                                                <DollarSign className="w-3 h-3 text-green-600" />
                                                <span className="text-sm font-medium">₱{item.price}</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">Subtotal</label>
                                            <span className="text-sm font-bold text-green-700">
                                                ₱{itemSubtotal.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartItems;
