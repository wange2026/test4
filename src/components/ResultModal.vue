<script setup lang="ts">
import { Trophy, RotateCcw, Target, Waves, TrendingUp } from 'lucide-vue-next';

defineProps<{
  visible: boolean;
  bounces: number;
  distance: string;
  score: number;
  maxHeight: string;
}>();

const emit = defineEmits<{
  playAgain: [];
}>();

const getScoreGrade = (score: number) => {
  if (score >= 2000) return { grade: 'S', color: 'text-yellow-400', bg: 'from-yellow-500/30 to-orange-500/30', message: '完美！打水漂大师！' };
  if (score >= 1500) return { grade: 'A', color: 'text-green-400', bg: 'from-green-500/30 to-emerald-500/30', message: '太棒了！技艺高超！' };
  if (score >= 1000) return { grade: 'B', color: 'text-blue-400', bg: 'from-blue-500/30 to-cyan-500/30', message: '不错！继续努力！' };
  if (score >= 500) return { grade: 'C', color: 'text-purple-400', bg: 'from-purple-500/30 to-pink-500/30', message: '还可以，多多练习！' };
  return { grade: 'D', color: 'text-gray-400', bg: 'from-gray-500/30 to-slate-500/30', message: '再接再厉！' };
};
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="visible"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        
        <div class="relative w-full max-w-lg">
          <div class="bg-gradient-to-br from-sky-600/95 to-blue-800/95 rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div class="text-center mb-6">
              <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 mb-4 shadow-lg">
                <Trophy class="w-10 h-10 text-white" />
              </div>
              <h2 class="text-3xl font-bold text-white mb-2">游戏结束！</h2>
              <p class="text-white/70">{{ getScoreGrade(score).message }}</p>
            </div>

            <div
              class="rounded-2xl p-6 mb-6 bg-gradient-to-r"
              :class="getScoreGrade(score).bg"
            >
              <div class="flex items-center justify-center gap-4">
                <span class="text-6xl font-black" :class="getScoreGrade(score).color">
                  {{ getScoreGrade(score).grade }}
                </span>
                <div class="text-left">
                  <div class="text-white/70 text-sm">最终得分</div>
                  <div class="text-4xl font-bold text-white">{{ score }}</div>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 mb-8">
              <div class="bg-white/10 rounded-2xl p-4 text-center">
                <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <Waves class="w-5 h-5 text-white" />
                </div>
                <div class="text-white/60 text-xs mb-1">弹跳次数</div>
                <div class="text-2xl font-bold text-white">{{ bounces }}</div>
              </div>
              
              <div class="bg-white/10 rounded-2xl p-4 text-center">
                <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <Target class="w-5 h-5 text-white" />
                </div>
                <div class="text-white/60 text-xs mb-1">飞行距离</div>
                <div class="text-2xl font-bold text-white">{{ distance }}<span class="text-sm ml-1">m</span></div>
              </div>
              
              <div class="bg-white/10 rounded-2xl p-4 text-center">
                <div class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/20 mb-2">
                  <TrendingUp class="w-5 h-5 text-white" />
                </div>
                <div class="text-white/60 text-xs mb-1">最高高度</div>
                <div class="text-2xl font-bold text-white">{{ maxHeight }}<span class="text-sm ml-1">m</span></div>
              </div>
            </div>

            <button
              @click="emit('playAgain')"
              class="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white text-xl font-bold rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200"
            >
              <RotateCcw class="w-6 h-6" />
              <span>再玩一次</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9) translateY(20px);
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}
</style>
