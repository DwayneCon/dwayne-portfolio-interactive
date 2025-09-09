/**
 * Accessibility Context - The heart of our inclusive design
 * 
 * This context manages all accessibility settings and provides
 * a comprehensive API for creating an inclusive experience.
 * Features include:
 * - High contrast mode
 * - Font size scaling with smooth animations
 * - Motion reduction preferences
 * - Screen reader announcements
 * - Keyboard navigation indicators
 * - Voice command integration
 * - Audio feedback system
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AccessibilitySettings, AudioSettings, VoiceCommand } from '../types';

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  audioSettings: AudioSettings;
  updateSetting: <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => void;
  updateAudioSetting: <K extends keyof AudioSettings>(key: K, value: AudioSettings[K]) => void;
  announce: (message: string, priority?: 'polite' | 'assertive') => void;
  playSound: (soundName: string, volume?: number) => void;
  calculateAccessibilityScore: () => number;
  registerVoiceCommand: (command: VoiceCommand) => void;
  startVoiceRecognition: () => void;
  stopVoiceRecognition: () => void;
  isListening: boolean;
}

const defaultSettings: AccessibilitySettings = {
  highContrast: false,
  fontSize: 'medium',
  reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  screenReaderMode: false,
  keyboardNavigation: false,
  voiceCommands: false,
  audioFeedback: false,
};

const defaultAudioSettings: AudioSettings = {
  enabled: false,
  volume: 0.7,
  soundEffects: true,
  backgroundMusic: false,
  voiceAnnouncements: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

interface AccessibilityProviderProps {
  children: ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    // Load settings from localStorage with fallback to defaults
    const saved = localStorage.getItem('accessibility-settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => {
    const saved = localStorage.getItem('audio-settings');
    return saved ? { ...defaultAudioSettings, ...JSON.parse(saved) } : defaultAudioSettings;
  });

  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [announcementElement, setAnnouncementElement] = useState<HTMLDivElement | null>(null);

  // Initialize screen reader announcement area
  useEffect(() => {
    const element = document.createElement('div');
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', 'polite');
    element.setAttribute('aria-atomic', 'true');
    element.style.position = 'absolute';
    element.style.left = '-10000px';
    element.style.width = '1px';
    element.style.height = '1px';
    element.style.overflow = 'hidden';
    document.body.appendChild(element);
    setAnnouncementElement(element);

    return () => {
      if (document.body.contains(element)) {
        document.body.removeChild(element);
      }
    };
  }, []);

  // Initialize Web Speech API
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          const transcript = lastResult[0].transcript.toLowerCase().trim();
          processVoiceCommand(transcript);
        }
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('audio-settings', JSON.stringify(audioSettings));
  }, [audioSettings]);

  // Apply CSS custom properties based on settings
  useEffect(() => {
    const root = document.documentElement;
    
    // Font size scaling
    const fontSizeMap = {
      'small': '0.875',
      'medium': '1',
      'large': '1.125',
      'extra-large': '1.25'
    };
    root.style.setProperty('--font-scale', fontSizeMap[settings.fontSize]);

    // High contrast mode
    if (settings.highContrast) {
      root.style.setProperty('--bg-primary', '#000000');
      root.style.setProperty('--text-primary', '#ffffff');
      root.style.setProperty('--accent-color', '#ffff00');
      root.style.setProperty('--border-color', '#ffffff');
    } else {
      root.style.setProperty('--bg-primary', '#000000');
      root.style.setProperty('--text-primary', '#ffffff');
      root.style.setProperty('--accent-color', '#007AFF');
      root.style.setProperty('--border-color', 'rgba(255, 255, 255, 0.1)');
    }

    // Motion preferences
    if (settings.reduceMotion) {
      root.style.setProperty('--animation-duration', '0.01s');
      root.style.setProperty('--transition-duration', '0.01s');
    } else {
      root.style.setProperty('--animation-duration', '0.3s');
      root.style.setProperty('--transition-duration', '0.2s');
    }

    // Keyboard navigation indicators
    if (settings.keyboardNavigation) {
      root.classList.add('keyboard-navigation-enabled');
    } else {
      root.classList.remove('keyboard-navigation-enabled');
    }
  }, [settings]);

  // Keyboard event handling
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        updateSetting('keyboardNavigation', true);
      }
      
      // Command palette shortcut
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        announce('Command palette opened', 'assertive');
        // Trigger command palette - this would be handled by a separate component
      }
    };

    const handleMouseDown = () => {
      updateSetting('keyboardNavigation', false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const updateSetting = useCallback(<K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Announce setting changes
    announce(`${key.replace(/([A-Z])/g, ' $1').toLowerCase()} ${value ? 'enabled' : 'disabled'}`, 'polite');
    
    // Play confirmation sound
    if (audioSettings.enabled && audioSettings.soundEffects) {
      playSound('toggle', 0.3);
    }
  }, [audioSettings]);

  const updateAudioSetting = useCallback(<K extends keyof AudioSettings>(
    key: K,
    value: AudioSettings[K]
  ) => {
    setAudioSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    if (announcementElement && settings.screenReaderMode) {
      announcementElement.setAttribute('aria-live', priority);
      announcementElement.textContent = message;
      
      // Clear after announcement to allow repeated messages
      setTimeout(() => {
        if (announcementElement) {
          announcementElement.textContent = '';
        }
      }, 1000);
    }

    // Also provide audio announcement if enabled
    if (audioSettings.voiceAnnouncements && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.volume = audioSettings.volume;
      utterance.rate = 1;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  }, [announcementElement, settings.screenReaderMode, audioSettings]);

  const playSound = useCallback((soundName: string, volume: number = audioSettings.volume) => {
    if (!audioSettings.enabled || !audioSettings.soundEffects) return;

    // This would play actual sound files in a real implementation
    // For now, we'll create a simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Different sounds for different actions
      const frequencies: Record<string, number> = {
        'toggle': 800,
        'success': 1000,
        'error': 400,
        'navigation': 600,
        'interaction': 750,
      };

      oscillator.frequency.value = frequencies[soundName] || 600;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(volume * 0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.warn('Audio playback failed:', error);
    }
  }, [audioSettings]);

  const calculateAccessibilityScore = useCallback((): number => {
    let score = 100;
    
    // Deduct points for missing accessibility features
    if (!settings.screenReaderMode) score -= 10;
    if (settings.fontSize === 'small') score -= 5;
    if (!settings.keyboardNavigation) score -= 10;
    if (settings.highContrast) score += 5; // Bonus for high contrast
    if (settings.reduceMotion) score += 5; // Bonus for respecting motion preferences
    if (audioSettings.voiceAnnouncements) score += 5; // Bonus for voice announcements
    
    return Math.max(0, Math.min(100, score));
  }, [settings, audioSettings]);

  const registerVoiceCommand = useCallback((command: VoiceCommand) => {
    setVoiceCommands(prev => [...prev.filter(cmd => cmd.phrase !== command.phrase), command]);
  }, []);

  const processVoiceCommand = useCallback((transcript: string) => {
    const matchedCommand = voiceCommands.find(cmd => 
      transcript.includes(cmd.phrase.toLowerCase())
    );

    if (matchedCommand) {
      announce(`Executing: ${matchedCommand.description}`, 'assertive');
      playSound('success');
      matchedCommand.action();
    } else {
      announce('Voice command not recognized', 'polite');
      playSound('error');
    }
  }, [voiceCommands, announce, playSound]);

  const startVoiceRecognition = useCallback(() => {
    if (recognition && settings.voiceCommands) {
      try {
        recognition.start();
        setIsListening(true);
        announce('Voice recognition started. Say a command.', 'assertive');
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
        announce('Voice recognition unavailable', 'polite');
      }
    }
  }, [recognition, settings.voiceCommands, announce]);

  const stopVoiceRecognition = useCallback(() => {
    if (recognition) {
      recognition.stop();
      setIsListening(false);
      announce('Voice recognition stopped', 'polite');
    }
  }, [recognition, announce]);

  const contextValue: AccessibilityContextType = {
    settings,
    audioSettings,
    updateSetting,
    updateAudioSetting,
    announce,
    playSound,
    calculateAccessibilityScore,
    registerVoiceCommand,
    startVoiceRecognition,
    stopVoiceRecognition,
    isListening,
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

// Global type declarations for Web APIs
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    AudioContext: any;
    webkitAudioContext: any;
  }
}