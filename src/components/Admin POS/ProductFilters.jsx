import React from "react";
import { Search, Tag, Truck, ChevronDown } from "lucide-react";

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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
                <label htmlFor="product-search" className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                        <Search size={16} className="text-rose-500" />
                        Search Products
                    </div>
                </label>
                <div className="relative">
                    <input
                        id="product-search"
                        type="text"
                        placeholder="Search by product type..."
                        value={searchTerm}
                        onChange={onSearchChange}
                        aria-label="Search products"
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200"
                    />
                    <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
            </div>

            {/* Category Filter */}
            <div className="relative">
                <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                        <Tag size={16} className="text-rose-500" />
                        Category
                    </div>
                </label>
                <div className="relative">
                    <select 
                        id="category-filter"
                        value={selectedCategory} 
                        onChange={onCategoryChange}
                        aria-label="Filter by category"
                        className="w-full appearance-none px-4 py-3 pr-10 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 bg-white"
                    >
                        <option value="">All Categories</option>
                        {categories.slice(1).map((category, index) => (
                            <option key={index} value={category}>{category}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Supplier Filter */}
            <div className="relative">
                <label htmlFor="supplier-filter" className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                        <Truck size={16} className="text-rose-500" />
                        Supplier
                    </div>
                </label>
                <div className="relative">
                    <select 
                        id="supplier-filter"
                        value={selectedSupplier} 
                        onChange={onSupplierChange}
                        aria-label="Filter by supplier"
                        className="w-full appearance-none px-4 py-3 pr-10 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 bg-white"
                    >
                        <option value="">All Suppliers</option>
                        {suppliers.slice(1).map((supplier, index) => (
                            <option key={index} value={supplier}>{supplier}</option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
            </div>
        </div>
    );
};

export default ProductFilters;
