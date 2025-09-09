/**
 * Projects Showcase - Interactive project demonstrations
 * 
 * Features:
 * - Interactive 3D dollhouse model for Aritrova that explodes into 2D panels
 * - Animated grocery items for Grocery Planner AI
 * - Expandable project cards with video previews
 * - Full accessibility support with keyboard navigation
 * - Screen reader friendly descriptions and interactions
 * - Magnetic hover effects and smooth animations
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box } from '@react-three/drei';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import styled from 'styled-components';
import * as THREE from 'three';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { Project } from '../../types';

// Styled components
const ShowcaseContainer = styled.section`
  min-height: 100vh;
  padding: 100px 20px;
  background: linear-gradient(135deg, #000814 0%, #001d3d 50%, #000814 100%);
  position: relative;
  overflow: hidden;

  :root.high-contrast & {
    background: #000000;
  }
`;

const SectionTitle = styled(motion.h2)`
  font-size: clamp(2.5rem, 6vw, 4rem);
  font-weight: 700;
  text-align: center;
  margin-bottom: 3rem;
  background: linear-gradient(135deg, #007AFF, #FF3B30, #34C759);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradientShift 3s ease-in-out infinite;

  :root.high-contrast & {
    -webkit-text-fill-color: #ffff00;
    color: #ffff00;
  }
`;

const ProjectGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const ProjectCard = styled(motion.div)<{ featured?: boolean }>`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 2px solid ${props => props.featured ? '#007AFF' : 'rgba(255, 255, 255, 0.1)'};
  border-radius: 24px;
  padding: 2rem;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: ${props => props.featured ? '600px' : '400px'};

  &:hover {
    transform: translateY(-8px) scale(1.02);
    border-color: #007AFF;
    box-shadow: 0 20px 40px rgba(0, 122, 255, 0.3);
  }

  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 4px;
  }

  /* Magnetic effect */
  &:before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(135deg, #007AFF, #FF3B30, #34C759);
    border-radius: 26px;
    z-index: -1;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover:before {
    opacity: ${props => props.featured ? 0.3 : 0.1};
  }

  :root.high-contrast & {
    background: rgba(255, 255, 255, 0.1);
    border-color: #ffffff;

    &:hover {
      border-color: #ffff00;
      box-shadow: 0 0 20px rgba(255, 255, 0, 0.5);
    }
  }
`;

const ProjectVisual = styled.div`
  height: 200px;
  margin-bottom: 1.5rem;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  background: rgba(0, 0, 0, 0.3);
`;

const ProjectTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  
  :root.high-contrast & {
    color: #ffffff;
    font-weight: 700;
  }
`;

const ProjectDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-bottom: 1.5rem;
  font-size: calc(1rem * var(--font-scale, 1));

  :root.high-contrast & {
    color: #ffffff;
  }
`;

const TechStack = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
`;

const TechChip = styled.span`
  background: rgba(0, 122, 255, 0.2);
  color: #007AFF;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  border: 1px solid rgba(0, 122, 255, 0.3);

  :root.high-contrast & {
    background: #000000;
    color: #ffff00;
    border-color: #ffff00;
  }
`;

const ProjectActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: auto;
`;

const ActionButton = styled(motion.button)<{ variant: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  min-height: 44px;
  font-size: calc(0.9rem * var(--font-scale, 1));

  ${props => props.variant === 'primary' ? `
    background: linear-gradient(135deg, #007AFF, #5856D6);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(0, 122, 255, 0.4);
    }
  ` : `
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.2);
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
    }
  `}

  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }

  /* Ripple effect */
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    transition: all 0.3s ease;
  }

  &:active::after {
    width: 100px;
    height: 100px;
  }

  :root.high-contrast & {
    ${props => props.variant === 'primary' ? `
      background: #ffff00;
      color: #000000;
    ` : `
      background: #000000;
      color: #ffffff;
      border-color: #ffffff;
    `}
  }
`;

