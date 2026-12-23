<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import request from '@/utils/request';
import { MEDIA_BASE } from '@/config';
import { categoryMeta, getArticleCoverUrl } from '@/utils/categories';
import type { CSSProperties } from 'vue';

const PAGE_SIZE = 8;

const route = useRoute();
const router = useRouter();

const articles = ref<any[]>([]);
const categories = ref<any[]>([]);
const tags = ref<any[]>([]);
const loading = ref(true);
const metaReady = ref(false);
const metaError = ref('');
const error = ref('');
const total = ref(0);
const totalViews = ref(0);
const allTotal = ref(0);

const qInput = ref('');
let searchTimer: ReturnType<typeof setTimeout> | null = null;

const qstr = (value: unknown): string =>
  Array.isArray(value) ? String(value[0] ?? '') : typeof value === 'string' ? value : '';

const activeCategoryName = computed(() => qstr(route.query.category));
const activeTag = computed(() => qstr(route.query.tag));
const activeQ = computed(() => qstr(route.query.q).trim());
const currentPage = computed(() => {
  const n = parseInt(qstr(route.query.page), 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
});

const activeCategoryObj = computed(() =>
  categories.value.find((cat) => cat.name === activeCategoryName.value),
);

const allArticleCount = computed(() => {
  if (allTotal.value > 0) return allTotal.value;
  return categories.value.reduce((sum, cat) => sum + (Number(cat.articleCount) || 0), 0);
});

const visibleTags = computed(() =>
  [...tags.value]
    .filter((tag) => (tag.articleCount ?? 0) > 0)
    .sort((a, b) => (b.articleCount ?? 0) - (a.articleCount ?? 0))
    .slice(0, 14),
);

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)));
const rangeStart = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * PAGE_SIZE + 1));
const rangeEnd = computed(() => Math.min(total.value, currentPage.value * PAGE_SIZE));

const visiblePages = computed(() => {
  const last = totalPages.value;
  const cur = currentPage.value;
  const start = Math.max(1, Math.min(cur - 2, last - 4));
  const end = Math.min(last, start + 4);
  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) pages.push(p);
  return pages;
});

const hasActiveFilters = computed(
  () => Boolean(activeCategoryName.value || activeTag.value || activeQ.value),
);

const fetchArticles = async () => {
  if (!metaReady.value) return;
  loading.value = true;
  error.value = '';
  try {
    const params: Record<string, string | number> = {
      page: currentPage.value,
      pageSize: PAGE_SIZE,
    };
    if (activeCategoryName.value) {
      params.categoryId = activeCategoryObj.value?.id ?? -1;
    }
    if (activeTag.value) params.tag = activeTag.value;
    if (activeQ.value) params.q = activeQ.value;

    const data: any = await request.get('/articles', { params });
    const nextTotal = Number(data.total) || 0;
    const maxPage = Math.max(1, Math.ceil(nextTotal / PAGE_SIZE));
    if (currentPage.value > maxPage) {
      updateQuery({ page: maxPage > 1 ? String(maxPage) : undefined });
      return;
    }
    articles.value = data.list || [];
    total.value = nextTotal;
    totalViews.value = Number(data.totalViews) || 0;
  } catch (err) {
    console.error('获取文章库失败', err);
    error.value = '文章库暂时走失了，请稍后再试。';
    articles.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const fetchMeta = async () => {
  loading.value = true;
  metaError.value = '';
  error.value = '';
  try {
    const [cats, tgs, allData] = await Promise.all([
      request.get<any[]>('/categories'),
      request.get<any[]>('/tags'),
      request.get('/articles', { params: { pageSize: 1 } }),
    ]);
    categories.value = Array.isArray(cats) ? cats : [];
    tags.value = Array.isArray(tgs) ? tgs : [];
    allTotal.value = Number((allData as any)?.total) || 0;
    metaReady.value = true;
    await fetchArticles();
  } catch (err) {
    console.error('获取分类/标签失败', err);
    metaReady.value = false;
    metaError.value = '分类与标签加载失败，暂时无法筛选文章。';
    loading.value = false;
  }
};

const updateQuery = (patch: Record<string, string | undefined>) => {
  const merged: Record<string, string | undefined> = {
    category: activeCategoryName.value || undefined,
    tag: activeTag.value || undefined,
    q: activeQ.value || undefined,
    page: currentPage.value > 1 ? String(currentPage.value) : undefined,
    ...patch,
  };
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(merged)) {
    if (value !== undefined && String(value).trim() !== '') next[key] = String(value).trim();
  }
  router.replace({ path: '/archive', query: next });
};

const onSearchInput = () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    updateQuery({ q: qInput.value.trim() || undefined, page: undefined });
  }, 320);
};

