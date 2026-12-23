<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import request from '@/utils/request';
import { MEDIA_BASE } from '@/config';
import TypewriterText from '@/components/TypewriterText.vue';
import SakuraPetals from '@/components/SakuraPetals.vue';
import { categoryMeta } from '@/utils/categories';

const articles = ref<any[]>([]);
const loading = ref(true);

const homeRoot = ref<HTMLElement | null>(null);
const heroBackdropRef = ref<HTMLElement | null>(null);
const foregroundRef = ref<HTMLElement | null>(null);
const scrollY = ref(0);
const heroHeight = ref(900);
const heroVisible = ref(true);

let scrollRaf = 0;
let foregroundObserver: IntersectionObserver | null = null;
let revealObserver: IntersectionObserver | null = null;

const readScroll = () => {
  scrollY.value = window.scrollY || 0;
  if (heroBackdropRef.value) {
    heroHeight.value = heroBackdropRef.value.offsetHeight || window.innerHeight;
  }
};

const handleScroll = () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    readScroll();
  });
};

const handleResize = () => {
  if (heroBackdropRef.value) {
    heroHeight.value = heroBackdropRef.value.offsetHeight || window.innerHeight;
  }
};

// 背景只做很轻的视差 + 极慢的推近，避免人物“放大扑脸”
const heroVisualStyle = computed(() => {
  const h = heroHeight.value || 1;
  const y = Math.max(scrollY.value, 0);
  const drift = Math.min(y, h) * 0.045;
  const zoom = 1.02 + Math.min(y / (h * 1.8), 1) * 0.06;
  return {
    transform: `translate3d(0, ${drift.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`,
  };
});

// 前景文字比页面更快上移并淡出，让内容卡片浮上来
const foregroundStyle = computed(() => {
  const h = heroHeight.value || 1;
  const y = Math.max(scrollY.value, 0);
  const progress = Math.min(y / h, 1);
  return {
    transform: `translate3d(0, ${(-Math.min(y, h) * 0.22).toFixed(1)}px, 0)`,
    opacity: Math.max(0, 1 - progress * 1.55).toFixed(3),
    visibility: (progress > 0.66 ? 'hidden' : 'visible') as 'hidden' | 'visible',
  };
});

const typewriterPhrases = [
  '纸张的温度，代码的诗意',
  '记录全栈开发的打怪日常',
  '收藏治愈系音乐与生活碎片',
];

const scrollToContent = () => {
  const target = document.getElementById('home-content');
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// 🌸 引用本地 /public/fengmian 目录下的图片
const defaultCovers = [
  '/fengmian/1.jpg', '/fengmian/2.png', '/fengmian/3.jpg',
  '/fengmian/4.jpg', '/fengmian/5.png', '/fengmian/6.jpg',
  '/fengmian/7.png', '/fengmian/8.png', '/fengmian/9.jpg',
  '/fengmian/10.png', '/fengmian/11.png', '/fengmian/12.jpg',
  '/fengmian/13.png', '/fengmian/14.png', '/fengmian/15.jpg',
];

const setupReveal = () => {
  const root = homeRoot.value;
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)'));
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver?.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
  }

  items.forEach((item) => revealObserver?.observe(item));
};

const fetchArticles = async () => {
  try {
    const data: any = await request.get('/articles');
    articles.value = data.list;
  } finally {
    loading.value = false;
    await nextTick();
    setupReveal();
  }
};

// 🌟 首页只取前 3 篇最新文章
const latestArticles = computed(() => articles.value.slice(0, 3));

// 📅 日期格式化
const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

// 🖼️ 获取封面图的核心逻辑
const getArticleCover = (article: any) => {
  if (article.coverUrl) {
    if (article.coverUrl.startsWith('http')) {
      return article.coverUrl;
    }
    return `${MEDIA_BASE}${article.coverUrl}`;
  }
  const index = article.id ? article.id % defaultCovers.length : 0;
  return defaultCovers[index];
};

