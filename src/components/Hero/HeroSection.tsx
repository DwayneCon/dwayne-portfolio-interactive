/**
 * Hero Section - The magical entrance to the portfolio
 * 
 * Features:
 * - Animated typing text with glitch effects
 * - 3D rotating skill cube using Three.js
 * - Floating accessibility icons that orbit around the name
 * - Particle system that reacts to mouse movement
 * - Smooth scroll indicator with pulse animation
 * - Full keyboard navigation and screen reader support
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import styled from 'styled-components';
import * as THREE from 'three';
import { useAccessibility } from '../../contexts/AccessibilityContext';

// Styled components
const HeroContainer = styled.section`
  height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at center, #001122 0%, #000000 100%);
  overflow: hidden;
  
  /* Accessibility: Focus management */
  &:focus-within {
    outline: none;
  }

  /* Ensure proper contrast in high contrast mode */
  :root.high-contrast & {
    background: #000000;
  }

  /* Reduced motion support */
  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`;

const ContentWrapper = styled(motion.div)`
  text-align: center;
  z-index: 2;
  position: relative;
  max-width: 1200px;
  padding: 0 20px;

  /* Ensure content is readable at all font sizes */
  font-size: calc(1rem * var(--font-scale, 1));
`;

const MainTitle = styled(motion.h1)`
  font-size: clamp(3rem, 8vw, 6rem);
  font-weight: 700;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #007AFF, #5856D6, #007AFF);
  background-size: 200% 200%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradientShift 4s ease-in-out infinite;
  position: relative;
  
  /* Fallback for browsers that don't support background-clip */
  @supports not (-webkit-background-clip: text) {
    color: #007AFF;
  }

  /* High contrast mode fallback */
  :root.high-contrast & {
    -webkit-text-fill-color: #ffff00;
    color: #ffff00;
  }

  @keyframes gradientShift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
`;

const SubTitle = styled(motion.div)`
  font-size: clamp(1.2rem, 4vw, 2rem);
  font-weight: 400;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 2rem;
  position: relative;
  min-height: 2.5rem;

  :root.high-contrast & {
    color: #ffffff;
    font-weight: 600;
  }
`;

const FloatingCube = styled.div`
  position: absolute;
  top: 50%;
  right: 10%;
  width: 300px;
  height: 300px;
  transform: translateY(-50%);

  @media (max-width: 768px) {
    position: static;
    width: 200px;
    height: 200px;
    margin: 2rem auto;
    transform: none;
  }
`;

const AccessibilityOrbit = styled(motion.div)`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 400px;
  height: 400px;
  transform: translate(-50%, -50%);
  pointer-events: none;

  @media (max-width: 768px) {
    width: 300px;
    height: 300px;
  }
`;

const OrbitingIcon = styled(motion.div)<{ angle: number; radius: number }>`
  position: absolute;
  width: 40px;
  height: 40px;
  background: rgba(0, 122, 255, 0.2);
  border: 2px solid #007AFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #007AFF;
  top: 50%;
  left: 50%;
  transform-origin: 0 0;

  /* Accessibility: Make icons focusable and provide context */
  &[tabindex="0"] {
    cursor: pointer;
    
    &:focus-visible {
      outline: 3px solid var(--accent-color);
      outline-offset: 2px;
      transform: scale(1.2);
    }

    &:hover {
      background: rgba(0, 122, 255, 0.3);
      transform: scale(1.1);
    }
  }

  :root.high-contrast & {
    background: #000000;
    border-color: #ffff00;
    color: #ffff00;
  }
