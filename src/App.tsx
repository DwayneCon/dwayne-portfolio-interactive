/**
 * Main App Component - Dwayne's Interactive Portfolio
 * 
 * Full experience with 3D elements, animations, and accessibility features
 */

import React, { Suspense } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { HeroSection } from './components/Hero/HeroSection';
import { ProjectsShowcase } from './components/Projects/ProjectsShowcase';
import { SkillsVisualization } from './components/Skills/SkillsVisualization';
import { AccessibilityShowcase } from './components/Accessibility/AccessibilityShowcase';
import { ExperienceTimeline } from './components/Experience/ExperienceTimeline';
import { ContactFooter } from './components/Contact/ContactFooter';

// Global styles with accessibility considerations
const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :root {
    --font-scale: 1;
    --bg-primary: #000000;
    --text-primary: #ffffff;
    --accent-color: #007AFF;
    --border-color: rgba(255, 255, 255, 0.1);
    --animation-duration: 0.3s;
    --transition-duration: 0.2s;
  }

  html {
    font-size: calc(16px * var(--font-scale));
    scroll-behavior: smooth;
    scroll-padding-top: 2rem;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', 
                 'Arial', sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
  }

  /* Screen reader only content */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* Skip to main content link */
  .skip-link {
    position: absolute;
    top: -40px;
    left: 6px;
    background: var(--accent-color);
    color: white;
    padding: 8px;
    text-decoration: none;
    border-radius: 4px;
    z-index: 10000;
    
    &:focus {
      top: 6px;
    }
  }

  /* Ensure high contrast mode works */
  :root.high-contrast {
    --bg-primary: #000000;
    --text-primary: #ffffff;
    --accent-color: #ffff00;
    --border-color: #ffffff;
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
    
    :root {
      --animation-duration: 0.01s;
      --transition-duration: 0.01s;
    }
  }

  /* Keyboard navigation indicators */
  .keyboard-navigation-enabled *:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  color: white;
  font-size: 1.2rem;
  background: linear-gradient(135deg, #000000 0%, #0a0a0a 100%);
`;

const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <GlobalStyle />
      
      {/* Skip to main content link for keyboard users */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <AppContainer>
        <main id="main-content">
          <HeroSection />
          <ProjectsShowcase />
          <SkillsVisualization />
          <ExperienceTimeline />
          <AccessibilityShowcase />
        </main>
        <ContactFooter />
      </AppContainer>
    </AccessibilityProvider>
  );
};

export default App;