// 📝 获取摘要的逻辑
const getArticleSummary = (article: any) => {
  if (article.summary) return article.summary;
  return '魔法使太忙啦，还没有为这篇文章施展摘要提取魔法。但点开看看，里面一定藏着治愈的星光... ✨';
};

onMounted(() => {
  readScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize);

  fetchArticles();
  setupReveal();

  if ('IntersectionObserver' in window && foregroundRef.value) {
    foregroundObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) heroVisible.value = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    foregroundObserver.observe(foregroundRef.value);
  }

  // Hero 已挂载，移除初始深色遮罩（body 恢复纸张背景，backdrop 自身保持深色底）
  nextTick(() => {
    requestAnimationFrame(() => {
      document.documentElement.classList.remove('home-loading');
    });
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('resize', handleResize);
  if (scrollRaf) cancelAnimationFrame(scrollRaf);
  foregroundObserver?.disconnect();
  foregroundObserver = null;
  revealObserver?.disconnect();
  revealObserver = null;
});
</script>

<template>
  <div ref="homeRoot" class="animate-fade-in">
    <section class="home-stage relative">
      <!-- 背景层：sticky 固定在内容卡片后方，图片与 scrim 处于同一合成层 -->
      <div
        ref="heroBackdropRef"
        class="hero-backdrop sticky top-0 z-0 w-full overflow-hidden bg-[#140d18]"
        aria-hidden="true"
      >
        <div class="hero-visual absolute" :style="heroVisualStyle">
          <picture class="block w-full h-full">
            <source
              media="(max-width: 767px)"
              type="image/webp"
              srcset="/hero/hero-mobile-720.webp 720w, /hero/hero-mobile-1080.webp 1080w"
              sizes="100vw"
            />
            <source
              media="(min-width: 768px)"
              type="image/webp"
              srcset="/hero/hero-desktop-1280.webp 1280w, /hero/hero-desktop-1920.webp 1920w"
              sizes="100vw"
            />
            <img
              src="/hero/hero-desktop-1280.webp"
              alt=""
              fetchpriority="high"
              decoding="async"
              class="hero-image block w-full h-full object-cover object-center select-none"
            />
          </picture>
          <div class="hero-scrim absolute inset-0"></div>
        </div>

        <div class="hero-petals-far absolute inset-0 z-[2]">
          <SakuraPetals variant="far" />
        </div>
        <div class="hero-petals-near absolute inset-0 z-[3]">
          <SakuraPetals variant="near" />
        </div>
      </div>

      <!-- 首屏前景：只有花饰 + 打字机 + 纯图标滚动提示 -->
      <div
        ref="foregroundRef"
        class="hero-foreground pointer-events-none absolute inset-x-0 top-0 z-10"
        :style="foregroundStyle"
      >
        <div class="h-full flex flex-col items-center justify-center px-6 pb-10 text-center text-white">
          <p class="hero-enter hero-delay-1 mb-6 md:mb-8 flex items-center justify-center gap-3 text-sakura/90" aria-hidden="true">
            <span class="h-px w-10 md:w-14 bg-gradient-to-r from-transparent to-white/50"></span>
            <span class="text-base md:text-lg">🌸</span>
            <span class="h-px w-10 md:w-14 bg-gradient-to-l from-transparent to-white/50"></span>
          </p>

          <h1 class="hero-enter hero-delay-2 w-[340px] md:w-[480px] max-w-[92vw] h-14 md:h-16 inline-flex items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/30 shadow-[0_10px_35px_rgba(0,0,0,0.25)]">
            <span class="sr-only">{{ typewriterPhrases.join('；') }}</span>
            <span class="hero-typewriter-text inline-flex items-center justify-center font-sans text-lg md:text-2xl tracking-[0.08em] text-white/95" aria-hidden="true">
              <span class="text-sakura/80 mr-2 md:mr-3">「</span>
              <TypewriterText :phrases="typewriterPhrases" :active="heroVisible" />
              <span class="text-sakura/80 ml-2 md:ml-3">」</span>
            </span>
          </h1>
        </div>

        <button
          type="button"
          @click="scrollToContent"
          class="hero-enter hero-delay-3 pointer-events-auto absolute bottom-8 md:bottom-10 left-0 right-0 mx-auto w-max z-10 flex flex-col items-center gap-2 text-white/80 hover:text-white transition-colors cursor-pointer"
          aria-label="向下滚动查看文章"
        >
          <span class="w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-white/65 to-white/25" aria-hidden="true"></span>
          <svg
            class="w-5 h-5 animate-bounce"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      <!-- 内容卡片：浮在 sticky 背景图之上，静止时在视口下方 -->
      <div id="home-content" class="home-content relative z-20 mx-auto max-w-5xl px-3 md:px-4 pb-16 scroll-mt-24">
        <div class="content-panel rounded-[2rem] md:rounded-[3rem] px-4 py-8 md:px-8 md:py-10 space-y-12">

          <!-- 主理人名片 -->
          <section class="reveal glass-card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm relative overflow-hidden">
            <div class="absolute -right-10 -top-10 text-9xl opacity-5 select-none pointer-events-none">🌸</div>

            <div class="w-24 h-24 rounded-full border-4 border-white shadow-sakura-soft overflow-hidden flex-shrink-0">
              <img src="/fengmian/6.jpg" class="w-full h-full object-cover" />
            </div>

            <div class="flex-1 text-center md:text-left">
              <h2 class="text-xl font-bold text-ink-main mb-2">主理人 / 魔法使</h2>
              <p class="text-sm text-ink-light leading-relaxed mb-4 max-w-xl">
                欢迎来到我的二次元数字小屋。我在这里记录全栈开发的打怪日常、分享好听的 FLAC 治愈系音乐，偶尔写写生活随笔。
              </p>
              <div class="flex gap-4 justify-center md:justify-start">
                <router-link to="/about" class="text-xs font-bold text-sakura bg-sakura/10 px-4 py-1.5 rounded-full hover:bg-sakura hover:text-white transition-colors">关于我 &amp; 友链</router-link>
                <a href="https://github.com/lixongchuan" target="_blank" class="text-xs font-bold text-ink-light bg-white border border-sakura/20 px-4 py-1.5 rounded-full hover:border-sakura transition-colors">GitHub</a>
              </div>
            </div>
          </section>

          <!-- 最新文章 -->
          <section>
            <div class="reveal flex items-center gap-3 mb-8">
              <span class="text-2xl animate-bounce">✨</span>
              <h2 class="text-xl font-bold text-ink-main">最新卷轴</h2>
              <div class="h-[1px] flex-1 bg-gradient-to-r from-sakura/30 to-transparent ml-4"></div>
            </div>

            <div v-if="loading" class="space-y-8">
              <div v-for="i in 3" :key="i" class="h-48 glass-card animate-pulse bg-white/40"></div>
            </div>

            <div v-else class="space-y-12 relative">
              <div class="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-sakura/20 -translate-x-1/2"></div>

              <div
                v-for="(article, index) in latestArticles"
                :key="article.id"
                class="reveal relative flex flex-col md:flex-row items-center gap-8 group cursor-pointer"
                :class="{ 'md:flex-row-reverse': index % 2 !== 0 }"
                :style="{ transitionDelay: `${index * 110}ms` }"
                @click="$router.push(`/article/${article.id}`)"
              >
                <div class="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-paper border-4 border-sakura z-10 shadow-[0_0_10px_rgba(255,183,197,0.5)] group-hover:scale-150 transition-transform"></div>

                <div
                  class="w-full md:w-1/2 h-48 md:h-56 glass-card p-1 overflow-hidden shadow-sm group-hover:shadow-sakura-soft transition-all duration-500"
                  :class="{ 'md:origin-right group-hover:-rotate-1': index % 2 === 0, 'md:origin-left group-hover:rotate-1': index % 2 !== 0 }"
                >
                  <div class="w-full h-full bg-lavender/30 rounded overflow-hidden relative">
                    <img
                      :src="getArticleCover(article)"
                      class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      alt="封面图"
                    />
                    <span
                      class="absolute top-3 left-3 inline-flex items-center gap-1 rounded bg-white/90 px-3 py-1 text-[10px] font-bold shadow-sm"
                      :style="{ color: categoryMeta(article.category?.name).color }"
                    >
                      {{ categoryMeta(article.category?.name).icon }} {{ article.category?.name || '未分类' }}
                    </span>
                  </div>
                </div>

                <div class="w-full md:w-1/2 flex flex-col justify-center" :class="{ 'md:text-right md:items-end': index % 2 === 0, 'md:text-left md:items-start': index % 2 !== 0 }">
                  <span class="text-sakura text-xs font-bold mb-2 tracking-widest flex items-center gap-1">
                    🕒 {{ formatDate(article.createdAt) }}
                  </span>
                  <h3 class="text-xl md:text-2xl font-bold text-ink-main mb-4 group-hover:text-sakura transition-colors line-clamp-2">
                    {{ article.title }}
                  </h3>

                  <p class="text-sm text-ink-light leading-relaxed mb-6 line-clamp-3 md:w-5/6">
                    {{ getArticleSummary(article) }}
                  </p>

                  <div class="flex items-center gap-2">
                    <span v-for="tag in article.tags?.slice(0, 3)" :key="tag.id" class="text-[10px] px-2 py-0.5 bg-white border border-sakura/20 text-ink-light rounded shadow-sm">
                      #{{ tag.name }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="reveal mt-12 text-center">
              <router-link to="/archive" class="inline-block px-8 py-2.5 bg-white border border-sakura text-sakura font-bold rounded-full hover:bg-sakura hover:text-white transition-all shadow-sm hover:shadow-sakura-soft">
                查看全部文章检索 📚
              </router-link>
            </div>
          </section>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-stage {
  position: relative;
}

