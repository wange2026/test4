<script setup lang="ts">
import { ref, computed } from 'vue';
import GameCanvas from '@/components/GameCanvas.vue';
import StatusBar from '@/components/StatusBar.vue';
import ControlPanel from '@/components/ControlPanel.vue';
import StoneSelector from '@/components/StoneSelector.vue';
import ResultModal from '@/components/ResultModal.vue';
import { useGameEngine } from '@/composables/useGameEngine';
import type { ThrowParams, Stone } from '@/types/game';

const {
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
  playAgain,
  getRenderState
} = useGameEngine();

const canvasWidth = ref(0);
const canvasHeight = ref(0);

const handleCanvasReady = (width: number, height: number) => {
  canvasWidth.value = width;
  canvasHeight.value = height;
  setCanvasSize(width, height);
};

const handleUpdateParam = (key: keyof ThrowParams, value: number) => {
  setThrowParam(key, value);
};

const handleSelectStone = (stone: Stone) => {
  selectStone(stone);
};

const showResultModal = computed(() => gameState.phase === 'finished');

const renderState = computed(() => getRenderState());
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-sky-400 to-sky-600 overflow-hidden">
    <div class="fixed inset-0">
      <div class="relative w-full h-screen">
        <GameCanvas
          :game-phase="renderState.phase"
          :current-stone="renderState.currentStone"
          :stone-state="renderState.stoneState"
          :ripples="renderState.ripples"
          :splashes="renderState.splashes"
          :trajectory="renderState.trajectory"
          :show-trajectory="renderState.showTrajectory"
          @canvas-ready="handleCanvasReady"
        />

        <StatusBar
          :bounces="gameState.bounces"
          :distance="distanceMeters"
          :score="gameState.score"
          :phase="gameState.phase"
        />

        <StoneSelector
          :stones="availableStones"
          :selected-stone="gameState.currentStone"
          :disabled="!canThrow"
          @select-stone="handleSelectStone"
        />

        <div class="absolute right-6 top-1/2 -translate-y-1/2 z-20 hidden lg:block">
          <div class="bg-white/15 backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-2xl w-56">
            <h3 class="text-white font-bold text-lg mb-3 flex items-center gap-2">
              <span class="text-2xl">🎮</span> 操作说明
            </h3>
            <div class="space-y-3 text-white/80 text-sm">
              <div class="flex items-start gap-2">
                <span class="text-lg">1️⃣</span>
                <span>从左侧选择合适的石块</span>
              </div>
              <div class="flex items-start gap-2">
                <span class="text-lg">2️⃣</span>
                <span>调整投掷角度、力度和旋转</span>
              </div>
              <div class="flex items-start gap-2">
                <span class="text-lg">3️⃣</span>
                <span>点击"投出石块"开始游戏</span>
              </div>
              <div class="flex items-start gap-2">
                <span class="text-lg">💡</span>
                <span>小角度+适当旋转可以获得更多弹跳！</span>
              </div>
            </div>
            
            <div class="mt-4 pt-4 border-t border-white/20">
              <h4 class="text-white font-semibold text-sm mb-2">评分规则</h4>
              <div class="space-y-1 text-white/70 text-xs">
                <div class="flex justify-between">
                  <span>每次弹跳</span>
                  <span class="text-yellow-300">+100分</span>
                </div>
                <div class="flex justify-between">
                  <span>飞行距离</span>
                  <span class="text-green-300">×2分/米</span>
                </div>
                <div class="flex justify-between">
                  <span>最高高度</span>
                  <span class="text-blue-300">×0.5分/米</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ControlPanel
          :throw-params="gameState.throwParams"
          :can-throw="canThrow"
          :show-trajectory="gameState.showTrajectory"
          @update-param="handleUpdateParam"
          @throw-stone="throwStone"
          @toggle-trajectory="toggleTrajectory"
        />

        <div class="absolute top-4 left-4 z-20">
          <div class="flex items-center gap-2">
            <span class="text-3xl">🌊</span>
            <h1 class="text-white text-2xl font-bold tracking-wide" style="font-family: 'ZCOOL KuaiLe', cursive;">
              打水漂
            </h1>
          </div>
        </div>

        <ResultModal
          :visible="showResultModal"
          :bounces="gameState.bounces"
          :distance="distanceMeters"
          :score="gameState.score"
          :max-height="maxHeightMeters"
          @play-again="playAgain"
        />
      </div>
    </div>
  </div>
</template>
