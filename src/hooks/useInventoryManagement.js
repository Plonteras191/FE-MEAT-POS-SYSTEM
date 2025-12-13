import { useState, useEffect, useCallback, useMemo } from 'react';
import { productsApi, categoriesApi, stockAdjustmentsApi } from '../services/api';
import { addDays, format, parseISO } from 'date-fns';
import { toast } from 'react-hot-toast';

/**
 * Comprehensive inventory management hook
 * Consolidates all inventory-related state and logic
 */
export const useInventoryManagement = (initialExpiryWarningDays = 7) => {
  // Core state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filter state
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showDeleted, setShowDeleted] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  
  // Form state
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    type: '',
    category_id: '',
    customCategory: '',
    supplier: '',
    weight: '',
    price: '',
    expiry_date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
    stock_alert: '10'
  });
  
  // Alert visibility state
  const [alertVisibility, setAlertVisibility] = useState({
    lowStock: false,
    noStock: false,
    expiry: false,
    expired: false
  });

  // Toast configuration
  const toastConfig = {
    success: {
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
    },
    error: {
      style: {
        borderRadius: '12px',
        background: '#fff',
        color: '#dc2626',
        border: '1px solid #ef4444',
      },
    }
  };

  // Utility function for consistent date calculation
  const getDaysUntilExpiry = useCallback((expiryDate) => {
    if (!expiryDate || expiryDate === '0000-00-00' || expiryDate.startsWith('0000')) return null;
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const expiry = parseISO(expiryDate);
      expiry.setHours(0, 0, 0, 0);
      return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    } catch (e) {
      console.warn('Invalid expiry date:', { expiryDate, error: e.message });
      return null;
    }
  }, []);

  // Memoized filtered products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    
    // Filter by category
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.category_id === categoryFilter);
    }
    
    // Filter by deleted status
    filtered = showDeleted
      ? filtered.filter(product => product.is_deleted === '1')
      : filtered.filter(product => product.is_deleted !== '1');
    
    return filtered;
  }, [products, categoryFilter, showDeleted]);

  // Memoized inventory alerts
  const inventoryAlerts = useMemo(() => {
    const activeProducts = products.filter(p => p.is_deleted !== '1');
    
    const alerts = {
      lowStock: [],
      noStock: [],
      expiring: [],
      expired: []
    };
    
    activeProducts.forEach(product => {
      const weight = parseFloat(product.weight);
      const stockAlert = parseFloat(product.stock_alert);
      
      // Stock alerts
      if (weight === 0) {
        alerts.noStock.push(product);
      } else if (weight > 0 && weight <= stockAlert) {
        alerts.lowStock.push(product);
      }
      
      // Expiry alerts
      const daysLeft = getDaysUntilExpiry(product.expiry_date);
      if (daysLeft !== null) {
        if (daysLeft <= 0) {
          alerts.expired.push(product);
        } else if (daysLeft <= initialExpiryWarningDays) {
          alerts.expiring.push(product);
        }
      }
    });
    
    return alerts;
  }, [products, initialExpiryWarningDays, getDaysUntilExpiry]);

  // Memoized pagination
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;

  // Stats calculation
  const stats = useMemo(() => ({
    totalProducts: filteredProducts.filter(p => p.is_deleted !== '1').length,
    lowStockCount: inventoryAlerts.lowStock.length,
    outOfStockCount: inventoryAlerts.noStock.length,
    expiredCount: inventoryAlerts.expired.length,
    expiringCount: inventoryAlerts.expiring.length
  }), [filteredProducts, inventoryAlerts]);

  // API functions with improved error handling
  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = showDeleted 
        ? await productsApi.getAllWithDeleted() 
        : await productsApi.getAll();
      
      const productsData = Array.isArray(response.data) ? response.data : [];
      setProducts(productsData);
      
      // Update alert visibility based on new data
      const alerts = inventoryAlerts;
      setAlertVisibility({
        lowStock: alerts.lowStock.length > 0,
        noStock: alerts.noStock.length > 0,
        expiry: alerts.expiring.length > 0,
        expired: alerts.expired.length > 0
      });
      
    } catch (err) {
      const errorMessage = 'Failed to fetch products';
      setError(errorMessage);
      setProducts([]);
      console.error('Fetch products error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [showDeleted]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoriesApi.getAll();
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setCategories([]);
    }
  }, []);

  // Form validation
  const validateForm = useCallback(() => {
    const errors = [];
    
    if (!editingProduct && (!formData.weight || parseFloat(formData.weight) <= 0)) {
      errors.push('Weight must be greater than 0 when adding.');
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      errors.push('Price must be greater than 0.');
    }
    if (formData.stock_alert && parseFloat(formData.stock_alert) < 0) {
      errors.push('Stock alert cannot be negative.');
    }
    if (!formData.expiry_date) {
      errors.push('Expiry date is required.');
    } else {
      try {
        const selectedDate = parseISO(formData.expiry_date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
          errors.push('Expiry date cannot be in the past.');
        }
      } catch (e) {
        errors.push('Invalid expiry date format.');
      }
    }
    if (!formData.type.trim()) {
      errors.push('Product type is required.');
    }
    if (!formData.supplier?.trim()) {
      errors.push('Supplier is required.');
    }
    if (!formData.category_id) {
      errors.push('Category must be selected.');
    } else if (formData.category_id === 'custom' && !formData.customCategory?.trim()) {
      errors.push('Custom category name is required when "Other" is selected.');
    }
    
    return errors;
  }, [formData, editingProduct]);

  // Form submission
  const submitForm = useCallback(async () => {
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      return { success: false, errors: validationErrors };
    }
    
    setIsLoading(true);
    
    try {
      const payload = { ...formData };
      
      if (editingProduct) {
        delete payload.weight;
        await productsApi.update({ ...payload, product_id: editingProduct.product_id });
        toast.success('Product updated successfully!', toastConfig.success);
      } else {
        await productsApi.create(payload);
        toast.success('Product added successfully!', toastConfig.success);
      }
      
      await fetchProducts();
      resetForm();
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'An error occurred';
      toast.error(errorMessage, toastConfig.error);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [formData, editingProduct, validateForm, fetchProducts, toastConfig]);

  // Stock adjustment
  const adjustStock = useCallback(async (product, reason, quantity, notes = '') => {
    const quantityNum = parseFloat(quantity);
    
    if (isNaN(quantityNum) || quantityNum <= 0) {
      return { success: false, error: 'Quantity must be a positive number greater than 0.' };
    }
    
    if (reason === 'remove' && quantityNum > parseFloat(product.weight)) {
      return { 
        success: false, 
        error: `Cannot remove ${quantity}kg as the current stock is only ${product.weight}kg.` 
      };
    }
    
    setIsLoading(true);
    
    try {
      await stockAdjustmentsApi.create({
        product_id: product.product_id,
        reason,
        quantity_change: reason === 'add' ? quantityNum : -quantityNum,
        notes: notes || null
      });
      
      await fetchProducts();
      toast.success(`Stock ${reason === 'add' ? 'added' : 'removed'} successfully!`, toastConfig.success);
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || `Failed to ${reason} stock`;
      toast.error(errorMessage, toastConfig.error);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [fetchProducts, toastConfig]);

  // Product operations
  const deleteProduct = useCallback(async (id) => {
    setIsLoading(true);
    try {
      await productsApi.delete(id);
      await fetchProducts();
      toast.success('Product removed successfully!', toastConfig.success);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to remove product';
      toast.error(errorMessage, toastConfig.error);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [fetchProducts, toastConfig]);

  const restoreProduct = useCallback(async (id) => {
    setIsLoading(true);
    try {
      await productsApi.restore(id);
      setShowDeleted(false);
      toast.success('Product restored successfully!', toastConfig.success);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to restore product';
      toast.error(errorMessage, toastConfig.error);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [toastConfig]);

  // Form utilities
  const resetForm = useCallback(() => {
    setFormData({
      type: '',
      category_id: '',
      customCategory: '',
      supplier: '',
      weight: '',
      price: '',
      expiry_date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
      stock_alert: '10'
    });
    setEditingProduct(null);
  }, []);

  const setEditMode = useCallback((product) => {
    setEditingProduct(product);
    setFormData({
      type: product.type,
      category_id: product.category_id || '',
      customCategory: '',
      supplier: product.supplier || '',
      weight: product.weight,
      price: product.price,
      expiry_date: product.expiry_date ? format(parseISO(product.expiry_date), 'yyyy-MM-dd') : '',
      stock_alert: product.stock_alert || '10'
    });
  }, []);

  const updateFormData = useCallback((field, value) => {
    if ((field === 'weight' || field === 'price' || field === 'stock_alert') && value !== '' && parseFloat(value) < 0) {
      return; // Prevent negative values
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value,
      ...(field === 'category_id' && value !== 'custom' ? { customCategory: '' } : {})
    }));
  }, []);

  // Alert management
  const closeAlert = useCallback((alertType) => {
    setAlertVisibility(prev => ({ ...prev, [alertType]: false }));
  }, []);

  // Filter management
  const updateCategoryFilter = useCallback((categoryId) => {
    setCategoryFilter(categoryId);
    setCurrentPage(1);
  }, []);

  const toggleShowDeleted = useCallback(() => {
    setShowDeleted(prev => !prev);
    setCurrentPage(1);
  }, []);

  // Auto-adjust current page when filtered products change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0) {
      setCurrentPage(1);
    }
  }, [filteredProducts.length, itemsPerPage, currentPage, totalPages]);

  // Initial data loading
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    // Update product statuses on mount
    productsApi.updateStatuses().catch(err => 
      console.warn('Failed to update product statuses:', err)
    );
  }, [fetchProducts, fetchCategories]);

  return {
    // State
    products: paginatedProducts,
    allProducts: products,
    categories,
    isLoading,
    error,
    formData,
    editingProduct,
    
    // Filters
    categoryFilter,
    showDeleted,
    
    // Pagination
    currentPage,
    totalPages,
    setCurrentPage,
    
    // Computed data
    filteredProducts,
    inventoryAlerts,
    stats,
    alertVisibility,
    
    // Actions
    fetchProducts,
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
  };
};
