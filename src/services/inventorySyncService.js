/**
 * LastCall — Inventory Cloud Sync & Data Migration Service
 * Handles schema mapping between client model and Supabase PostgreSQL schema,
 * cloud CRUD operations, and safe LocalStorage migration with deduplication.
 */

/**
 * Validates whether a string is a standard UUID v4.
 *
 * @param {string} str
 * @returns {boolean}
 */
export function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

/**
 * Maps a Supabase database row (snake_case) to the LastCall domain item (camelCase).
 *
 * @param {object} dbItem
 * @returns {object} Domain model item
 */
export function mapDbItemToLocal(dbItem) {
  if (!dbItem) return null;

  return {
    id: dbItem.id,
    name: dbItem.name,
    category: dbItem.category,
    expiryDate: dbItem.expiration_date,
    openedDate: dbItem.opened_date || null,
    notes: dbItem.notes || '',
    createdAt: dbItem.created_at,
    updatedAt: dbItem.updated_at
  };
}

/**
 * Maps a LastCall domain item (camelCase) to a Supabase database row (snake_case).
 *
 * @param {object} localItem
 * @param {string} userId - auth.users UUID
 * @returns {object} Database row payload
 */
export function mapLocalItemToDb(localItem, userId) {
  if (!localItem) return null;

  const dbPayload = {
    user_id: userId,
    name: localItem.name ? localItem.name.trim() : '',
    category: localItem.category,
    expiration_date: localItem.expiryDate,
    opened_date: localItem.openedDate && localItem.openedDate.trim() !== '' ? localItem.openedDate.trim() : null,
    notes: localItem.notes ? localItem.notes.trim() : null
  };

  // Only assign ID if it is already a valid UUID (e.g. from existing DB record)
  if (localItem.id && isValidUUID(localItem.id)) {
    dbPayload.id = localItem.id;
  }

  return dbPayload;
}

/**
 * Fetches all inventory items for the authenticated user from Supabase.
 *
 * @param {object} supabase
 * @param {string} userId
 * @returns {Promise<{ success: boolean, items: Array<object>, error?: string }>}
 */
export async function fetchCloudInventory(supabase, userId) {
  if (!supabase || !userId) {
    return { success: false, items: [], error: 'Supabase client or user session unavailable.' };
  }

  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('user_id', userId)
      .order('expiration_date', { ascending: true });

    if (error) {
      console.error('[LastCall Sync] Failed to fetch items from Supabase:', error);
      return { success: false, items: [], error: error.message };
    }

    const localMapped = (data || []).map(mapDbItemToLocal);
    return { success: true, items: localMapped };
  } catch (err) {
    console.error('[LastCall Sync] Network exception fetching items:', err);
    return { success: false, items: [], error: err.message || 'Network error fetching items.' };
  }
}

/**
 * Inserts a new item into Supabase.
 *
 * @param {object} supabase
 * @param {object} itemData - Domain model item data
 * @param {string} userId
 * @returns {Promise<{ success: boolean, item?: object, error?: string }>}
 */
export async function insertCloudItem(supabase, itemData, userId) {
  if (!supabase || !userId) {
    return { success: false, error: 'User is not authenticated.' };
  }

  try {
    const dbPayload = mapLocalItemToDb(itemData, userId);
    const { data, error } = await supabase
      .from('inventory_items')
      .insert([dbPayload])
      .select()
      .single();

    if (error) {
      console.error('[LastCall Sync] Insert error:', error);
      return { success: false, error: error.message };
    }

    return {
      success: true,
      item: mapDbItemToLocal(data)
    };
  } catch (err) {
    console.error('[LastCall Sync] Network error during insert:', err);
    return { success: false, error: err.message || 'Failed to save item to cloud.' };
  }
}

/**
 * Updates an existing item in Supabase.
 *
 * @param {object} supabase
 * @param {string} id - Item UUID
 * @param {object} updatedData - Updated item fields
 * @param {string} userId
 * @returns {Promise<{ success: boolean, item?: object, error?: string }>}
 */
