<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import type { Stone, StoneState, Ripple, SplashParticle } from '@/types/game';
import { useRenderer } from '@/composables/useRenderer';

const props = defineProps<{
  gamePhase: string;
  currentStone: Stone | null;
  stoneState: StoneState | null;
  ripples: Ripple[];
  splashes: SplashParticle[];
  trajectory: { x: number; y: number }[];
  showTrajectory: boolean;
}>();

const emit = defineEmits<{
  canvasReady: [width: number, height: number];
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const renderer = useRenderer();
let animationId: number | null = null;
let lastTime = 0;

const gameLoop = (timestamp: number) => {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  const renderState = {
    phase: props.gamePhase,
    currentStone: props.currentStone,
    stoneState: props.stoneState,
    ripples: props.ripples,
    splashes: props.splashes,
    trajectory: props.trajectory,
    showTrajectory: props.showTrajectory
  };

  renderer.render(dt, renderState);
  animationId = requestAnimationFrame(gameLoop);
};

const handleResize = () => {
  if (!canvasRef.value) return;
  renderer.resize();
  emit('canvasReady', renderer.getWidth(), renderer.getHeight());
};

onMounted(() => {
  if (!canvasRef.value) return;
  renderer.init(canvasRef.value);
  emit('canvasReady', renderer.getWidth(), renderer.getHeight());
  lastTime = performance.now();
  animationId = requestAnimationFrame(gameLoop);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  window.removeEventListener('resize', handleResize);
});
</script>

<template>
  <canvas
    ref="canvasRef"
    class="w-full h-full block"
  />
</template>
