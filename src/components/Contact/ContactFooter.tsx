/**
 * Contact Footer - Simple contact information and links
 */

import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useAccessibility } from '../../contexts/AccessibilityContext';

const FooterContainer = styled.footer`
  background: linear-gradient(135deg, #000814 0%, #001d3d 100%);
  padding: 3rem 2rem 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
`;

const ContactContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const ContactTitle = styled(motion.h2)`
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 600;
  color: white;
  margin-bottom: 1.5rem;
  
  :root.high-contrast & {
    color: #ffffff;
    font-weight: 700;
  }
`;

const ContactText = styled(motion.p)`
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 2rem;
  line-height: 1.6;
  
  :root.high-contrast & {
    color: #ffffff;
  }
`;

const ContactLinks = styled(motion.div)`
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const ContactLink = styled(motion.a)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: rgba(0, 122, 255, 0.1);
  border: 1px solid rgba(0, 122, 255, 0.3);
  border-radius: 12px;
  color: #007AFF;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  min-height: 44px;

  &:hover {
    background: rgba(0, 122, 255, 0.2);
    border-color: rgba(0, 122, 255, 0.5);
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
  }

  :root.high-contrast & {
    background: #000000;
    color: #ffff00;
    border-color: #ffff00;
    
    &:hover {
      background: #ffff00;
      color: #000000;
    }
  }
`;

const Copyright = styled(motion.div)`
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1.5rem;
  
  :root.high-contrast & {
    color: #ffffff;
    border-color: #ffffff;
  }
`;

export const ContactFooter: React.FC = () => {
  const { settings } = useAccessibility();

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: settings.reduceMotion ? 0.01 : 0.8,
        staggerChildren: settings.reduceMotion ? 0 : 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: settings.reduceMotion ? 0.01 : 0.5 }
    }
  };

  return (
    <FooterContainer>
      <ContactContent>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          <ContactTitle variants={itemVariants}>
            Let's Connect
          </ContactTitle>
          
          <ContactText variants={itemVariants}>
            I'm always interested in new opportunities and collaborations. 
            Whether you have a project in mind or just want to chat about technology, 
            feel free to reach out!
          </ContactText>

          <ContactLinks variants={itemVariants}>
            <ContactLink
              href="mailto:dwaynecon@me.com"
              whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
              whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
              aria-label="Send email to dwaynecon@me.com"
            >
              <span>📧</span>
              Email
            </ContactLink>

            <ContactLink
              href="https://github.com/dwayneconcepcion"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
              whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
              aria-label="Visit GitHub profile (opens in new tab)"
            >
              <span>💻</span>
              GitHub
            </ContactLink>

            <ContactLink
              href="https://linkedin.com/in/dwayne-concepcion"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
              whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
              aria-label="Visit LinkedIn profile (opens in new tab)"
            >
              <span>💼</span>
              LinkedIn
            </ContactLink>

            <ContactLink
              href="https://dwaynecon.me"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
              whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
              aria-label="Visit personal website (opens in new tab)"
            >
              <span>🌐</span>
              Website
            </ContactLink>
          </ContactLinks>

          <Copyright variants={itemVariants}>
            <p>© 2024 Dwayne Richard Concepcion. Built with React, TypeScript, and accessibility in mind.</p>
          </Copyright>
        </motion.div>
      </ContactContent>
    </FooterContainer>
  );
};