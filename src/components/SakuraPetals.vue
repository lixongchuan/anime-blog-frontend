<script setup lang="ts">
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

const palette = ['#FFD7E1', '#FFC2D1', '#FFB7C5', '#FFE8EE', '#FFF4F7'];

const petals: Petal[] = Array.from({ length: 18 }, (_, i) => {
  // 确定性伪随机，保证每次构建/刷新布局一致
  const rand = (seed: number) => {
    const x = Math.sin((i + 1) * seed) * 10000;
    return x - Math.floor(x);
  };
  const duration = 10 + rand(45.164) * 9;
  return {
    id: i,
    left: rand(12.9898) * 100,
    size: 7 + rand(78.233) * 9,
    duration,
    delay: -rand(93.989) * 20,
    drift: (rand(67.345) - 0.5) * 180,
    spin: 180 + rand(34.234) * 360,
    spinDuration: duration * 0.7,
    opacity: 0.45 + rand(23.11) * 0.45,
    color: palette[i % palette.length] ?? '#FFB7C5',
    blur: rand(5.5) > 0.75 ? 1.2 : 0,
  };
});
</script>

<template>
  <div class="sakura-petals absolute inset-0 z-[5] overflow-hidden pointer-events-none select-none" aria-hidden="true">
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
      }"
    >
      <span
        class="petal-shape"
        :style="{
          backgroundColor: petal.color,
          '--spin-duration': `${petal.spinDuration}s`,
          '--spin': `${petal.spin}deg`,
          filter: petal.blur ? `blur(${petal.blur}px)` : undefined,
        }"
      ></span>
    </span>
  </div>
</template>

<style scoped>
.petal-fall {
  position: absolute;
  top: -8vh;
  will-change: transform, opacity;
  animation: petal-fall var(--fall-duration) linear var(--fall-delay) infinite;
}

.petal-shape {
  display: block;
  width: var(--petal-size);
  height: calc(var(--petal-size) * 0.72);
  border-radius: 100% 0 100% 0;
  opacity: var(--petal-opacity);
  box-shadow: 0 0 6px rgba(255, 183, 197, 0.25);
  animation: petal-sway var(--spin-duration) ease-in-out infinite;
}

@keyframes petal-fall {
  0% {
    transform: translate3d(0, 0, 0);
    opacity: 0;
  }
  8% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translate3d(var(--drift), 118vh, 0);
    opacity: 0;
  }
}

@keyframes petal-sway {
  0% {
    transform: translateX(0) rotate(0deg);
  }
  25% {
    transform: translateX(14px) rotate(calc(var(--spin) * 0.25));
  }
  50% {
    transform: translateX(0) rotate(calc(var(--spin) * 0.5));
  }
  75% {
    transform: translateX(-14px) rotate(calc(var(--spin) * 0.75));
  }
  100% {
    transform: translateX(0) rotate(var(--spin));
  }
}

@media (prefers-reduced-motion: reduce) {
  .sakura-petals {
    display: none;
  }
}
</style>
