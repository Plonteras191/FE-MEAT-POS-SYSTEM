import React from "react";
import { Package2, Tag, Truck, Scale, DollarSign, AlertTriangle } from "lucide-react";

const ProductGrid = ({ 
    products, 
    onProductClick, 
    canProductBeSold, 
    getStatusMessage,
    getSupplierName
}) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
            {products.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-500">
                    <Package2 className="w-16 h-16 mb-4 opacity-50" />
                    <p className="text-lg font-medium">No products found</p>
                    <p className="text-sm">Try adjusting your filters</p>
                </div>
            ) : (
                products.map(product => (
                    <div
                        key={product.product_id}
                        className={`
                            bg-white rounded-xl border transition-all duration-300
                            ${canProductBeSold(product) 
                                ? 'border-gray-200 hover:border-rose-300 hover:shadow-lg cursor-pointer transform hover:-translate-y-1 hover:bg-linear-to-br hover:from-white hover:to-rose-50'
                                : 'border-red-200 bg-gray-50 cursor-not-allowed opacity-75'
                            }
                            ${canProductBeSold(product) ? 'shadow-sm hover:shadow-md' : 'shadow-none'}
                        `}
                        onClick={() => canProductBeSold(product) && onProductClick(product)}
                        role="button"
                        tabIndex={canProductBeSold(product) ? 0 : -1}
                        aria-disabled={!canProductBeSold(product)}
                        onKeyDown={(e) => {
                            if ((e.key === 'Enter' || e.key === ' ') && canProductBeSold(product)) {
                                e.preventDefault();
                                onProductClick(product);
                            }
                        }}
                    >
                        <div className="p-5">
                            {/* Product Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-2">
                                    <div className="p-2 rounded-lg bg-linear-to-br from-rose-100 to-pink-100">
                                        <Package2 className={`w-5 h-5 ${canProductBeSold(product) ? 'text-rose-600' : 'text-gray-400'}`} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-lg leading-tight">{product.type}</h4>
                                        <p className={`text-sm px-2 py-1 rounded-full ${
                                            product.status === 'Available' 
                                                ? 'bg-green-100 text-green-700' 
                                                : 'bg-red-100 text-red-700'
                                        }`}>
                                            {product.status}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Product Details */}
                            <div className="space-y-3">
                                <div className="flex items-center space-x-2 text-gray-600">
                                    <Tag className="w-4 h-4" />
                                    <span className="text-sm">
                                        <span className="font-medium">Category:</span> {product.category_name || 'N/A'}
                                    </span>
                                </div>

                                <div className="flex items-center space-x-2 text-gray-600">
                                    <Truck className="w-4 h-4" />
                                    <span className="text-sm">
                                        <span className="font-medium">Supplier:</span> {getSupplierName(product)}
                                    </span>
                                </div>

                                <div className="flex items-center space-x-2 text-gray-600">
                                    <Scale className="w-4 h-4" />
                                    <span className="text-sm">
                                        <span className="font-medium">Available:</span> {product.weight} kg
                                    </span>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <DollarSign className="w-4 h-4 text-green-600" />
                                    <span className="text-lg font-bold text-green-700">
                                        ₱{product.price}/kg
                                    </span>
                                </div>
                            </div>

                            {/* Status Message for Disabled Products */}
                            {!canProductBeSold(product) && (
                                <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                                    <div className="flex items-center space-x-2">
                                        <AlertTriangle className="w-4 h-4 text-red-500" />
                                        <p className="text-sm text-red-700 font-medium">
                                            {getStatusMessage(product)}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Add to Cart Indicator */}
                            {canProductBeSold(product) && (
                                <div className="mt-4 p-3 bg-linear-to-r from-rose-50 to-pink-50 rounded-lg border border-rose-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <p className="text-sm text-rose-700 font-medium text-center">
                                        Click to add to cart
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default ProductGrid;
