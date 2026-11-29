import React, { useState, useEffect } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';
import useInventory from '../../hooks/useInventory.js';
import { formatDateDisplay } from '../../utils/dateUtils.js';
import './DeleteConfirmModal.css';

/**
 * DeleteConfirmModal Component
 * Accessible, branded confirmation dialog for deleting inventory items.
 * Replaces native browser window.confirm().
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {object|null} props.item - Target item to delete
 * @param {(message: string) => void} [props.onSuccess]
 */
export default function DeleteConfirmModal({
  isOpen,
  onClose,
  item,
  onSuccess
}) {
  const { deleteItem } = useInventory();
  const [deleteError, setDeleteError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDeleteError(null);
      setIsDeleting(false);
    }
  }, [isOpen]);

  if (!item) return null;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteItem(item.id);

    if (!result.success) {
      // Storage error: DO NOT close modal or trigger success
      setIsDeleting(false);
      setDeleteError(result.error || 'Failed to remove item from storage.');
      return;
    }

    setIsDeleting(false);
    onClose();
    if (onSuccess) {
      onSuccess(`"${item.name}" was successfully deleted.`);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Item"
      maxWidth="460px"
    >
      <div className="delete-modal-content">
        {/* Warning Icon Badge */}
        <div className="delete-modal-icon-wrapper">
          <Trash2 size={28} className="delete-modal-icon" />
        </div>

        {/* Error alert if storage failed */}
        {deleteError && (
          <div className="delete-modal-error" role="alert">
            <AlertTriangle size={16} />
            <span>{deleteError}</span>
          </div>
        )}

        <h3 className="delete-modal-heading">
          Are you sure you want to delete this item?
        </h3>

        <p className="delete-modal-description">
          Tindakan ini akan menghapus data barang secara permanen dari penyimpanan lokal perangkat Anda.
        </p>

        {/* Item Preview Card */}
        <div className="delete-item-preview">
          <div className="delete-item-name">{item.name}</div>
          <div className="delete-item-meta">
            <Badge variant="neutral" size="sm">
              {item.category}
            </Badge>
            <span className="delete-item-date">
              Expires: {formatDateDisplay(item.expiryDate)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="delete-modal-actions">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            type="button"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDelete}
            icon={Trash2}
            disabled={isDeleting}
            type="button"
          >
            {isDeleting ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
