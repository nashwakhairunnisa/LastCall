import React from 'react';
import { AlertTriangle, Clock, Edit2, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { EXPIRY_STATUS } from '../../utils/constants.js';
import {
  formatDateDisplay,
  getExpiryStatus,
  getRemainingDaysLabel
} from '../../utils/dateUtils.js';
import './UrgentAlertList.css';

/**
 * UrgentAlertList Component
 * Displays items requiring immediate attention (Expired or Expiring Soon, sorted nearest first)
 *
 * @param {object} props
 * @param {Array<object>} props.items - Array of urgent items (max 5)
 * @param {(item: object) => void} [props.onEditItem]
 * @param {(item: object) => void} [props.onDeleteItem]
 */
export default function UrgentAlertList({ items = [], onEditItem, onDeleteItem }) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <section className="urgent-alert-section" aria-label="Urgent perishable items">
      <div className="urgent-alert-header">
        <AlertTriangle size={18} className="urgent-alert-icon" />
        <h3 className="urgent-alert-title">Urgent Attention — Use Before You Lose</h3>
      </div>

      <div className="urgent-alert-grid">
        {items.map((item) => {
          const status = getExpiryStatus(item.expiryDate);
          const isExpired = status === EXPIRY_STATUS.EXPIRED;

          return (
            <div
              key={item.id}
              className={`urgent-card ${isExpired ? 'urgent-card-expired' : 'urgent-card-warning'}`}
            >
              <div className="urgent-card-main">
                <div className="urgent-card-top-row">
                  <Badge variant="neutral" size="sm">
                    {item.category}
                  </Badge>
                  <Badge variant={isExpired ? 'expired' : 'warning'} size="sm">
                    {formatDateDisplay(item.expiryDate)}
                  </Badge>
                </div>

                <h4 className="urgent-card-name" title={item.name}>
                  {item.name}
                </h4>

                <div className="urgent-card-countdown">
                  <Clock size={12} />
                  <span>{getRemainingDaysLabel(item.expiryDate)}</span>
                </div>
              </div>

              <div className="urgent-card-actions">
                {onEditItem && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Edit2}
                    onClick={() => onEditItem(item)}
                    aria-label={`Edit ${item.name}`}
                  />
                )}
                {onDeleteItem && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    onClick={() => onDeleteItem(item)}
                    aria-label={`Delete ${item.name}`}
                    className="urgent-delete-btn"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
