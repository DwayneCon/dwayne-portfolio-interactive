// Core types for the magical portfolio
export interface AccessibilitySettings {
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  reduceMotion: boolean;
  screenReaderMode: boolean;
  keyboardNavigation: boolean;
  voiceCommands: boolean;
  audioFeedback: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  demoUrl?: string;
  githubUrl?: string;
  imageUrl: string;
  videoUrl?: string;
  category: 'frontend' | 'fullstack' | 'ai' | 'accessibility';
  featured: boolean;
  completionYear: number;
  impact?: string;
  accessibilityScore?: number;
}

export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: 'frontend' | 'backend' | 'ai' | 'accessibility' | 'design';
  yearsExperience: number;
  projects: string[]; // Project IDs
  color: string;
  icon: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
  skills: string[];
  impact?: string;
  accessibilityWork?: boolean;
}

export interface AnimationSettings {
  duration: number;
  easing: string;
  staggerChildren?: number;
  type?: 'spring' | 'tween';
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  success: string;
  warning: string;
  error: string;
  appleBlue: string;
  appleRed: string;
  appleGreen: string;
  applePurple: string;
  appleOrange: string;
}

export interface AudioSettings {
  enabled: boolean;
  volume: number;
  soundEffects: boolean;
  backgroundMusic: boolean;
  voiceAnnouncements: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  loadTime: number;
  interactionDelay: number;
  accessibilityScore: number;
}

// Voice command types
export interface VoiceCommand {
  phrase: string;
  action: () => void;
  description: string;
  category: 'navigation' | 'accessibility' | 'interaction';
}

// Three.js related types
export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface ParticleSystem {
  count: number;
  position: Vector3D;
  velocity: Vector3D;
  color: string;
  size: number;
  life: number;
}