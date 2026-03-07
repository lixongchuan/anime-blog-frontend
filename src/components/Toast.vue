<template>
  <transition name="toast-slide">
    <div v-if="visible" class="fixed top-10 left-1/2 -translate-x-1/2 z-[9999] glass-card px-6 py-3 flex items-center gap-3 shadow-sakura-soft border-sakura/30">
      <span class="text-xl animate-bounce">{{ icon }}</span>
      <span class="text-ink-main font-bold text-sm">{{ message }}</span>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const visible = ref(false);
const message = ref('');
const icon = ref('🌸');

let timer: any = null;

const show = (msg: string, i: string = '🌸', duration: number = 3000) => {
  message.value = msg;
  icon.value = i;
  visible.value = true;
  
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { visible.value = false; }, duration);
};

// 暴露给外部调用
defineExpose({ show });
</script>

<style scoped>
.toast-slide-enter-active, .toast-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.toast-slide-enter-from, .toast-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}
</style>