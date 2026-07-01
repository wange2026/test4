import { ref, reactive, computed } from 'vue';
import type { GameState, GamePhase, Stone, ThrowParams, Ripple, SplashParticle } from '@/types/game';
import { STONES, THROW_PARAMS, SCORE_CONFIG, WATER_LINE_RATIO, PIXELS_PER_METER } from '@/utils/constants';
import { usePhysics } from './usePhysics';

export function useGameEngine() {
  const physics = usePhysics();

  const gameState = reactive<GameState>({
    phase: 'idle',
    bounces: 0,
    distance: 0,
    score: 0,
    maxHeight: 0,
    currentStone: STONES[0],
    throwParams: {
      angle: THROW_PARAMS.angle.default,
      power: THROW_PARAMS.power.default,
      spin: THROW_PARAMS.spin.default
    },
    stoneState: null,
    ripples: [],
    splashes: [],
    showTrajectory: true
  });

  const trajectory = ref<{ x: number; y: number }[]>([]);
  const startX = ref(100);
  let animationFrameId: number | null = null;
  let lastTimestamp = 0;

  const availableStones = ref(STONES);

  const canThrow = computed(() => {
    return gameState.phase === 'idle' || gameState.phase === 'aiming';
  });

  const distanceMeters = computed(() => {
    return (gameState.distance / PIXELS_PER_METER).toFixed(1);
  });

  const maxHeightMeters = computed(() => {
    return (gameState.maxHeight / PIXELS_PER_METER).toFixed(1);
  });

  const setCanvasSize = (width: number, height: number) => {
    physics.setCanvasSize(width, height, WATER_LINE_RATIO);
    startX.value = 100;
    updateTrajectory();
  };

  const selectStone = (stone: Stone) => {
    gameState.currentStone = stone;
    if (gameState.phase === 'idle' || gameState.phase === 'aiming') {
      updateTrajectory();
    }
  };

  const setThrowParam = (key: keyof ThrowParams, value: number) => {
    const config = THROW_PARAMS[key];
    gameState.throwParams[key] = Math.max(config.min, Math.min(config.max, value));
    if (gameState.phase === 'idle' || gameState.phase === 'aiming') {
      updateTrajectory();
    }
  };

  const updateTrajectory = () => {
    if (!gameState.currentStone) return;
    trajectory.value = physics.calculateTrajectory(
      gameState.currentStone,
      gameState.throwParams,
      startX.value
    );
  };

  const toggleTrajectory = () => {
    gameState.showTrajectory = !gameState.showTrajectory;
  };

  const throwStone = () => {
    if (!canThrow.value || !gameState.currentStone) return;

    gameState.phase = 'flying';
    gameState.bounces = 0;
    gameState.distance = 0;
    gameState.score = 0;
    gameState.maxHeight = 0;
    gameState.ripples = [];
    gameState.splashes = [];

    gameState.stoneState = physics.createStoneState(
      gameState.currentStone,
      gameState.throwParams,
      startX.value
    );

    lastTimestamp = performance.now();
    gameLoop();
  };

  const gameLoop = () => {
    const now = performance.now();
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;

    if (gameState.stoneState && gameState.currentStone) {
      const result = physics.updateStoneState(
        gameState.stoneState,
        gameState.currentStone,
        dt,
        gameState.ripples,
        gameState.splashes
      );

      if (result.bounced) {
        gameState.bounces++;
        const perfectBonus = Math.abs(gameState.stoneState.vy) < 30 ? SCORE_CONFIG.perfectBounceBonus : 0;
        gameState.score += SCORE_CONFIG.bouncePoints + perfectBonus;
      }

      if (result.shouldSink) {
        gameState.phase = 'finished';
        const finalDistance = gameState.stoneState.x - startX.value;
        gameState.distance = Math.max(0, finalDistance);
        gameState.score += Math.floor(gameState.distance / PIXELS_PER_METER * SCORE_CONFIG.distanceMultiplier);
        gameState.score += Math.floor(gameState.maxHeight / PIXELS_PER_METER * SCORE_CONFIG.heightBonus);
        stopGameLoop();
        return;
      }

      const currentHeight = physics.waterLineY.value - gameState.stoneState.y;
      if (currentHeight > gameState.maxHeight) {
        gameState.maxHeight = currentHeight;
      }

      if (gameState.stoneState.x - startX.value > gameState.distance) {
        gameState.distance = gameState.stoneState.x - startX.value;
      }

      if (gameState.stoneState.x > physics.canvasWidth.value + 200) {
        gameState.phase = 'finished';
        gameState.distance = physics.canvasWidth.value - startX.value + 200;
        gameState.score += Math.floor(gameState.distance / PIXELS_PER_METER * SCORE_CONFIG.distanceMultiplier);
        stopGameLoop();
        return;
      }
    }

    physics.updateRipples(gameState.ripples, dt);
    physics.updateSplashes(gameState.splashes, dt);

    animationFrameId = requestAnimationFrame(gameLoop);
  };

  const stopGameLoop = () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  const resetGame = () => {
    stopGameLoop();
    gameState.phase = 'idle';
    gameState.bounces = 0;
    gameState.distance = 0;
    gameState.score = 0;
    gameState.maxHeight = 0;
    gameState.stoneState = null;
    gameState.ripples = [];
    gameState.splashes = [];
    updateTrajectory();
  };

  const playAgain = () => {
    resetGame();
  };

  const getRenderState = () => {
    return {
      phase: gameState.phase,
      currentStone: gameState.currentStone,
      stoneState: gameState.stoneState,
      ripples: gameState.ripples,
      splashes: gameState.splashes,
      trajectory: trajectory.value,
      showTrajectory: gameState.showTrajectory
    };
  };

  return {
    gameState,
    availableStones,
    canThrow,
    distanceMeters,
    maxHeightMeters,
    trajectory,
    setCanvasSize,
    selectStone,
    setThrowParam,
    toggleTrajectory,
    throwStone,
    resetGame,
    playAgain,
    getRenderState
  };
}
