/**
 * Experience Timeline - Apple TV-inspired horizontal scrolling experience
 * 
 * This component creates a cinematic horizontal timeline that showcases
 * professional experience with beautiful cards, accessibility features,
 * and smooth parallax scrolling effects.
 */

import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValue, animate } from 'framer-motion';
import styled from 'styled-components';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { Experience } from '../../types';

const TimelineContainer = styled(motion.section)`
  min-height: 100vh;
  background: linear-gradient(135deg, #000000 0%, #0f0f23 50%, #1a0033 100%);
  position: relative;
  overflow: hidden;
  padding: 4rem 0;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(255, 59, 48, 0.15) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(52, 199, 89, 0.15) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(0, 122, 255, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const SectionHeader = styled.div`
  text-align: center;
  padding: 0 2rem;
  margin-bottom: 4rem;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
`;

const SectionTitle = styled(motion.h2)`
  font-size: calc(3.5rem * var(--font-scale));
  font-weight: 700;
  background: linear-gradient(45deg, #007AFF, #34C759, #FF3B30);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
`;

const SectionSubtitle = styled(motion.p)`
  font-size: calc(1.2rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.7);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
`;

const ScrollingWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 122, 255, 0.3) transparent;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(0, 122, 255, 0.5);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 122, 255, 0.7);
  }
`;

const TimelineTrack = styled(motion.div)`
  display: flex;
  gap: 2rem;
  padding: 2rem;
  width: max-content;
  align-items: center;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, 
      transparent 0%,
      rgba(0, 122, 255, 0.3) 10%,
      rgba(0, 122, 255, 0.6) 50%,
      rgba(0, 122, 255, 0.3) 90%,
      transparent 100%
    );
    z-index: 0;
  }
`;

const ExperienceCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 2rem;
  width: 400px;
  min-height: 500px;
  position: relative;
  z-index: 2;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 80px rgba(0, 122, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);

  &:hover, &:focus-within {
    transform: translateY(-10px) scale(1.02);
    border-color: rgba(0, 122, 255, 0.5);
    box-shadow: 
      0 30px 60px rgba(0, 0, 0, 0.4),
      0 0 120px rgba(0, 122, 255, 0.2);
  }

  &:focus {
    outline: 2px solid #007AFF;
    outline-offset: 4px;
  }

  &::before {
    content: '';
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 20px;
    height: 20px;
    background: linear-gradient(45deg, #007AFF, #34C759);
    border-radius: 50%;
    box-shadow: 0 0 20px rgba(0, 122, 255, 0.5);
    z-index: 3;
  }

  @media (max-width: 768px) {
    width: 320px;
    min-height: 450px;
    padding: 1.5rem;
  }
`;

const CompanyLogo = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #007AFF, #34C759);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1.5rem;
  box-shadow: 0 8px 16px rgba(0, 122, 255, 0.3);
`;

const JobTitle = styled.h3`
  font-size: calc(1.5rem * var(--font-scale));
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 0.5rem 0;
  line-height: 1.3;
`;

const CompanyName = styled.h4`
  font-size: calc(1.2rem * var(--font-scale));
  font-weight: 600;
  color: #007AFF;
  margin: 0 0 1rem 0;
`;

const DateRange = styled.div`
  font-size: calc(0.9rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .current-badge {
    background: linear-gradient(45deg, #34C759, #30D158);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: calc(0.75rem * var(--font-scale));
    font-weight: 600;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
`;

const Location = styled.div`
  font-size: calc(0.9rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &::before {
    content: '📍';
  }
`;

const Description = styled.p`
  font-size: calc(0.95rem * var(--font-scale));
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-bottom: 1.5rem;
`;

const AchievementsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;

  li {
    font-size: calc(0.9rem * var(--font-scale));
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 0.75rem;
    padding-left: 1.5rem;
    position: relative;
    line-height: 1.5;

    &::before {
      content: '✨';
      position: absolute;
      left: 0;
      top: 0;
    }
  }
`;

const SkillTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
`;

const SkillTag = styled.span`
  background: rgba(0, 122, 255, 0.2);
  color: #007AFF;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: calc(0.8rem * var(--font-scale));
  font-weight: 500;
  border: 1px solid rgba(0, 122, 255, 0.3);
  transition: all 0.2s ease;

  &:hover {
    background: rgba(0, 122, 255, 0.3);
    transform: scale(1.05);
  }
`;

const AccessibilityBadge = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: linear-gradient(45deg, #FF6B6B, #FF8E53);
  color: white;
  padding: 0.5rem;
  border-radius: 8px;
  font-size: 1.2rem;
  box-shadow: 0 4px 8px rgba(255, 107, 107, 0.3);
  animation: float 3s ease-in-out infinite;

  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }
`;

const NavigationControls = styled.div`
  position: absolute;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 1rem;
  z-index: 10;

  button {
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #007AFF;
    padding: 0.75rem 1.5rem;
    border-radius: 25px;
    cursor: pointer;
    font-size: calc(0.9rem * var(--font-scale));
    font-weight: 500;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.5rem;

    &:hover, &:focus {
      background: rgba(0, 122, 255, 0.2);
      border-color: #007AFF;
      transform: translateY(-2px);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
  }
`;

// Professional experience from resume
const experienceData: Experience[] = [
  {
    id: 'current-development',
    title: 'Full-Stack Developer & AI/3D Innovation Specialist',
    company: 'Independent Development',
    location: 'Decatur, IL',
    startDate: '2024-01',
    current: true,
    description: 'Full-stack developer specializing in AI-driven design automation and 3D workflows, turning ideas into production-ready tools using Electron, Three.js, TensorFlow.js, and SVG geometry.',
    achievements: [
      'Built Aritrova: AI-powered 3D dollhouse generation with automated laser-cutting pipeline',
      'Developed Grocery Planner AI with constraint-based meal planning and real-time price optimization',
      'Created cross-platform Electron desktop applications with GLTF/OBJ/STL export capabilities',
      'Implemented offline AI inference on Raspberry Pi 5 for secure, local-only workflows'
    ],
    skills: ['JavaScript', 'Python', 'TensorFlow.js', 'Three.js', 'Electron', 'React', 'Node.js', 'AI/ML'],
    impact: 'Bridging AI, fabrication, and real-world deliverables through innovative development solutions',
    accessibilityWork: true
  },
  {
    id: 'state-illinois',
    title: 'Information Services Specialist II (Option A)',
    company: 'State of Illinois - DoIT @ DCFS',
    location: 'Illinois',
    startDate: '2021-11',
    endDate: '2025-03',
    current: false,
    description: 'Delivered technical and analytical support for DCFS information systems & operations, maintaining critical state databases and legacy/web systems.',
    achievements: [
      'Delivered technical and analytical support for DCFS information systems & operations',
      'Maintained documentation/specs for critical state databases and legacy/web systems',
      'Provided Help Desk support and resolved complex issues while ensuring security/compliance',
      'Collaborated across agencies to implement IT solutions supporting child welfare services'
    ],
    skills: ['Technical Support', 'Database Management', 'Documentation', 'System Analysis', 'Security Compliance'],
    impact: 'Supported critical child welfare services through reliable IT infrastructure and technical solutions',
    accessibilityWork: false
  },
  {
    id: 'kemmerer-village',
    title: 'Foster Care Caseworker',
    company: 'Kemmerer Village',
    location: 'Illinois',
    startDate: '2019-03',
    endDate: '2021-03',
    current: false,
    description: 'Coordinated DCFS documentation and juvenile court reports while facilitating supervised parent/child visits and supporting reunification efforts.',
    achievements: [
      'Coordinated DCFS (SACWIS) documentation and juvenile court reports',
      'Facilitated supervised parent/child visits and supported reunification efforts',
      'Managed complex case documentation and compliance requirements',
      'Worked directly with families to support child welfare and safety'
    ],
    skills: ['Case Management', 'Documentation', 'Family Support', 'Court Reporting', 'SACWIS'],
    impact: 'Directly supported child welfare and family reunification efforts in foster care system',
    accessibilityWork: false
  },
  {
    id: 'private-caregiver',
    title: 'Professional Caregiver',
    company: 'Private Contract',
    location: 'Indiana',
    startDate: '2015-09',
    endDate: '2017-07',
    current: false,
    description: 'Provided comprehensive in-home support for retired Indiana University professor, ensuring quality care and assistance with daily living activities.',
    achievements: [
      'Provided comprehensive in-home support for retired Indiana University professor',
      'Maintained detailed care documentation and medication management',
      'Developed personalized care routines and assistance strategies',
      'Built strong professional relationship based on trust and reliability'
    ],
    skills: ['Personal Care', 'Medication Management', 'Documentation', 'Professional Communication'],
    impact: 'Enabled independent living and quality of life for elderly academic professional',
    accessibilityWork: false
  },
  {
    id: 'transitional-services',
    title: 'Direct Support Specialist',
    company: 'Transitional Services Inc.',
    location: 'Nebraska',
    startDate: '2012-01',
    endDate: '2015-12',
    current: false,
    description: 'Developed individualized training programs for clients with disabilities, teaching financial management, hygiene, and independent living skills.',
    achievements: [
      'Developed individualized training programs for clients with disabilities',
      'Taught financial management, hygiene, and independent living skills',
      'Created person-centered support plans and tracked progress outcomes',
      'Collaborated with healthcare professionals and family members for comprehensive care'
    ],
    skills: ['Disability Support', 'Training Development', 'Independent Living Skills', 'Person-Centered Care'],
    impact: 'Empowered individuals with disabilities to achieve greater independence and quality of life',
    accessibilityWork: true
  }
];

const ExperienceTimeline: React.FC = () => {
  const { settings, announce, playSound } = useAccessibility();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Check scroll position for navigation buttons
  const checkScrollPosition = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.addEventListener('scroll', checkScrollPosition);
      checkScrollPosition(); // Initial check
      
      return () => element.removeEventListener('scroll', checkScrollPosition);
    }
  }, []);

  const scrollTimeline = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 420; // Card width + gap
      const newScrollLeft = scrollRef.current.scrollLeft + (direction === 'right' ? scrollAmount : -scrollAmount);
      
      scrollRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
      
      announce(`Scrolled timeline ${direction}`, 'polite');
      playSound('navigation', 0.4);
    }
  };

  const handleCardClick = (experience: Experience) => {
    announce(`Opened details for ${experience.title} at ${experience.company}`, 'polite');
    playSound('interaction', 0.5);
  };

  const handleCardKeyPress = (event: React.KeyboardEvent, experience: Experience) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCardClick(experience);
    }
  };

  return (
    <TimelineContainer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: settings.reduceMotion ? 0.01 : 1 }}
      viewport={{ once: true }}
      aria-label="Professional Experience Timeline"
      role="region"
    >
      <SectionHeader>
        <SectionTitle
          initial={{ y: -50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 0.6 }}
          viewport={{ once: true }}
        >
          Professional Journey
        </SectionTitle>
        <SectionSubtitle
          initial={{ y: -30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 0.8, delay: settings.reduceMotion ? 0 : 0.2 }}
          viewport={{ once: true }}
        >
          A timeline of impactful work, continuous learning, and advocacy for digital accessibility
        </SectionSubtitle>
      </SectionHeader>

      <ScrollingWrapper ref={scrollRef}>
        <TimelineTrack
          initial={{ x: -100 }}
          whileInView={{ x: 0 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 1, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          {experienceData.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: settings.reduceMotion ? 0.01 : 0.6, 
                delay: settings.reduceMotion ? 0 : index * 0.1 
              }}
              viewport={{ once: true }}
              tabIndex={0}
              role="article"
              aria-label={`Experience at ${experience.company}: ${experience.title}`}
              onClick={() => handleCardClick(experience)}
              onKeyPress={(e) => handleCardKeyPress(e, experience)}
            >
              <CompanyLogo>
                {experience.company.split(' ').map(word => word[0]).join('').slice(0, 2)}
              </CompanyLogo>
              
              {experience.accessibilityWork && (
                <AccessibilityBadge
                  title="Accessibility-focused role"
                  aria-label="This role involved accessibility work"
                >
                  ♿
                </AccessibilityBadge>
              )}

              <JobTitle>{experience.title}</JobTitle>
              <CompanyName>{experience.company}</CompanyName>
              <Location>{experience.location}</Location>
              
              <DateRange>
                {new Date(experience.startDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  year: 'numeric' 
                })}
                {' - '}
                {experience.current ? (
                  <span className="current-badge">Current</span>
                ) : (
                  experience.endDate && new Date(experience.endDate).toLocaleDateString('en-US', { 
                    month: 'short', 
                    year: 'numeric' 
                  })
                )}
              </DateRange>

              <Description>{experience.description}</Description>

              <AchievementsList>
                {experience.achievements.slice(0, 3).map((achievement, i) => (
                  <li key={i}>{achievement}</li>
                ))}
              </AchievementsList>

              {experience.impact && (
                <Description>
                  <strong>Impact:</strong> {experience.impact}
                </Description>
              )}

              <SkillTags>
                {experience.skills.map((skill) => (
                  <SkillTag key={skill}>{skill}</SkillTag>
                ))}
              </SkillTags>
            </ExperienceCard>
          ))}
        </TimelineTrack>
      </ScrollingWrapper>

      <NavigationControls>
        <button
          onClick={() => scrollTimeline('left')}
          disabled={!canScrollLeft}
          aria-label="Scroll timeline left"
        >
          ← Previous
        </button>
        <button
          onClick={() => scrollTimeline('right')}
          disabled={!canScrollRight}
          aria-label="Scroll timeline right"
        >
          Next →
        </button>
      </NavigationControls>

      {/* Screen reader description */}
      <div className="sr-only">
        This is a horizontal scrolling timeline of professional experience.
        Each card represents a different role with details about responsibilities,
        achievements, and skills used. Navigate using the Previous/Next buttons
        or scroll horizontally through the timeline.
      </div>
    </TimelineContainer>
  );
};

export { ExperienceTimeline };