const ExpandedModal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(20px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const ModalContent = styled(motion.div)`
  background: rgba(10, 10, 15, 0.95);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 3rem;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;

  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
  }
`;

const CloseButton = styled(motion.button)`
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 44px;
  height: 44px;
  border: none;
  background: rgba(255, 59, 48, 0.2);
  color: #FF3B30;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;

  &:hover {
    background: rgba(255, 59, 48, 0.3);
    transform: scale(1.1);
  }

  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
  }
`;

// 3D Components
const DollhouseModel: React.FC<{ exploded: boolean; reduceMotion: boolean }> = ({ exploded, reduceMotion }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current && !reduceMotion) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const positions: [number, number, number][] = exploded ? [
    [-3, 2, 0], [0, 2, 0], [3, 2, 0],
    [-3, 0, 0], [0, 0, 0], [3, 0, 0],
    [-3, -2, 0], [0, -2, 0], [3, -2, 0]
  ] : [
    [0, 0.5, 0], [0, 0.5, -0.5], [0, 0.5, -1],
    [0, 0, 0], [0, 0, -0.5], [0, 0, -1],
    [0, -0.5, 0], [0, -0.5, -0.5], [0, -0.5, -1]
  ];

  const colors = ['#FF3B30', '#FF9500', '#FFCC02', '#34C759', '#007AFF', '#5856D6', '#FF2D92', '#8E8E93', '#FFFFFF'];

  return (
    <group ref={groupRef}>
      {positions.map((pos, index) => (
        <Box
          key={index}
          position={pos}
          args={[0.8, 0.8, 0.1]}
          material-color={colors[index]}
          material-transparent
          material-opacity={0.8}
        >
          <Text
            position={[0, 0, 0.1]}
            fontSize={0.1}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            Panel {index + 1}
          </Text>
        </Box>
      ))}
    </group>
  );
};

const GroceryAnimation: React.FC<{ reduceMotion: boolean }> = ({ reduceMotion }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current && !reduceMotion) {
      // Floating animation
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  const groceryItems = [
    { emoji: '🍎', position: [-1, 1, 0] as [number, number, number], category: 'Fruits' },
    { emoji: '🥛', position: [0, 1, 0] as [number, number, number], category: 'Dairy' },
    { emoji: '🥖', position: [1, 1, 0] as [number, number, number], category: 'Bakery' },
    { emoji: '🥕', position: [-1, -1, 0] as [number, number, number], category: 'Vegetables' },
    { emoji: '🥩', position: [0, -1, 0] as [number, number, number], category: 'Meat' },
    { emoji: '🧀', position: [1, -1, 0] as [number, number, number], category: 'Dairy' },
  ];

  return (
    <group ref={groupRef}>
      {groceryItems.map((item, index) => (
        <Text
          key={index}
          position={item.position}
          fontSize={0.5}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {item.emoji}
        </Text>
      ))}
    </group>
  );
};

// Sample project data
const projectsData: Project[] = [
  {
    id: 'dollhouse-app',
    title: 'Dollhouse Design App',
    description: '3D dollhouse modeling and laser-cutting preparation application with real-time visualization.',
    longDescription: 'Interactive 3D dollhouse design application that allows users to create detailed dollhouse models and prepare them for laser cutting. Features include 3D modeling, material calculation, and cutting pattern generation.',
    technologies: ['Three.js', 'React', 'JavaScript', 'WebGL', '3D Modeling'],
    imageUrl: '/images/dollhouse-app.jpg',
    videoUrl: '/videos/dollhouse-demo.mp4',
    demoUrl: 'https://dollhouse-design.dwaynecon.me',
    githubUrl: 'https://github.com/dwayneconcepcion/dollhouse-app',
    category: 'fullstack',
    featured: true,
    completionYear: 2024,
    impact: 'Streamlined dollhouse design process',
    accessibilityScore: 85
  },
  {
    id: 'grocery-app',
    title: 'Grocery Planning System',
    description: 'Smart grocery and meal planning application with inventory management and recipe suggestions.',
    longDescription: 'Comprehensive grocery planning system that helps users manage meal planning, shopping lists, and inventory. Features recipe suggestions based on available ingredients and dietary preferences.',
    technologies: ['React', 'Node.js', 'JavaScript', 'Database Management'],
    imageUrl: '/images/grocery-app.jpg',
    demoUrl: 'https://grocery-planner.dwaynecon.me',
    githubUrl: 'https://github.com/dwayneconcepcion/grocery-app',
    category: 'fullstack',
    featured: true,
    completionYear: 2024,
    impact: 'Simplified meal planning and grocery shopping',
    accessibilityScore: 88
  },
  {
    id: 'cat-trap-monitor',
    title: 'Cat Trap Monitor',
    description: 'IoT monitoring system for humane cat traps with real-time notifications and data tracking.',
    longDescription: 'Smart monitoring system designed to track cat traps for TNR (Trap-Neuter-Return) programs. Features real-time notifications, GPS tracking, and data analytics to improve trap efficiency and animal welfare.',
    technologies: ['IoT', 'Sensors', 'JavaScript', 'Data Analytics', 'Real-time Systems'],
    imageUrl: '/images/cat-monitor.jpg',
    demoUrl: 'https://cat-monitor.dwaynecon.me',
    githubUrl: 'https://github.com/dwayneconcepcion/cat-trap-monitor',
    category: 'fullstack',
    featured: true,
    completionYear: 2024,
    impact: 'Improved trap monitoring efficiency by 80%',
    accessibilityScore: 80
  },
  {
    id: 'tinytrace',
    title: 'TinyTrace SVG Optimizer',
    description: 'Advanced SVG optimization tool specifically designed for laser cutting applications.',
    longDescription: 'Specialized tool that optimizes SVG files for laser cutting by reducing path complexity while maintaining precision. Uses advanced geometric algorithms to minimize cutting time and material waste.',
    technologies: ['Python', 'NumPy', 'Geometric Algorithms', 'SVG Processing'],
    imageUrl: '/images/tinytrace.jpg',
    demoUrl: 'https://tinytrace.dwaynecon.me',
    githubUrl: 'https://github.com/dwayneconcepcion/tinytrace-redesign',
    category: 'fullstack',
    featured: false,
    completionYear: 2024,
    impact: 'Reduced laser cutting time by 60%',
    accessibilityScore: 85
  }
];

