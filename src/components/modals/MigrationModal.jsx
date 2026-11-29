import React, { useState } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Database,
  ArrowRight,
  ShieldCheck,
  Trash2,
  Bookmark
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';
import { migrateLocalItemsToCloud } from '../../services/inventorySyncService.js';
import { clearStoredInventory } from '../../services/storageService.js';
import { formatDateDisplay } from '../../utils/dateUtils.js';
import './MigrationModal.css';

/**
 * MigrationModal Component
 * Guides the user through a safe, verified migration of their pre-existing
 * LocalStorage items to their Supabase cloud account with zero data loss,
 * duplicate prevention, and explicit user consent before clearing local storage.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {Array<object>} props.localItems - Items found in LocalStorage
 * @param {object} props.supabase - Supabase client
 * @param {string} props.userId - Current authenticated user ID
 * @param {() => Promise<void>} props.onMigrationSuccess - Callback to refresh cloud inventory
 * @param {(msg: string, type?: string) => void} props.onToast
 */
export default function MigrationModal({
  isOpen,
  onClose,
  localItems = [],
  supabase,
  userId,
  onMigrationSuccess,
  onToast
}) {
  const [step, setStep] = useState('review'); // 'review' | 'migrating' | 'completed' | 'error'
  const [migrationResult, setMigrationResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleStartMigration = async () => {
    setStep('migrating');
    setErrorMessage(null);

    const result = await migrateLocalItemsToCloud(supabase, localItems, userId);

    if (result.success) {
      setMigrationResult(result);
      setStep('completed');
      if (onMigrationSuccess) {
        await onMigrationSuccess();
      }
    } else {
      setErrorMessage(result.error || 'Failed to migrate items to cloud.');
      setStep('error');
    }
  };

  const handleClearLocal = () => {
    clearStoredInventory();
    if (onToast) {
      onToast('Local copy cleared. Your inventory is safely in the cloud!', 'info');
    }
    onClose();
  };

  const handleKeepLocalBackup = () => {
    if (onToast) {
      onToast('Local items preserved as offline backup.', 'info');
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={step === 'migrating' ? () => {} : onClose}
      title="Migrate Local Items to Cloud"
      subtitle="Sync your pre-existing device inventory to your cloud account."
      maxWidth="540px"
      showCloseButton={step !== 'migrating'}
    >
      <div className="migration-modal-content">
        {/* Step 1: Review & Confirm */}
        {step === 'review' && (
          <>
            <div className="migration-summary-card">
              <div className="migration-stat-group">
                <Database size={24} className="migration-stat-icon" />
                <div>
                  <h4 className="migration-stat-number">{localItems.length} Items Found</h4>
                  <p className="migration-stat-caption">
                    Stored locally in your browser storage from previous sessions.
                  </p>
                </div>
              </div>
            </div>

            <p className="migration-explanation">
              Would you like to import these items to your LastCall cloud account? You will be
              able to access them across all your synced devices.
            </p>

            {/* Preview List (first 4 items) */}
            <div className="migration-items-preview">
              <span className="preview-label">Items ready to import:</span>
              <ul className="preview-list">
                {localItems.slice(0, 4).map((it) => (
                  <li key={it.id || it.name} className="preview-item">
                    <span className="preview-name">{it.name}</span>
                    <Badge variant="neutral" size="sm">
                      {it.category}
                    </Badge>
                    <span className="preview-date">{formatDateDisplay(it.expiryDate)}</span>
                  </li>
                ))}
                {localItems.length > 4 && (
                  <li className="preview-more">
                    + {localItems.length - 4} more items...
                  </li>
                )}
              </ul>
            </div>

            {/* Deduplication Guarantee */}
            <div className="migration-assurance-note">
              <ShieldCheck size={16} />
              <span>
                <strong>Smart Deduplication:</strong> Any items that already exist in your
                cloud account will be skipped automatically without creating duplicates.
              </span>
            </div>

            <div className="migration-modal-actions">
              <Button variant="ghost" size="md" onClick={onClose}>
                Skip for Now
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={UploadCloud}
                onClick={handleStartMigration}
              >
                Import {localItems.length} Items to Cloud
              </Button>
            </div>
          </>
        )}

        {/* Step 2: Migrating Progress */}
        {step === 'migrating' && (
          <div className="migration-loading-state">
            <div className="migration-spinner" />
            <h4>Importing your items to Supabase...</h4>
            <p>
              Please wait while your inventory is safely verified and synchronized to the cloud.
            </p>
          </div>
        )}

        {/* Step 3: Completed Successfully */}
        {step === 'completed' && migrationResult && (
          <div className="migration-completed-state">
            <div className="migration-success-icon-wrap">
              <CheckCircle2 size={36} color="var(--color-sage-primary)" />
            </div>

            <h4 className="migration-success-title">Migration Complete!</h4>

            <div className="migration-results-box">
              <div className="result-row">
                <span>Items Imported to Cloud:</span>
                <strong>{migrationResult.migratedCount}</strong>
              </div>
              {migrationResult.skippedDuplicatesCount > 0 && (
                <div className="result-row result-row-skipped">
                  <span>Duplicates Skipped:</span>
                  <strong>{migrationResult.skippedDuplicatesCount}</strong>
                </div>
              )}
            </div>

            <p className="migration-post-message">
              Your items are now safely stored in your private cloud database. Would you like to
              clear the local browser copy or retain it as an offline backup?
            </p>

            <div className="migration-post-actions">
              <Button
                variant="outline"
                size="md"
                icon={Bookmark}
                onClick={handleKeepLocalBackup}
              >
                Keep Local Backup
              </Button>

              <Button
                variant="primary"
                size="md"
                icon={Trash2}
                onClick={handleClearLocal}
              >
                Clear Local Copy
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Error State */}
        {step === 'error' && (
          <div className="migration-error-state">
            <div className="migration-error-icon-wrap">
              <AlertTriangle size={36} color="var(--color-alert-red)" />
            </div>

            <h4>Migration Encountered an Error</h4>
            <div className="migration-error-details">{errorMessage}</div>

            <p className="migration-safety-reassurance">
              <strong>Don't worry:</strong> None of your local items were deleted. Your local
              storage remains completely intact.
            </p>

            <div className="migration-modal-actions">
              <Button variant="ghost" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={UploadCloud}
                onClick={handleStartMigration}
              >
                Retry Migration
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
