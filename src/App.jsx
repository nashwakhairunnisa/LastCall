import React, { useState, useEffect } from 'react';
import {
  Clock,
  AlertTriangle,
  Plus,
  Sparkles,
  ShieldAlert,
  Bell,
  Download,
  WifiOff,
  User,
  UserCheck,
  LogIn,
  LogOut,
  Cloud
} from 'lucide-react';
import { AuthProvider } from './context/AuthContext.jsx';
import useAuth from './hooks/useAuth.js';
import { InventoryProvider } from './context/InventoryContext.jsx';
import useInventory from './hooks/useInventory.js';
import Button from './components/common/Button.jsx';
import Badge from './components/common/Badge.jsx';
import Toast from './components/common/Toast.jsx';
import DashboardView from './components/dashboard/DashboardView.jsx';
import InventoryView from './components/inventory/InventoryView.jsx';
import ItemFormModal from './components/modals/ItemFormModal.jsx';
import DeleteConfirmModal from './components/modals/DeleteConfirmModal.jsx';
import CalendarExportModal from './components/modals/CalendarExportModal.jsx';
import NotificationSettingsModal from './components/modals/NotificationSettingsModal.jsx';
import AuthModal from './components/auth/AuthModal.jsx';
import MigrationModal from './components/modals/MigrationModal.jsx';
import { useOnlineStatus, usePWAInstall } from './utils/pwaUtils.js';
import { getStoredInventory } from './services/storageService.js';
import { supabase } from './services/supabaseClient.js';
import { MEDICAL_DISCLAIMER_TEXT } from './utils/constants.js';