export const ProjectsShowcase: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [explodedDollhouse, setExplodedDollhouse] = useState(false);
  const { settings, announce, playSound } = useAccessibility();
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: '-100px' });

  useEffect(() => {
    if (isInView && settings.screenReaderMode) {
      announce('Projects showcase section now visible', 'polite');
    }
  }, [isInView, settings.screenReaderMode, announce]);

  const handleProjectClick = useCallback((project: Project) => {
    setSelectedProject(project);
    announce(`Opening ${project.title} details`, 'assertive');
    playSound('interaction');
    
    // Focus management for accessibility
    setTimeout(() => {
      const modalContent = document.querySelector('[role="dialog"]') as HTMLElement;
      if (modalContent) {
        modalContent.focus();
      }
    }, 100);
  }, [announce, playSound]);

  const handleCloseModal = useCallback(() => {
    const previousProject = selectedProject;
    setSelectedProject(null);
    
    if (previousProject) {
      announce(`Closed ${previousProject.title} details`, 'polite');
      playSound('navigation');
      
      // Return focus to the project card
      setTimeout(() => {
        const projectCard = document.querySelector(`[data-project-id="${previousProject.id}"]`) as HTMLElement;
        if (projectCard) {
          projectCard.focus();
        }
      }, 100);
    }
  }, [selectedProject, announce, playSound]);

  const handleDemoClick = useCallback((project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (project.id === 'dollhouse-app') {
      setExplodedDollhouse(prev => !prev);
      announce(explodedDollhouse ? 'Dollhouse model reassembled' : 'Dollhouse model exploded into panels', 'polite');
    }
    
    playSound('success');
  }, [explodedDollhouse, announce, playSound]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: settings.reduceMotion ? 0.01 : 0.8,
        staggerChildren: settings.reduceMotion ? 0 : 0.2
      }
    }
  } as const;

  const cardVariants = {
    hidden: { y: 100, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: settings.reduceMotion ? 0.01 : 0.6,
        ease: 'easeOut' as const
      }
    }
  } as const;

  return (
    <ShowcaseContainer ref={containerRef} id="projects" role="main" aria-label="Projects showcase">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        <SectionTitle>Featured Projects</SectionTitle>
        
        <ProjectGrid>
          {projectsData.map((project) => (
            <ProjectCard
              key={project.id}
              data-project-id={project.id}
              featured={project.featured}
              variants={cardVariants}
              onClick={() => handleProjectClick(project)}
              tabIndex={0}
              role="button"
              aria-label={`View details for ${project.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleProjectClick(project);
                }
              }}
              whileHover={{ 
                scale: settings.reduceMotion ? 1 : 1.02,
                y: settings.reduceMotion ? 0 : -8 
              }}
            >
              <ProjectVisual>
                {project.id === 'dollhouse-app' && (
                  <Canvas>
                    <ambientLight intensity={0.6} />
                    <pointLight position={[10, 10, 10]} />
                    <DollhouseModel exploded={explodedDollhouse} reduceMotion={settings.reduceMotion} />
                    <OrbitControls 
                      enableZoom={false} 
                      enablePan={false} 
                      autoRotate={!settings.reduceMotion}
                      autoRotateSpeed={2}
                    />
                  </Canvas>
                )}
                
                {project.id === 'grocery-app' && (
                  <Canvas>
                    <ambientLight intensity={0.8} />
                    <GroceryAnimation reduceMotion={settings.reduceMotion} />
                  </Canvas>
                )}
                
                {project.id === 'cat-trap-monitor' && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    fontSize: '4rem',
                    color: '#34C759'
                  }}>
                    🐱📡
                  </div>
                )}
                
                {project.id === 'tinytrace' && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    fontSize: '4rem',
                    color: '#FF9500'
                  }}>
                    ⚡✂️
                  </div>
                )}
              </ProjectVisual>

              <ProjectTitle>{project.title}</ProjectTitle>
              <ProjectDescription>{project.description}</ProjectDescription>

              <TechStack>
                {project.technologies.map((tech) => (
                  <TechChip key={tech}>{tech}</TechChip>
                ))}
              </TechStack>

              {project.accessibilityScore && (
                <div style={{ marginBottom: '1rem', color: 'rgba(255, 255, 255, 0.8)' }}>
                  <span style={{ fontSize: '0.875rem' }}>
                    Accessibility Score: {project.accessibilityScore}%
                  </span>
                </div>
              )}

              <ProjectActions>
                <ActionButton
                  variant="primary"
                  onClick={(e) => handleDemoClick(project, e)}
                  whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
                  whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
                  aria-label={`Try demo for ${project.title}`}
                >
                  {project.id === 'dollhouse-app' && explodedDollhouse ? 'Reassemble' : 'Try Demo'}
                </ActionButton>
                
                <ActionButton
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProjectClick(project);
                  }}
                  whileHover={{ scale: settings.reduceMotion ? 1 : 1.05 }}
                  whileTap={{ scale: settings.reduceMotion ? 1 : 0.98 }}
                  aria-label={`View details for ${project.title}`}
                >
                  View Details
                </ActionButton>
              </ProjectActions>
            </ProjectCard>
          ))}
        </ProjectGrid>
      </motion.div>

      {/* Expanded Project Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ExpandedModal
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
          >
            <ModalContent
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: settings.reduceMotion ? 0.01 : 0.3 }}
              tabIndex={-1}
            >
              <CloseButton
                onClick={handleCloseModal}
                aria-label="Close project details"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                ✕
              </CloseButton>

              <ProjectTitle id="modal-title">{selectedProject.title}</ProjectTitle>
              
              <div id="modal-description" style={{ marginBottom: '2rem' }}>
                <ProjectDescription>{selectedProject.longDescription}</ProjectDescription>
                
                {selectedProject.impact && (
                  <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(52, 199, 89, 0.1)', borderRadius: '12px', border: '1px solid rgba(52, 199, 89, 0.3)' }}>
                    <strong style={{ color: '#34C759' }}>Impact: </strong>
                    <span style={{ color: 'white' }}>{selectedProject.impact}</span>
                  </div>
                )}
              </div>

              <TechStack>
                {selectedProject.technologies.map((tech) => (
                  <TechChip key={tech}>{tech}</TechChip>
                ))}
              </TechStack>

              {selectedProject.videoUrl && (
                <div style={{ marginTop: '2rem' }}>
                  <video
                    src={selectedProject.videoUrl}
                    controls
                    style={{
                      width: '100%',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0, 0, 0, 0.5)'
                    }}
                    aria-describedby="video-description"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div id="video-description" style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.7)', marginTop: '0.5rem' }}>
                    Demo video for {selectedProject.title}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '2rem', fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                Press Escape or click outside to close
              </div>
            </ModalContent>
          </ExpandedModal>
        )}
      </AnimatePresence>
    </ShowcaseContainer>
  );
};