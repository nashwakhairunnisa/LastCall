import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import useInventory from '../../hooks/useInventory.js';
import SearchFilterBar from './SearchFilterBar.jsx';
import ItemCard from './ItemCard.jsx';
import ItemRow from './ItemRow.jsx';
import EmptyState from './EmptyState.jsx';
import Button from '../common/Button.jsx';
import './InventoryView.css';

/**
 * InventoryView Component
 * Orchestrates the complete inventory view: search and filter toolbar,
 * view layout toggle (Grid vs Table), items rendering, and empty states.
 *
 * @param {object} props
 * @param {() => void} props.onAddNewItem - Handler to open Add Modal
 * @param {(item: object) => void} props.onEditItem - Handler to open Edit Modal
 * @param {(item: object) => void} props.onDeleteItem - Handler to open Delete Confirmation Modal
 * @param {() => void} [props.onExportCalendar] - Handler to open Calendar Export Modal
 * @param {(item: object) => void} [props.onExportSingleItem] - Handler to export single item
 * @param {() => void} [props.onLoadSampleData] - Testing utility to load samples
 * @param {() => void} [props.onClearAll] - Testing utility to clear storage
 */
export default function InventoryView({
  onAddNewItem,
  onEditItem,
  onDeleteItem,
  onExportCalendar,
  onExportSingleItem,
  onLoadSampleData,
  onClearAll
}) {
  const { items, filteredItems, resetFilters } = useInventory();
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const hasItems = items.length > 0;
  const hasFilteredResults = filteredItems.length > 0;

  return (
    <section className="inventory-view-section" aria-label="Inventory Management">
      {/* Search, Filter, Sort & View Mode Toolbar */}
      <SearchFilterBar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalFilteredCount={filteredItems.length}
      />

      {/* Inventory Header & Utility Bar */}
      <div className="inventory-header-bar">
        <div className="inventory-title-group">
          <h3 className="inventory-section-title">
            My Inventory
            <span className="inventory-count-badge">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
            </span>
          </h3>
        </div>

        {/* Development & Utility Actions */}
        <div className="inventory-utility-actions">
          {onExportCalendar && hasItems && (
            <Button
              variant="outline"
              size="sm"
              icon={Calendar}
              onClick={onExportCalendar}
              className="export-calendar-btn"
              title="Export active inventory items to an iCalendar (.ics) file"
            >
              Export Calendar (.ics)
            </Button>
          )}

          {onLoadSampleData && (
            <Button
              variant="outline"
              size="sm"
              onClick={onLoadSampleData}
            >
              Load Sample Test Data
            </Button>
          )}

          {hasItems && onClearAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="clear-all-btn"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {!hasItems ? (
        // Case 1: Purely Empty Inventory
        <EmptyState
          type="empty-inventory"
          onAction={onAddNewItem}
          actionText="Add Your First Item"
        />
      ) : !hasFilteredResults ? (
        // Case 2: Filter/Search active with 0 matches
        <EmptyState
          type="no-results"
          onAction={resetFilters}
          actionText="Reset All Filters"
        />
      ) : viewMode === 'grid' ? (
        // Case 3A: Grid View (Responsive Cards)
        <div className="inventory-cards-grid" role="region" aria-label="Inventory cards grid">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={onEditItem}
              onDelete={onDeleteItem}
              onExportCalendar={onExportSingleItem}
            />
          ))}
        </div>
      ) : (
        // Case 3B: Table View (Structured Rows for Desktop & Tablet)
        <div className="inventory-table-container" role="region" aria-label="Inventory data table">
          <table className="inventory-table">
            <thead>
              <tr>
                <th className="th-indicator" aria-label="Status indicator" />
                <th className="th-name">Item Name</th>
                <th className="th-category">Category</th>
                <th className="th-expiry">Expiration Date</th>
                <th className="th-status">Status</th>
                <th className="th-opened">Opened Date</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onEdit={onEditItem}
                  onDelete={onDeleteItem}
                  onExportCalendar={onExportSingleItem}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
