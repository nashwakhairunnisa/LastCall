import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Info, AlertTriangle } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import useInventory from '../../hooks/useInventory.js';
import { CATEGORY_LIST, CATEGORIES } from '../../utils/constants.js';
import { getTodayDateString } from '../../utils/dateUtils.js';
import './ItemFormModal.css';

/**
 * ItemFormModal Component
 * Handles creating and editing inventory items with client-side validation and storage safety.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Whether modal is visible
 * @param {() => void} props.onClose - Modal close handler
 * @param {object|null} [props.initialData=null] - Item to edit, or null for create mode
 * @param {(message: string) => void} [props.onSuccess] - Callback when save succeeds
 */
export default function ItemFormModal({
  isOpen,
  onClose,
  initialData = null,
  onSuccess
}) {
  const { addItem, updateItem } = useInventory();
  const isEditMode = Boolean(initialData);

  const [formData, setFormData] = useState({
    name: '',
    category: CATEGORY_LIST[0],
    expiryDate: '',
    openedDate: '',
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronize form values when modal opens or initialData changes
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          category: initialData.category || CATEGORY_LIST[0],
          expiryDate: initialData.expiryDate || '',
          openedDate: initialData.openedDate || '',
          notes: initialData.notes || ''
        });
      } else {
        setFormData({
          name: '',
          category: CATEGORY_LIST[0],
          expiryDate: '',
          openedDate: '',
          notes: ''
        });
      }
      setFormErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialData]);

  // Handle individual input changes with live error clearance
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      if (isEditMode) {
        const result = await updateItem(initialData.id, formData);

        if (!result.success) {
          // Storage or validation error: DO NOT close modal or show success
          if (result.errors) {
            setFormErrors(result.errors);
          } else {
            setSubmitError(result.error || 'Failed to update item in storage.');
          }
          return;
        }

        // Success: Close modal and trigger callback
        onClose();
        if (onSuccess) {
          onSuccess(`"${formData.name.trim()}" successfully updated!`);
        }
      } else {
        const result = await addItem(formData);

        if (!result.success) {
          // Storage or validation error: DO NOT close modal or show success
          if (result.errors) {
            setFormErrors(result.errors);
          } else {
            setSubmitError(result.error || 'Failed to save item to storage.');
          }
          return;
        }

        // Success: Close modal and trigger callback
        onClose();
        if (onSuccess) {
          onSuccess(`"${formData.name.trim()}" added to inventory!`);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Item' : 'Add New Perishable Item'}
      subtitle={
        isEditMode
          ? `Perbarui detail "${initialData?.name || 'barang'}"`
          : 'Catat barang baru untuk memantau masa berlakunya.'
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Storage Error Alert within modal */}
        {submitError && (
          <div className="modal-submit-error" role="alert">
            <AlertTriangle size={16} />
            <span>{submitError}</span>
          </div>
        )}

        {/* Item Name */}
        <Input
          label="Item Name"
          placeholder="e.g. Organic Almond Milk, Sunscreen SPF 50, Ibuprofen"
          required
          value={formData.name}
          onChange={(e) => handleChange('name', e.target.value)}
          error={formErrors.name}
          helperText="Nama produk yang tertera pada kemasan (1–100 karakter)"
          autoFocus
        />

        {/* Category */}
        <Input
          label="Category"
          as="select"
          required
          value={formData.category}
          onChange={(e) => handleChange('category', e.target.value)}
          error={formErrors.category}
        >
          {CATEGORY_LIST.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Input>

        {/* Contextual Warning for Medicine & Health */}
        {formData.category === CATEGORIES.MEDICINE_HEALTH && (
          <div className="medicine-context-notice">
            <Info size={15} className="medicine-notice-icon" />
            <span>
              Pengingat: Pencatatan obat hanya berfungsi sebagai pengingat pribadi dan{' '}
              <strong>bukan rekomendasi atau saran medis</strong>.
            </span>
          </div>
        )}

        {/* Expiration Date */}
        <Input
          label="Expiration Date"
          type="date"
          required
          value={formData.expiryDate}
          onChange={(e) => handleChange('expiryDate', e.target.value)}
          error={formErrors.expiryDate}
          helperText="Tanggal kedaluwarsa resmi pada kemasan (YYYY-MM-DD)"
        />

        {/* Opened Date (Optional) */}
        <Input
          label="Opened Date (Optional)"
          type="date"
          max={getTodayDateString()}
          value={formData.openedDate}
          onChange={(e) => handleChange('openedDate', e.target.value)}
          error={formErrors.openedDate}
          helperText="Catat tanggal pertama kali kemasan dibuka (tidak boleh di masa depan)"
        />

        {/* Notes / Storage Location (Optional) */}
        <Input
          label="Notes / Storage Location (Optional)"
          as="textarea"
          placeholder="e.g. Kulkas pintu atas, PAO 6 bulan, lemari obat"
          maxLength={250}
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          error={formErrors.notes}
          helperText={`${formData.notes.length}/250 karakter`}
        />

        {/* Action Buttons */}
        <div className="item-form-actions">
          <Button variant="ghost" onClick={onClose} type="button" disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={isSubmitting}
            icon={isEditMode ? Edit2 : Plus}
          >
            {isSubmitting
              ? isEditMode
                ? 'Updating...'
                : 'Saving...'
              : isEditMode
              ? 'Update Item'
              : 'Save Item'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
