import React, { useState, useEffect, useMemo, useCallback } from "react";
import toast, { Toaster } from 'react-hot-toast';
import Modal from "../components/Modal.jsx";
import ProductFilters from "../components/Admin POS/ProductFilters";
import ProductGrid from "../components/Admin POS/ProductGrid";
import CartItems from "../components/Admin POS/CartItems";
import TotalsSection from "../components/Admin POS/TotalsSection";
import QuantityModal from "../components/Admin POS/QuantityModal";
import { productsApi, salesApi } from "../services/api.js";
import { 
  ShoppingCart, 
  Package, 
  CreditCard, 
  Receipt, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  ShoppingBag,
  Banknote
} from "lucide-react";

const PointOfSales = () => {
  // State management
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [discountError, setDiscountError] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [cartErrors, setCartErrors] = useState({});

  // Modal state
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    actionButtons: []
  });

  const [quantityModal, setQuantityModal] = useState({
    isOpen: false,
    product: null,
    quantity: "1",
    error: ""
  });

  // Fetch products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // API calls
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await productsApi.getAll();
      
      const transformedProducts = response.data.map(product => ({
        ...product,
        supplier_name: product.supplier_name || product.supplier
      }));
      
      setProducts(transformedProducts);
      setError(null);
    } catch (err) {
      toast.error("Failed to fetch products", {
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

  // Notification handler
  const showNotification = useCallback((title, message, type = "info", actionButtons = []) => {
    if (type === "success") {
      toast.success(message, {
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
        duration: 4000,
      });
    } else if (type === "error") {
      toast.error(message, {
        style: {
          borderRadius: '12px',
          background: '#fff',
          color: '#dc2626',
          border: '1px solid #ef4444',
        },
        duration: 5000,
      });
    } else if (type === "warning") {
      toast(message, {
        icon: '⚠️',
        style: {
          borderRadius: '12px',
          background: '#fff',
          color: '#d97706',
          border: '1px solid #f59e0b',
        },
        duration: 4000,
      });
    } else {
      // For complex notifications, still use modal
      setModalConfig({
        isOpen: true,
        title,
        message,
        type,
        actionButtons: [...actionButtons, {
          label: "Close",
          onClick: () => closeModal(),
          type: "secondary"
        }]
      });
    }
  }, []);

  const closeModal = useCallback(() => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
  }, []);

  // Quantity modal handlers
  const openQuantityModal = useCallback((product) => {
    setQuantityModal({
      isOpen: true,
      product,
      quantity: "1",
      error: ""
    });
  }, []);

  const closeQuantityModal = useCallback(() => {
    setQuantityModal({
      isOpen: false,
      product: null,
      quantity: "1",
      error: ""
    });
  }, []);

  const handleQuantityModalChange = useCallback((e) => {
    const value = e.target.value;
    const qty = parseFloat(value);
    const product = quantityModal.product;
    let errorMsg = "";

    if (value === "" || isNaN(qty) || qty <= 0) {
      errorMsg = "Please enter a valid quantity greater than zero.";
    } else if (product && qty > parseFloat(product.weight)) {
      errorMsg = `Not enough stock. Available: ${product.weight} kg`;
    }

    setQuantityModal(prev => ({
      ...prev,
      quantity: value,
      error: errorMsg
    }));
  }, [quantityModal.product]);

  // Cart operations
  const confirmAddToCart = useCallback(() => {
    const product = quantityModal.product;
    const qty = parseFloat(quantityModal.quantity);

    if (quantityModal.error || !product) {
      return;
    }

    const existing = cart.find(item => item.product_id === product.product_id);
    if (existing) {
      if (parseFloat(existing.quantity) + qty > parseFloat(product.weight)) {
        setQuantityModal(prev => ({
          ...prev,
          error: `Not enough stock. Available: ${product.weight} kg (Cart: ${existing.quantity}kg, Adding: ${qty}kg)`
        }));
        return;
      }
      setCart(prevCart => prevCart.map(item =>
        item.product_id === product.product_id
          ? { ...item, quantity: (parseFloat(item.quantity) + qty).toFixed(2) }
          : item
      ));
    } else {
      const supplierName = product.supplier_name || product.supplier || 'N/A';
      
      setCart(prevCart => [...prevCart, {
        product_id: product.product_id,
        type: product.type,
        supplier_name: supplierName,
        quantity: qty.toFixed(2),
        price: product.price,
        maxStock: product.weight
      }]);
    }
    closeQuantityModal();
  }, [cart, quantityModal, closeQuantityModal]);

  const handleRemoveFromCart = useCallback((productId) => {
    setCart(prevCart => prevCart.filter(item => item.product_id !== productId));
    setCartErrors(prevErrors => {
      const newErrors = { ...prevErrors };
      delete newErrors[productId];
      return newErrors;
    });
  }, []);

  const handleQuantityChange = useCallback((productId, newValue) => {
    const cartItem = cart.find(item => item.product_id === productId);
    const productInProductsList = products.find(p => p.product_id === productId);
    const maxStock = productInProductsList 
      ? parseFloat(productInProductsList.weight) 
      : (cartItem ? parseFloat(cartItem.maxStock) : 0);

    const qty = parseFloat(newValue);
    let errorMsg = "";

    if (newValue === "" || isNaN(qty) || qty <= 0) {
      errorMsg = "Invalid quantity";
    } else if (qty > maxStock) {
      errorMsg = `Exceeds stock (${maxStock} kg)`;
    }

    setCart(prevCart => prevCart.map(item =>
      item.product_id === productId
        ? { ...item, quantity: newValue }
        : item
    ));
    setCartErrors(prev => ({ ...prev, [productId]: errorMsg }));
  }, [cart, products]);

  // Input handlers
  const handleDiscountChange = useCallback((e) => {
    const value = e.target.value;
    let newDiscountError = "";

    setDiscount(value);

    if (value === "") {
      setDiscountError("");
      return;
    }

    const numericValue = parseFloat(value);

    if (isNaN(numericValue) && value !== "-") {
      newDiscountError = "Please enter a valid number.";
    } else if (numericValue < 0) {
      newDiscountError = "Discount cannot be negative.";
    } else if (numericValue > 100) {
      newDiscountError = "Discount cannot exceed 100%.";
    }
    setDiscountError(newDiscountError);
  }, []);

  const handleAmountPaidChange = useCallback((e) => {
    const value = e.target.value;
    setAmountPaid(value);

    if (value !== "" && parseFloat(value) < 0) {
      showNotification("Invalid Input", "Amount paid cannot be negative.", "error");
    }
  }, [showNotification]);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleCategoryChange = useCallback((e) => {
    setSelectedCategory(e.target.value);
  }, []);

  const handleSupplierChange = useCallback((e) => {
    setSelectedSupplier(e.target.value);
  }, []);

  // Memoized calculations
  const subtotal = useMemo(() =>
    cart.reduce((sum, item) => {
      const quantity = parseFloat(item.quantity);
      const price = parseFloat(item.price);
      return sum + (isNaN(quantity) || isNaN(price) ? 0 : quantity * price);
    }, 0), [cart]);

  const discountPercentageForCalculation = useMemo(() => {
    if (discountError || discount === "") {
      return 0;
    }
    const numericDiscount = parseFloat(discount);
    if (isNaN(numericDiscount) || numericDiscount < 0 || numericDiscount > 100) {
      return 0;
    }
    return numericDiscount;
  }, [discount, discountError]);

  const discountAmount = useMemo(() =>
    subtotal * (discountPercentageForCalculation / 100),
    [subtotal, discountPercentageForCalculation]);

  const totalAmount = useMemo(() =>
    subtotal - discountAmount,
    [subtotal, discountAmount]);

  const change = useMemo(() => {
    const paid = parseFloat(amountPaid);
    if (isNaN(paid) || paid < totalAmount) return 0;
    return paid - totalAmount;
  }, [amountPaid, totalAmount]);

  const insufficientPayment = useMemo(() => {
    const paid = parseFloat(amountPaid);
    return amountPaid !== "" && (isNaN(paid) || paid < 0 || paid < totalAmount);
  }, [amountPaid, totalAmount]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(products.map(p => p.category_name).filter(Boolean));
    return ["", ...Array.from(uniqueCategories)];
  }, [products]);

  const suppliers = useMemo(() => {
    const uniqueSuppliers = new Set(
      products
        .map(p => p.supplier_name || p.supplier)
        .filter(Boolean)
    );
    return ["", ...Array.from(uniqueSuppliers)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.type.toLowerCase().includes(searchTerm.toLowerCase()) &&
      parseFloat(product.weight) > 0 &&
      (selectedCategory === "" || product.category_name === selectedCategory) &&
      (selectedSupplier === "" || 
       (product.supplier_name && product.supplier_name === selectedSupplier) || 
       (product.supplier && product.supplier === selectedSupplier))
    );
  }, [products, searchTerm, selectedCategory, selectedSupplier]);

  // Helper functions
  const canProductBeSold = useCallback((product) => {
    return parseFloat(product.weight) > 0 && product.status !== 'expired';
  }, []);

  const getStatusMessage = useCallback((product) => {
    if (parseFloat(product.weight) <= 0) return "Out of stock";
    if (product.status === 'expired') return "Expired";
    return "";
  }, []);

  const getSupplierName = useCallback((product) => {
    return product.supplier_name || product.supplier || 'N/A';
  }, []);
  const completeSale = useCallback(async () => {
    // Validation checks
    if (discountError) {
      showNotification("Invalid Discount", `Please correct the discount value: ${discountError}`, "error");
      return;
    }
    if (Object.values(cartErrors).some(error => error)) {
      showNotification("Invalid Quantities", "Please fix the quantity errors before completing the sale.", "error");
      return;
    }
    if (cart.length === 0) {
      showNotification("Empty Cart", "No products in cart!", "warning");
      return;
    }
    if (totalAmount <= 0 && subtotal > 0) {
      showNotification("Invalid Total", "Total amount after discount must be reasonable (e.g. not negative).", "error");
      return;
    }

    const finalAmountPaid = parseFloat(amountPaid);
    if (isNaN(finalAmountPaid) || finalAmountPaid < totalAmount) {
      showNotification("Insufficient Payment", "Amount paid is less than total amount or invalid!", "warning");
      return;
    }

    try {
      setIsLoading(true);
      const receiptNo = `RCP-${Date.now()}`;
      const saleData = {
        receipt_no: receiptNo,
        total_amount: parseFloat(totalAmount.toFixed(2)),
        amount_paid: parseFloat(finalAmountPaid.toFixed(2)),
        discount: parseFloat(discountPercentageForCalculation.toFixed(2)),
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: parseFloat(item.quantity),
          price_per_kg: parseFloat(item.price)
        }))
      };

      // API call to complete sale using Laravel backend
      const saleResponse = await salesApi.create(saleData);
      const saleResult = saleResponse.data;

      const changeAmount = typeof saleResult.change_amount === 'number' ? 
        saleResult.change_amount.toFixed(2) : 
        change.toFixed(2);

      toast.success(`Sale completed! Receipt: ${receiptNo}`, {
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
        duration: 5000,
      });
      
      // Reset state
      setCart([]);
      setCartErrors({});
      setDiscount("0");
      setDiscountError("");
      setAmountPaid("");
      fetchProducts();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          "Unknown error occurred.";
      showNotification(
        "Sale Error",
        `Failed to complete sale: ${errorMessage}`,
        "error"
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [
    discountError, cartErrors, cart, totalAmount, subtotal, 
    amountPaid, discountPercentageForCalculation, change, 
    showNotification, fetchProducts
  ]);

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
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold bg-linear-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-2 flex items-center gap-3">
                  <ShoppingCart size={40} className="text-rose-600" />
                  Point of Sales
                </h1>
                <p className="text-gray-600 text-sm">Process sales transactions and manage your cart</p>
              </div>
              
              {/* Quick Stats */}
              <div className="flex gap-4">
                <div className="bg-white rounded-2xl shadow-lg px-6 py-4 border border-rose-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-rose-500 to-pink-600 flex items-center justify-center">
                      <Package size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Available Products</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredProducts.length}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-2xl shadow-lg px-6 py-4 border border-green-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                      <ShoppingBag size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Cart Items</p>
                      <p className="text-2xl font-bold text-gray-900">{cart.length}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-2xl shadow-lg px-6 py-4 border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                      <Banknote size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Amount</p>
                      <p className="text-2xl font-bold text-blue-600">₱{totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-white border-l-4 border-red-500 rounded-xl p-5 mb-6 shadow-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">System Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Main POS Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Products Section - Takes up 2 columns */}
            <div className="xl:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg border border-rose-100 overflow-hidden">
                {/* Products Header */}
                <div className="bg-linear-to-r from-rose-500 to-pink-600 px-6 py-5">
                  <h3 className="text-white font-bold text-xl flex items-center gap-3">
                    <Package size={24} />
                    Available Products
                    <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                      {filteredProducts.length} items
                    </span>
                  </h3>
                </div>

                {/* Product Filters */}
                <div className="p-6 border-b border-rose-100">
                  <ProductFilters
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                    selectedCategory={selectedCategory}
                    onCategoryChange={handleCategoryChange}
                    selectedSupplier={selectedSupplier}
                    onSupplierChange={handleSupplierChange}
                    categories={categories}
                    suppliers={suppliers}
                  />
                </div>

                {/* Product Grid */}
                <div className="p-6">
                  {isLoading && !products.length ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Loading products...</p>
                      </div>
                    </div>
                  ) : (
                    <ProductGrid
                      products={filteredProducts}
                      onProductClick={openQuantityModal}
                      canProductBeSold={canProductBeSold}
                      getStatusMessage={getStatusMessage}
                      getSupplierName={getSupplierName}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Cart/Sales Section - Takes up 1 column */}
            <div className="xl:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden sticky top-8">
                {/* Cart Header */}
                <div className="bg-linear-to-r from-green-500 to-emerald-600 px-6 py-5">
                  <h3 className="text-white font-bold text-xl flex items-center gap-3">
                    <ShoppingBag size={24} />
                    Shopping Cart
                    <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                      {cart.length} item{cart.length !== 1 ? 's' : ''}
                    </span>
                  </h3>
                </div>

                {/* Cart Items */}
                <div className="max-h-96 overflow-y-auto">
                  <CartItems
                    cart={cart}
                    cartErrors={cartErrors}
                    onQuantityChange={handleQuantityChange}
                    onRemoveFromCart={handleRemoveFromCart}
                  />
                </div>

                {/* Totals and Checkout */}
                <div className="border-t border-green-100">
                  <TotalsSection
                    subtotal={subtotal}
                    discount={discount}
                    discountError={discountError}
                    discountPercentageForCalculation={discountPercentageForCalculation}
                    discountAmount={discountAmount}
                    totalAmount={totalAmount}
                    amountPaid={amountPaid}
                    change={change}
                    insufficientPayment={insufficientPayment}
                    onDiscountChange={handleDiscountChange}
                    onAmountPaidChange={handleAmountPaidChange}
                    onCompleteSale={completeSale}
                    isLoading={isLoading}
                    cartLength={cart.length}
                    hasCartErrors={Object.values(cartErrors).some(error => error)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Modals */}
          <Modal
            isOpen={modalConfig.isOpen}
            onClose={closeModal}
            title={modalConfig.title}
            type={modalConfig.type}
            actionButtons={modalConfig.actionButtons}
          >
            <p style={{whiteSpace: 'pre-line'}}>{modalConfig.message}</p>
          </Modal>

          <QuantityModal
            isOpen={quantityModal.isOpen}
            onClose={closeQuantityModal}
            product={quantityModal.product}
            quantity={quantityModal.quantity}
            error={quantityModal.error}
            onQuantityChange={handleQuantityModalChange}
            onConfirm={confirmAddToCart}
            getSupplierName={getSupplierName}
          />
        </div>
      </div>
    </>
  );
};

export default PointOfSales;