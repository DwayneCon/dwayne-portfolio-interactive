/**
 * Skills Visualization - Interactive 3D skill constellation
 * 
 * This component creates an immersive 3D visualization where skills
 * are represented as glowing orbs that connect with animated lines
 * when hovered. Proficiency levels are shown as orbiting particles.
 */

import React, { useRef, useState, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, Float, Sphere, Line, Trail, useTexture } from '@react-three/drei';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import * as THREE from 'three';
import { useAccessibility } from '../../contexts/AccessibilityContext';
import { Skill } from '../../types';

const SkillsContainer = styled(motion.section)`
  min-height: 100vh;
  background: linear-gradient(135deg, #000000 0%, #1a1a2e 50%, #16213e 100%);
  position: relative;
  padding: 2rem 0;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 50% 50%, rgba(0, 122, 255, 0.1) 0%, transparent 70%);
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

const SectionTitle = styled(motion.h2)`
  font-size: calc(3rem * var(--font-scale));
  font-weight: 700;
  text-align: center;
  margin-bottom: 3rem;
  background: linear-gradient(45deg, #007AFF, #34C759, #FF3B30);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const VisualizationWrapper = styled(motion.div)`
  height: 80vh;
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
`;

const SkillInfo = styled(motion.div)<{ visible: boolean }>`
  position: absolute;
  top: 2rem;
  left: 2rem;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  min-width: 300px;
  z-index: 10;
  pointer-events: none;
  opacity: ${props => props.visible ? 1 : 0};
  transform: translateY(${props => props.visible ? 0 : -10}px);
  transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);
`;

const SkillName = styled.h3`
  font-size: calc(1.5rem * var(--font-scale));
  color: #007AFF;
  margin: 0 0 0.5rem 0;
`;

const SkillDetails = styled.div`
  color: #ffffff;
  font-size: calc(0.9rem * var(--font-scale));
  line-height: 1.4;

  .category {
    color: #34C759;
    font-weight: 500;
    margin-bottom: 0.5rem;
  }

  .experience {
    color: #FF9500;
    margin-bottom: 0.5rem;
  }

  .projects {
    color: #AF52DE;
    font-size: calc(0.8rem * var(--font-scale));
  }
