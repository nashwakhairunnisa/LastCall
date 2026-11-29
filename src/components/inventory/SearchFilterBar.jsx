import React from 'react';
import {
  Search,
  X,
  RotateCcw,
  LayoutGrid,
  Table as TableIcon,
  SlidersHorizontal
} from 'lucide-react';
import useInventory from '../../hooks/useInventory.js';
import Button from '../common/Button.jsx';
import {
  CATEGORY_LIST,
  EXPIRY_STATUS,
  SORT_OPTIONS
} from '../../utils/constants.js';
import './SearchFilterBar.css';

/**
 * SearchFilterBar Component
 * Provides comprehensive search, category filter, status filter, sort selector,
 * and view mode toggling (Grid vs Table).
 *
 * @param {object} props
 * @param {'grid' | 'table'} [props.viewMode='grid']
 * @param {(mode: 'grid' | 'table') => void} [props.onViewModeChange]
 * @param {number} [props.totalFilteredCount]
 */
export default function SearchFilterBar({
  viewMode = 'grid',
  onViewModeChange,
  totalFilteredCount
}) {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    sortBy,
    setSortBy,
    resetFilters
  } = useInventory();

  const isFiltered = Boolean(
    searchQuery ||
    selectedCategory !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    sortBy !== SORT_OPTIONS.EXPIRY_ASC
  );

  return (
    <div className="card search-filter-card">
      <div className="search-filter-main-row">
        {/* 1. Real-time Search Input with Clear Button */}
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items by name or notes..."
            className="form-control search-input"
            aria-label="Search items by name or notes"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search query"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* 2. Category Filter */}
        <div className="filter-select-wrapper">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="form-control filter-select"
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {CATEGORY_LIST.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Status Filter */}
        <div className="filter-select-wrapper">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="form-control filter-select"
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value={EXPIRY_STATUS.EXPIRING_SOON}>
              Expiring Soon (≤ 7 days)
            </option>
            <option value={EXPIRY_STATUS.EXPIRED}>Expired</option>
            <option value={EXPIRY_STATUS.SAFE}>Safe (&gt; 7 days)</option>
          </select>
        </div>

        {/* 4. Sort Selector */}
        <div className="filter-select-wrapper">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-control filter-select"
            aria-label="Sort items"
          >
            <option value={SORT_OPTIONS.EXPIRY_ASC}>Nearest Expiry First</option>
            <option value={SORT_OPTIONS.EXPIRY_DESC}>Furthest Expiry First</option>
            <option value={SORT_OPTIONS.CREATED_DESC}>Recently Added</option>
            <option value={SORT_OPTIONS.NAME_ASC}>Name A–Z</option>
          </select>
        </div>

        {/* 5. View Mode Toggle (Grid vs Table) */}
        {onViewModeChange && (
          <div className="view-mode-toggle" role="group" aria-label="View layout toggle">
            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid View"
              aria-pressed={viewMode === 'grid'}
              title="Grid View"
            >
              <LayoutGrid size={17} />
            </button>

            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'table' ? 'is-active' : ''}`}
              onClick={() => onViewModeChange('table')}
              aria-label="Table View"
              aria-pressed={viewMode === 'table'}
              title="Table View"
            >
              <TableIcon size={17} />
            </button>
          </div>
        )}
      </div>

      {/* Filter Active Indicator & Reset Row */}
      {isFiltered && (
        <div className="filter-status-row">
          <div className="filter-status-info">
            <SlidersHorizontal size={13} className="filter-info-icon" />
            <span>
              Active filters applied{' '}
              {typeof totalFilteredCount === 'number' && (
                <strong>({totalFilteredCount} matching)</strong>
              )}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={resetFilters}
            className="reset-filters-btn"
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
}
