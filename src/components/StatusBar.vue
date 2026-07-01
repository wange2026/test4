<script setup lang="ts">
defineProps<{
  bounces: number;
  distance: string;
  score: number;
  phase: string;
}>();
</script>

<template>
  <div class="absolute top-4 left-1/2 -translate-x-1/2 z-20">
    <div class="bg-white/20 backdrop-blur-md rounded-2xl px-8 py-3 flex items-center gap-8 border border-white/30 shadow-xl">
      <div class="flex flex-col items-center">
        <span class="text-white/70 text-xs font-medium tracking-wide">弹跳次数</span>
        <span class="text-white text-3xl font-bold" :class="{ 'animate-bounce': phase === 'flying' }">
          {{ bounces }}
        </span>
      </div>
      
      <div class="w-px h-10 bg-white/30"></div>
      
      <div class="flex flex-col items-center">
        <span class="text-white/70 text-xs font-medium tracking-wide">飞行距离</span>
        <span class="text-white text-3xl font-bold">
          {{ distance }}<span class="text-lg ml-1">m</span>
        </span>
      </div>
      
      <div class="w-px h-10 bg-white/30"></div>
      
      <div class="flex flex-col items-center">
        <span class="text-white/70 text-xs font-medium tracking-wide">得分</span>
        <span class="text-yellow-300 text-3xl font-bold">
          {{ score }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
.animate-bounce {
  animation: bounce 0.3s ease-in-out;
}
</style>