.hero-backdrop {
  height: 100vh;
  height: 100svh;
  background-color: #140d18;
}

/* 图片与 scrim 同属这一个被变换的合成层，避免缩放松开时遮罩闪烁 */
.hero-visual {
  inset: -6%;
  transform-origin: center;
}

.hero-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.hero-scrim {
  background:
    radial-gradient(ellipse at 50% 45%, rgba(16, 10, 24, 0.26) 0%, rgba(16, 10, 24, 0.46) 100%),
    linear-gradient(180deg, rgba(8, 6, 12, 0.46) 0%, rgba(8, 6, 12, 0.24) 42%, rgba(8, 6, 12, 0.62) 100%);
}

.hero-foreground {
  height: 100vh;
  height: 100svh;
}

.hero-typewriter-text {
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
}

.hero-enter {
  opacity: 0;
  animation: hero-fade-up 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.hero-delay-1 {
  animation-delay: 0.08s;
}

.hero-delay-2 {
  animation-delay: 0.18s;
}

.hero-delay-3 {
  animation-delay: 0.32s;
}

@keyframes hero-fade-up {
  from {
    opacity: 0;
    transform: translate3d(0, 16px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* 浮在背景图上的纸张卡片 */
.content-panel {
  position: relative;
  background-color: #fdfbf7;
  background-image: url('/noise.png');
  background-repeat: repeat;
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow:
    0 -12px 48px -24px rgba(10, 6, 16, 0.55),
    0 28px 70px -28px rgba(10, 6, 16, 0.5);
}

/* 列表进入视口时向上浮现 */
.reveal {
  opacity: 0;
  transform: translate3d(0, 44px, 0);
  transition:
    opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.reveal.is-visible {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
</style>
