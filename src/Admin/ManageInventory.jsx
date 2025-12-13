import React, { useState, useCallback, memo } from "react";
import { Toaster } from 'react-hot-toast';
import Modal from "../components/Modal";
import StockAlerts from "../components/Admin ManageINV/StockAlerts";
import ProductForm from "../components/Admin ManageINV/ProductForm";
import ProductTable from "../components/Admin ManageINV/ProductTable";
import StockAdjustmentModal from "../components/Admin ManageINV/StockAdjustmentModal";
import FilterControls from "../components/Admin ManageINV/FilterControls";
import { useInventoryManagement } from "../hooks/useInventoryManagement";
import { format, parseISO } from "date-fns";
import { Package, AlertTriangle, TrendingUp, ShoppingCart, Plus, Filter, RotateCcw } from "lucide-react";

const ManageInventory = memo(() => {
    // Use the comprehensive inventory management hook
    const {
        // Data
        products,
        categories,
        isLoading,
        error,
        formData,
        editingProduct,
        
        // Filters and pagination
        categoryFilter,
        showDeleted,
        currentPage,
        totalPages,
        setCurrentPage,
        
        // Computed data
        inventoryAlerts,
        stats,
        alertVisibility,
        
        // Actions
        submitForm,
        deleteProduct,
        restoreProduct,
        adjustStock,
        resetForm,
        setEditMode,
        updateFormData,
        closeAlert,
        updateCategoryFilter,
        toggleShowDeleted,
        
        // Utilities
        getDaysUntilExpiry,
        validateForm
    } = useInventoryManagement(7);

    // Modal state - simplified
    const [showProductForm, setShowProductForm] = useState(false);
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        title: "",
        content: "",
        type: "info",
        actionButtons: []
    });
    const [stockAdjustmentModal, setStockAdjustmentModal] = useState({
        isOpen: false,
        product: null,
        reason: "",
        quantity: "1",
        notes: "",
        error: ""
    });
    const [validationErrors, setValidationErrors] = useState([]);
    const [formError, setFormError] = useState(null);

    const EXPIRY_WARNING_DAYS = 7;

    // Simplified event handlers using the hook
    const handleCategoryFilterChange = useCallback((e) => {
        updateCategoryFilter(e.target.value);
    }, [updateCategoryFilter]);

    const handleToggleDeleted = useCallback(() => {
        toggleShowDeleted();
    }, [toggleShowDeleted]);

    // All data fetching and inventory management is now handled by the useInventoryManagement hook

    // Optimized form handlers using the hook
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        updateFormData(name, value);
    }, [updateFormData]);

    const handleDateChange = useCallback((date) => {
        updateFormData('expiry_date', date ? format(date, 'yyyy-MM-dd') : '');
    }, [updateFormData]);

    const handleSubmit = useCallback(async (e) => {
        if (e) e.preventDefault();
        setFormError(null);
        
        const errors = validateForm();
        if (errors.length > 0) {
            setValidationErrors(errors);
            return;
        }
        
        const result = await submitForm();
        if (result.success) {
            if (editingProduct) {
                showModal({ 
                    title: "Success", 
                    content: "Product details updated successfully!", 
                    type: "success" 
                });
            }
            closeProductForm();
            setValidationErrors([]);
        } else {
            if (result.errors) {
                setValidationErrors(result.errors);
            } else if (result.error) {
                setFormError(result.error);
            }
        }
    }, [validateForm, submitForm, editingProduct]);

    const openAddProductForm = useCallback(() => {
        resetForm();
        setShowProductForm(true);
        setValidationErrors([]);
        setFormError(null);
    }, [resetForm]);

    const handleEdit = useCallback((product) => {
        setEditMode(product);
        setShowProductForm(true);
        setValidationErrors([]);
        setFormError(null);
    }, [setEditMode]);

    const closeProductForm = useCallback(() => {
        setShowProductForm(false);
        resetForm();
        setValidationErrors([]);
        setFormError(null);
    }, [resetForm]);

    const handleSoftDelete = useCallback(async (id) => {
        showModal({
            title: "Confirm Removal",
            content: "Are you sure you want to remove this product from the inventory? The product will be marked as deleted but can be restored later.",
            type: "warning",
            actionButtons: [
                { label: "Cancel", onClick: () => closeModal() },
                {
                    label: "Remove",
                    type: "danger",
                    onClick: async () => {
                        closeModal();
                        await deleteProduct(id);
                    }
                }
            ]
        });
    }, [deleteProduct]);

    const handleRestore = useCallback(async (id) => {
        showModal({
            title: "Confirm Restoration",
            content: "Are you sure you want to restore this product to the active inventory?",
            type: "info",
            actionButtons: [
                { label: "Cancel", onClick: () => closeModal() },
                {
                    label: "Restore",
                    type: "primary",
                    onClick: async () => {
                        closeModal();
                        await restoreProduct(id);
                    }
                }
            ]
        });
    }, [restoreProduct]);

    const openStockAdjustmentModal = useCallback((product, reason) => {
        setStockAdjustmentModal({ 
            isOpen: true, 
            product, 
            reason, 
            quantity: "1", 
            notes: "",
            error: "" 
        });
    }, []);

    const handleStockAdjustmentChange = useCallback((e) => {
        const { name, value } = e.target;
        if (name === "quantity" && value.startsWith('-')) return;
        setStockAdjustmentModal(prev => ({
            ...prev,
            [name]: value,
            error: ""
        }));
    }, []);

    const submitStockAdjustment = useCallback(async () => {
        const { product, reason, quantity, notes } = stockAdjustmentModal;
        
        const result = await adjustStock(product, reason, quantity, notes);
        
        if (result.success) {
            setStockAdjustmentModal({
                isOpen: false,
                product: null,
                reason: "",
                quantity: "1",
                notes: "",
                error: ""
            });
        } else {
            setStockAdjustmentModal(prev => ({ 
                ...prev, 
                error: result.error 
            }));
        }
    }, [stockAdjustmentModal, adjustStock]);

    // Alert management using the hook
    const closeLowStockAlert = useCallback(() => closeAlert('lowStock'), [closeAlert]);
    const closeNoStockAlert = useCallback(() => closeAlert('noStock'), [closeAlert]);
    const closeExpiryAlert = useCallback(() => closeAlert('expiry'), [closeAlert]);
    const closeExpiredAlert = useCallback(() => closeAlert('expired'), [closeAlert]);

    const showModal = useCallback((config) => setModalConfig({ isOpen: true, ...config }), []);
    const closeModal = useCallback(() => setModalConfig(prev => ({ ...prev, isOpen: false })), []);

    // All pagination and stats are now handled by the hook

    return (
        <>
            <Toaster 
                position="top-right"
                reverseOrder={false}
                gutter={8}
                containerStyle={{
                    top: 80,
                    right: 20,
                }}
                toastOptions={{
                    duration: 4000,
                    style: {
                        borderRadius: '12px',
                        padding: '12px 16px',
                        fontSize: '14px',
                        fontWeight: '500',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    },
                }}
            />
            
            <div className="min-h-screen bg-linear-to-br from-rose-50 via-white to-pink-50 ml-64">
                <div className="w-full px-6 lg:px-8 py-8">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-bold bg-linear-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-2">
                                    Inventory Management
                                </h1>
                                <p className="text-gray-600 text-sm">Monitor and control your product inventory</p>
                            </div>
                            
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={openAddProductForm}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 bg-linear-to-r from-rose-500 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-rose-600 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    <Plus size={20} />
                                    Add Product
                                </button>
                                
                                <button
                                    onClick={handleToggleDeleted}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${
                                        showDeleted 
                                            ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 border border-rose-200' 
                                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                                    }`}
                                >
                                    <RotateCcw size={18} />
                                    {showDeleted ? 'Show Active' : 'Show Deleted'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Stats Overview Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                        {/* Total Products */}
                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-rose-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-rose-500 to-pink-600 flex items-center justify-center">
                                    <Package size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Products</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                                </div>
                            </div>
                        </div>

                        {/* Low Stock */}
                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-orange-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-orange-500 to-red-500 flex items-center justify-center">
                                    <AlertTriangle size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Low Stock</p>
                                    <p className="text-2xl font-bold text-orange-600">{stats.lowStockCount}</p>
                                </div>
                            </div>
                        </div>

                        {/* Out of Stock */}
                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-red-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-red-500 to-rose-600 flex items-center justify-center">
                                    <ShoppingCart size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                                    <p className="text-2xl font-bold text-red-600">{stats.outOfStockCount}</p>
                                </div>
                            </div>
                        </div>

                        {/* Expiring Soon */}
                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-yellow-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                                    <TrendingUp size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                                    <p className="text-2xl font-bold text-yellow-600">{stats.expiringCount}</p>
                                </div>
                            </div>
                        </div>

                        {/* Expired */}
                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-red-100">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-linear-to-br from-red-600 to-rose-700 flex items-center justify-center">
                                    <AlertTriangle size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Expired</p>
                                    <p className="text-2xl font-bold text-red-700">{stats.expiredCount}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stock Alerts Section */}
                    <StockAlerts
                        showLowStockAlert={alertVisibility.lowStock}
                        showNoStockAlert={alertVisibility.noStock}
                        showExpiryAlert={alertVisibility.expiry}
                        showExpiredAlert={alertVisibility.expired}
                        lowStockItems={inventoryAlerts.lowStock}
                        noStockItems={inventoryAlerts.noStock}
                        expiringItems={inventoryAlerts.expiring}
                        expiredItems={inventoryAlerts.expired}
                        onCloseLowStock={closeLowStockAlert}
                        onCloseNoStock={closeNoStockAlert}
                        onCloseExpiry={closeExpiryAlert}
                        onCloseExpired={closeExpiredAlert}
                        expiryWarningDays={EXPIRY_WARNING_DAYS}
                        getDaysUntilExpiry={getDaysUntilExpiry}
                    />

                    {/* Error Display */}
                    {error && (
                        <div className="bg-white border-l-4 border-red-500 rounded-xl p-5 mb-6 shadow-lg">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="font-semibold text-red-900 mb-1">Error Loading Data</h3>
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Filter Controls */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-rose-100">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <Filter size={20} className="text-rose-600" />
                                <h2 className="text-lg font-semibold text-gray-900">Filter & Search</h2>
                            </div>
                            
                            <FilterControls
                                onAddProduct={openAddProductForm}
                                onToggleDeleted={handleToggleDeleted}
                                showDeleted={showDeleted}
                                categoryFilter={categoryFilter}
                                onCategoryFilterChange={handleCategoryFilterChange}
                                categories={categories}
                                isLoading={isLoading}
                            />
                        </div>
                    </div>

                    {/* Product Table */}
                    <div className="bg-white rounded-2xl shadow-lg border border-rose-100 overflow-hidden">
                        <ProductTable
                            products={products}
                            isLoading={isLoading}
                            showDeleted={showDeleted}
                            categoryFilter={categoryFilter}
                            categories={categories}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            onEdit={handleEdit}
                            onRestore={handleRestore}
                            onSoftDelete={handleSoftDelete}
                            onAddStock={(product) => openStockAdjustmentModal(product, "add")}
                            onRemoveStock={(product) => openStockAdjustmentModal(product, "remove")}
                            expiryWarningDays={EXPIRY_WARNING_DAYS}
                        />
                    </div>

                    {/* Modals */}
                    <ProductForm
                        isOpen={showProductForm}
                        onClose={closeProductForm}
                        onSubmit={handleSubmit}
                        formData={formData}
                        onChange={handleChange}
                        onDateChange={handleDateChange}
                        categories={categories}
                        isLoading={isLoading}
                        editingId={editingProduct?.product_id}
                        validationErrors={validationErrors}
                        formError={formError}
                    />

                    <Modal 
                        isOpen={modalConfig.isOpen} 
                        onClose={closeModal} 
                        title={modalConfig.title} 
                        type={modalConfig.type} 
                        actionButtons={modalConfig.actionButtons}
                    >
                        <div>{modalConfig.content}</div>
                    </Modal>

                    <StockAdjustmentModal
                        isOpen={stockAdjustmentModal.isOpen}
                        onClose={() => setStockAdjustmentModal(prev => ({ ...prev, isOpen: false, error: "" }))}
                        onSubmit={submitStockAdjustment}
                        product={stockAdjustmentModal.product}
                        reason={stockAdjustmentModal.reason}
                        quantity={stockAdjustmentModal.quantity}
                        notes={stockAdjustmentModal.notes}
                        error={stockAdjustmentModal.error}
                        onChange={handleStockAdjustmentChange}
                        isLoading={isLoading}
                    />
                </div>
            </div>
        </>
    );
});

ManageInventory.displayName = 'ManageInventory';

export default ManageInventory;