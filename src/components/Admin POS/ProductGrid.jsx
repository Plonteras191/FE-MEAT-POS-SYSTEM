import React from "react";

const ProductGrid = ({ 
    products, 
    onProductClick, 
    canProductBeSold, 
    getStatusMessage,
    getSupplierName
}) => {
    return (
        <div className="product-grid">
            {products.length === 0 ? (
                <p className="no-data">No products found</p>
            ) : (
                products.map(product => (
                    <div
                        key={product.product_id}
                        className={`product-box ${!canProductBeSold(product) ? 'disabled' : ''}`}
                        onClick={() => canProductBeSold(product) && onProductClick(product)}
                        role="button"
                        tabIndex={canProductBeSold(product) ? 0 : -1}
                        aria-disabled={!canProductBeSold(product)}
                    >
                        <h4>{product.type}</h4>
                        <p>Category: {product.category_name || 'N/A'}</p>
                        <p>Supplier: {getSupplierName(product)}</p>
                        <p>Available: {product.weight} kg</p>
                        <p>Price: ₱{product.price}/kg</p>
                        <p>Status: {product.status}</p>
                        {!canProductBeSold(product) && (
                            <p className="status-message">{getStatusMessage(product)}</p>
                        )}
                    </div>
                ))
            )}
        </div>
    );
};

export default ProductGrid;
