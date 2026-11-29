import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Send,
  ShieldCheck,
  Smartphone,
  ExternalLink
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';
import useInventory from '../../hooks/useInventory.js';
import {
  isNotificationSupported,
  getNotificationPermission,
  requestNotificationPermission,
  sendTestNotification,
  sendItemExpiryNotification
} from '../../utils/notificationUtils.js';
import './NotificationSettingsModal.css';

/**
 * NotificationSettingsModal Component
 * Provides explicit user control over Web Notification permissions,
 * test alerts, and clear transparency regarding local vs cloud push capabilities.
 *
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {(msg: string, type?: string) => void} props.onToast
 */
export default function NotificationSettingsModal({
  isOpen,
  onClose,
  onToast
}) {
  const { urgentItems } = useInventory();
  const [permission, setPermission] = useState('default');
  const [isSupported, setIsSupported] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);

  // Sync current permission status whenever modal opens
  useEffect(() => {
    if (isOpen) {
      const supported = isNotificationSupported();
      setIsSupported(supported);
      if (supported) {
        setPermission(getNotificationPermission());
      }
    }
  }, [isOpen]);

  // Request browser permission explicitly
  const handleRequestPermission = async () => {
    setIsRequesting(true);
    const result = await requestNotificationPermission();
    setIsRequesting(false);
    setPermission(result.permission);

    if (result.success) {
      if (onToast) onToast('Notification permission granted!', 'success');
    } else if (result.permission === 'denied') {
      if (onToast)
        onToast(
          'Notification permission was blocked. Check your browser site settings.',
          'warning'
        );
    }
  };

  // Send a test notification
  const handleSendTest = async () => {
    const result = await sendTestNotification();
    if (result.success) {
      if (onToast) onToast('Test notification dispatched!', 'success');
    } else {
      if (onToast) onToast(result.error || 'Failed to dispatch notification.', 'warning');
    }
  };

  // Send a notification for a real urgent item
  const handleSendRealItemTest = async () => {
    if (!urgentItems || urgentItems.length === 0) {
      if (onToast) onToast('No urgent items available to send alert for.', 'info');
      return;
    }

    const targetItem = urgentItems[0];
    const result = await sendItemExpiryNotification(targetItem);
    if (result.success) {
      if (onToast) onToast(`Alert sent for "${targetItem.name}"!`, 'success');
    } else {
      if (onToast) onToast(result.error || 'Failed to dispatch notification.', 'warning');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notification Settings"
      subtitle="Configure browser notifications for upcoming product expiration alerts."
      maxWidth="540px"
    >
      <div className="notif-modal-content">
        {/* Permission Status Box */}
        <div className="notif-status-card">
          <div className="notif-status-header">
            <span className="notif-status-title">Browser Notification Status</span>
            {!isSupported ? (
              <Badge variant="expired" size="sm" icon={AlertTriangle}>
                Unsupported
              </Badge>
            ) : permission === 'granted' ? (
              <Badge variant="safe" size="sm" icon={CheckCircle2}>
                Permission Granted
              </Badge>
            ) : permission === 'denied' ? (
              <Badge variant="expired" size="sm" icon={AlertTriangle}>
                Permission Denied
              </Badge>
            ) : (
              <Badge variant="neutral" size="sm">
                Not Enabled
              </Badge>
            )}
          </div>

          <p className="notif-status-description">
            {!isSupported ? (
              'The Web Notification API is not supported on this browser or device.'
            ) : permission === 'granted' ? (
              'Notifications are active. LastCall can display expiry alerts when running in your browser.'
            ) : permission === 'denied' ? (
              'Notifications have been blocked in your browser settings. To enable them, click the lock icon in your browser address bar and set Notifications to "Allow".'
            ) : (
              'Enable notifications to receive timely alerts on this device before your perishable goods expire.'
            )}
          </p>

          {/* Action Button depending on permission state */}
          <div className="notif-status-actions">
            {isSupported && permission !== 'granted' && permission !== 'denied' && (
              <Button
                variant="primary"
                size="md"
                icon={Bell}
                onClick={handleRequestPermission}
                disabled={isRequesting}
              >
                {isRequesting ? 'Requesting Permission...' : 'Enable Notifications'}
              </Button>
            )}

            {isSupported && permission === 'granted' && (
              <div className="notif-test-buttons-row">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Send}
                  onClick={handleSendTest}
                >
                  Send Sample Alert
                </Button>

                {urgentItems && urgentItems.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Bell}
                    onClick={handleSendRealItemTest}
                  >
                    Alert for "{urgentItems[0].name.slice(0, 15)}..."
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Technical Architecture & Limitation Transparency (Phase 6 vs Phase 7) */}
        <div className="notif-transparency-box">
          <div className="transparency-header">
            <Info size={18} className="transparency-icon" />
            <h4 className="transparency-title">How Notifications Work in Phase 6</h4>
          </div>
          <div className="transparency-body">
            <p>
              In <strong>Phase 6</strong>, LastCall runs as a 100% private, client-side application.
              Browser alerts function when the app is open or active in your browser.
            </p>
            <div className="transparency-divider" />
            <div className="transparency-phase7-note">
              <Smartphone size={16} />
              <div>
                <strong>Background Push (Phase 7 Roadmap):</strong>
                <span>
                  Push alerts that arrive when the browser is completely closed require a cloud
                  Web Push server and encrypted subscription keys. This capability will be
                  introduced in Phase 7 while preserving zero-tracking privacy.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="notif-modal-actions">
          <Button variant="ghost" size="md" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
