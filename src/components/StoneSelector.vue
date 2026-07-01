<script setup lang="ts">
import type { Stone } from '@/types/game';

defineProps<{
  stones: Stone[];
  selectedStone: Stone | null;
  disabled: boolean;
}>();

const emit = defineEmits<{
  selectStone: [stone: Stone];
}>();

const getStatWidth = (value: number) => `${value * 100}%`;
</script>

<template>
  <div class="absolute left-6 top-1/2 -translate-y-1/2 z-20">
    <div class="bg-white/15 backdrop-blur-xl rounded-2xl p-4 border border-white/20 shadow-2xl w-64">
      <h3 class="text-white font-bold text-lg mb-4 flex items-center gap-2">
        <span class="text-2xl">🪨</span> 选择石块
      </h3>
      
      <div class="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        <div
          v-for="stone in stones"
          :key="stone.id"
          @click="!disabled && emit('selectStone', stone)"
          class="p-3 rounded-xl cursor-pointer transition-all duration-200 border-2"
          :class="[
            selectedStone?.id === stone.id
              ? 'bg-white/30 border-white/60 shadow-lg'
              : 'bg-white/10 border-transparent hover:bg-white/20 hover:border-white/30',
            disabled && 'opacity-50 cursor-not-allowed'
          ]"
        >
          <div class="flex items-center gap-3 mb-2">
            <div
              class="w-12 h-8 rounded-lg shadow-inner flex items-center justify-center"
              :style="{ backgroundColor: stone.color }"
            >
              <div
                class="w-10 h-4 rounded-full opacity-40"
                :style="{ backgroundColor: stone.edgeColor }"
              ></div>
            </div>
            <div>
              <div class="text-white font-semibold text-sm">{{ stone.name }}</div>
              <div class="text-white/60 text-xs">{{ stone.description }}</div>
            </div>
          </div>
          
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="text-white/50 text-xs w-12">重量</span>
              <div class="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  class="h-full bg-blue-400 rounded-full transition-all duration-300"
                  :style="{ width: getStatWidth(stone.weight / 0.2) }"
                ></div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-white/50 text-xs w-12">扁平</span>
              <div class="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  class="h-full bg-green-400 rounded-full transition-all duration-300"
                  :style="{ width: getStatWidth(stone.flatness) }"
                ></div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-white/50 text-xs w-12">光滑</span>
              <div class="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  class="h-full bg-yellow-400 rounded-full transition-all duration-300"
                  :style="{ width: getStatWidth(stone.smoothness) }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
