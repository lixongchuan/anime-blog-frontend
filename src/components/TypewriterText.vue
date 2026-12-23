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
    typeSpeed: 105,
    deleteSpeed: 45,
    holdTime: 2100,
    startDelay: 600,
    active: true,
  },
);

const text = ref('');

let timer: number | null = null;
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;
let destroyed = false;

const stopTimer = () => {
  if (timer !== null) {
    window.clearTimeout(timer);
    timer = null;
  }
};

const toChars = (value: string) => Array.from(value);

const schedule = (delay: number) => {
  stopTimer();
  if (destroyed || !props.active || props.phrases.length === 0) return;
  timer = window.setTimeout(step, delay);
};

const step = () => {
  if (destroyed || !props.active) return;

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

onMounted(() => {
  schedule(props.startDelay);
});

watch(
  () => props.active,
  (isActive) => {
    if (!isActive) {
      stopTimer();
    } else {
      schedule(180);
    }
  },
);

onBeforeUnmount(() => {
  destroyed = true;
  stopTimer();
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
    animation: none;
    opacity: 1;
  }
}
</style>
