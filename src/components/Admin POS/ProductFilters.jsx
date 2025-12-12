import React from "react";

const ProductFilters = ({ 
    searchTerm, 
    onSearchChange, 
    selectedCategory, 
    onCategoryChange, 
    selectedSupplier, 
    onSupplierChange,
    categories,
    suppliers
}) => {
    return (
        <div className="product-filters">
            <div className="product-search">
                <input
                    type="text"
                    placeholder="Search products by type..."
                    value={searchTerm}
                    onChange={onSearchChange}
                    aria-label="Search products"
                />
            </div>
            
            <div className="product-category-filter">
                <select 
                    value={selectedCategory} 
                    onChange={onCategoryChange}
                    aria-label="Filter by category"
                >
                    <option value="">All Categories</option>
                    {categories.slice(1).map((category, index) => (
                        <option key={index} value={category}>{category}</option>
                    ))}
                </select>
            </div>
            
            <div className="product-supplier-filter">
                <select 
                    value={selectedSupplier} 
                    onChange={onSupplierChange}
                    aria-label="Filter by supplier"
                >
                    <option value="">All Suppliers</option>
                    {suppliers.slice(1).map((supplier, index) => (
                        <option key={index} value={supplier}>{supplier}</option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default ProductFilters;
