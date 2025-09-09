/**
 * PWA Hook - Progressive Web App functionality and lifecycle management
 * 
 * This hook provides:
 * - Service worker registration and updates
 * - Install prompt handling
 * - Offline detection
 * - Cache management
 * - Push notification setup
 */

import { useState, useEffect, useCallback } from 'react';

interface PWAState {
  isOnline: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  isUpdateAvailable: boolean;
  cacheSize: number;
  pushSupported: boolean;
}

interface PWAActions {
  installApp: () => Promise<void>;
  updateApp: () => Promise<void>;
  clearCache: () => Promise<void>;
  enablePushNotifications: () => Promise<boolean>;
  disablePushNotifications: () => Promise<void>;
}

interface UsePWAReturn extends PWAState, PWAActions {}

export const usePWA = (): UsePWAReturn => {
  const [state, setState] = useState<PWAState>({
    isOnline: navigator.onLine,
    isInstalled: false,
    canInstall: false,
    isUpdateAvailable: false,
    cacheSize: 0,
    pushSupported: 'serviceWorker' in navigator && 'PushManager' in window
  });
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      registerServiceWorker();
    }
  }, []);

  // Listen for install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      event.preventDefault();
      setDeferredPrompt(event);
      setState(prev => ({ ...prev, canInstall: true }));
    };

    const handleAppInstalled = () => {
      console.log('PWA was installed');
      setState(prev => ({ 
        ...prev, 
        isInstalled: true, 
        canInstall: false 
      }));
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Listen for online/offline status
  useEffect(() => {
    const handleOnline = () => setState(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setState(prev => ({ ...prev, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check if already installed
  useEffect(() => {
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = (navigator as any).standalone === true;
      const isInstalled = isStandalone || isIOSStandalone;
      
      setState(prev => ({ ...prev, isInstalled }));
    };

    checkInstalled();
    
    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    if (mediaQuery.addListener) {
      mediaQuery.addListener(checkInstalled);
      return () => mediaQuery.removeListener(checkInstalled);
    } else if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', checkInstalled);
      return () => mediaQuery.removeEventListener('change', checkInstalled);
    }
  }, []);

  // Get cache size periodically
  useEffect(() => {
    const getCacheSize = async () => {
      if (registration) {
        try {
          const messageChannel = new MessageChannel();
          
          const promise = new Promise<number>((resolve) => {
            messageChannel.port1.onmessage = (event) => {
              if (event.data.type === 'CACHE_SIZE') {
                resolve(event.data.size);
              }
            };
          });

          registration.active?.postMessage(
            { type: 'GET_CACHE_SIZE' },
            [messageChannel.port2]
          );

          const size = await promise;
          setState(prev => ({ ...prev, cacheSize: size }));
        } catch (error) {
          console.warn('Failed to get cache size:', error);
        }
      }
    };

    getCacheSize();
    const interval = setInterval(getCacheSize, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [registration]);

  const registerServiceWorker = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      setRegistration(reg);
      
      console.log('Service Worker registered successfully:', reg);
      
      // Check for updates
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setState(prev => ({ ...prev, isUpdateAvailable: true }));
            }
          });
        }
      });

      // Listen for controller change (new service worker took control)
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (state.isUpdateAvailable) {
          window.location.reload();
        }
      });

    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  };

  const installApp = useCallback(async (): Promise<void> => {
    if (!deferredPrompt) {
      throw new Error('No install prompt available');
    }

    try {
      // Show the install prompt
      deferredPrompt.prompt();
      
      // Wait for the user to respond
      const { outcome } = await deferredPrompt.userChoice;
      
      console.log(`User response to install prompt: ${outcome}`);
      
      if (outcome === 'accepted') {
        setState(prev => ({ 
          ...prev, 
          isInstalled: true, 
          canInstall: false 
        }));
      }
      
      setDeferredPrompt(null);
    } catch (error) {
      console.error('Failed to install app:', error);
      throw error;
    }
  }, [deferredPrompt]);

  const updateApp = useCallback(async (): Promise<void> => {
    if (!registration || !registration.waiting) {
      throw new Error('No update available');
    }

    try {
      // Tell the waiting service worker to skip waiting
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      
      setState(prev => ({ ...prev, isUpdateAvailable: false }));
    } catch (error) {
      console.error('Failed to update app:', error);
      throw error;
    }
  }, [registration]);

  const clearCache = useCallback(async (): Promise<void> => {
    if (!registration) {
      throw new Error('Service worker not registered');
    }

    try {
      const messageChannel = new MessageChannel();
      
      const promise = new Promise<void>((resolve) => {
        messageChannel.port1.onmessage = (event) => {
          if (event.data.type === 'CACHE_CLEARED') {
            resolve();
          }
        };
      });

      registration.active?.postMessage(
        { type: 'CLEAR_CACHE' },
        [messageChannel.port2]
      );

      await promise;
      setState(prev => ({ ...prev, cacheSize: 0 }));
      
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Failed to clear cache:', error);
      throw error;
    }
  }, [registration]);

  const enablePushNotifications = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window) || !registration) {
      return false;
    }

    try {
      // Request permission
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        // Subscribe to push notifications
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY
        });

        console.log('Push notification subscription:', subscription);
        
        // Send subscription to server (implement as needed)
        // await sendSubscriptionToServer(subscription);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to enable push notifications:', error);
      return false;
    }
  }, [registration]);

  const disablePushNotifications = useCallback(async (): Promise<void> => {
    if (!registration) {
      return;
    }

    try {
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await subscription.unsubscribe();
        console.log('Unsubscribed from push notifications');
      }
    } catch (error) {
      console.error('Failed to disable push notifications:', error);
      throw error;
    }
  }, [registration]);

  return {
    // State
    ...state,
    
    // Actions
    installApp,
    updateApp,
    clearCache,
    enablePushNotifications,
    disablePushNotifications
  };
};