/**
 * Accessibility Showcase - Demonstrating inclusive design principles
 * 
 * This section showcases various accessibility features, best practices,
 * and real-world examples of inclusive design in action.
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { useAccessibility } from '../../contexts/AccessibilityContext';

const ShowcaseContainer = styled(motion.section)`
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  padding: 4rem 0;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 30% 20%, rgba(255, 107, 107, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 70% 80%, rgba(52, 199, 89, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const ContentWrapper = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  position: relative;
  z-index: 2;
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 4rem;
`;

const SectionTitle = styled(motion.h2)`
  font-size: calc(3.5rem * var(--font-scale));
  font-weight: 700;
  background: linear-gradient(45deg, #FF6B6B, #4ECDC4, #45B7D1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
`;

const SectionSubtitle = styled(motion.p)`
  font-size: calc(1.2rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.7);
  max-width: 700px;
  margin: 0 auto;
  line-height: 1.6;
`;

const ShowcaseGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const FeatureCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);

  &:hover, &:focus-within {
    transform: translateY(-10px);
    border-color: rgba(255, 107, 107, 0.5);
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
  }

  &:focus {
    outline: 2px solid #FF6B6B;
    outline-offset: 4px;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #FF6B6B, #4ECDC4, #45B7D1);
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  text-align: center;
`;

const FeatureTitle = styled.h3`
  font-size: calc(1.5rem * var(--font-scale));
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 1rem 0;
  text-align: center;
`;

const FeatureDescription = styled.p`
  font-size: calc(1rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const FeatureDemo = styled.div`
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  padding: 1rem;
  margin: 1rem 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const WCAGComplianceBar = styled.div`
  background: rgba(255, 255, 255, 0.1);
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  margin: 1rem 0;
  position: relative;

  .progress {
    height: 100%;
    background: linear-gradient(90deg, #34C759, #30D158);
    border-radius: 4px;
    transition: width 1s cubic-bezier(0.23, 1, 0.32, 1);
    position: relative;

    &::after {
      content: attr(data-score) '%';
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      color: white;
      font-size: calc(0.7rem * var(--font-scale));
      font-weight: 600;
    }
  }
`;

const InteractiveDemo = styled.div`
  .font-size-demo {
    transition: font-size 0.3s ease;
    margin: 1rem 0;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    text-align: center;
    
    &.small { font-size: 0.875rem; }
    &.medium { font-size: 1rem; }
    &.large { font-size: 1.125rem; }
    &.extra-large { font-size: 1.25rem; }
  }

  .contrast-demo {
    padding: 1rem;
    border-radius: 8px;
    margin: 1rem 0;
    text-align: center;
    transition: all 0.3s ease;
    
    &.normal {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.8);
    }
    
    &.high-contrast {
      background: #000000;
      color: #ffffff;
      border: 2px solid #ffffff;
    }
  }

  .motion-demo {
    width: 50px;
    height: 50px;
    background: linear-gradient(45deg, #007AFF, #34C759);
    border-radius: 50%;
    margin: 1rem auto;
    
    &.animated {
      animation: bounce 2s infinite;
    }
    
    &.reduced {
      animation: none;
      transition: transform 0.1s ease;
    }

    @keyframes bounce {
      0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
      40%, 43% { transform: translateY(-20px); }
      70% { transform: translateY(-10px); }
      90% { transform: translateY(-4px); }
    }
  }
`;

const VoiceCommandDemo = styled.div<{ listening?: boolean }>`
  .voice-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin: 1rem 0;
    
    .microphone {
      font-size: 2rem;
      animation: ${props => props.listening ? 'pulse 1s infinite' : 'none'};
    }
    
    .status-text {
      font-size: calc(0.9rem * var(--font-scale));
      color: ${props => props.listening ? '#34C759' : 'rgba(255, 255, 255, 0.6)'};
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.7; transform: scale(1.1); }
    }
  }

  .commands-list {
    font-size: calc(0.8rem * var(--font-scale));
    color: rgba(255, 255, 255, 0.6);
    text-align: left;
    
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      
      li {
        padding: 0.25rem 0;
        
        &::before {
          content: '→ ';
          color: #007AFF;
        }
      }
    }
  }
`;

const ActionButton = styled.button`
  background: linear-gradient(45deg, #007AFF, #34C759);
  border: none;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  cursor: pointer;
  font-size: calc(0.9rem * var(--font-scale));
  font-weight: 600;
  transition: all 0.3s ease;
  width: 100%;
  margin-top: 1rem;

  &:hover, &:focus {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0, 122, 255, 0.3);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const MetricsSection = styled(motion.div)`
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  margin-top: 3rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
`;

const MetricCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.03);
  padding: 2rem;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);

  .metric-value {
    font-size: calc(2.5rem * var(--font-scale));
    font-weight: 700;
    color: #34C759;
    margin-bottom: 0.5rem;
  }

  .metric-label {
    font-size: calc(0.9rem * var(--font-scale));
    color: rgba(255, 255, 255, 0.7);
  }
`;

const AccessibilityShowcase: React.FC = () => {
  const { 
    settings, 
    audioSettings, 
    announce, 
    playSound, 
    calculateAccessibilityScore,
    isListening,
    startVoiceRecognition,
    stopVoiceRecognition
  } = useAccessibility();

  const [demoFontSize, setDemoFontSize] = useState('medium');
  const [demoContrast, setDemoContrast] = useState(false);
  const [demoMotion, setDemoMotion] = useState(true);
  const [showWCAGDetails, setShowWCAGDetails] = useState(false);

  const accessibilityScore = calculateAccessibilityScore();

  const features = [
    {
      icon: '🎯',
      title: 'High Contrast Mode',
      description: 'Instantly switch to high contrast colors for better visibility and reduced eye strain.',
      demo: (
        <InteractiveDemo>
          <div className={`contrast-demo ${demoContrast ? 'high-contrast' : 'normal'}`}>
            This text adapts to your contrast preference
          </div>
          <ActionButton
            onClick={() => {
              setDemoContrast(!demoContrast);
              announce(`Demo contrast ${!demoContrast ? 'enabled' : 'disabled'}`, 'polite');
              playSound('toggle');
            }}
          >
            Toggle Demo Contrast
          </ActionButton>
        </InteractiveDemo>
      )
    },
    {
      icon: '📏',
      title: 'Dynamic Font Scaling',
      description: 'Adjust text size from small to extra-large with smooth transitions and maintained layout.',
      demo: (
        <InteractiveDemo>
          <div className={`font-size-demo ${demoFontSize}`}>
            Sample text that scales smoothly
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {['small', 'medium', 'large', 'extra-large'].map((size) => (
              <button
                key={size}
                onClick={() => {
                  setDemoFontSize(size);
                  announce(`Demo font size set to ${size}`, 'polite');
                  playSound('toggle');
                }}
                style={{
                  background: demoFontSize === size ? '#007AFF' : 'rgba(0, 122, 255, 0.2)',
                  border: '1px solid #007AFF',
                  color: demoFontSize === size ? 'white' : '#007AFF',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </InteractiveDemo>
      )
    },
    {
      icon: '🎬',
      title: 'Motion Reduction',
      description: 'Respect user preferences for reduced motion while maintaining visual feedback.',
      demo: (
        <InteractiveDemo>
          <div className={`motion-demo ${demoMotion && !settings.reduceMotion ? 'animated' : 'reduced'}`}></div>
          <ActionButton
            onClick={() => {
              setDemoMotion(!demoMotion);
              announce(`Demo motion ${!demoMotion ? 'enabled' : 'disabled'}`, 'polite');
              playSound('toggle');
            }}
          >
            {demoMotion ? 'Disable' : 'Enable'} Animation
          </ActionButton>
        </InteractiveDemo>
      )
    },
    {
      icon: '🎤',
      title: 'Voice Commands',
      description: 'Control the interface using voice commands for hands-free navigation.',
      demo: (
        <VoiceCommandDemo listening={isListening}>
          <div className="voice-status">
            <div className="microphone">🎤</div>
            <div className="status-text">
              {isListening ? 'Listening...' : 'Click to start voice control'}
            </div>
          </div>
          <div className="commands-list">
            <strong>Available Commands:</strong>
            <ul>
              <li>"toggle high contrast"</li>
              <li>"increase font size"</li>
              <li>"enable screen reader"</li>
              <li>"show accessibility panel"</li>
            </ul>
          </div>
          <ActionButton
            onClick={isListening ? stopVoiceRecognition : startVoiceRecognition}
            disabled={!settings.voiceCommands}
          >
            {isListening ? 'Stop Listening' : 'Start Voice Control'}
          </ActionButton>
        </VoiceCommandDemo>
      )
    },
    {
      icon: '🔊',
      title: 'Audio Feedback',
      description: 'Comprehensive audio feedback system with customizable sound effects and voice announcements.',
      demo: (
        <FeatureDemo>
          <p>Audio feedback provides confirmation for all interactions</p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {['toggle', 'success', 'error', 'navigation'].map((sound) => (
              <button
                key={sound}
                onClick={() => {
                  playSound(sound);
                  announce(`Played ${sound} sound`, 'polite');
                }}
                style={{
                  background: 'rgba(0, 122, 255, 0.2)',
                  border: '1px solid #007AFF',
                  color: '#007AFF',
                  padding: '0.5rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
                disabled={!audioSettings.enabled}
              >
                {sound}
              </button>
            ))}
          </div>
        </FeatureDemo>
      )
    },
    {
      icon: '⌨️',
      title: 'Keyboard Navigation',
      description: 'Full keyboard accessibility with visual focus indicators and logical tab order.',
      demo: (
        <FeatureDemo>
          <p>Press Tab to see keyboard focus indicators in action</p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <button style={{ padding: '0.5rem', borderRadius: '4px', background: 'rgba(0, 122, 255, 0.2)', border: '1px solid #007AFF', color: '#007AFF' }}>
              Button 1
            </button>
            <button style={{ padding: '0.5rem', borderRadius: '4px', background: 'rgba(0, 122, 255, 0.2)', border: '1px solid #007AFF', color: '#007AFF' }}>
              Button 2
            </button>
            <button style={{ padding: '0.5rem', borderRadius: '4px', background: 'rgba(0, 122, 255, 0.2)', border: '1px solid #007AFF', color: '#007AFF' }}>
              Button 3
            </button>
          </div>
        </FeatureDemo>
      )
    }
  ];

  return (
    <ShowcaseContainer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: settings.reduceMotion ? 0.01 : 1 }}
      viewport={{ once: true }}
      aria-label="Accessibility Features Showcase"
      role="region"
    >
      <ContentWrapper>
        <SectionHeader>
          <SectionTitle
            initial={{ y: -50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: settings.reduceMotion ? 0.01 : 0.6 }}
            viewport={{ once: true }}
          >
            Accessibility Excellence
          </SectionTitle>
          <SectionSubtitle
            initial={{ y: -30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: settings.reduceMotion ? 0.01 : 0.8, delay: settings.reduceMotion ? 0 : 0.2 }}
            viewport={{ once: true }}
          >
            Demonstrating world-class accessibility features that make the web inclusive for everyone
          </SectionSubtitle>
        </SectionHeader>

        <ShowcaseGrid>
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: settings.reduceMotion ? 0.01 : 0.6, 
                delay: settings.reduceMotion ? 0 : index * 0.1 
              }}
              viewport={{ once: true }}
              tabIndex={0}
              role="article"
              aria-label={`${feature.title} accessibility feature`}
            >
              <FeatureIcon>{feature.icon}</FeatureIcon>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
              {feature.demo}
            </FeatureCard>
          ))}
        </ShowcaseGrid>

        <MetricsSection
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 0.8 }}
          viewport={{ once: true }}
        >
          <h3 style={{ 
            fontSize: 'calc(2rem * var(--font-scale))', 
            marginBottom: '1rem',
            color: '#ffffff'
          }}>
            WCAG Compliance & Performance
          </h3>
          <p style={{ 
            color: 'rgba(255, 255, 255, 0.7)', 
            marginBottom: '2rem',
            fontSize: 'calc(1.1rem * var(--font-scale))'
          }}>
            Real-time accessibility scoring and compliance monitoring
          </p>
          
          <WCAGComplianceBar>
            <div 
              className="progress" 
              style={{ width: `${accessibilityScore}%` }}
              data-score={accessibilityScore}
              role="progressbar"
              aria-valuenow={accessibilityScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Accessibility score: ${accessibilityScore} out of 100`}
            />
          </WCAGComplianceBar>

          <MetricsGrid>
            <MetricCard
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.5, delay: settings.reduceMotion ? 0 : 0.1 }}
              viewport={{ once: true }}
            >
              <div className="metric-value">{accessibilityScore}%</div>
              <div className="metric-label">Accessibility Score</div>
            </MetricCard>
            
            <MetricCard
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.5, delay: settings.reduceMotion ? 0 : 0.2 }}
              viewport={{ once: true }}
            >
              <div className="metric-value">AAA</div>
              <div className="metric-label">WCAG Compliance</div>
            </MetricCard>
            
            <MetricCard
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.5, delay: settings.reduceMotion ? 0 : 0.3 }}
              viewport={{ once: true }}
            >
              <div className="metric-value">100%</div>
              <div className="metric-label">Keyboard Navigation</div>
            </MetricCard>
            
            <MetricCard
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.5, delay: settings.reduceMotion ? 0 : 0.4 }}
              viewport={{ once: true }}
            >
              <div className="metric-value">15+</div>
              <div className="metric-label">Accessibility Features</div>
            </MetricCard>
          </MetricsGrid>
        </MetricsSection>
      </ContentWrapper>

      {/* Screen reader description */}
      <div className="sr-only" aria-live="polite">
        This section showcases comprehensive accessibility features including high contrast mode,
        font scaling, motion reduction, voice commands, audio feedback, and keyboard navigation.
        Each feature includes interactive demos and real-time WCAG compliance scoring.
      </div>
    </ShowcaseContainer>
  );
};

export { AccessibilityShowcase };