const clearSearch = () => {
  qInput.value = '';
  if (searchTimer) clearTimeout(searchTimer);
  updateQuery({ q: undefined, page: undefined });
};

const selectCategory = (name?: string) => {
  updateQuery({
    category: !name || activeCategoryName.value === name ? undefined : name,
    page: undefined,
  });
};

const selectTag = (name: string) => {
  updateQuery({
    tag: activeTag.value === name ? undefined : name,
    page: undefined,
  });
};

const clearFilters = () => {
  qInput.value = '';
  if (searchTimer) clearTimeout(searchTimer);
  updateQuery({ category: undefined, tag: undefined, q: undefined, page: undefined });
};

const goPage = (page: number) => {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return;
  updateQuery({ page: page > 1 ? String(page) : undefined });
};

const openArticle = (article: any) => {
  if (!article?.id) return;
  router.push(`/article/${article.id}`);
};

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });

const coverOf = (article: any) => getArticleCoverUrl(article, MEDIA_BASE);

const categoryChipStyle = (name: string | undefined, active: boolean): CSSProperties => {
  const meta = categoryMeta(name || '全部');
  if (active) {
    return {
      backgroundColor: meta.color,
      borderColor: meta.color,
      color: '#fff',
      boxShadow: `0 12px 26px -14px ${meta.color}`,
    };
  }
  return {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderColor: meta.border,
    color: '#2C3E50',
  };
};

const categoryBadgeStyle = (name?: string): CSSProperties => {
  const meta = categoryMeta(name);
  return {
    color: meta.color,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: meta.border,
  };
};

watch(
  () => [route.query.category, route.query.tag, route.query.q, route.query.page],
  () => {
    if (metaReady.value) fetchArticles();
  },
);

watch(
  () => route.query.q,
  (value) => {
    const next = qstr(value);
    if (next !== qInput.value) qInput.value = next;
  },
);

onMounted(() => {
  qInput.value = qstr(route.query.q);
  fetchMeta();
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});
</script>

