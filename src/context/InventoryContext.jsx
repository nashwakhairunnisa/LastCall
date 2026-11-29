import React, {
  createContext,
  useState,
  useEffect,
  useMemo,
  useCallback
} from 'react';
import { EXPIRY_STATUS, SORT_OPTIONS } from '../utils/constants.js';
import { getExpiryStatus } from '../utils/dateUtils.js';
import { validateItem } from '../utils/validationUtils.js';
import { filterItems, sortItems } from '../utils/filterSortUtils.js';
import {
  getStoredInventory,
  saveStoredInventory,
  clearStoredInventory,
  getSampleTestData
} from '../services/storageService.js';
import { supabase } from '../services/supabaseClient.js';
import {
  fetchCloudInventory,
  insertCloudItem,
  updateCloudItem,
  deleteCloudItem,
  mapDbItemToLocal
} from '../services/inventorySyncService.js';
import useAuth from '../hooks/useAuth.js';
import useDebounce from '../hooks/useDebounce.js';

export const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const { user } = useAuth();
  const isCloudMode = Boolean(user);

  // 1. Core State
  // Default is LocalStorage items for guest mode
  const [items, setItems] = useState(() => getStoredInventory());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState(SORT_OPTIONS.EXPIRY_ASC);
  const [storageError, setStorageError] = useState(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  // Debounced search query for smooth filtering
  const debouncedSearch = useDebounce(searchQuery, 150);

  // 2. Cloud Synchronization Lifecycle: Load items when user logs in / revert on logout
  const loadCloudItems = useCallback(async () => {
    if (!user || !supabase) return;

    setIsLoadingCloud(true);
    setStorageError(null);

    const result = await fetchCloudInventory(supabase, user.id);
    setIsLoadingCloud(false);

    if (result.success) {
      setItems(result.items);
    } else {
      setStorageError(result.error || 'Failed to load cloud inventory.');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadCloudItems();
    } else {
      // Revert to local storage items when logged out
      setItems(getStoredInventory());
      setStorageError(null);
    }
  }, [user, loadCloudItems]);

  // 3. Supabase Realtime multi-device synchronization
  useEffect(() => {
    if (!user || !supabase) return;

    const channel = supabase
      .channel(`inventory_items_sync_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'inventory_items',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newItem = mapDbItemToLocal(payload.new);
            setItems((prev) => {
              // 1. Prevent duplicate if item with matching ID already exists (e.g. from INSERT response)
              if (prev.some((it) => it.id === newItem.id)) {
                return prev;
              }
              // 2. Replace optimistic placeholder if present
              const optIndex = prev.findIndex(
                (it) =>
                  it.isOptimistic &&
                  it.name?.trim().toLowerCase() === newItem.name?.trim().toLowerCase() &&
                  it.category === newItem.category &&
                  it.expiryDate === newItem.expiryDate
              );
              if (optIndex !== -1) {
                const next = [...prev];
                next[optIndex] = newItem;
                return next;
              }
              return [newItem, ...prev];
            });
          } else if (payload.eventType === 'UPDATE') {
            const updated = mapDbItemToLocal(payload.new);
            setItems((prev) =>
              prev.map((it) => (it.id === updated.id ? updated : it))
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setItems((prev) => prev.filter((it) => it.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // 4. Computed Metrics (Memoized)
  const metrics = useMemo(() => {
    let expiringSoon = 0;
    let expired = 0;
    let safe = 0;

    for (const item of items) {
      const status = getExpiryStatus(item.expiryDate);
      if (status === EXPIRY_STATUS.EXPIRED) {
        expired++;
      } else if (status === EXPIRY_STATUS.EXPIRING_SOON) {
        expiringSoon++;
      } else {
        safe++;
      }
    }

    return {
      total: items.length,
      expiringSoon,
      expired,
      safe
    };
  }, [items]);

  // 5. Computed Filtered and Sorted Items (Memoized)
  const filteredItems = useMemo(() => {
    const filtered = filterItems(items, {
      searchQuery: debouncedSearch,
      selectedCategory,
      selectedStatus
    });
    return sortItems(filtered, sortBy);
  }, [items, debouncedSearch, selectedCategory, selectedStatus, sortBy]);

  // 6. Computed Urgent Items (Items Expired or Expiring Soon, sorted nearest first)
  const urgentItems = useMemo(() => {
    const urgent = items.filter((item) => {
      const status = getExpiryStatus(item.expiryDate);
      return status === EXPIRY_STATUS.EXPIRED || status === EXPIRY_STATUS.EXPIRING_SOON;
    });
    const sortedUrgent = sortItems(urgent, SORT_OPTIONS.EXPIRY_ASC);
    return sortedUrgent.slice(0, 5);
  }, [items]);

  // 7. Action: Add New Item
  const addItem = useCallback(
    async (itemData) => {
      // Step A: Validate payload
      const validation = validateItem(itemData);
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors
        };
      }

      // Step B: Cloud Mode
      if (isCloudMode) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          const offlineErr = 'Cannot add items while offline in Cloud Mode. Please connect to the internet.';
          setStorageError(offlineErr);
          return { success: false, error: offlineErr };
        }

        const cloudRes = await insertCloudItem(supabase, itemData, user.id);
        if (!cloudRes.success) {
          setStorageError(cloudRes.error);
          return { success: false, error: cloudRes.error };
        }

        setStorageError(null);
        setItems((prev) => {
          // Prevent duplicate if item was already added by Realtime event
          if (prev.some((it) => it.id === cloudRes.item.id)) {
            return prev;
          }
          // Replace optimistic placeholder if present
          const optIndex = prev.findIndex(
            (it) =>
              it.isOptimistic &&
              it.name?.trim().toLowerCase() === cloudRes.item.name?.trim().toLowerCase() &&
              it.category === cloudRes.item.category &&
              it.expiryDate === cloudRes.item.expiryDate
          );
          if (optIndex !== -1) {
            const next = [...prev];
            next[optIndex] = cloudRes.item;
            return next;
          }
          return [cloudRes.item, ...prev];
        });
        return { success: true, item: cloudRes.item };
      }

      // Step C: Guest LocalStorage Mode (Phase 1-6 behavior)
      const now = new Date().toISOString();
      const newItem = {
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        name: itemData.name.trim(),
        category: itemData.category,
        expiryDate: itemData.expiryDate,
        openedDate:
          itemData.openedDate && itemData.openedDate.trim() !== ''
            ? itemData.openedDate.trim()
            : null,
        notes: itemData.notes ? itemData.notes.trim() : '',
        createdAt: now,
        updatedAt: now
      };

      const currentStored = getStoredInventory();
      const nextItems = [newItem, ...currentStored];
      const saveResult = saveStoredInventory(nextItems);
      if (!saveResult.success) {
        setStorageError(saveResult.error);
        return { success: false, error: saveResult.error };
      }

      setStorageError(null);
      setItems(nextItems);
      return { success: true, item: newItem };
    },
    [isCloudMode, user]
  );

  // 8. Action: Update Existing Item
  const updateItem = useCallback(
    async (id, updatedData) => {
      const existingIndex = items.findIndex((it) => it.id === id);
      if (existingIndex === -1) {
        return {
          success: false,
          error: 'Item not found in inventory.'
        };
      }

      // Validate payload
      const validation = validateItem(updatedData);
      if (!validation.isValid) {
        return {
          success: false,
          errors: validation.errors
        };
      }

      // Cloud Mode
      if (isCloudMode) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          const offlineErr = 'Cannot update items while offline in Cloud Mode.';
          setStorageError(offlineErr);
          return { success: false, error: offlineErr };
        }

        const cloudRes = await updateCloudItem(supabase, id, updatedData, user.id);
        if (!cloudRes.success) {
          setStorageError(cloudRes.error);
          return { success: false, error: cloudRes.error };
        }

        setStorageError(null);
        setItems((prev) =>
          prev.map((it) => (it.id === id ? cloudRes.item : it))
        );
        return { success: true, item: cloudRes.item };
      }

      // Guest LocalStorage Mode
      const existingItem = items[existingIndex];
      const updatedItem = {
        ...existingItem,
        name: updatedData.name.trim(),
        category: updatedData.category,
        expiryDate: updatedData.expiryDate,
        openedDate:
          updatedData.openedDate && updatedData.openedDate.trim() !== ''
            ? updatedData.openedDate.trim()
            : null,
        notes: updatedData.notes ? updatedData.notes.trim() : '',
        updatedAt: new Date().toISOString()
      };

      const nextItems = [...items];
      nextItems[existingIndex] = updatedItem;

      const saveResult = saveStoredInventory(nextItems);
      if (!saveResult.success) {
        setStorageError(saveResult.error);
        return { success: false, error: saveResult.error };
      }

      setStorageError(null);
      setItems(nextItems);
      return { success: true, item: updatedItem };
    },
    [isCloudMode, user, items]
  );

  // 9. Action: Delete Item
  const deleteItem = useCallback(
    async (id) => {
      // Cloud Mode
      if (isCloudMode) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          const offlineErr = 'Cannot delete items while offline in Cloud Mode.';
          setStorageError(offlineErr);
          return { success: false, error: offlineErr };
        }

        const cloudRes = await deleteCloudItem(supabase, id, user.id);
        if (!cloudRes.success) {
          setStorageError(cloudRes.error);
          return { success: false, error: cloudRes.error };
        }

        setStorageError(null);
        setItems((prev) => prev.filter((it) => it.id !== id));
        return { success: true };
      }

      // Guest LocalStorage Mode
      const nextItems = items.filter((it) => it.id !== id);
      const saveResult = saveStoredInventory(nextItems);
      if (!saveResult.success) {
        setStorageError(saveResult.error);
        return { success: false, error: saveResult.error };
      }

      setStorageError(null);
      setItems(nextItems);
      return { success: true };
    },
    [isCloudMode, user, items]
  );

  // 10. Filters & Navigation Actions
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
    setSortBy(SORT_OPTIONS.EXPIRY_ASC);
  }, []);

  const filterByMetric = useCallback((status) => {
    setSelectedStatus((prev) => {
      if (status === 'ALL') return 'ALL';
      return prev === status ? 'ALL' : status;
    });
  }, []);

  // 11. Testing & Sample Utilities
  const loadSampleDataForTesting = useCallback(() => {
    const samples = getSampleTestData();
    const saveResult = saveStoredInventory(samples);
    if (saveResult.success) {
      setItems(samples);
      return { success: true };
    }
    return saveResult;
  }, []);

  const clearAllItems = useCallback(() => {
    const clearResult = clearStoredInventory();
    if (clearResult.success) {
      setItems([]);
      return { success: true };
    }
    return clearResult;
  }, []);

  const value = {
    // State
    items,
    metrics,
    filteredItems,
    urgentItems,
    searchQuery,
    selectedCategory,
    selectedStatus,
    sortBy,
    storageError,
    isCloudMode,
    isLoadingCloud,

    // Setters / Filters
    setSearchQuery,
    setSelectedCategory,
    setSelectedStatus,
    setSortBy,
    resetFilters,
    filterByMetric,

    // CRUD
    addItem,
    updateItem,
    deleteItem,

    // Cloud
    refreshCloudInventory: loadCloudItems,

    // Testing Utilities
    loadSampleDataForTesting,
    clearAllItems
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}
