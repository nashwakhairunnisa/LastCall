import { useContext } from 'react';
import { InventoryContext } from '../context/InventoryContext';

/**
 * Custom hook to safely consume the InventoryContext.
 * Throws an informative error if used outside an InventoryProvider.
 *
 * @returns {import('../context/InventoryContext').InventoryContextValue}
 */
export default function useInventory() {
  const context = useContext(InventoryContext);

  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider.');
  }

  return context;
}
