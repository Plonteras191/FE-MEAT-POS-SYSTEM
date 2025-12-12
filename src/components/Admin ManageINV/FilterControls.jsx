import React from "react";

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
        <div className="action-controls">
            <div className="action-buttons">
                <button onClick={onAddProduct} className="add-product-btn">
                    Add New Product
                </button>
                <button 
                    onClick={onToggleDeleted} 
                    className={`toggle-deleted-btn ${showDeleted ? 'active' : ''}`}
                >
                    {showDeleted ? 'Hide Removed Products' : 'Show Removed Products'}
                </button>
            </div>
            <div className="filter-controls">
                <div className="filter-group">
                    <label htmlFor="categoryFilter">Filter by Category:</label>
                    <select 
                        id="categoryFilter" 
                        value={categoryFilter} 
                        onChange={onCategoryFilterChange} 
                        className="category-filter" 
                        disabled={isLoading}
                    >
                        <option value="all">All Categories</option>
                        {categories.map(category => (
                            <option key={category.category_id} value={category.category_id}>
                                {category.category_name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
};

export default FilterControls;