<template>
  <div class="pb-24 animate-fade-in relative z-10">
    <!-- 顶部信息区 -->
    <header class="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white/90 via-paper/95 to-sakura/15 px-6 py-8 md:px-9 md:py-10 mb-8 shadow-[0_24px_60px_-32px_rgba(44,62,80,0.35)]">
      <div class="absolute -right-8 -top-10 text-[10rem] leading-none opacity-[0.06] select-none pointer-events-none">📚</div>
      <div class="absolute -left-16 bottom-[-5rem] h-48 w-48 rounded-full bg-sakura/15 blur-3xl pointer-events-none"></div>
      <div class="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p class="mb-2 text-[11px] font-bold tracking-[0.32em] text-sakura/80">INDEX · KNOWLEDGE ARCHIVE</p>
          <h1 class="text-3xl md:text-4xl font-bold tracking-[0.06em] text-ink-main">知识仓库</h1>
          <p class="mt-3 text-sm leading-relaxed text-ink-light/75">
            按分类与标签翻阅，把生活、行情、每日观察和工具技巧分开收纳。
          </p>
        </div>
        <div class="flex flex-wrap gap-2 text-[11px] font-bold text-ink-light/75">
          <span class="rounded-full border border-sakura/25 bg-white/70 px-3 py-1.5">
            共 {{ allArticleCount }} 篇卷轴
          </span>
          <span class="rounded-full border border-sakura/25 bg-white/70 px-3 py-1.5">
            {{ categories.length }} 个分类
          </span>
          <span class="rounded-full border border-sakura/25 bg-white/70 px-3 py-1.5">
            {{ totalViews }} 次相遇
          </span>
        </div>
      </div>
    </header>

    <!-- 分类筛选 -->
    <section class="mb-6">
      <div class="mb-3 flex items-center gap-2">
        <span class="text-xs font-bold tracking-[0.2em] text-ink-light/60">按分类翻阅</span>
        <span class="h-px flex-1 bg-gradient-to-r from-sakura/25 to-transparent"></span>
      </div>
      <div class="flex flex-wrap gap-2.5">
        <button
          type="button"
          class="category-chip inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300 cursor-pointer"
          :style="categoryChipStyle(undefined, !activeCategoryName)"
          @click="selectCategory()"
        >
          <span>📚</span>
          <span>全部</span>
          <span class="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] leading-none">{{ allArticleCount }}</span>
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="category-chip inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300 cursor-pointer"
          :style="categoryChipStyle(cat.name, activeCategoryName === cat.name)"
          @click="selectCategory(cat.name)"
        >
          <span>{{ categoryMeta(cat.name).icon }}</span>
          <span>{{ cat.name }}</span>
          <span class="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] leading-none">{{ cat.articleCount ?? 0 }}</span>
        </button>
      </div>
    </section>

    <!-- 搜索与标签 -->
    <section class="mb-7 rounded-[1.5rem] border border-white/70 bg-white/55 p-4 md:p-5 backdrop-blur-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-center">
        <div class="relative flex-1 group">
          <span class="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base opacity-50 group-focus-within:opacity-100 transition-opacity">🔍</span>
          <input
            v-model="qInput"
            type="search"
            class="w-full rounded-full border border-sakura/25 bg-white/85 py-2.5 pl-11 pr-11 text-sm font-medium text-ink-main outline-none transition-all placeholder:text-ink-light/40 focus:border-sakura focus:ring-4 focus:ring-sakura/15"
            placeholder="搜索标题、摘要或标签..."
            @input="onSearchInput"
            @keydown.enter="updateQuery({ q: qInput.trim() || undefined, page: undefined })"
          />
          <button
            v-if="qInput"
            type="button"
            class="absolute inset-y-0 right-4 flex items-center text-xs font-bold text-ink-light/50 hover:text-sakura transition-colors cursor-pointer"
            aria-label="清除搜索"
            @click="clearSearch"
          >
            ✕
          </button>
        </div>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="shrink-0 rounded-full border border-sakura/30 bg-sakura/10 px-4 py-2 text-xs font-bold text-sakura hover:bg-sakura hover:text-white transition-all cursor-pointer"
          @click="clearFilters"
        >
          清除筛选
        </button>
      </div>

      <div v-if="visibleTags.length" class="mt-4 flex flex-wrap items-center gap-2">
        <span class="mr-1 text-[11px] font-bold tracking-widest text-ink-light/50"># 标签</span>
        <button
          v-for="tag in visibleTags"
          :key="tag.id"
          type="button"
          class="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer"
          :class="activeTag === tag.name
            ? 'border-sakura bg-sakura text-white shadow-sm'
            : 'border-sakura/20 bg-white/70 text-ink-light/75 hover:border-sakura/60 hover:text-sakura'"
          @click="selectTag(tag.name)"
        >
          #{{ tag.name }}
          <span class="opacity-50">{{ tag.articleCount ?? 0 }}</span>
        </button>
      </div>
    </section>

    <!-- 当前筛选摘要 -->
    <div class="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-light/65">
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="activeCategoryName" class="inline-flex items-center gap-1 font-bold text-ink-main">
          {{ categoryMeta(activeCategoryName).icon }} {{ activeCategoryName }}
        </span>
        <span v-if="activeCategoryName && (activeTag || activeQ)" class="text-sakura/40">·</span>
        <span v-if="activeTag" class="font-bold text-sakura">#{{ activeTag }}</span>
        <span v-if="activeTag && activeQ" class="text-sakura/40">·</span>
        <span v-if="activeQ">搜索「<span class="font-bold text-ink-main">{{ activeQ }}</span>」</span>
        <span v-if="!hasActiveFilters">全部文章</span>
        <span class="text-ink-light/45">· 共 {{ total }} 篇</span>
      </div>
      <span v-if="totalPages > 1" class="text-[11px] text-ink-light/50">第 {{ currentPage }} / {{ totalPages }} 页</span>
    </div>

    <!-- 骨架屏 -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div v-for="i in 6" :key="i" class="rounded-[1.75rem] border border-white/60 bg-white/50 p-3">
        <div class="aspect-[16/9] rounded-[1.25rem] bg-lavender/25 animate-pulse"></div>
        <div class="p-4 space-y-3">
          <div class="h-3 w-1/4 rounded bg-sakura/20 animate-pulse"></div>
          <div class="h-5 w-4/5 rounded bg-ink-main/10 animate-pulse"></div>
          <div class="h-3 w-full rounded bg-ink-main/10 animate-pulse"></div>
        </div>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error || metaError" class="rounded-[2rem] border border-white/70 bg-white/65 p-12 text-center">
      <div class="mb-3 text-5xl">🫧</div>
      <p class="text-sm font-bold text-ink-light">{{ metaError || error }}</p>
      <button
        type="button"
        class="mt-5 rounded-full border border-sakura/30 bg-sakura/10 px-5 py-2 text-xs font-bold text-sakura hover:bg-sakura hover:text-white transition-all cursor-pointer"
        @click="metaError ? fetchMeta() : fetchArticles()"
      >
        重新加载
      </button>
    </div>

    <!-- 空状态 -->
    <div v-else-if="articles.length === 0" class="rounded-[2rem] border border-white/70 bg-white/65 p-12 text-center">
      <div class="mb-3 text-5xl opacity-70">🫥</div>
      <p class="text-sm font-bold tracking-wider text-ink-light">没有找到符合条件的卷轴</p>
      <p class="mt-2 text-xs text-ink-light/55">换一个分类、标签或关键词试试吧。</p>
      <button
        v-if="hasActiveFilters"
        type="button"
        class="mt-5 rounded-full border border-sakura/30 bg-sakura/10 px-5 py-2 text-xs font-bold text-sakura hover:bg-sakura hover:text-white transition-all cursor-pointer"
        @click="clearFilters"
      >
        清除筛选
      </button>
    </div>

    <!-- 文章卡片网格 -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <article
        v-for="article in articles"
        :key="article.id"
        role="link"
        tabindex="0"
        :aria-label="`阅读文章：${article.title}`"
        class="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/75 p-3 shadow-[0_16px_40px_-28px_rgba(44,62,80,0.38)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_54px_-24px_rgba(255,183,197,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sakura/70 focus-visible:ring-offset-2 focus-visible:ring-offset-paper cursor-pointer"
        @click="openArticle(article)"
        @keydown.enter="openArticle(article)"
        @keydown.space.prevent="openArticle(article)"
      >
        <div class="relative aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-lavender/25">
          <img
            :src="coverOf(article)"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            alt="文章封面"
            loading="lazy"
          />
          <span
            class="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold shadow-sm backdrop-blur-sm"
            :style="categoryBadgeStyle(article.category?.name)"
          >
            {{ categoryMeta(article.category?.name).icon }} {{ article.category?.name || '未分类' }}
          </span>
        </div>

        <div class="flex flex-1 flex-col px-3 pb-3 pt-5">
          <div class="mb-2 flex items-center gap-3 text-[11px] font-medium text-ink-light/55">
            <span>🕒 {{ formatDate(article.createdAt) }}</span>
            <span>👁️ {{ article.views ?? 0 }}</span>
          </div>
          <h2 class="text-lg md:text-xl font-bold leading-snug text-ink-main transition-colors group-hover:text-sakura line-clamp-2">
            {{ article.title }}
          </h2>
          <p class="mt-2.5 text-sm leading-relaxed text-ink-light/75 line-clamp-2">
            {{ article.summary || '点开看看，里面藏着这卷文字的星光。' }}
          </p>
          <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
            <span
              v-for="tag in (article.tags || []).slice(0, 4)"
              :key="tag.id"
              class="rounded-full border border-sakura/20 bg-white/70 px-2 py-0.5 text-[10px] font-medium text-ink-light/70"
            >
              #{{ tag.name }}
            </span>
          </div>
        </div>
      </article>
    </div>

    <!-- 分页 -->
    <div
      v-if="!loading && !error && totalPages > 1"
      class="mt-10 flex flex-col items-center justify-between gap-4 rounded-[1.5rem] border border-white/70 bg-white/55 px-5 py-4 text-xs text-ink-light/70 sm:flex-row"
    >
      <span>第 {{ rangeStart }}–{{ rangeEnd }} 篇 / 共 {{ total }} 篇</span>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="rounded-full border border-sakura/25 bg-white/75 px-3 py-1.5 font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 hover:border-sakura hover:text-sakura cursor-pointer"
          :disabled="currentPage <= 1"
          @click="goPage(currentPage - 1)"
        >
          上一页
        </button>
        <button
          v-for="p in visiblePages"
          :key="p"
          type="button"
          class="h-8 w-8 rounded-full border text-xs font-bold transition-all cursor-pointer"
          :class="p === currentPage
            ? 'border-sakura bg-sakura text-white shadow-sm'
            : 'border-sakura/20 bg-white/75 text-ink-light hover:border-sakura/60 hover:text-sakura'"
          @click="goPage(p)"
        >
          {{ p }}
        </button>
        <button
          type="button"
          class="rounded-full border border-sakura/25 bg-white/75 px-3 py-1.5 font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 hover:border-sakura hover:text-sakura cursor-pointer"
          :disabled="currentPage >= totalPages"
          @click="goPage(currentPage + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.category-chip:hover {
  transform: translateY(-1px);
}
</style>