export async function updateCloudItem(supabase, id, updatedData, userId) {
  if (!supabase || !userId) {
    return { success: false, error: 'User is not authenticated.' };
  }

  try {
    const dbPayload = mapLocalItemToDb(updatedData, userId);
    // updated_at is also auto-updated by DB trigger
    dbPayload.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('inventory_items')
      .update(dbPayload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('[LastCall Sync] Update error:', error);
      return { success: false, error: error.message };
    }

    return {
      success: true,
      item: mapDbItemToLocal(data)
    };
  } catch (err) {
    console.error('[LastCall Sync] Network error during update:', err);
    return { success: false, error: err.message || 'Failed to update item in cloud.' };
  }
}

/**
 * Deletes an item from Supabase.
 *
 * @param {object} supabase
 * @param {string} id - Item UUID
 * @param {string} userId
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function deleteCloudItem(supabase, id, userId) {
  if (!supabase || !userId) {
    return { success: false, error: 'User is not authenticated.' };
  }

  try {
    const { error } = await supabase
      .from('inventory_items')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.error('[LastCall Sync] Delete error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error('[LastCall Sync] Network error during delete:', err);
    return { success: false, error: err.message || 'Failed to delete item from cloud.' };
  }
}

/**
 * Safely migrates an array of LocalStorage items to the user's Supabase cloud account.
 * Includes duplicate detection (name + category + expiration_date) and verification.
 *
 * @param {object} supabase
 * @param {Array<object>} localItems - Items from localStorage
 * @param {string} userId
 * @returns {Promise<{
 *   success: boolean,
 *   totalLocal: number,
 *   migratedCount: number,
 *   skippedDuplicatesCount: number,
 *   error?: string
 * }>}
 */
export async function migrateLocalItemsToCloud(supabase, localItems = [], userId) {
  if (!supabase || !userId) {
    return {
      success: false,
      totalLocal: localItems.length,
      migratedCount: 0,
      skippedDuplicatesCount: 0,
      error: 'User must be authenticated to migrate items.'
    };
  }

  if (!localItems || localItems.length === 0) {
    return {
      success: true,
      totalLocal: 0,
      migratedCount: 0,
      skippedDuplicatesCount: 0
    };
  }

  try {
    // 1. Fetch existing cloud items to detect and prevent duplicates
    const { data: existingRows, error: fetchError } = await supabase
      .from('inventory_items')
      .select('name, category, expiration_date')
      .eq('user_id', userId);

    if (fetchError) {
      return {
        success: false,
        totalLocal: localItems.length,
        migratedCount: 0,
        skippedDuplicatesCount: 0,
        error: `Could not verify existing cloud items: ${fetchError.message}`
      };
    }

    // Build a lookup set for deduplication
    const existingSet = new Set(
      (existingRows || []).map(
        (r) => `${r.name.trim().toLowerCase()}|${r.category}|${r.expiration_date}`
      )
    );

    // 2. Filter out duplicates
    const batchToInsert = [];
    let skippedDuplicatesCount = 0;

    for (const item of localItems) {
      const key = `${(item.name || '').trim().toLowerCase()}|${item.category}|${item.expiryDate}`;
      if (existingSet.has(key)) {
        skippedDuplicatesCount++;
      } else {
        const payload = mapLocalItemToDb(item, userId);
        batchToInsert.push(payload);
        // Add to set to prevent duplicates within the local list itself
        existingSet.add(key);
      }
    }

    // If all items were duplicates
    if (batchToInsert.length === 0) {
      return {
        success: true,
        totalLocal: localItems.length,
        migratedCount: 0,
        skippedDuplicatesCount
      };
    }

    // 3. Insert non-duplicate batch
    const { data: insertedRows, error: insertError } = await supabase
      .from('inventory_items')
      .insert(batchToInsert)
      .select();

    if (insertError) {
      return {
        success: false,
        totalLocal: localItems.length,
        migratedCount: 0,
        skippedDuplicatesCount,
        error: `Batch migration failed: ${insertError.message}`
      };
    }

    // 4. Verify insertion count
    const migratedCount = (insertedRows || []).length;
    return {
      success: true,
      totalLocal: localItems.length,
      migratedCount,
      skippedDuplicatesCount
    };
  } catch (err) {
    console.error('[LastCall Migration] Migration failed with exception:', err);
    return {
      success: false,
      totalLocal: localItems.length,
      migratedCount: 0,
      skippedDuplicatesCount: 0,
      error: err.message || 'An unexpected error occurred during migration.'
    };
  }
}
