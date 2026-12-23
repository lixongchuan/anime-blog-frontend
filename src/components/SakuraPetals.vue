<script setup lang="ts">
import { computed } from 'vue';

interface Petal {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  spin: number;
  spinDuration: number;
  opacity: number;
  color: string;
  blur: number;
}

const props = withDefaults(
  defineProps<{
    variant?: 'far' | 'near';
  }>(),
  { variant: 'far' },
);

const farPalette = ['#FFE3EC', '#FFC9D8', '#FFB7C5', '#FF9FBD', '#FFF0F5'];
const nearPalette = ['#FFD9E5', '#FFC4D6', '#FFE9F0', '#FFB7C5'];

const petals = computed<Petal[]>(() => {
  const isNear = props.variant === 'near';
  const count = isNear ? 7 : 30;
  const palette = isNear ? nearPalette : farPalette;

  return Array.from({ length: count }, (_, i) => {
    // 确定性伪随机，保证每次构建/刷新布局一致
    const rand = (seed: number) => {
      const x = Math.sin((i + 1 + (isNear ? 100 : 0)) * seed) * 10000;
      return x - Math.floor(x);
    };

    const duration = isNear ? 9 + rand(45.164) * 8 : 8 + rand(45.164) * 8;
    const size = isNear ? 28 + rand(78.233) * 18 : 8 + rand(78.233) * 7;

    return {
      id: i,
      left: rand(12.9898) * 100,
      size,
      duration,
      delay: -rand(93.989) * 30,
      drift: (rand(67.345) - 0.5) * (isNear ? 320 : 220),
      spin: isNear ? 120 + rand(34.234) * 220 : 240 + rand(34.234) * 320,
      spinDuration: duration * (isNear ? 0.8 : 0.65),
      opacity: isNear ? 0.34 + rand(23.11) * 0.18 : 0.65 + rand(23.11) * 0.3,
      color: palette[i % palette.length] ?? '#FFB7C5',
      blur: isNear ? 2.6 + rand(5.5) * 2.4 : 0,
    };
  });
});
</script>

<template>
  <div class="sakura-petals absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
    <span
      v-for="petal in petals"
      :key="petal.id"
      class="petal-fall"
      :style="{
        left: `${petal.left}%`,
        '--fall-duration': `${petal.duration}s`,
        '--fall-delay': `${petal.delay}s`,
        '--drift': `${petal.drift}px`,
        '--petal-size': `${petal.size}px`,
        '--petal-opacity': petal.opacity,
        '--sway': variant === 'near' ? '38px' : '18px',
      }"
    >
      <span
        class="petal-shape"
        :class="`petal-shape--${variant}`"
        :style="{
          backgroundColor: petal.color,
          '--spin-duration': `${petal.spinDuration}s`,
          '--spin': `${petal.spin}deg`,
          filter: petal.blur ? `blur(${petal.blur.toFixed(1)}px)` : undefined,
        }"
      ></span>
    </span>
  </div>
</template>

<style scoped>
.petal-fall {
  position: absolute;
  top: -12vh;
  animation: petal-fall var(--fall-duration) linear var(--fall-delay) infinite;
}

.petal-shape {
  display: block;
  width: var(--petal-size);
  height: calc(var(--petal-size) * 0.72);
  border-radius: 100% 0 100% 0;
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0) 62%);
  opacity: var(--petal-opacity);
  animation: petal-sway var(--spin-duration) ease-in-out infinite;
}

.petal-shape--far {
  box-shadow: 0 0 12px rgba(255, 183, 197, 0.85);
}

.petal-shape--near {
  box-shadow: 0 0 28px 8px rgba(255, 183, 197, 0.45);
}

@keyframes petal-fall {
  0% {
    transform: translate3d(0, 0, 0);
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  86% {
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--drift), 124vh, 0);
    opacity: 0;
  }
}

@keyframes petal-sway {
  0% {
    transform: translateX(0) rotate(0deg);
  }
  25% {
    transform: translateX(var(--sway)) rotate(calc(var(--spin) * 0.25));
  }
  50% {
    transform: translateX(0) rotate(calc(var(--spin) * 0.5));
  }
  75% {
    transform: translateX(calc(var(--sway) * -1)) rotate(calc(var(--spin) * 0.75));
  }
  100% {
    transform: translateX(0) rotate(var(--spin));
  }
}
</style>
