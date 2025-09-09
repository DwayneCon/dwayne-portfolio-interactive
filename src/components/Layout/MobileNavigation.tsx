/**
 * Mobile Navigation - Touch-optimized navigation with haptic feedback
 * 
 * This component provides an accessible mobile navigation experience
 * with swipe gestures, haptic feedback, and smooth animations.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { useHaptics, HapticArea } from '../../hooks/useHaptics';

const NavigationContainer = styled(motion.nav)`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: env(safe-area-inset-bottom, 0) 0 0 0;
  z-index: 1000;
  display: none;

  @media (max-width: 768px) {
    display: block;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, 
      transparent 0%,
      rgba(0, 122, 255, 0.5) 50%,
      transparent 100%
    );
  }
`;

const NavItems = styled.div`
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 0.75rem 1rem;
  gap: 0.5rem;
`;

const NavItem = styled(motion.button)<{ active?: boolean }>`
  background: none;
  border: none;
  color: ${props => props.active ? '#007AFF' : 'rgba(255, 255, 255, 0.6)'};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  min-width: 60px;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover, &:focus {
    color: #007AFF;
    background: rgba(0, 122, 255, 0.1);
    outline: none;
  }

  &:focus-visible {
    outline: 2px solid #007AFF;
    outline-offset: 2px;
  }

  .icon {
    font-size: 1.25rem;
    transition: transform 0.2s ease;
  }

  .label {
    font-size: calc(0.7rem * var(--font-scale));
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  ${props => props.active && `
    .icon {
      transform: scale(1.1);
    }
    
    &::after {
      content: '';
      position: absolute;
      top: -2px;
      left: 50%;
      transform: translateX(-50%);
      width: 4px;
      height: 4px;
      background: #007AFF;
      border-radius: 50%;
      box-shadow: 0 0 8px rgba(0, 122, 255, 0.6);
    }
  `}
`;

const FloatingActionButton = styled(motion.button)`
  position: fixed;
  bottom: 100px;
  right: 1rem;
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #007AFF, #0051D5);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  box-shadow: 
    0 8px 16px rgba(0, 122, 255, 0.3),
    0 0 0 0 rgba(0, 122, 255, 0.4);
  z-index: 1001;
  display: none;

  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &:hover, &:focus {
    transform: scale(1.05);
    box-shadow: 
      0 12px 20px rgba(0, 122, 255, 0.4),
      0 0 0 8px rgba(0, 122, 255, 0.2);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid white;
    outline-offset: 2px;
  }
`;

const SwipeIndicator = styled(motion.div)`
  position: absolute;
  bottom: calc(100% + 1rem);
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: calc(0.8rem * var(--font-scale));
  white-space: nowrap;
  opacity: 0.8;
  pointer-events: none;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-top: 6px solid rgba(0, 0, 0, 0.8);
  }
`;

interface NavigationItem {
  id: string;
  icon: string;
  label: string;
  section: string;
  ariaLabel: string;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'home',
    icon: '🏠',
    label: 'Home',
    section: 'hero',
    ariaLabel: 'Navigate to home section'
  },
  {
    id: 'projects',
    icon: '💻',
    label: 'Projects',
    section: 'projects',
    ariaLabel: 'Navigate to projects section'
  },
  {
    id: 'skills',
    icon: '🎯',
    label: 'Skills',
    section: 'skills',
    ariaLabel: 'Navigate to skills section'
  },
  {
    id: 'experience',
    icon: '📈',
    label: 'Experience',
    section: 'experience',
    ariaLabel: 'Navigate to experience section'
  },
  {
    id: 'contact',
    icon: '📧',
    label: 'Contact',
    section: 'contact',
    ariaLabel: 'Navigate to contact section'
  }
];

export const MobileNavigation: React.FC = () => {
  const { settings, announce } = useAccessibility();
  const { vibrateClick, vibrateSwipe, isSupported } = useHaptics();
  
  const [activeSection, setActiveSection] = useState('home');
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [showAccessibilityPanel, setShowAccessibilityPanel] = useState(false);

  // Hide swipe hint after a few seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSwipeHint(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Detect active section based on scroll position
  useEffect(() => {
    const updateActiveSection = () => {
      const sections = navigationItems.map(item => item.section);
      let current = 'home';

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 100 && rect.bottom >= 100) {
            current = section;
          }
        }
      }

      if (current !== activeSection) {
        setActiveSection(current);
      }
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection(); // Initial check

    return () => window.removeEventListener('scroll', updateActiveSection);
  }, [activeSection]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: settings.reduceMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      
      announce(`Navigated to ${sectionId} section`, 'polite');
      vibrateClick();
    }
  };

  const handleNavItemClick = (item: NavigationItem) => {
    scrollToSection(item.section);
    setActiveSection(item.section);
  };

  const handleSwipeGesture = (direction: 'left' | 'right' | 'up' | 'down') => {
    const currentIndex = navigationItems.findIndex(item => item.section === activeSection);
    
    if (direction === 'left' && currentIndex < navigationItems.length - 1) {
      const nextItem = navigationItems[currentIndex + 1];
      handleNavItemClick(nextItem);
    } else if (direction === 'right' && currentIndex > 0) {
      const prevItem = navigationItems[currentIndex - 1];
      handleNavItemClick(prevItem);
    }
    
    vibrateSwipe();
  };

  const toggleAccessibilityPanel = () => {
    setShowAccessibilityPanel(!showAccessibilityPanel);
    vibrateClick();
    announce(
      showAccessibilityPanel 
        ? 'Accessibility panel closed' 
        : 'Accessibility panel opened',
      'polite'
    );
  };

  return (
    <>
      <HapticArea onSwipe={handleSwipeGesture}>
        <NavigationContainer
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ 
            duration: settings.reduceMotion ? 0.01 : 0.6,
            type: 'spring',
            damping: 25
          }}
          role="navigation"
          aria-label="Mobile navigation"
        >
          {/* Swipe Hint */}
          <AnimatePresence>
            {showSwipeHint && isSupported && (
              <SwipeIndicator
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.8, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: settings.reduceMotion ? 0.01 : 0.3 }}
              >
                Swipe left or right to navigate
              </SwipeIndicator>
            )}
          </AnimatePresence>

          <NavItems>
            {navigationItems.map((item) => (
              <NavItem
                key={item.id}
                active={activeSection === item.section}
                onClick={() => handleNavItemClick(item)}
                whileHover={settings.reduceMotion ? {} : { scale: 1.05 }}
                whileTap={settings.reduceMotion ? {} : { scale: 0.95 }}
                aria-label={item.ariaLabel}
                role="button"
              >
                <span className="icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="label">{item.label}</span>
              </NavItem>
            ))}
          </NavItems>
        </NavigationContainer>
      </HapticArea>

      {/* Floating Accessibility Button */}
      <FloatingActionButton
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          duration: settings.reduceMotion ? 0.01 : 0.6,
          delay: settings.reduceMotion ? 0 : 0.5,
          type: 'spring'
        }}
        whileHover={settings.reduceMotion ? {} : { scale: 1.05 }}
        whileTap={settings.reduceMotion ? {} : { scale: 0.95 }}
        onClick={toggleAccessibilityPanel}
        aria-label="Open accessibility settings"
        title="Accessibility Settings"
      >
        ♿
      </FloatingActionButton>

      {/* Screen reader announcements */}
      <div className="sr-only" aria-live="polite">
        {`Currently viewing ${activeSection} section`}
      </div>
    </>
  );
};