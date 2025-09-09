/**
 * Haptics Hook - Tactile feedback for mobile devices
 * 
 * This hook provides haptic feedback capabilities for mobile devices,
 * enhancing the user experience with subtle vibrations and tactile responses.
 */

import React, { useCallback, useEffect } from 'react';
import { useAccessibility } from '../contexts/AccessibilityContext';

interface HapticsOptions {
  pattern?: number | number[];
  intensity?: 'light' | 'medium' | 'heavy';
  duration?: number;
}

interface UseHapticsReturn {
  vibrate: (options?: HapticsOptions) => void;
  vibratePattern: (pattern: number[]) => void;
  vibrateSuccess: () => void;
  vibrateError: () => void;
  vibrateWarning: () => void;
  vibrateClick: () => void;
  vibrateHover: () => void;
  vibrateSwipe: () => void;
  vibrateToggle: () => void;
  isSupported: boolean;
  disable: () => void;
  enable: () => void;
}

// Predefined haptic patterns for common interactions
const HAPTIC_PATTERNS = {
  click: [10],
  hover: [5],
  toggle: [15, 10, 15],
  success: [20, 10, 20, 10, 50],
  error: [50, 20, 50, 20, 50],
  warning: [30, 20, 30],
  swipe: [8, 5, 8],
  longPress: [0, 100, 50, 100],
  notification: [200, 100, 200],
  heartbeat: [50, 50, 50, 50, 50, 300, 50, 50, 50, 50, 50]
};

// iOS Haptic Feedback patterns (for devices that support it)
const IOS_HAPTIC_TYPES = {
  light: 'light',
  medium: 'medium',
  heavy: 'heavy',
  selection: 'selection',
  success: 'success',
  warning: 'warning',
  error: 'error'
};

export const useHaptics = (): UseHapticsReturn => {
  const { settings } = useAccessibility();
  
  // Check if device supports vibration
  const isSupported = 'vibrate' in navigator || 'hapticFeedback' in navigator;
  
  // Check if iOS Haptic Feedback is available
  const hasIOSHaptics = 'hapticFeedback' in navigator;

  const vibrateWithFallback = useCallback((pattern: number | number[], intensity?: string) => {
    // Don't vibrate if audio feedback is disabled (respecting user preferences)
    if (!settings.audioFeedback) return;
    
    try {
      // Try iOS Haptic Feedback first (more sophisticated)
      if (hasIOSHaptics && intensity && (navigator as any).hapticFeedback) {
        (navigator as any).hapticFeedback[intensity]?.();
        return;
      }
      
      // Fallback to standard Vibration API
      if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }, [settings.audioFeedback, hasIOSHaptics]);

  const vibrate = useCallback((options: HapticsOptions = {}) => {
    const {
      pattern = 10,
      intensity = 'light',
      duration = 10
    } = options;

    if (typeof pattern === 'number') {
      vibrateWithFallback(duration, intensity);
    } else {
      vibrateWithFallback(pattern, intensity);
    }
  }, [vibrateWithFallback]);

  const vibratePattern = useCallback((pattern: number[]) => {
    vibrateWithFallback(pattern);
  }, [vibrateWithFallback]);

  // Predefined vibration methods for common interactions
  const vibrateSuccess = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.success, IOS_HAPTIC_TYPES.success);
  }, [vibrateWithFallback]);

  const vibrateError = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.error, IOS_HAPTIC_TYPES.error);
  }, [vibrateWithFallback]);

  const vibrateWarning = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.warning, IOS_HAPTIC_TYPES.warning);
  }, [vibrateWithFallback]);

  const vibrateClick = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.click, IOS_HAPTIC_TYPES.light);
  }, [vibrateWithFallback]);

  const vibrateHover = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.hover, IOS_HAPTIC_TYPES.selection);
  }, [vibrateWithFallback]);

  const vibrateSwipe = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.swipe, IOS_HAPTIC_TYPES.light);
  }, [vibrateWithFallback]);

  const vibrateToggle = useCallback(() => {
    vibrateWithFallback(HAPTIC_PATTERNS.toggle, IOS_HAPTIC_TYPES.medium);
  }, [vibrateWithFallback]);

  const disable = useCallback(() => {
    // Cancel any ongoing vibration
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  }, []);

  const enable = useCallback(() => {
    // Test vibration to ensure it's working
    vibrateClick();
  }, [vibrateClick]);

  // Auto-disable haptics if user has reduced motion preference
  useEffect(() => {
    if (settings.reduceMotion) {
      disable();
    }
  }, [settings.reduceMotion, disable]);

  return {
    vibrate,
    vibratePattern,
    vibrateSuccess,
    vibrateError,
    vibrateWarning,
    vibrateClick,
    vibrateHover,
    vibrateSwipe,
    vibrateToggle,
    isSupported,
    disable,
    enable
  };
};

// Higher-order component to add haptic feedback to any component
export const withHaptics = <P extends object>(
  Component: React.ComponentType<P>,
  hapticType: keyof typeof HAPTIC_PATTERNS = 'click'
) => {
  return React.forwardRef<any, P>((props, ref) => {
    const { vibrateClick, vibrateHover, vibrateToggle, vibrateSwipe } = useHaptics();
    
    const getHapticFunction = () => {
      switch (hapticType) {
        case 'hover': return vibrateHover;
        case 'toggle': return vibrateToggle;
        case 'swipe': return vibrateSwipe;
        default: return vibrateClick;
      }
    };

    const hapticFunction = getHapticFunction();

    const enhancedProps = {
      ...props,
      onClick: (e: any) => {
        hapticFunction();
        (props as any).onClick?.(e);
      },
      onMouseEnter: (e: any) => {
        if (hapticType === 'hover') {
          vibrateHover();
        }
        (props as any).onMouseEnter?.(e);
      }
    } as P;

    return React.createElement(Component, { ...enhancedProps, ref });
  });
};

// React component for adding haptic feedback to touch gestures
export const HapticArea: React.FC<{
  children: React.ReactNode;
  onTouchStart?: () => void;
  onTouchEnd?: () => void;
  onSwipe?: (direction: 'left' | 'right' | 'up' | 'down') => void;
  className?: string;
}> = ({ children, onTouchStart, onTouchEnd, onSwipe, className }) => {
  const { vibrateClick, vibrateSwipe } = useHaptics();
  let touchStartX = 0;
  let touchStartY = 0;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    vibrateClick();
    onTouchStart?.();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 50;

    // Detect swipe direction
    if (Math.abs(deltaX) > minSwipeDistance || Math.abs(deltaY) > minSwipeDistance) {
      vibrateSwipe();
      
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal swipe
        onSwipe?.(deltaX > 0 ? 'right' : 'left');
      } else {
        // Vertical swipe
        onSwipe?.(deltaY > 0 ? 'down' : 'up');
      }
    }
    
    onTouchEnd?.();
  };

  return React.createElement(
    'div',
    {
      className,
      onTouchStart: handleTouchStart,
      onTouchEnd: handleTouchEnd
    },
    children
  );
};