import React from 'react';
import {
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Trash2
} from 'lucide-react';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import { EXPIRY_STATUS } from '../../utils/constants.js';
import {
  formatDateDisplay,
  getExpiryStatus,
  getRemainingDaysLabel
} from '../../utils/dateUtils.js';
import './ItemCard.css';

/**
 * ItemCard Component
 * Displays an individual inventory item as a responsive card in Grid View.
 *
 * @param {object} props
 * @param {object} props.item - Inventory item data
 * @param {(item: object) => void} [props.onEdit] - Edit action callback
 * @param {(item: object) => void} [props.onDelete] - Delete action callback
 * @param {(item: object) => void} [props.onExportCalendar] - Calendar export action callback
 */
export default function ItemCard({ item, onEdit, onDelete, onExportCalendar }) {
  if (!item) return null;

  const status = getExpiryStatus(item.expiryDate);

  const statusBadgeVariant =
    status === EXPIRY_STATUS.EXPIRED
      ? 'expired'
      : status === EXPIRY_STATUS.EXPIRING_SOON
      ? 'warning'
      : 'safe';

  const StatusIcon =
    status === EXPIRY_STATUS.EXPIRED
      ? AlertTriangle
      : status === EXPIRY_STATUS.EXPIRING_SOON
      ? Clock
      : CheckCircle2;

  return (
    <article
      className={`card item-card item-card-${statusBadgeVariant}`}
      aria-label={`${item.name}, category ${item.category}, status ${status}`}
    >
      <div className="item-card-body">
        {/* Badges Header Row */}
        <div className="item-card-top-row">
          <Badge variant="neutral" size="sm">
            {item.category}
          </Badge>

          <Badge variant={statusBadgeVariant} size="sm" icon={StatusIcon}>
            {getRemainingDaysLabel(item.expiryDate)}
          </Badge>
        </div>

        {/* Item Title */}
        <h4 className="item-card-title" title={item.name}>
          {item.name}
        </h4>

        {/* Dates Meta */}
        <div className="item-card-meta">
          <div className="item-card-meta-row">
            <Calendar size={14} className="meta-icon" />
            <span>
              <strong>Expires:</strong> {formatDateDisplay(item.expiryDate)}
            </span>
          </div>

          {item.openedDate && (
            <div className="item-card-meta-row item-card-opened-row">
              <Clock size={14} className="meta-icon" />
              <span>
                <strong>Opened:</strong> {formatDateDisplay(item.openedDate)}
              </span>
            </div>
          )}
        </div>

        {/* Notes Preview */}
        {item.notes && (
          <p className="item-card-notes" title={item.notes}>
            "{item.notes}"
          </p>
        )}
      </div>

      {/* Card Actions Footer */}
      <div className="item-card-actions">
        {onExportCalendar && (
          <Button
            variant="ghost"
            size="sm"
            icon={Calendar}
            onClick={() => onExportCalendar(item)}
            aria-label={`Export ${item.name} to calendar`}
            title={`Export ${item.name} to calendar`}
            className="item-calendar-btn"
          >
            Calendar
          </Button>
        )}

        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            icon={Edit2}
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.name}`}
          >
            Edit
          </Button>
        )}

        {onDelete && (
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            onClick={() => onDelete(item)}
            aria-label={`Delete ${item.name}`}
            className="item-delete-btn"
          >
            Delete
          </Button>
        )}
      </div>
    </article>
  );
}
