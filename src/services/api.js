import axios from "axios";

// src/services/api.js

const API_BASE_URL = "http://127.0.0.1:8000/api";

// Create axios instance with base URL
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Add request interceptor to include auth token in all requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data and redirect to login
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("tokenExpiry");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Products API
export const productsApi = {
  getAll: () => apiClient.get("/products"),
  getAllWithDeleted: () => apiClient.get("/products/with-deleted"),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post("/products", data),
  update: (data) => apiClient.put("/products", data),
  delete: (id) => apiClient.delete(`/products/${id}`),
  restore: (id) => apiClient.post(`/products/${id}/restore`),
  updateStatuses: () => apiClient.post("/products/update-statuses")
};


// Auth API
export const authApi = {
  login: (credentials) => apiClient.post("/login", credentials),
  logout: () => {
    // Clear auth headers
    delete apiClient.defaults.headers.common["Authorization"];
    // Local cleanup
    return Promise.resolve(true);
  },
  checkAuth: () => {
    const token = localStorage.getItem("token");
    if (!token) return Promise.resolve({ data: { success: false } });
    
    return apiClient.post("/verify-token", { token });
  }
};


// Categories API
export const categoriesApi = {
  getAll: () => apiClient.get("/categories"),
  create: (data) => apiClient.post("/categories", data)
};

// Stock Adjustments API
export const stockAdjustmentsApi = {
  create: (data) => apiClient.post("/stock-adjustments", data),
  getAll: () => apiClient.get("/stock-adjustments"),
  getByProductId: (productId) => apiClient.get(`/stock-adjustments?product_id=${productId}`)
};

// Add a debug version for troubleshooting
export const debugStockAdjustmentsApi = {
  getAll: () => debugApiCall(() => stockAdjustmentsApi.getAll(), 'stockAdjustments/getAll')
};

// Sales API
export const salesApi = {
  create: (data) => apiClient.post("/sales", data),
  getAll: () => apiClient.get("/sales"),
  getById: (id) => apiClient.get(`/sales/${id}`)
};

// Sale Items API
export const saleItemsApi = {
  create: (data) => apiClient.post("/sale-items", data),
  getBySaleId: (saleId) => apiClient.get(`/sale-items?sale_id=${saleId}`)
};

// Reports API
export const reportsApi = {
  getReport: (type, params = {}) => {
    // Build the URL with required parameters
    let url = `/reports/${type}`;
    
    // Add any additional params to the URL as query string
    const queryParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key]) {
        queryParams.append(key, params[key]);
      }
    });
    
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    return apiClient.get(url)
      .then(response => {
        // Handle case where response might be empty or malformed
        if (!response.data) {
          console.warn(`Empty response for report type: ${type}`);
          return { data: type === 'sales' || type === 'inventory' ? {} : [] };
        }
        return response;
      })
      .catch(error => {
        console.error(`Error fetching ${type} report:`, error);
        // Return appropriate default value based on report type
        if (type === 'low_stock' || type === 'stock_movements') {
          return { data: [] };
        } else {
          return { data: {} };
        }
      });
  }
};

// Debugging wrapper - can be removed in production
const debugApiCall = async (apiCall, name) => {
  console.log(`Calling ${name}...`);
  try {
    const result = await apiCall();
    console.log(`${name} result:`, result);
    return result;
  } catch (error) {
    console.error(`${name} error:`, error);
    throw error;
  }
};

// Debug version of reportsApi - for troubleshooting only
export const debugReportsApi = {
  getReport: (type, params) => debugApiCall(() => reportsApi.getReport(type, params), `report/${type}`)
};

export default apiClient;