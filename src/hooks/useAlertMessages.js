import { useMemo } from 'react';

/**
 * Hook for getting formatted alert messages
 * @param {Object} alerts - Alert object from useInventoryAlerts
 * @returns {Array} Array of formatted alert messages
 */
export const useAlertMessages = (alerts) => {
  return useMemo(() => {
    const messages = [];
    
    if (alerts.expired?.length > 0) {
      messages.push({
        type: 'error',
        title: 'Expired Products',
        message: `${alerts.expired.length} product(s) have expired and should be removed immediately.`,
        count: alerts.expired.length,
        priority: 1
      });
    }
    
    if (alerts.noStock?.length > 0) {
      messages.push({
        type: 'error', 
        title: 'Out of Stock',
        message: `${alerts.noStock.length} product(s) are completely out of stock.`,
        count: alerts.noStock.length,
        priority: 2
      });
    }
    
    if (alerts.expiring?.length > 0) {
      messages.push({
        type: 'warning',
        title: 'Expiring Soon', 
        message: `${alerts.expiring.length} product(s) will expire within the next 7 days.`,
        count: alerts.expiring.length,
        priority: 3
      });
    }
    
    if (alerts.lowStock?.length > 0) {
      messages.push({
        type: 'warning',
        title: 'Low Stock',
        message: `${alerts.lowStock.length} product(s) are running low on stock.`,
        count: alerts.lowStock.length,
        priority: 4
      });
    }
    
    return messages.sort((a, b) => a.priority - b.priority);
  }, [alerts]);
};