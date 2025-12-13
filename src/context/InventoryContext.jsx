// This file has been deprecated and replaced with useInventoryManagement hook
// for better performance and maintainability.
// 
// The hook-based approach provides:
// - Better performance with memoization
// - Reduced re-renders
// - More granular control over state updates
// - Better TypeScript support
// - Easier testing
//
// Import useInventoryManagement from '../hooks/useInventoryManagement' instead.

export const InventoryContext = null;
export const InventoryProvider = null;

console.warn(
  'InventoryContext is deprecated. Use useInventoryManagement hook instead.'
);