`;

const AccessibilityControls = styled.div`
  position: absolute;
  bottom: 2rem;
  right: 2rem;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  padding: 1rem;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10;

  button {
    background: rgba(0, 122, 255, 0.2);
    border: 1px solid #007AFF;
    color: #007AFF;
    padding: 0.5rem 1rem;
    border-radius: 6px;
    margin: 0.25rem;
    cursor: pointer;
    font-size: calc(0.8rem * var(--font-scale));
    transition: all 0.2s ease;

    &:hover, &:focus {
      background: rgba(0, 122, 255, 0.3);
      transform: translateY(-1px);
    }

    &.active {
      background: #007AFF;
      color: white;
    }
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #007AFF;
  font-size: calc(1.2rem * var(--font-scale));
`;

// Sample skills data
const skillsData: Skill[] = [
  {
    id: 'react',
    name: 'React',
    level: 'expert',
    category: 'frontend',
    yearsExperience: 5,
    projects: ['aritrova', 'grocery-ai'],
    color: '#61DAFB',
    icon: '⚛️'
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    level: 'expert',
    category: 'frontend',
    yearsExperience: 4,
    projects: ['aritrova', 'tinytrace'],
    color: '#3178C6',
    icon: '📘'
  },
  {
    id: 'node',
    name: 'Node.js',
    level: 'advanced',
    category: 'backend',
    yearsExperience: 4,
    projects: ['aritrova', 'grocery-ai'],
    color: '#339933',
    icon: '🟢'
  },
  {
    id: 'python',
    name: 'Python',
    level: 'advanced',
    category: 'ai',
    yearsExperience: 6,
    projects: ['grocery-ai', 'accessibility-finder'],
    color: '#3776AB',
    icon: '🐍'
  },
  {
    id: 'accessibility',
    name: 'Web Accessibility',
    level: 'expert',
    category: 'accessibility',
    yearsExperience: 3,
    projects: ['aritrova', 'accessibility-finder'],
    color: '#FF6B6B',
    icon: '♿'
  },
  {
    id: 'threejs',
    name: 'Three.js',
    level: 'advanced',
    category: 'frontend',
    yearsExperience: 2,
    projects: ['portfolio'],
    color: '#049EF4',
    icon: '🎮'
  },
  {
    id: 'ai',
    name: 'Machine Learning',
    level: 'intermediate',
    category: 'ai',
    yearsExperience: 3,
    projects: ['grocery-ai'],
    color: '#FF6B35',
    icon: '🤖'
  },
  {
    id: 'design',
    name: 'UI/UX Design',
    level: 'advanced',
    category: 'design',
    yearsExperience: 4,
    projects: ['aritrova', 'portfolio'],
    color: '#FF3B30',
    icon: '🎨'
  }
];

// Individual skill orb component
const SkillOrb: React.FC<{
  skill: Skill;
  position: [number, number, number];
  onHover: (skill: Skill | null) => void;
  isConnected: boolean;
  selectedCategory: string | null;
}> = ({ skill, position, onHover, isConnected, selectedCategory }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { settings, announce, playSound } = useAccessibility();
  const [hovered, setHovered] = useState(false);
  
  // Animate based on proficiency level
  const orbSize = useMemo(() => {
    const sizeMap = {
      'beginner': 0.5,
      'intermediate': 0.7,
      'advanced': 0.9,
      'expert': 1.2
    };
    return sizeMap[skill.level];
  }, [skill.level]);

  // Animate the orb
  useFrame((state) => {
    if (meshRef.current && !settings.reduceMotion) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x += 0.005;
      
      // Gentle floating motion
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
      
      // Glow effect when hovered or connected
      const scale = (hovered || isConnected) ? 1.2 : 1;
      meshRef.current.scale.setScalar(scale);
    }
  });

  const handlePointerOver = () => {
    if (!hovered) {
      setHovered(true);
      onHover(skill);
      announce(`Hovering over ${skill.name} skill. ${skill.level} level with ${skill.yearsExperience} years experience.`, 'polite');
      playSound('navigation', 0.3);
    }
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHover(null);
  };

  // Filter by category
  const isVisible = !selectedCategory || skill.category === selectedCategory;
  const opacity = isVisible ? (isConnected ? 1.0 : 0.8) : 0.3;

  return (
    <Float
      speed={settings.reduceMotion ? 0 : 2}
      rotationIntensity={settings.reduceMotion ? 0 : 0.5}
      floatIntensity={settings.reduceMotion ? 0 : 0.5}
    >
      <mesh
        ref={meshRef}
        position={position}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        scale={orbSize}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={isConnected ? 0.4 : 0.2}
          transparent
          opacity={opacity}
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>
      
      {/* Skill label */}
      <Text
        position={[position[0], position[1] - 2, position[2]]}
        fontSize={0.5}
        color={isConnected ? '#ffffff' : '#cccccc'}
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        {skill.name}
      </Text>

      {/* Orbiting particles for proficiency level */}
      {!settings.reduceMotion && ['advanced', 'expert'].includes(skill.level) && (
        <OrbitingParticles
          center={position}
          count={skill.level === 'expert' ? 8 : 4}
          radius={2}
          color={skill.color}
        />
      )}
    </Float>
  );
};

// Orbiting particles component
const OrbitingParticles: React.FC<{
  center: [number, number, number];
  count: number;
  radius: number;
  color: string;
}> = ({ center, count, radius, color }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.02;
      groupRef.current.rotation.x += 0.01;
    }
  });

  return (
    <group ref={groupRef} position={center}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        return (
          <mesh key={i} position={[x, 0, z]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
};

// Connection lines between skills
const SkillConnections: React.FC<{
  skills: Skill[];
  positions: [number, number, number][];
  hoveredSkill: Skill | null;
}> = ({ skills, positions, hoveredSkill }) => {
  const { settings } = useAccessibility();
  
  if (!hoveredSkill || settings.reduceMotion) return null;

  const connections: Array<{ start: [number, number, number]; end: [number, number, number]; strength: number }> = [];
  
  skills.forEach((skill, i) => {
    if (skill.id === hoveredSkill.id) return;
    
    // Connect skills that share projects or categories
    const sharedProjects = skill.projects.filter(p => hoveredSkill.projects.includes(p)).length;
    const sameCategory = skill.category === hoveredSkill.category;
    
    if (sharedProjects > 0 || sameCategory) {
      const hoveredIndex = skills.findIndex(s => s.id === hoveredSkill.id);
      connections.push({
        start: positions[hoveredIndex],
        end: positions[i],
        strength: sharedProjects > 0 ? sharedProjects : 0.3
      });
    }
  });

  return (
    <>
      {connections.map((connection, i) => (
        <Line
          key={i}
          points={[connection.start, connection.end]}
          color="#007AFF"
          lineWidth={2}
          transparent
          opacity={0.6 * connection.strength}
        />
      ))}
    </>
  );
};

// Main 3D scene component
const SkillsScene: React.FC<{
  onSkillHover: (skill: Skill | null) => void;
  selectedCategory: string | null;
  reduceMotion: boolean;
}> = ({ onSkillHover, selectedCategory, reduceMotion }) => {
  const { camera } = useThree();
  const [hoveredSkill, setHoveredSkill] = useState<Skill | null>(null);
  
  // Position skills in a 3D constellation
  const skillPositions = useMemo(() => {
    return skillsData.map((_, i) => {
      const angle = (i / skillsData.length) * Math.PI * 2;
      const radius = 8;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 4;
      return [x, y, z] as [number, number, number];
    });
  }, []);

  // Auto-rotate camera if motion is enabled
  useFrame((state) => {
    if (!reduceMotion && !hoveredSkill) {
      camera.position.x = Math.cos(state.clock.elapsedTime * 0.1) * 20;
      camera.position.z = Math.sin(state.clock.elapsedTime * 0.1) * 20;
      camera.lookAt(0, 0, 0);
    }
  });

  const handleSkillHover = (skill: Skill | null) => {
    setHoveredSkill(skill);
    onSkillHover(skill);
  };

  return (
    <>
      {/* Ambient lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />
      <pointLight position={[-10, -10, -10]} intensity={0.3} color="#007AFF" />
      
      {/* Skills orbs */}
      {skillsData.map((skill, i) => (
        <SkillOrb
          key={skill.id}
          skill={skill}
          position={skillPositions[i]}
          onHover={handleSkillHover}
          isConnected={hoveredSkill !== null && (
            hoveredSkill.id === skill.id ||
            skill.projects.some(p => hoveredSkill.projects.includes(p)) ||
            skill.category === hoveredSkill.category
          )}
          selectedCategory={selectedCategory}
        />
      ))}
      
      {/* Connection lines */}
      <SkillConnections
        skills={skillsData}
        positions={skillPositions}
        hoveredSkill={hoveredSkill}
      />
    </>
  );
};

// Main component
export const SkillsVisualization: React.FC = () => {
  const { settings, announce } = useAccessibility();
  const [hoveredSkill, setHoveredSkill] = useState<Skill | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const categories = ['frontend', 'backend', 'ai', 'accessibility', 'design'];

  const handleCategoryFilter = (category: string | null) => {
    setSelectedCategory(category);
    announce(
      category 
        ? `Filtered skills to show ${category} category`
        : 'Showing all skills categories',
      'polite'
    );
  };

  const resetView = () => {
    setSelectedCategory(null);
    setHoveredSkill(null);
    announce('View reset to show all skills', 'polite');
  };

  return (
    <SkillsContainer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: settings.reduceMotion ? 0.01 : 1 }}
      viewport={{ once: true }}
      aria-label="Interactive Skills Visualization"
      role="region"
    >
      <ContentWrapper>
        <SectionTitle
          initial={{ y: -50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 0.6 }}
          viewport={{ once: true }}
        >
          Skills Constellation
        </SectionTitle>

        <VisualizationWrapper
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: settings.reduceMotion ? 0.01 : 0.8 }}
          viewport={{ once: true }}
        >
          <Suspense fallback={<LoadingSpinner>Loading 3D Skills...</LoadingSpinner>}>
            <Canvas
              camera={{ position: [0, 5, 15], fov: 60 }}
              dpr={[1, 2]}
              aria-label="3D Skills Visualization Canvas"
            >
              <SkillsScene
                onSkillHover={setHoveredSkill}
                selectedCategory={selectedCategory}
                reduceMotion={settings.reduceMotion}
              />
            </Canvas>
          </Suspense>

          {/* Skill information panel */}
          <SkillInfo visible={hoveredSkill !== null}>
            {hoveredSkill && (
              <>
                <SkillName>{hoveredSkill.name} {hoveredSkill.icon}</SkillName>
                <SkillDetails>
                  <div className="category">Category: {hoveredSkill.category}</div>
                  <div className="experience">Experience: {hoveredSkill.yearsExperience} years ({hoveredSkill.level})</div>
                  <div className="projects">Used in {hoveredSkill.projects.length} projects</div>
                </SkillDetails>
              </>
            )}
          </SkillInfo>

          {/* Accessibility controls */}
          <AccessibilityControls>
            <button
              onClick={resetView}
              className={selectedCategory === null ? 'active' : ''}
              aria-label="Show all skills categories"
            >
              All
            </button>
            {categories.map(category => (
              <button
                key={category}
                onClick={() => handleCategoryFilter(category)}
                className={selectedCategory === category ? 'active' : ''}
                aria-label={`Filter to ${category} skills`}
              >
                {category}
              </button>
            ))}
          </AccessibilityControls>
        </VisualizationWrapper>
      </ContentWrapper>

      {/* Screen reader description */}
      <div className="sr-only" aria-live="polite">
        This is an interactive 3D visualization of technical skills represented as glowing orbs.
        Each orb's size indicates proficiency level, and connections appear between related skills when hovered.
        Use the category filters to focus on specific skill areas.
        {hoveredSkill && `Currently highlighting: ${hoveredSkill.name} - ${hoveredSkill.level} level`}
      </div>
    </SkillsContainer>
  );
};