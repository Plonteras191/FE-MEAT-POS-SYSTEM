// Configuration constants for inventory management
export const INVENTORY_CONFIG = {
  // Pagination settings
  DEFAULT_ITEMS_PER_PAGE: 5,
  MAX_ITEMS_PER_PAGE: 50,
  
  // Alert thresholds
  EXPIRY_WARNING_DAYS: 7,
  DEFAULT_STOCK_ALERT: 10,
  
  // Validation limits
  MAX_TEXT_LENGTH: 255,
  MAX_PRICE: 999999.99,
  MAX_WEIGHT: 999999.99,
  
  // API timeouts (milliseconds)
  API_TIMEOUT: 30000,
  
  // Toast notification settings
  TOAST_DURATION: 4000,
  
  // Date formats
  DATE_FORMAT: 'yyyy-MM-dd',
  DISPLAY_DATE_FORMAT: 'MMM dd, yyyy',
  
  // Error retry settings
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};