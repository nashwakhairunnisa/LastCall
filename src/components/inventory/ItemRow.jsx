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
import './ItemRow.css';

/**
 * ItemRow Component
 * Renders an inventory item as a structured table row (tr) for Table View.
 *
 * @param {object} props
 * @param {object} props.item - Inventory item data
 * @param {(item: object) => void} [props.onEdit] - Edit action callback
 * @param {(item: object) => void} [props.onDelete] - Delete action callback
 * @param {(item: object) => void} [props.onExportCalendar] - Calendar export action callback
 */
export default function ItemRow({ item, onEdit, onDelete, onExportCalendar }) {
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
    <tr className={`item-table-row item-row-${statusBadgeVariant}`}>
      {/* 1. Status Indicator Column */}
      <td className="col-indicator">
        <span
          className={`status-dot status-dot-${statusBadgeVariant}`}
          title={`Status: ${status}`}
          aria-hidden="true"
        />
      </td>

      {/* 2. Item Name & Notes */}
      <td className="col-name">
        <div className="table-item-name">{item.name}</div>
        {item.notes && <div className="table-item-notes">"{item.notes}"</div>}
      </td>

      {/* 3. Category */}
      <td className="col-category">
        <Badge variant="neutral" size="sm">
          {item.category}
        </Badge>
      </td>

      {/* 4. Expiration Date */}
      <td className="col-expiry">
        <div className="table-date-cell">
          <Calendar size={13} className="table-cell-icon" />
          <span>{formatDateDisplay(item.expiryDate)}</span>
        </div>
      </td>

      {/* 5. Expiry Status & Countdown Badge */}
      <td className="col-status">
        <Badge variant={statusBadgeVariant} size="sm" icon={StatusIcon}>
          {getRemainingDaysLabel(item.expiryDate)}
        </Badge>
      </td>

      {/* 6. Opened Date */}
      <td className="col-opened">
        {item.openedDate ? (
          <div className="table-date-cell table-opened-cell">
            <Clock size={13} className="table-cell-icon" />
            <span>{formatDateDisplay(item.openedDate)}</span>
          </div>
        ) : (
          <span className="table-text-muted">—</span>
        )}
      </td>

      {/* 7. Action Buttons */}
      <td className="col-actions">
        <div className="table-actions-wrapper">
          {onExportCalendar && (
            <Button
              variant="ghost"
              size="sm"
              icon={Calendar}
              onClick={() => onExportCalendar(item)}
              aria-label={`Export ${item.name} to calendar`}
              title={`Export ${item.name} to calendar`}
              className="table-calendar-btn"
            />
          )}

          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              icon={Edit2}
              onClick={() => onEdit(item)}
              aria-label={`Edit ${item.name}`}
            />
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              icon={Trash2}
              onClick={() => onDelete(item)}
              aria-label={`Delete ${item.name}`}
              className="table-delete-btn"
            />
          )}
        </div>
      </td>
    </tr>
  );
}