function LastCallApp() {
  const {
    user,
    signOut,
    isConfigured: isAuthConfigured,
    isPasswordRecovery,
    clearPasswordRecovery
  } = useAuth();
  const {
    items,
    loadSampleDataForTesting,
    clearAllItems,
    storageError,
    isCloudMode,
    isLoadingCloud,
    refreshCloudInventory
  } = useInventory();

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);

  // Phase 5 Calendar export state
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [calendarItem, setCalendarItem] = useState(null);

  // Phase 6 PWA & Notification state
  const { isOnline, wasOffline } = useOnlineStatus();
  const { isInstallable, promptInstall } = usePWAInstall();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  // Phase 7 Auth & Migration state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [isMigrationModalOpen, setIsMigrationModalOpen] = useState(false);
  const [localMigrationItems, setLocalMigrationItems] = useState([]);

  // Toast state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Monitor network online/offline transitions
  useEffect(() => {
    if (!isOnline) {
      showToast(
        isCloudMode
          ? 'You are offline. Cloud sync is paused until internet is restored.'
          : 'You are currently offline. Working with local storage data.',
        'warning'
      );
    } else if (wasOffline) {
      showToast('Back online! All data is up to date.', 'success');
      if (isCloudMode) {
        refreshCloudInventory();
      }
    }
  }, [isOnline, wasOffline, isCloudMode, refreshCloudInventory]);

  // Phase 7 Automatic Password Recovery Modal Trigger
  useEffect(() => {
    if (isPasswordRecovery) {
      setAuthModalMode('update_password');
      setIsAuthModalOpen(true);
    }
  }, [isPasswordRecovery]);

  // Handler to close AuthModal and clear recovery state if active
  const handleCloseAuthModal = () => {
    setIsAuthModalOpen(false);
    if (isPasswordRecovery && clearPasswordRecovery) {
      clearPasswordRecovery();
    }
  };

  // Phase 7 LocalStorage Migration Detection upon login
  useEffect(() => {
    if (user) {
      const stored = getStoredInventory();
      if (stored && stored.length > 0) {
        setLocalMigrationItems(stored);
        setIsMigrationModalOpen(true);
      }
    }
  }, [user]);

  // Handle PWA installation prompt
  const handleInstallApp = async () => {
    const outcome = await promptInstall();
    if (outcome) {
      showToast('Thank you for installing LastCall!', 'success');
    }
  };

  // Open modal in create mode
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setIsFormModalOpen(true);
  };

  // Open modal in edit mode
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setIsFormModalOpen(true);
  };

  // Open delete confirmation modal
  const handleInitiateDelete = (item) => {
    setDeletingItem(item);
    setIsDeleteModalOpen(true);
  };

  // Phase 5: Open bulk calendar export modal
  const handleOpenCalendarExport = () => {
    setCalendarItem(null);
    setIsCalendarModalOpen(true);
  };

  // Phase 5: Open single item calendar export modal
  const handleOpenSingleItemExport = (item) => {
    setCalendarItem(item);
    setIsCalendarModalOpen(true);
  };

  // Phase 7: Handle sign out
  const handleSignOut = async () => {
    await signOut();
    showToast('Signed out successfully. Switched to local guest mode.', 'info');
  };

  // Testing sample data loader
  const handleLoadSampleData = () => {
    loadSampleDataForTesting();
    showToast('Sample test items loaded into inventory.', 'info');
  };

  // Testing clear all
  const handleClearAll = () => {
    if (window.confirm('Clear all items from localStorage?')) {
      clearAllItems();
      showToast('Inventory cleared.', 'info');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation Bar */}
      <header
        style={{
          backgroundColor: 'var(--color-cream-card)',
          borderBottom: '1px solid var(--color-border-subtle)',
          padding: '1rem 0',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          {/* Brand Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-sage-primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <Clock size={22} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: 'var(--font-size-lg)',
                  fontWeight: 700,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2
                }}
              >
                LastCall
              </h1>
              <p
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-secondary)',
                  fontWeight: 500
                }}
              >
                Use It Before You Lose It
              </p>
            </div>
          </div>

          {/* Header Action Buttons & Utilities */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {!isOnline && (
              <Badge variant="expired" size="sm" icon={WifiOff} title="Offline Mode: Cloud sync is paused">
                Offline
              </Badge>
            )}

            {isInstallable && (
              <Button
                variant="outline"
                size="sm"
                icon={Download}
                onClick={handleInstallApp}
                title="Install LastCall as a standalone Progressive Web App"
              >
                Install App
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              icon={Bell}
              onClick={() => setIsNotificationModalOpen(true)}
              aria-label="Notification Settings"
              title="Notification Settings"
            />

            {/* Phase 7 Authentication & Cloud Sync Control */}
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Badge
                  variant="safe"
                  size="sm"
                  icon={Cloud}
                  title={`Signed in as ${user.email} (Cloud Synced)`}
                >
                  {user.email ? user.email.split('@')[0] : 'Cloud User'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={LogOut}
                  onClick={handleSignOut}
                  title="Sign out of your cloud account"
                  aria-label="Log Out"
                />
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                icon={LogIn}
                onClick={() => {
                  setAuthModalMode('login');
                  setIsAuthModalOpen(true);
                }}
                title={
                  isAuthConfigured
                    ? 'Sign in or register to sync your inventory across devices'
                    : 'Configure Supabase credentials in .env to enable cloud sync'
                }
              >
                Sign In
              </Button>
            )}

            <Badge variant="sage" size="md" icon={Sparkles}>
              Phase 7 Active
            </Badge>

            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={handleOpenAddModal}
            >
              Add New Item
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="container" style={{ flex: 1, padding: '2rem 1.5rem' }}>
        {/* Storage Error Alert Banner */}
        {storageError && (
          <div
            style={{
              backgroundColor: 'var(--color-alert-light)',
              border: '1px solid var(--color-alert-border)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem 1.25rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: 'var(--color-alert-dark)'
            }}
            role="alert"
          >
            <AlertTriangle size={20} />
            <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500 }}>
              {storageError}
            </div>
          </div>
        )}

        {/* Cloud Loading Banner */}
        {isLoadingCloud && (
          <div
            style={{
              backgroundColor: 'var(--color-sage-light)',
              border: '1px solid var(--color-sage-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-sage-dark)'
            }}
          >
            <Cloud size={16} />
            <span>Syncing cloud inventory with Supabase...</span>
          </div>
        )}

        {/* Phase 3 Modular Dashboard View (Metrics + Urgent Items) */}
        <DashboardView
          onEditItem={handleOpenEditModal}
          onDeleteItem={handleInitiateDelete}
        />

        {/* Phase 4 Modular Inventory View (Search, Filters, Sort, Grid/Table, Items, Empty States) */}
        <InventoryView
          onAddNewItem={handleOpenAddModal}
          onEditItem={handleOpenEditModal}
          onDeleteItem={handleInitiateDelete}
          onExportCalendar={handleOpenCalendarExport}
          onExportSingleItem={handleOpenSingleItemExport}
          onLoadSampleData={!isCloudMode ? handleLoadSampleData : undefined}
          onClearAll={!isCloudMode ? handleClearAll : undefined}
        />

        {/* Medical Notice Box */}
        <section
          style={{
            backgroundColor: 'var(--color-cream-card)',
            borderLeft: '4px solid var(--color-sage-primary)',
            padding: '1rem 1.25rem',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            marginTop: '1.5rem'
          }}
        >
          <ShieldAlert size={20} color="var(--color-sage-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div
              style={{
                fontSize: 'var(--font-size-xs)',
                fontWeight: 700,
                color: 'var(--color-sage-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              Medical & Safety Disclaimer
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
              {MEDICAL_DISCLAIMER_TEXT}
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--color-border-subtle)',
          padding: '1.5rem 0',
          backgroundColor: 'var(--color-cream-card)',
          marginTop: 'auto'
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-secondary)',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}
        >
          <span>LastCall — Personal Expiration Tracker</span>
          <span>
            {isCloudMode
              ? 'Cloud Sync Active (PostgreSQL + RLS)'
              : '100% Local Storage &bull; Zero Registration &bull; Client-Side Privacy'}
          </span>
        </div>
      </footer>

      {/* Phase 3 Dedicated Add / Edit Item Modal */}
      <ItemFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        initialData={editingItem}
        onSuccess={(msg) => showToast(msg, 'success')}
      />

      {/* Phase 3 Dedicated Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        item={deletingItem}
        onSuccess={(msg) => showToast(msg, 'info')}
      />

      {/* Phase 5 Dedicated Calendar Export Modal */}
      <CalendarExportModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        item={calendarItem}
        onSuccess={(msg) => showToast(msg, 'success')}
        onError={(msg) => showToast(msg, 'warning')}
      />

      {/* Phase 6 Dedicated Notification Settings Modal */}
      <NotificationSettingsModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        onToast={showToast}
      />

      {/* Phase 7 Dedicated Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={handleCloseAuthModal}
        initialMode={authModalMode}
        onToast={showToast}
      />

      {/* Phase 7 LocalStorage Migration Modal */}
      <MigrationModal
        isOpen={isMigrationModalOpen}
        onClose={() => setIsMigrationModalOpen(false)}
        localItems={localMigrationItems}
        supabase={supabase}
        userId={user?.id}
        onMigrationSuccess={refreshCloudInventory}
        onToast={showToast}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <LastCallApp />
      </InventoryProvider>
    </AuthProvider>
  );
}
