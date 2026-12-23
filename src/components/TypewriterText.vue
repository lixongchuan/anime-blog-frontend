<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    phrases: string[];
    typeSpeed?: number;
    deleteSpeed?: number;
    holdTime?: number;
    startDelay?: number;
    active?: boolean;
  }>(),
  {
    typeSpeed: 95,
    deleteSpeed: 45,
    holdTime: 1900,
    startDelay: 550,
    active: true,
  },
);

const text = ref('');
const reducedMotion = ref(false);

let timer: number | null = null;
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;
let destroyed = false;
let motionQuery: MediaQueryList | null = null;

const stopTimer = () => {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
};

const toChars = (value: string) => Array.from(value);

const schedule = (delay: number) => {
  stopTimer();
  if (destroyed || !props.active || reducedMotion.value || props.phrases.length === 0) return;
  timer = window.setTimeout(step, delay);
};

const step = () => {
  if (destroyed || !props.active || reducedMotion.value) return;

  const phrase = props.phrases[phraseIndex] ?? '';
  const chars = toChars(phrase);

  if (!deleting) {
    charIndex = Math.min(charIndex + 1, chars.length);
    text.value = chars.slice(0, charIndex).join('');

    if (charIndex >= chars.length) {
      deleting = true;
      schedule(props.holdTime);
    } else {
      // 轻微抖动，让打字节奏更自然
      schedule(props.typeSpeed + (charIndex % 3) * 12);
    }
    return;
  }

  charIndex = Math.max(charIndex - 1, 0);
  text.value = chars.slice(0, charIndex).join('');

  if (charIndex <= 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % props.phrases.length;
    schedule(props.typeSpeed * 4);
  } else {
    schedule(props.deleteSpeed);
  }
};

const showStatic = () => {
  stopTimer();
  text.value = props.phrases[0] ?? '';
};

const start = (delay: number) => {
  if (reducedMotion.value) {
    showStatic();
    return;
  }
  if (props.phrases.length === 0) return;
  phraseIndex = 0;
  charIndex = 0;
  deleting = false;
  text.value = '';
  schedule(delay);
};

const onMotionChange = (event: MediaQueryListEvent) => {
  reducedMotion.value = event.matches;
  if (event.matches) {
    showStatic();
  } else {
    start(250);
  }
};

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener('change', onMotionChange);

  if (reducedMotion.value) {
    showStatic();
  } else {
    schedule(props.startDelay);
  }
});

watch(
  () => props.active,
  (isActive) => {
    if (!isActive) {
      stopTimer();
    } else if (reducedMotion.value) {
      showStatic();
    } else {
      schedule(180);
    }
  },
);

onBeforeUnmount(() => {
  destroyed = true;
  stopTimer();
  motionQuery?.removeEventListener('change', onMotionChange);
});
</script>

<template>
  <span class="typewriter inline-flex items-center justify-center" aria-hidden="true">
    <span class="typewriter-text whitespace-pre">{{ text }}</span>
    <span class="typewriter-cursor" />
  </span>
</template>

<style scoped>
.typewriter-cursor {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 4px;
  border-radius: 9999px;
  background-color: #ffb7c5;
  animation: typewriter-blink 1s steps(1, end) infinite;
}

@keyframes typewriter-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typewriter-cursor {
    display: none;
    animation: none;
  }
}
</style>
