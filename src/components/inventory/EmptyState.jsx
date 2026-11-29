import React from 'react';
import { PackageOpen, SearchX, Plus, RotateCcw } from 'lucide-react';
import Button from '../common/Button.jsx';
import './EmptyState.css';

/**
 * EmptyState Component
 * Displays helpful illustrations and call-to-actions when inventory is empty or filters yield no results.
 *
 * @param {object} props
 * @param {'empty-inventory' | 'no-results'} [props.type='empty-inventory']
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {() => void} [props.onAction]
 * @param {string} [props.actionText]
 */
export default function EmptyState({
  type = 'empty-inventory',
  title,
  description,
  onAction,
  actionText
}) {
  const isNoResults = type === 'no-results';

  const defaultTitle = isNoResults
    ? 'No Matching Items Found'
    : 'Your Inventory is Empty';

  const defaultDescription = isNoResults
    ? 'Tidak ada barang yang cocok dengan kriteria pencarian atau filter yang Anda pilih. Coba sesuaikan kata kunci atau bersihkan filter.'
    : 'Belum ada barang yang dicatat. Catat tanggal kedaluwarsa makanan, skincare, obat, atau barang rumah tangga Anda agar tidak terbuang sia-sia.';

  const defaultActionText = isNoResults ? 'Reset All Filters' : 'Add Your First Item';
  const ActionIcon = isNoResults ? RotateCcw : Plus;
  const actionVariant = isNoResults ? 'outline' : 'primary';

  return (
    <div className={`card empty-state-card ${isNoResults ? 'is-no-results' : 'is-empty-inventory'}`}>
      <div className="empty-state-icon-wrapper">
        {isNoResults ? (
          <SearchX size={32} className="empty-state-icon" />
        ) : (
          <PackageOpen size={32} className="empty-state-icon" />
        )}
      </div>

      <h3 className="empty-state-title">{title || defaultTitle}</h3>
      <p className="empty-state-description">{description || defaultDescription}</p>

      {onAction && (
        <div className="empty-state-actions">
          <Button
            variant={actionVariant}
            size="md"
            icon={ActionIcon}
            onClick={onAction}
          >
            {actionText || defaultActionText}
          </Button>
        </div>
      )}
    </div>
  );
}
