import { ref, reactive } from 'vue';
import type { Stone, StoneState, ThrowParams, Ripple, SplashParticle } from '@/types/game';
import {
  GRAVITY,
  AIR_DENSITY,
  DRAG_COEFFICIENT,
  WATER_RESTITUTION_MIN,
  WATER_RESTITUTION_MAX,
  MAGNUS_COEFFICIENT,
  BUOYANCY_COEFFICIENT,
  PIXELS_PER_METER,
  INITIAL_SPEED_MULTIPLIER,
  ANIMATION_CONFIG
} from '@/utils/constants';

export function usePhysics() {
  const waterLineY = ref(0);
  const canvasWidth = ref(0);
  const canvasHeight = ref(0);

  const setCanvasSize = (width: number, height: number, waterRatio: number) => {
    canvasWidth.value = width;
    canvasHeight.value = height;
    waterLineY.value = height * waterRatio;
  };

  const createStoneState = (stone: Stone, params: ThrowParams, startX: number): StoneState => {
    const angleRad = (params.angle * Math.PI) / 180;
    const speed = (params.power / 100) * 100 * INITIAL_SPEED_MULTIPLIER;
    const spinFactor = params.spin / 50;

    return {
      x: startX,
      y: waterLineY.value - 50,
      vx: Math.cos(angleRad) * speed,
      vy: -Math.sin(angleRad) * speed,
      rotation: 0,
      angularVelocity: spinFactor * 15,
      isFlying: true,
      isSinking: false,
      sinkDepth: 0,
      opacity: 1
    };
  };

  const calculateDragForce = (vx: number, vy: number, stone: Stone): { fx: number; fy: number } => {
    const speed = Math.sqrt(vx * vx + vy * vy);
    if (speed < 0.1) return { fx: 0, fy: 0 };

    const dragPerMass = DRAG_COEFFICIENT * speed * (1 - stone.smoothness * 0.5) * (1 - stone.flatness * 0.3);

    return {
      fx: -(vx / speed) * dragPerMass,
      fy: -(vy / speed) * dragPerMass
    };
  };

  const calculateMagnusForce = (
    vx: number,
    vy: number,
    angularVelocity: number,
    stone: Stone
  ): { fx: number; fy: number } => {
    const speed = Math.sqrt(vx * vx + vy * vy);
    if (speed < 0.1 || Math.abs(angularVelocity) < 0.1) return { fx: 0, fy: 0 };

    const magnusPerMass = MAGNUS_COEFFICIENT * angularVelocity * speed * stone.flatness;

    return {
      fx: (vy / speed) * magnusPerMass,
      fy: -(vx / speed) * magnusPerMass
    };
  };

  const checkWaterCollision = (state: StoneState, stone: Stone): boolean => {
    const stoneBottom = state.y + stone.size / 2;
    return stoneBottom >= waterLineY.value && !state.isSinking;
  };

  const calculateRestitution = (angleOfIncidence: number, speed: number, flatness: number): number => {
    const normalizedAngle = Math.abs(angleOfIncidence) / (Math.PI / 2);
    const angleFactor = Math.max(0.3, 1 - normalizedAngle * 0.8);
    const flatnessFactor = 0.4 + flatness * 0.6;

    let restitution = WATER_RESTITUTION_MIN + (WATER_RESTITUTION_MAX - WATER_RESTITUTION_MIN) * angleFactor * flatnessFactor;

    if (speed < 60) {
      restitution *= 0.6 + (speed / 60) * 0.4;
    }

    return Math.min(Math.max(restitution, WATER_RESTITUTION_MIN), WATER_RESTITUTION_MAX);
  };

  const handleBounce = (
    state: StoneState,
    stone: Stone,
    ripples: Ripple[],
    splashes: SplashParticle[]
  ): boolean => {
    const approachAngle = Math.atan2(state.vy, state.vx);
    const speed = Math.sqrt(state.vx * state.vx + state.vy * state.vy);
    const speedRatio = Math.abs(state.vy) / Math.max(speed, 0.001);

    if (speedRatio > 0.78 || speed < 20 || state.vy <= 0) {
      return false;
    }

    const restitution = calculateRestitution(approachAngle, speed, stone.flatness);
    const horizontalRetain = 0.92 + stone.smoothness * 0.06;
    const flatnessBoost = 0.8 + stone.flatness * 0.5;

    const horizontalSpeed = state.vx * horizontalRetain;
    const verticalRebound = -state.vy * restitution * flatnessBoost;
    const minRebound = 60 + stone.flatness * 50;
    const maxRebound = 130;

    state.vx = horizontalSpeed;
    state.vy = Math.max(Math.min(verticalRebound, -minRebound), -maxRebound);

    state.y = waterLineY.value - stone.size / 2 - 1;

    state.angularVelocity *= 0.99;

    createRipple(state.x, ripples);
    createSplash(state.x, waterLineY.value, speed, splashes);

    return true;
  };

  const createRipple = (x: number, ripples: Ripple[]) => {
    ripples.push({
      x,
      y: waterLineY.value,
      radius: 5,
      maxRadius: ANIMATION_CONFIG.rippleMaxRadius,
      opacity: 0.8,
      lineWidth: 2
    });
  };

  const createSplash = (x: number, y: number, impactSpeed: number, splashes: SplashParticle[]) => {
    const count = ANIMATION_CONFIG.splashParticleCount;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = ANIMATION_CONFIG.splashMinVelocity + Math.random() * (impactSpeed * 0.5);
      splashes.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        life: 1,
        maxLife: 0.8 + Math.random() * 0.4,
        size: 2 + Math.random() * 4,
        opacity: 0.9
      });
    }
  };

  const updateStoneState = (
    state: StoneState,
    stone: Stone,
    dt: number,
    ripples: Ripple[],
    splashes: SplashParticle[]
  ): { bounced: boolean; shouldSink: boolean } => {
    let bounced = false;
    let shouldSink = false;

    if (state.isSinking) {
      state.sinkDepth += Math.abs(state.vy) * dt * 0.3;
      state.vy += BUOYANCY_COEFFICIENT * GRAVITY * dt;
      state.vy *= 0.97;
      state.vx *= Math.pow(0.05, dt);
      state.opacity = Math.max(0, 1 - state.sinkDepth / (stone.size * 3));
      state.angularVelocity *= 0.95;
      state.rotation += state.angularVelocity * dt;
      return { bounced: false, shouldSink: state.opacity <= 0.01 };
    }

    const drag = calculateDragForce(state.vx, state.vy, stone);
    const magnus = calculateMagnusForce(state.vx, state.vy, state.angularVelocity, stone);

    const ax = drag.fx + magnus.fx;
    const ay = GRAVITY + drag.fy + magnus.fy;

    state.vx += ax * dt;
    state.vy += ay * dt;

    state.x += state.vx * dt;
    state.y += state.vy * dt;

    state.rotation += state.angularVelocity * dt;
    state.angularVelocity *= 0.998;

    if (checkWaterCollision(state, stone)) {
      bounced = handleBounce(state, stone, ripples, splashes);
      if (!bounced) {
        shouldSink = true;
        state.isSinking = true;
        state.isFlying = false;
        state.vy *= 0.3;
        state.vx *= 0.5;
        createRipple(state.x, ripples);
      }
    }

    return { bounced, shouldSink };
  };

  const updateRipples = (ripples: Ripple[], dt: number) => {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i];
      ripple.radius += ANIMATION_CONFIG.rippleExpandSpeed * dt;
      ripple.opacity = 0.8 * (1 - ripple.radius / ripple.maxRadius);
      ripple.lineWidth = 2 * (1 - ripple.radius / ripple.maxRadius);

      if (ripple.radius >= ripple.maxRadius || ripple.opacity <= 0.01) {
        ripples.splice(i, 1);
      }
    }
  };

  const updateSplashes = (splashes: SplashParticle[], dt: number) => {
    const gravity = GRAVITY;
    
    for (let i = splashes.length - 1; i >= 0; i--) {
      const splash = splashes[i];
      splash.vy += gravity * dt;
      splash.x += splash.vx * dt;
      splash.y += splash.vy * dt;
      splash.life -= dt / splash.maxLife;
      splash.opacity = Math.max(0, splash.life);

      if (splash.life <= 0 || splash.y > waterLineY.value + 20) {
        splashes.splice(i, 1);
      }
    }
  };

  const calculateTrajectory = (
    stone: Stone,
    params: ThrowParams,
    startX: number,
    points: number = 30
  ): { x: number; y: number }[] => {
    const trajectory: { x: number; y: number }[] = [];
    const state = createStoneState(stone, params, startX);
    const dt = 0.033;

    for (let i = 0; i < points; i++) {
      trajectory.push({ x: state.x, y: state.y });

      const drag = calculateDragForce(state.vx, state.vy, stone);
      const magnus = calculateMagnusForce(state.vx, state.vy, state.angularVelocity, stone);

      const ax = drag.fx + magnus.fx;
      const ay = GRAVITY + drag.fy + magnus.fy;

      state.vx += ax * dt;
      state.vy += ay * dt;
      state.x += state.vx * dt;
      state.y += state.vy * dt;
      state.rotation += state.angularVelocity * dt;
      state.angularVelocity *= 0.998;

      if (state.y > waterLineY.value) break;
      if (state.x > canvasWidth.value + 100) break;
    }

    return trajectory;
  };

  return {
    waterLineY,
    canvasWidth,
    canvasHeight,
    setCanvasSize,
    createStoneState,
    updateStoneState,
    updateRipples,
    updateSplashes,
    calculateTrajectory
  };
}