`;

const ScrollIndicator = styled(motion.div)`
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  
  &:focus-visible {
    outline: 3px solid var(--accent-color);
    outline-offset: 2px;
    border-radius: 8px;
  }

  &:hover {
    color: #007AFF;
  }

  span {
    font-size: 14px;
    margin-bottom: 8px;
  }

  .arrow {
    width: 24px;
    height: 24px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: rotate(45deg);
    animation: bounce 2s infinite;
  }

  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: rotate(45deg) translateY(0);
    }
    40% {
      transform: rotate(45deg) translateY(-10px);
    }
    60% {
      transform: rotate(45deg) translateY(-5px);
    }
  }

  /* Disable animation if user prefers reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .arrow {
      animation: none;
    }
  }
`;

// 3D Skill Cube Component
const SkillCube: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { settings } = useAccessibility();

  const skills = [
    'React',
    'TypeScript', 
    'Three.js',
    'Node.js',
    'Accessibility',
    'UI/UX'
  ];

  useFrame((state) => {
    if (meshRef.current && !settings.reduceMotion) {
      // Smooth rotation based on time
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.z = Math.cos(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial 
        color="#007AFF" 
        transparent 
        opacity={0.8}
        emissive="#001a33"
        emissiveIntensity={0.5}
      />
      {skills.map((skill, index) => (
        <Text
          key={skill}
          position={[
            index < 2 ? (index === 0 ? 1.1 : -1.1) : 0,
            index >= 2 && index < 4 ? (index === 2 ? 1.1 : -1.1) : 0,
            index >= 4 ? (index === 4 ? 1.1 : -1.1) : 0
          ]}
          rotation={[
            index >= 2 && index < 4 ? Math.PI / 2 : 0,
            index < 2 ? (index === 1 ? Math.PI : 0) : 0,
            index >= 4 ? (index === 5 ? Math.PI : 0) : 0
          ]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
          font="/fonts/inter-bold.woff"
        >
          {skill}
        </Text>
      ))}
    </mesh>
  );
};

// Particle system component
const ParticleSystem: React.FC = () => {
  const { settings } = useAccessibility();
  const particlesRef = useRef<THREE.Points>(null);
  const mousePosition = useMotionValue({ x: 0, y: 0 });

  const particleCount = settings.reduceMotion ? 50 : 200;
  
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return pos;
  }, [particleCount]);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mousePosition.set({
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -(event.clientY / window.innerHeight) * 2 + 1
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mousePosition]);

  useFrame((state) => {
    if (particlesRef.current && !settings.reduceMotion) {
      const time = state.clock.elapsedTime;
      const mouse = mousePosition.get();
      
      const positionArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        // Subtle floating motion
        positionArray[i3 + 1] += Math.sin(time + i) * 0.001;
        
        // React to mouse movement
        const distance = Math.sqrt(
          Math.pow(positionArray[i3] - mouse.x * 5, 2) +
          Math.pow(positionArray[i3 + 1] - mouse.y * 5, 2)
        );
        
        if (distance < 2) {
          positionArray[i3] += (mouse.x * 5 - positionArray[i3]) * 0.02;
          positionArray[i3 + 1] += (mouse.y * 5 - positionArray[i3 + 1]) * 0.02;
        }
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={particleCount}
          array={positions}
          itemSize={3}
          usage={THREE.StaticDrawUsage}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#007AFF"
        sizeAttenuation={true}
        transparent={true}
        opacity={0.6}
      />
    </points>
  );
};

// Typing animation hook
const useTypewriter = (texts: string[], speed: number = 100) => {
  const [displayText, setDisplayText] = useState('');
  const indexRef = useRef(0);
  const charIndexRef = useRef(0);
  const isDeletingRef = useRef(false);
  const { settings } = useAccessibility();

  useEffect(() => {
    if (!texts.length) return;
    
    if (settings.reduceMotion) {
      setDisplayText(texts[0]);
      return;
    }

    let timeoutId: NodeJS.Timeout;

    const animate = () => {
      const currentText = texts[indexRef.current];
      
      if (!isDeletingRef.current) {
        // Typing forward
        if (charIndexRef.current <= currentText.length) {
          setDisplayText(currentText.slice(0, charIndexRef.current));
          charIndexRef.current++;
          timeoutId = setTimeout(animate, speed);
        } else {
          // Pause then start deleting
          timeoutId = setTimeout(() => {
            isDeletingRef.current = true;
            animate();
          }, 1500);
        }
      } else {
        // Deleting backward
        if (charIndexRef.current > 0) {
          charIndexRef.current--;
          setDisplayText(currentText.slice(0, charIndexRef.current));
          timeoutId = setTimeout(animate, speed / 2);
        } else {
          // Move to next text
          isDeletingRef.current = false;
          indexRef.current = (indexRef.current + 1) % texts.length;
          timeoutId = setTimeout(animate, speed);
        }
      }
    };

    // Start animation after a brief delay
    timeoutId = setTimeout(animate, 500);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [texts, speed, settings.reduceMotion]);

  return displayText;
};

export const HeroSection: React.FC = () => {
  const { settings, announce, playSound } = useAccessibility();
  const controls = useAnimation();
  
  const typedText = useTypewriter([
    'Full-Stack Developer',
    'AI/3D Innovation Specialist', 
    'Creative Problem Solver',
    'Technical Solutions Expert'
  ]);

  // Accessibility icons data
  const accessibilityIcons = [
    { icon: '♿', label: 'Accessibility', angle: 0 },
    { icon: '👁️', label: 'Visual Accessibility', angle: 60 },
    { icon: '👂', label: 'Audio Accessibility', angle: 120 },
    { icon: '⌨️', label: 'Keyboard Navigation', angle: 180 },
    { icon: '🎯', label: 'Focus Management', angle: 240 },
    { icon: '🔊', label: 'Screen Reader Support', angle: 300 }
  ];

  useEffect(() => {
    // Announce hero content to screen readers
    if (settings.screenReaderMode) {
      announce('Welcome to Dwayne Richard Concepcion\'s portfolio. Interactive hero section loaded.', 'polite');
    }

    // Start entrance animations
    controls.start('visible');
  }, [settings.screenReaderMode, announce, controls]);

  const handleScrollDown = () => {
    const nextSection = document.querySelector('#projects');
    if (nextSection) {
      nextSection.scrollIntoView({ 
        behavior: settings.reduceMotion ? 'auto' : 'smooth' 
      });
      announce('Navigated to projects section', 'polite');
      playSound('navigation');
    }
  };

  const handleIconClick = (label: string) => {
    announce(`${label} feature highlighted`, 'polite');
    playSound('interaction');
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: settings.reduceMotion ? 0.01 : 1,
        staggerChildren: settings.reduceMotion ? 0 : 0.2
      }
    }
  } as const;

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: settings.reduceMotion ? 0.01 : 0.8,
        ease: 'easeOut' as const
      }
    }
  } as const;

  return (
    <HeroContainer 
      id="hero" 
      role="banner"
      aria-label="Hero section"
    >
      {/* Background particle system */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
        <Canvas camera={{ position: [0, 0, 10] }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <ParticleSystem />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={!settings.reduceMotion} />
        </Canvas>
      </div>

      <ContentWrapper
        variants={containerVariants}
        initial="hidden"
        animate={controls}
      >
        <motion.div variants={itemVariants}>
          <MainTitle>
            Dwayne Richard Concepcion
          </MainTitle>
        </motion.div>

        <motion.div variants={itemVariants}>
          <SubTitle>
            {typedText}
            <motion.span
              style={{
                display: 'inline-block',
                width: '3px',
                height: '1.2em',
                backgroundColor: '#007AFF',
                marginLeft: '4px',
              }}
              animate={{ opacity: [1, 0] }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
            />
          </SubTitle>
        </motion.div>

        {/* 3D Skills Cube */}
        <motion.div variants={itemVariants}>
          <FloatingCube>
            <Canvas>
              <ambientLight intensity={0.6} />
              <pointLight position={[10, 10, 10]} />
              <SkillCube />
              <OrbitControls enableZoom={false} enablePan={false} autoRotate={!settings.reduceMotion} />
            </Canvas>
          </FloatingCube>
        </motion.div>

        {/* Orbiting Accessibility Icons */}
        <AccessibilityOrbit>
          {accessibilityIcons.map((item, index) => (
            <OrbitingIcon
              key={item.label}
              angle={item.angle}
              radius={150}
              tabIndex={0}
              role="button"
              aria-label={`Learn more about ${item.label}`}
              onClick={() => handleIconClick(item.label)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleIconClick(item.label);
                }
              }}
              animate={{
                x: Math.cos((item.angle * Math.PI) / 180) * 150,
                y: Math.sin((item.angle * Math.PI) / 180) * 150,
                rotate: settings.reduceMotion ? 0 : 360
              }}
              transition={{
                rotate: {
                  duration: 20,
                  repeat: Infinity,
                  ease: 'linear'
                }
              }}
            >
              {item.icon}
            </OrbitingIcon>
          ))}
        </AccessibilityOrbit>
      </ContentWrapper>

      {/* Scroll Indicator */}
      <ScrollIndicator
        onClick={handleScrollDown}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleScrollDown();
          }
        }}
        tabIndex={0}
        role="button"
        aria-label="Scroll to projects section"
        whileHover={{ y: -5 }}
        whileTap={{ y: 0 }}
      >
        <span>Scroll Down</span>
        <div className="arrow" />
      </ScrollIndicator>
    </HeroContainer>
  );
};