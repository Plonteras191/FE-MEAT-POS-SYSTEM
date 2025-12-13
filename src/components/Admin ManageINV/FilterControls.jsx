import React from "react";
import { Filter, ChevronDown } from "lucide-react";

const FilterControls = ({
    onAddProduct,
    onToggleDeleted,
    showDeleted,
    categoryFilter,
    onCategoryFilterChange,
    categories,
    isLoading
}) => {
    return (
        <div className="flex flex-col sm:flex-row gap-4 w-full">
            {/* Category Filter */}
            <div className="flex-1">
                <label htmlFor="categoryFilter" className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-rose-500" />
                        Filter by Category
                    </div>
                </label>
                <div className="relative">
                    <select 
                        id="categoryFilter" 
                        value={categoryFilter} 
                        onChange={onCategoryFilterChange} 
                        disabled={isLoading}
                        className="w-full appearance-none bg-white border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm font-medium text-gray-900 hover:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <option value="all">All Categories</option>
                        {categories.map(category => (
                            <option key={category.category_id} value={category.category_id}>
                                {category.category_name}
                            </option>
                        ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <ChevronDown size={16} className="text-gray-400" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FilterControls;
