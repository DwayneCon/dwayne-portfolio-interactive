/**
 * PWA Install Prompt - Beautiful install prompt for Progressive Web App
 * 
 * This component provides a user-friendly interface for installing
 * the portfolio as a PWA with accessibility considerations.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { usePWA } from '../../hooks/usePWA';

const PromptOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 2rem;
`;

const PromptCard = styled(motion.div)`
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.1) 0%, 
    rgba(255, 255, 255, 0.05) 100%
  );
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 3rem;
  max-width: 480px;
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 80px rgba(0, 122, 255, 0.1);
  text-align: center;
  position: relative;

  @media (max-width: 768px) {
    padding: 2rem;
    margin: 1rem;
  }
`;

const AppIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #007AFF, #34C759);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  color: white;
  margin: 0 auto 2rem auto;
  box-shadow: 0 10px 30px rgba(0, 122, 255, 0.3);
  
  &::after {
    content: 'DC';
  }
`;

const PromptTitle = styled.h2`
  font-size: calc(1.8rem * var(--font-scale));
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 1rem 0;
  background: linear-gradient(45deg, #007AFF, #34C759);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const PromptDescription = styled.p`
  font-size: calc(1rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin: 0 0 2rem 0;
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 2rem 0;
  text-align: left;

  li {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: calc(0.9rem * var(--font-scale));
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 0.75rem;
    padding: 0.5rem;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.03);

    .icon {
      font-size: 1.2rem;
      min-width: 1.2rem;
    }
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 2rem;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const InstallButton = styled(motion.button)`
  flex: 1;
  background: linear-gradient(135deg, #007AFF, #0051D5);
  border: none;
  color: white;
  padding: 1rem 2rem;
  border-radius: 12px;
  font-size: calc(1rem * var(--font-scale));
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  &:hover, &:focus {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 122, 255, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .icon {
    font-size: 1.2rem;
  }
`;

const CancelButton = styled(motion.button)`
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);
  padding: 1rem 2rem;
  border-radius: 12px;
  font-size: calc(1rem * var(--font-scale));
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover, &:focus {
    background: rgba(255, 255, 255, 0.2);
    color: white;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.6);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 1.2rem;

  &:hover, &:focus {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }
`;

const OfflineIndicator = styled(motion.div)`
  position: fixed;
  top: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #FF3B30, #FF6B35);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: calc(0.9rem * var(--font-scale));
  font-weight: 500;
  box-shadow: 0 8px 24px rgba(255, 59, 48, 0.3);
  z-index: 10000;

  .icon {
    font-size: 1rem;
  }
`;

const UpdateNotification = styled(motion.div)`
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #34C759, #30D158);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: calc(0.9rem * var(--font-scale));
  box-shadow: 0 8px 24px rgba(52, 199, 89, 0.3);
  z-index: 10000;
  max-width: 400px;
  margin: 0 1rem;

  button {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    font-size: calc(0.8rem * var(--font-scale));
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
    }
  }
`;

interface PWAInstallPromptProps {
  onInstall?: () => void;
  onCancel?: () => void;
}

export const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({
  onInstall,
  onCancel
}) => {
  const { settings, announce, playSound } = useAccessibility();
  const {
    canInstall,
    isOnline,
    isUpdateAvailable,
    installApp,
    updateApp
  } = usePWA();

  const [showPrompt, setShowPrompt] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Show prompt when app can be installed
  useEffect(() => {
    if (canInstall) {
      setShowPrompt(true);
      announce('App installation is available. Install for offline access and better performance.', 'polite');
    }
  }, [canInstall, announce]);

  const handleInstall = async () => {
    try {
      setInstalling(true);
      playSound('interaction');
      
      await installApp();
      
      announce('App installed successfully! You can now access it from your home screen.', 'assertive');
      playSound('success');
      
      setShowPrompt(false);
      onInstall?.();
    } catch (error) {
      console.error('Installation failed:', error);
      announce('Installation failed. Please try again.', 'assertive');
      playSound('error');
    } finally {
      setInstalling(false);
    }
  };

  const handleCancel = () => {
    setShowPrompt(false);
    announce('Installation cancelled', 'polite');
    onCancel?.();
  };

  const handleUpdate = async () => {
    try {
      setUpdating(true);
      await updateApp();
      announce('App updated successfully!', 'assertive');
      playSound('success');
    } catch (error) {
      console.error('Update failed:', error);
      announce('Update failed. Please refresh the page.', 'assertive');
      playSound('error');
    } finally {
      setUpdating(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <>
      {/* Offline Indicator */}
      <AnimatePresence>
        {!isOnline && (
          <OfflineIndicator
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: settings.reduceMotion ? 0.01 : 0.3 }}
          >
            <span className="icon">📶</span>
            You're offline - but the app still works!
          </OfflineIndicator>
        )}
      </AnimatePresence>

      {/* Update Notification */}
      <AnimatePresence>
        {isUpdateAvailable && (
          <UpdateNotification
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: settings.reduceMotion ? 0.01 : 0.3 }}
          >
            <div>
              <strong>Update Available!</strong>
              <br />
              New features and improvements are ready.
            </div>
            <button 
              onClick={handleUpdate}
              disabled={updating}
              aria-label="Update app to latest version"
            >
              {updating ? 'Updating...' : 'Update'}
            </button>
          </UpdateNotification>
        )}
      </AnimatePresence>

      {/* Install Prompt */}
      <AnimatePresence>
        {showPrompt && (
          <PromptOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: settings.reduceMotion ? 0.01 : 0.3 }}
            onClick={handleCancel}
            onKeyDown={handleKeyDown}
            tabIndex={-1}
          >
            <PromptCard
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.4, type: 'spring' }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-labelledby="install-title"
              aria-describedby="install-description"
            >
              <CloseButton
                onClick={handleCancel}
                aria-label="Close install prompt"
              >
                ×
              </CloseButton>

              <AppIcon />

              <PromptTitle id="install-title">
                Install Dwayne's Portfolio
              </PromptTitle>

              <PromptDescription id="install-description">
                Get the full experience with faster loading, offline access, 
                and native app-like interactions.
              </PromptDescription>

              <FeatureList>
                <li>
                  <span className="icon">⚡</span>
                  <span>Lightning fast performance</span>
                </li>
                <li>
                  <span className="icon">📱</span>
                  <span>Native app experience</span>
                </li>
                <li>
                  <span className="icon">🔄</span>
                  <span>Works offline</span>
                </li>
                <li>
                  <span className="icon">♿</span>
                  <span>Enhanced accessibility features</span>
                </li>
                <li>
                  <span className="icon">🔔</span>
                  <span>Push notifications (optional)</span>
                </li>
              </FeatureList>

              <ButtonGroup>
                <InstallButton
                  onClick={handleInstall}
                  disabled={installing}
                  whileHover={settings.reduceMotion ? {} : { scale: 1.02 }}
                  whileTap={settings.reduceMotion ? {} : { scale: 0.98 }}
                  aria-label="Install app"
                >
                  <span className="icon">📥</span>
                  {installing ? 'Installing...' : 'Install App'}
                </InstallButton>
                
                <CancelButton
                  onClick={handleCancel}
                  whileHover={settings.reduceMotion ? {} : { scale: 1.02 }}
                  whileTap={settings.reduceMotion ? {} : { scale: 0.98 }}
                  aria-label="Cancel installation"
                >
                  Maybe Later
                </CancelButton>
              </ButtonGroup>
            </PromptCard>
          </PromptOverlay>
        )}
      </AnimatePresence>
    </>
  );
};