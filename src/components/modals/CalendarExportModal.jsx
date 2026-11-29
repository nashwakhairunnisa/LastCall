import React, { useState } from 'react';
import {
  Calendar,
  Download,
  Bell,
  AlertTriangle,
  Info,
  CheckCircle2,
  ExternalLink,
  Clock,
  ShieldCheck
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';
import useInventory from '../../hooks/useInventory.js';
import {
  exportAllItemsToICS,
  exportSingleItemToICS
} from '../../utils/icsUtils.js';
import {
  getDaysRemaining,
  formatDateDisplay,
  getExpiryStatus
} from '../../utils/dateUtils.js';
import { EXPIRY_STATUS } from '../../utils/constants.js';
import './CalendarExportModal.css';

/**
 * CalendarExportModal Component
 * Provides comprehensive client-side calendar export (.ics / RFC 5545)
 * for all active items or a single item, with clear reminder details,
 * one-way synchronization disclaimer, and calendar app import instructions.
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Whether the modal is visible
 * @param {() => void} props.onClose - Modal close callback
 * @param {object|null} [props.item] - Optional single item to export. If null, exports all active items.
 * @param {(msg: string) => void} props.onSuccess - Toast success callback
 * @param {(msg: string) => void} props.onError - Toast error callback
 */
export default function CalendarExportModal({
  isOpen,
  onClose,
  item = null,
  onSuccess,
  onError
}) {
  const { items } = useInventory();
  const [showImportGuide, setShowImportGuide] = useState(false);

  // Compute active vs expired counts for bulk mode
  const activeItems = items.filter((it) => {
    const days = getDaysRemaining(it.expiryDate);
    return days !== null && days >= 0;
  });
  const expiredCount = items.length - activeItems.length;

  const isSingleItemMode = Boolean(item);
  const singleItemDaysRemaining = isSingleItemMode ? getDaysRemaining(item.expiryDate) : null;
  const isSingleItemExpired = singleItemDaysRemaining !== null && singleItemDaysRemaining < 0;

  // Handle download action
  const handleExport = () => {
    if (isSingleItemMode) {
      const result = exportSingleItemToICS(item);
      if (result.success) {
        onSuccess(
          `Exported "${item.name}" to ${result.filename}! Remember: calendar export is one-way.`
        );
        onClose();
      } else {
        onError(result.error || 'Failed to export calendar event.');
      }
    } else {
      const result = exportAllItemsToICS(items);
      if (result.success) {
        onSuccess(
          `Exported ${result.count} active ${
            result.count === 1 ? 'item' : 'items'
          } to ${result.filename}! Remember: calendar export is one-way.`
        );
        onClose();
      } else {
        onError(result.error || 'Failed to export calendar.');
      }
    }
  };

  const title = isSingleItemMode ? 'Export Item to Calendar' : 'Export Expiration Calendar';
  const subtitle = isSingleItemMode
    ? `Create a calendar event for "${item.name}" with automated reminders.`
    : 'Download an iCalendar (.ics) file compatible with Google, Apple, and Outlook calendars.';

  const canExport = isSingleItemMode ? true : activeItems.length > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      maxWidth="560px"
    >
      <div className="calendar-modal-content">
        {/* Scope Summary Box */}
        {isSingleItemMode ? (
          <div className="calendar-item-preview-card">
            <div className="calendar-preview-top">
              <Badge variant="neutral" size="sm">
                {item.category}
              </Badge>
              <Badge
                variant={
                  isSingleItemExpired
                    ? 'expired'
                    : singleItemDaysRemaining <= 3
                    ? 'warning'
                    : 'safe'
                }
                size="sm"
              >
                Expires: {formatDateDisplay(item.expiryDate)}
              </Badge>
            </div>
            <h4 className="calendar-preview-name">{item.name}</h4>
            {item.notes && (
              <p className="calendar-preview-notes">"{item.notes}"</p>
            )}
          </div>
        ) : (
          <div className="calendar-scope-summary">
            <div className="calendar-stat-box">
              <span className="calendar-stat-number">{activeItems.length}</span>
              <span className="calendar-stat-label">Active Items Included</span>
            </div>
            {expiredCount > 0 && (
              <div className="calendar-stat-box calendar-stat-omitted">
                <span className="calendar-stat-number">{expiredCount}</span>
                <span className="calendar-stat-label">Expired Items Excluded</span>
              </div>
            )}
          </div>
        )}

        {/* Warning if 0 active items in bulk mode */}
        {!isSingleItemMode && activeItems.length === 0 && (
          <div className="calendar-notice calendar-notice-warning" role="alert">
            <AlertTriangle size={18} className="notice-icon" />
            <div>
              <strong>No active items to export.</strong>
              <p>
                {items.length === 0
                  ? 'Your inventory is currently empty. Add items to your inventory first.'
                  : 'All items in your inventory are already expired. Calendar export only includes active perishable items.'}
              </p>
            </div>
          </div>
        )}

        {/* Reminders Explanation */}
        <div className="calendar-features-list">
          <div className="calendar-feature-item">
            <div className="calendar-feature-icon">
              <Calendar size={16} />
            </div>
            <div className="calendar-feature-text">
              <strong>All-Day Calendar Event</strong>
              <span>
                Event is set for the expiration date without fixed hours, preventing timezone
                shifting across regions.
              </span>
            </div>
          </div>

          <div className="calendar-feature-item">
            <div className="calendar-feature-icon">
              <Bell size={16} />
            </div>
            <div className="calendar-feature-text">
              <strong>Up to 3 Reminder Notifications (VALARM)</strong>
              <ul>
                <li>7 days before expiration (advance alert)</li>
                <li>1 day before expiration (urgent reminder)</li>
                <li>On the expiration day at 9:00 AM (final alert)</li>
              </ul>
              <span className="feature-note">
                * Reminders for times that have already passed are automatically omitted.
              </span>
            </div>
          </div>

          <div className="calendar-feature-item">
            <div className="calendar-feature-icon">
              <ShieldCheck size={16} />
            </div>
            <div className="calendar-feature-text">
              <strong>100% Client-Side & Private</strong>
              <span>
                Generated entirely inside your browser. No account connection, external API, or
                cloud access required.
              </span>
            </div>
          </div>
        </div>

        {/* One-Way Sync Important Notice */}
        <div className="calendar-notice calendar-notice-info">
          <Info size={18} className="notice-icon" />
          <div className="notice-text">
            <strong>One-Way Sync Notice</strong>
            <p>
              This export generates a standalone <code>.ics</code> snapshot. Changes, additions,
              or deletions made in LastCall will <strong>not</strong> automatically update your
              external calendar. To update, simply export a new file.
            </p>
          </div>
        </div>

        {/* Calendar Import Instructions Toggle */}
        <div className="calendar-guide-accordion">
          <button
            type="button"
            className="calendar-guide-toggle"
            onClick={() => setShowImportGuide((prev) => !prev)}
            aria-expanded={showImportGuide}
          >
            <span>How to import into your calendar app</span>
            <span className="guide-toggle-icon">{showImportGuide ? '−' : '+'}</span>
          </button>

          {showImportGuide && (
            <div className="calendar-guide-content">
              <div className="guide-section">
                <strong>Google Calendar:</strong>
                <ol>
                  <li>Open Google Calendar on desktop.</li>
                  <li>Click Settings ⚙️ &rarr; <em>Import & export</em>.</li>
                  <li>Select the downloaded <code>.ics</code> file and choose target calendar.</li>
                </ol>
              </div>

              <div className="guide-section">
                <strong>Apple Calendar (macOS & iOS):</strong>
                <ol>
                  <li>Double-click the downloaded <code>.ics</code> file.</li>
                  <li>Choose the calendar you want to add the events to.</li>
                  <li>On iPhone/iPad: Open file from Downloads &rarr; Tap "Add All".</li>
                </ol>
              </div>

              <div className="guide-section">
                <strong>Microsoft Outlook:</strong>
                <ol>
                  <li>Open Outlook Calendar.</li>
                  <li>Select <em>Add Calendar &rarr; From file</em>.</li>
                  <li>Browse to the downloaded <code>.ics</code> file and click Import.</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="calendar-modal-actions">
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>

          <Button
            variant="primary"
            size="md"
            icon={Download}
            onClick={handleExport}
            disabled={!canExport}
          >
            {isSingleItemMode
              ? 'Download Item (.ics)'
              : `Download Calendar (.ics)`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
