<script setup lang="ts">
import { computed } from 'vue';
import type { ThrowParams } from '@/types/game';
import { THROW_PARAMS } from '@/utils/constants';
import { Eye, EyeOff, RotateCw } from 'lucide-vue-next';

const props = defineProps<{
  throwParams: ThrowParams;
  canThrow: boolean;
  showTrajectory: boolean;
}>();

const emit = defineEmits<{
  updateParam: [key: keyof ThrowParams, value: number];
  throwStone: [];
  toggleTrajectory: [];
}>();

const anglePercent = computed(() => {
  const config = THROW_PARAMS.angle;
  return ((props.throwParams.angle - config.min) / (config.max - config.min)) * 100;
});

const powerPercent = computed(() => {
  const config = THROW_PARAMS.power;
  return ((props.throwParams.power - config.min) / (config.max - config.min)) * 100;
});

const spinPercent = computed(() => {
  const config = THROW_PARAMS.spin;
  return ((props.throwParams.spin - config.min) / (config.max - config.min)) * 100;
});

const getSliderStyle = (percent: number, color: string) => ({
  background: `linear-gradient(to right, ${color} 0%, ${color} ${percent}%, rgba(255,255,255,0.2) ${percent}%, rgba(255,255,255,0.2) 100%)`
});
</script>

<template>
  <div class="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-4xl px-4">
    <div class="bg-white/15 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl">
      <div class="grid grid-cols-3 gap-8 mb-6">
        <div class="space-y-2">
          <div class="flex justify-between items-center">
            <label class="text-white/80 text-sm font-medium flex items-center gap-2">
              <span class="text-lg">📐</span> 投掷角度
            </label>
            <span class="text-white font-bold text-lg">{{ throwParams.angle }}°</span>
          </div>
          <input
            type="range"
            :min="THROW_PARAMS.angle.min"
            :max="THROW_PARAMS.angle.max"
            :step="THROW_PARAMS.angle.step"
            :value="throwParams.angle"
            @input="emit('updateParam', 'angle', Number(($event.target as HTMLInputElement).value))"
            class="w-full h-3 rounded-full appearance-none cursor-pointer slider"
            :style="getSliderStyle(anglePercent, '#60A5FA')"
            :disabled="!canThrow"
          />
          <div class="flex justify-between text-xs text-white/50">
            <span>平缓</span>
            <span>陡峭</span>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex justify-between items-center">
            <label class="text-white/80 text-sm font-medium flex items-center gap-2">
              <span class="text-lg">💪</span> 投掷力度
            </label>
            <span class="text-white font-bold text-lg">{{ throwParams.power }}%</span>
          </div>
          <input
            type="range"
            :min="THROW_PARAMS.power.min"
            :max="THROW_PARAMS.power.max"
            :step="THROW_PARAMS.power.step"
            :value="throwParams.power"
            @input="emit('updateParam', 'power', Number(($event.target as HTMLInputElement).value))"
            class="w-full h-3 rounded-full appearance-none cursor-pointer slider"
            :style="getSliderStyle(powerPercent, '#34D399')"
            :disabled="!canThrow"
          />
          <div class="flex justify-between text-xs text-white/50">
            <span>轻柔</span>
            <span>强劲</span>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex justify-between items-center">
            <label class="text-white/80 text-sm font-medium flex items-center gap-2">
              <span class="text-lg">🌀</span> 旋转
            </label>
            <span class="text-white font-bold text-lg">
              {{ throwParams.spin > 0 ? '+' : '' }}{{ throwParams.spin }}
            </span>
          </div>
          <input
            type="range"
            :min="THROW_PARAMS.spin.min"
            :max="THROW_PARAMS.spin.max"
            :step="THROW_PARAMS.spin.step"
            :value="throwParams.spin"
            @input="emit('updateParam', 'spin', Number(($event.target as HTMLInputElement).value))"
            class="w-full h-3 rounded-full appearance-none cursor-pointer slider"
            :style="getSliderStyle(spinPercent, '#FBBF24')"
            :disabled="!canThrow"
          />
          <div class="flex justify-between text-xs text-white/50">
            <span>逆时针</span>
            <span>顺时针</span>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-4">
        <button
          @click="emit('toggleTrajectory')"
          class="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all duration-200 border border-white/10"
          :disabled="!canThrow"
        >
          <Eye v-if="showTrajectory" class="w-5 h-5" />
          <EyeOff v-else class="w-5 h-5" />
          <span class="text-sm">{{ showTrajectory ? '隐藏轨迹' : '显示轨迹' }}</span>
        </button>

        <button
          @click="emit('throwStone')"
          :disabled="!canThrow"
          class="flex-1 max-w-md flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 disabled:from-gray-500 disabled:to-gray-600 text-white text-xl font-bold rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none transition-all duration-200 disabled:cursor-not-allowed"
        >
          <RotateCw class="w-6 h-6" />
          <span>{{ canThrow ? '投出石块！' : '飞行中...' }}</span>
        </button>

        <div class="w-[120px]"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border: 3px solid rgba(255, 255, 255, 0.5);
  transition: transform 0.15s ease;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.1);
}

.slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border: 3px solid rgba(255, 255, 255, 0.5);
  transition: transform 0.15s ease;
}

.slider::-moz-range-thumb:hover {
  transform: scale(1.1);
}

.slider:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.slider:disabled::-webkit-slider-thumb {
  cursor: not-allowed;
}
</style>
