import type { Stone } from '@/types/game';

export const GRAVITY = 95;
export const AIR_DENSITY = 1.225;
export const DRAG_COEFFICIENT = 0.012;
export const WATER_RESTITUTION_MIN = 0.50;
export const WATER_RESTITUTION_MAX = 0.92;
export const MAGNUS_COEFFICIENT = 0.0006;
export const WATER_DENSITY = 1000;
export const BUOYANCY_COEFFICIENT = 0.4;
export const INITIAL_SPEED_MULTIPLIER = 1.8;

export const PIXELS_PER_METER = 8;
export const WATER_LINE_RATIO = 0.65;
export const SHORE_LINE_RATIO = 0.82;

export const STONES: Stone[] = [
  {
    id: 'classic',
    name: '经典扁石',
    weight: 0.15,
    flatness: 0.85,
    smoothness: 0.7,
    color: '#8B7355',
    edgeColor: '#6B5344',
    size: 18,
    description: '均衡的选择，适合初学者'
  },
  {
    id: 'limestone',
    name: '石灰岩片',
    weight: 0.12,
    flatness: 0.92,
    smoothness: 0.85,
    color: '#A0A0A0',
    edgeColor: '#707070',
    size: 20,
    description: '极扁平，弹跳之王'
  },
  {
    id: 'riverrock',
    name: '河卵石',
    weight: 0.2,
    flatness: 0.6,
    smoothness: 0.9,
    color: '#5D6D7E',
    edgeColor: '#3D4D5E',
    size: 16,
    description: '光滑圆润，飞得更远'
  },
  {
    id: 'slate',
    name: '板岩碎片',
    weight: 0.1,
    flatness: 0.95,
    smoothness: 0.6,
    color: '#4A4A4A',
    edgeColor: '#2A2A2A',
    size: 22,
    description: '最扁平的石块，旋转大师'
  },
  {
    id: 'sandstone',
    name: '砂岩片',
    weight: 0.18,
    flatness: 0.75,
    smoothness: 0.5,
    color: '#CD853F',
    edgeColor: '#A0652F',
    size: 19,
    description: '重量适中，稳定可靠'
  }
];

export const THROW_PARAMS = {
  angle: {
    min: 5,
    max: 45,
    default: 16,
    step: 1
  },
  power: {
    min: 10,
    max: 100,
    default: 75,
    step: 1
  },
  spin: {
    min: -50,
    max: 50,
    default: 40,
    step: 1
  }
};

export const SCORE_CONFIG = {
  bouncePoints: 100,
  distanceMultiplier: 2,
  heightBonus: 50,
  perfectBounceBonus: 50
};

export const ANIMATION_CONFIG = {
  rippleExpandSpeed: 120,
  rippleMaxRadius: 80,
  splashParticleCount: 12,
  splashMinVelocity: 30,
  splashMaxVelocity: 120
};

export const COLORS = {
  skyTop: '#87CEEB',
  skyBottom: '#E0F6FF',
  waterTop: '#1E88E5',
  waterBottom: '#0D47A1',
  waterHighlight: '#4FC3F7',
  sand: '#F4E4BC',
  sandDark: '#D4C49C',
  grass: '#7CB342',
  grassDark: '#558B2F',
  mountainFar: '#90A4AE',
  mountainNear: '#607D8B',
  cloud: '#FFFFFF',
  reed: '#8D6E63',
  reedTop: '#A1887F'
};
