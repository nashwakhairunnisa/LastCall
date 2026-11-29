import { useState, useEffect } from 'react';

/**
 * Checks whether the application is currently running in standalone PWA mode.
 *
 * @returns {boolean}
 */
export function isStandaloneMode() {
  if (typeof window === 'undefined') return false;

  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://')
  );
}

/**
 * Registers the service worker (/sw.js) with clean update handling.
 *
 * @param {object} [callbacks]
 * @param {(registration: ServiceWorkerRegistration) => void} [callbacks.onSuccess]
 * @param {(registration: ServiceWorkerRegistration) => void} [callbacks.onUpdate]
 * @returns {Promise<ServiceWorkerRegistration|null>}
 */
export async function registerServiceWorker(callbacks = {}) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });

    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      if (!installingWorker) return;

      installingWorker.addEventListener('statechange', () => {
        if (installingWorker.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            // New content is available; please refresh.
            console.log('[LastCall PWA] New update available.');
            if (callbacks.onUpdate) callbacks.onUpdate(registration);
          } else {
            // Content is cached for offline use.
            console.log('[LastCall PWA] Content is cached for offline use.');
            if (callbacks.onSuccess) callbacks.onSuccess(registration);
          }
        }
      });
    });

    return registration;
  } catch (error) {
    console.error('[LastCall PWA] Service worker registration failed:', error);
    return null;
  }
}

/**
 * Custom React Hook: Tracks online / offline network connectivity status.
 *
 * @returns {{ isOnline: boolean, wasOffline: boolean }}
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, wasOffline };
}

/**
 * Custom React Hook: Manages PWA Install prompt and detection.
 *
 * @returns {{
 *   isInstallable: boolean,
 *   isStandalone: boolean,
 *   isInstalled: boolean,
 *   promptInstall: () => Promise<boolean>
 * }}
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check if already in standalone mode
    const standalone = isStandaloneMode();
    setIsStandalone(standalone);

    // Listen to beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later
      setDeferredPrompt(e);
    };

    // Listen to appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      console.log('[LastCall PWA] Application was installed successfully.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredPrompt) {
      return false;
    }

    try {
      // Show the install prompt
      await deferredPrompt.prompt();
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`[LastCall PWA] User install choice: ${outcome}`);

      // Reset prompt
      setDeferredPrompt(null);
      return outcome === 'accepted';
    } catch (err) {
      console.error('[LastCall PWA] Install prompt failed:', err);
      return false;
    }
  };

  return {
    isInstallable: Boolean(deferredPrompt) && !isStandalone && !isInstalled,
    isStandalone,
    isInstalled,
    promptInstall
  };
}
