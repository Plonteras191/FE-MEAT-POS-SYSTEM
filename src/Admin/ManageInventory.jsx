import React, { useState, useEffect } from "react";
import toast, { Toaster } from 'react-hot-toast';
import Modal from "../components/Modal";
import StockAlerts from "../components/Admin ManageINV/StockAlerts";
import ProductForm from "../components/Admin ManageINV/ProductForm";
import ProductTable from "../components/Admin ManageINV/ProductTable";
import StockAdjustmentModal from "../components/Admin ManageINV/StockAdjustmentModal";
import FilterControls from "../components/Admin ManageINV/FilterControls";
import { productsApi, categoriesApi, stockAdjustmentsApi } from "../services/api";
import { addDays, format, parseISO } from "date-fns";
import { Package, AlertTriangle, TrendingUp, ShoppingCart, Plus, Filter, RotateCcw } from "lucide-react";

const ManageInventory = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [showDeleted, setShowDeleted] = useState(false);
    const [formData, setFormData] = useState({
        type: "", category_id: "", customCategory: "", supplier: "", weight: "", price: "", expiry_date: "", stock_alert: "10"
    });
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showLowStockAlert, setShowLowStockAlert] = useState(false);
    const [showNoStockAlert, setShowNoStockAlert] = useState(false);
    const [showExpiryAlert, setShowExpiryAlert] = useState(false);
    const [showExpiredAlert, setShowExpiredAlert] = useState(false);
    const [lowStockItems, setLowStockItems] = useState([]);
    const [noStockItems, setNoStockItems] = useState([]);
    const [expiringItems, setExpiringItems] = useState([]);
    const [expiredItems, setExpiredItems] = useState([]);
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
    const getDefaultExpiryDate = () => addDays(new Date(), 2);

    // Pagination state - changed from 10 to 5 per page
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        updateProductStatuses();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [showDeleted]);

    useEffect(() => {
        if (products.length >= 0) {
            filterProductsByCategory(categoryFilter);
        }
    }, [products, categoryFilter, showDeleted]);

    // Adjust currentPage when filteredProducts changes
    useEffect(() => {
        const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        } else if (totalPages === 0) {
            setCurrentPage(1);
        }
    }, [filteredProducts, itemsPerPage]);

    const filterProductsByCategory = (categoryId) => {
        let tempFiltered = [];
        if (categoryId === "all") {
            tempFiltered = [...products];
        } else {
            tempFiltered = products.filter(product => product.category_id === categoryId);
        }
        tempFiltered = showDeleted
            ? tempFiltered.filter(product => product.is_deleted === '1')
            : tempFiltered.filter(product => product.is_deleted !== '1');
        setFilteredProducts(tempFiltered);
    };

    const handleCategoryFilterChange = (e) => setCategoryFilter(e.target.value);
    const toggleShowDeleted = () => {
        setShowDeleted(prev => !prev);
        setCurrentPage(1); // Reset to first page when toggling between active and removed
    };

    const updateProductStatuses = async () => {
        try {
            await productsApi.updateStatuses();
        } catch (err) {
            console.error("Failed to update product statuses:", err);
        }
    };

    const fetchProducts = async () => {
        try {
            setIsLoading(true);
            const response = showDeleted ? await productsApi.getAllWithDeleted() : await productsApi.getAll();
            const productsData = Array.isArray(response.data) ? response.data : [];
            setProducts(productsData);
            setError(null);
            checkInventoryAlerts(productsData);
        } catch (err) {
            setError("Failed to fetch products");
            console.error(err);
            setProducts([]);
            setFilteredProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const checkInventoryAlerts = (productsData = []) => {
        if (!Array.isArray(productsData)) return;
        const activeProducts = productsData.filter(p => p.is_deleted !== '1');
        const lowStock = activeProducts.filter(p => parseFloat(p.weight) > 0 && parseFloat(p.weight) <= parseFloat(p.stock_alert));
        setLowStockItems(lowStock);
        setShowLowStockAlert(lowStock.length > 0);
        const noStock = activeProducts.filter(p => parseFloat(p.weight) === 0);
        setNoStockItems(noStock);
        setShowNoStockAlert(noStock.length > 0);
        const expiring = activeProducts.filter(p => {
            const daysLeft = getDaysUntilExpiry(p.expiry_date);
            return daysLeft > 0 && daysLeft <= EXPIRY_WARNING_DAYS;
        });
        const expired = activeProducts.filter(p => {
            const daysLeft = getDaysUntilExpiry(p.expiry_date);
            return daysLeft <= 0;
        });
        setExpiringItems(expiring);
        setExpiredItems(expired);
        setShowExpiryAlert(expiring.length > 0);
        setShowExpiredAlert(expired.length > 0);
    };

    const fetchCategories = async () => {
        try {
            const response = await categoriesApi.getAll();
            setCategories(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error("Failed to fetch categories:", err);
            setCategories([]);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if ((name === "weight" || name === "price" || name === "stock_alert") && value !== "" && parseFloat(value) < 0) {
            return; // Prevent negative values
        }
        setFormData(prev => ({
            ...prev,
            [name]: value,
            ...(name === "category_id" && value !== "custom" ? { customCategory: "" } : {})
        }));
    };

    const handleDateChange = (date) => setFormData(prev => ({ ...prev, expiry_date: date ? format(date, 'yyyy-MM-dd') : "" }));

    const validateForm = () => {
        const errors = [];
        if (!editingId && (!formData.weight || parseFloat(formData.weight) <= 0)) errors.push("Weight must be greater than 0 when adding.");
        if (!formData.price || parseFloat(formData.price) <= 0) errors.push("Price must be greater than 0.");
        if (formData.stock_alert && parseFloat(formData.stock_alert) < 0) errors.push("Stock alert cannot be negative.");
        if (!formData.expiry_date) errors.push("Expiry date is required.");
        else {
            try {
                const selectedDate = parseISO(formData.expiry_date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) errors.push("Expiry date cannot be in the past.");
            } catch (e) {
                errors.push("Invalid expiry date format.");
            }
        }
        if (!formData.type.trim()) errors.push("Product type is required.");
        if (!formData.supplier || !formData.supplier.trim()) errors.push("Supplier is required.");
        if (!formData.category_id) errors.push("Category must be selected.");
        else if (formData.category_id === "custom" && (!formData.customCategory || !formData.customCategory.trim())) errors.push("Custom category name is required when 'Other' is selected.");
        setValidationErrors(errors);
        return errors.length === 0;
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setFormError(null); // Reset form error
        if (!validateForm()) return;
        setIsLoading(true);
        try {
            const payload = { ...formData };
            if (editingId) {
                delete payload.weight;
                await productsApi.update({ ...payload, product_id: editingId });
                showModal({ title: "Success", content: "Product details updated successfully!", type: "success" });
            } else {
                await productsApi.create(payload);
                toast.success("Product added successfully!", {
                    style: {
                        borderRadius: '12px',
                        background: '#fff',
                        color: '#059669',
                        border: '1px solid #10b981',
                    },
                    iconTheme: {
                        primary: '#10b981',
                        secondary: '#fff',
                    },
                });
            }
            resetForm();
            closeProductForm();
            fetchProducts();
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.response?.data?.error || "An error occurred";
            setFormError(errorMessage);
            toast.error(errorMessage, {
                style: {
                    borderRadius: '12px',
                    background: '#fff',
                    color: '#dc2626',
                    border: '1px solid #ef4444',
                },
            });
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const openAddProductForm = () => {
        resetForm();
        setEditingId(null);
        setFormData(prev => ({ ...prev, expiry_date: format(getDefaultExpiryDate(), 'yyyy-MM-dd'), stock_alert: "10" }));
        setShowProductForm(true);
    };

    const handleEdit = (product) => {
        setEditingId(product.product_id);
        setFormData({
            type: product.type,
            category_id: product.category_id || "",
            customCategory: "",
            supplier: product.supplier || "",
            weight: product.weight,
            price: product.price,
            expiry_date: product.expiry_date ? format(parseISO(product.expiry_date), 'yyyy-MM-dd') : "",
            stock_alert: product.stock_alert || "10"
        });
        setShowProductForm(true);
    };

    const closeProductForm = () => {
        setShowProductForm(false);
        resetForm();
    };

    const handleSoftDelete = async (id) => {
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
                        try {
                            setIsLoading(true);
                            await productsApi.delete(id);
                            fetchProducts();
                            toast.success("Product removed successfully!", {
                                style: {
                                    borderRadius: '12px',
                                    background: '#fff',
                                    color: '#059669',
                                    border: '1px solid #10b981',
                                },
                            });
                        } catch (err) {
                            toast.error(err.response?.data?.error || "Failed to remove product", {
                                style: {
                                    borderRadius: '12px',
                                    background: '#fff',
                                    color: '#dc2626',
                                    border: '1px solid #ef4444',
                                },
                            });
                            console.error(err);
                        } finally {
                            setIsLoading(false);
                        }
                    }
                }
            ]
        });
    };

    const handleRestore = async (id) => {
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
                        try {
                            setIsLoading(true);
                            await productsApi.restore(id);
                            setShowDeleted(false);
                            toast.success("Product restored successfully!", {
                                style: {
                                    borderRadius: '12px',
                                    background: '#fff',
                                    color: '#059669',
                                    border: '1px solid #10b981',
                                },
                            });
                        } catch (err) {
                            toast.error(err.response?.data?.error || "Failed to restore product", {
                                style: {
                                    borderRadius: '12px',
                                    background: '#fff',
                                    color: '#dc2626',
                                    border: '1px solid #ef4444',
                                },
                            });
                            console.error(err);
                        } finally {
                            setIsLoading(false);
                        }
                    }
                }
            ]
        });
    };

    const openStockAdjustmentModal = (product, reason) => {
        setStockAdjustmentModal({ isOpen: true, product, reason, quantity: "1", notes: "" });
    };

    const handleStockAdjustmentChange = (e) => {
        const { name, value } = e.target;
        if (name === "quantity" && value.startsWith('-')) return;
        setStockAdjustmentModal(prev => ({
            ...prev,
            [name]: value,
            error: "" // Clear the error when the user types
        }));
    };

    const submitStockAdjustment = async () => {
        const { product, reason, quantity, notes } = stockAdjustmentModal;
        const quantityNum = parseFloat(quantity);
    
        // Check if quantity is invalid
        if (isNaN(quantityNum) || quantityNum <= 0) {
            setStockAdjustmentModal(prev => ({
                ...prev,
                error: "Quantity must be a positive number greater than 0."
            }));
            return;
        }
    
        // Check if removing more stock than available
        if (reason === "remove" && quantityNum > parseFloat(product.weight)) {
            setStockAdjustmentModal(prev => ({
                ...prev,
                error: `Cannot remove ${quantity}kg as the current stock is only ${product.weight}kg.`
            }));
            return;
        }
    
        setStockAdjustmentModal(prev => ({ ...prev, error: "" }));
        setIsLoading(true);
    
        try {
            await stockAdjustmentsApi.create({
                product_id: product.product_id,
                reason,
                quantity_change: reason === "add" ? quantityNum : -quantityNum,
                notes: notes || null
            });
            fetchProducts();
            toast.success(`Stock ${reason === "add" ? "added" : "removed"} successfully!`, {
                style: {
                    borderRadius: '12px',
                    background: '#fff',
                    color: '#059669',
                    border: '1px solid #10b981',
                },
                iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                },
            });
            setStockAdjustmentModal({
                isOpen: false,
                product: null,
                reason: "",
                quantity: "1",
                notes: "",
                error: ""
            });
        } catch (err) {
            toast.error(err.response?.data?.error || `Failed to ${reason} stock`, {
                style: {
                    borderRadius: '12px',
                    background: '#fff',
                    color: '#dc2626',
                    border: '1px solid #ef4444',
                },
            });
            console.error(err);
            setStockAdjustmentModal(prev => ({ ...prev, isOpen: false, error: "" }));
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            type: "",
            category_id: "",
            customCategory: "",
            supplier: "",
            weight: "",
            price: "",
            expiry_date: format(getDefaultExpiryDate(), 'yyyy-MM-dd'),
            stock_alert: "10"
        });
        setEditingId(null);
        setValidationErrors([]);
        setFormError(null);
    };

    const getDaysUntilExpiry = (expiryDate) => {
        if (!expiryDate || expiryDate === '0000-00-00' || expiryDate.startsWith('0000')) return null;
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expiry = parseISO(expiryDate);
            expiry.setHours(0, 0, 0, 0);
            return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        } catch (e) {
            console.error("Error calculating days until expiry:", expiryDate, e);
            return null;
        }
    };

    const closeLowStockAlert = () => setShowLowStockAlert(false);
    const closeNoStockAlert = () => setShowNoStockAlert(false);
    const closeExpiryAlert = () => setShowExpiryAlert(false);
    const closeExpiredAlert = () => setShowExpiredAlert(false);

    const showModal = (config) => setModalConfig({ isOpen: true, ...config });
    const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

    // Calculate paginated products
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;

    // Stats calculation for the dashboard-like overview
    const stats = {
        totalProducts: filteredProducts.filter(p => p.is_deleted !== '1').length,
        lowStockCount: lowStockItems.length,
        outOfStockCount: noStockItems.length,
        expiredCount: expiredItems.length,
        expiringCount: expiringItems.length
    };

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
                                    onClick={toggleShowDeleted}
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
                        showLowStockAlert={showLowStockAlert}
                        showNoStockAlert={showNoStockAlert}
                        showExpiryAlert={showExpiryAlert}
                        showExpiredAlert={showExpiredAlert}
                        lowStockItems={lowStockItems}
                        noStockItems={noStockItems}
                        expiringItems={expiringItems}
                        expiredItems={expiredItems}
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
                                onToggleDeleted={toggleShowDeleted}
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
                            products={currentProducts}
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
                        editingId={editingId}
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
};

export default ManageInventory;