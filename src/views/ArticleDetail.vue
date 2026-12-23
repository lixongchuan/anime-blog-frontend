<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import request from '@/utils/request';
import { renderMarkdown } from '@/utils/markdown';
import mediumZoom from 'medium-zoom';
import { getComments } from '@/utils/api';
import { MEDIA_BASE } from '@/config';
import { categoryMeta, getArticleCoverUrl, resolveMediaUrl } from '@/utils/categories';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

const route = useRoute();

const article = ref<any>(null);
const htmlContent = ref('');
const loading = ref(true);
const error = ref('');
const markdownContainer = ref<HTMLElement | null>(null);

const tocItems = ref<TocItem[]>([]);
const activeTocId = ref('');
const readingProgress = ref(0);
const relatedArticles = ref<any[]>([]);

let headingEls: HTMLElement[] = [];
let scrollRaf = 0;
let loadSeq = 0;
let zoomInstance: ReturnType<typeof mediumZoom> | null = null;

const detachZoom = () => {
  if (zoomInstance) {
    try {
      zoomInstance.detach();
    } catch {
      /* ignore */
    }
    zoomInstance = null;
  }
};

// ==========================================
// 评论状态
// ==========================================
const comments = ref<any[]>([]);
const commentForm = ref({ guestName: '', guestEmail: '', content: '' });
const isSubmitting = ref(false);
const replyTarget = ref<{ id: number; name: string } | null>(null);
const expandedComments = ref<number[]>([]);

const mediaUrl = (url?: string | null) => resolveMediaUrl(url, MEDIA_BASE);

const catMeta = computed(() => categoryMeta(article.value?.category?.name));

const categoryArchiveLink = computed(() => {
  const name = article.value?.category?.name;
  return name ? { path: '/archive', query: { category: name } } : { path: '/archive' };
});

const readingMinutes = computed(() => {
  const content = article.value?.content || '';
  const zh = (content.match(/[\u4e00-\u9fff]/g) || []).length;
  const en = (content.match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.ceil(zh / 400 + en / 200));
});

const showHeaderCover = computed(() => {
  const cover = article.value?.coverUrl;
  if (!cover) return false;
  return !(article.value?.content || '').includes(cover);
});

const headerCoverUrl = computed(() => mediaUrl(article.value?.coverUrl));

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

const relatedCover = (item: any) => getArticleCoverUrl(item, MEDIA_BASE);

// ==========================================
// TOC / 阅读进度 / 图片缩放
// ==========================================
const updateScrollState = () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  readingProgress.value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;

  if (headingEls.length) {
    let current = '';
    for (const el of headingEls) {
      if (el.getBoundingClientRect().top <= 150) current = el.id;
      else break;
    }
    activeTocId.value = current || headingEls[0].id;
  }
};

const onScroll = () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    updateScrollState();
  });
};

const scrollToHeading = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const setupMarkdownEnhancements = () => {
  const container = markdownContainer.value;
  if (!container) return;

  const headings = Array.from(container.querySelectorAll<HTMLElement>('h2, h3'));
  headingEls = [];
  const items: TocItem[] = [];
  headings.forEach((el, index) => {
    if (el.closest('.custom-chat-bubble')) return;
    const text = (el.textContent || '').trim();
    if (!text) return;
    const id = `article-heading-${index}`;
    el.id = id;
    headingEls.push(el);
    items.push({ id, text, level: el.tagName.toLowerCase() === 'h2' ? 2 : 3 });
  });
  tocItems.value = items;

  container.querySelectorAll('pre').forEach((pre) => {
    if (pre.querySelector('.code-copy-btn')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy-btn';
    button.textContent = '复制';
    button.addEventListener('click', async (event) => {
      event.stopPropagation();
      const code = pre.querySelector('code')?.textContent || pre.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = '已复制';
        setTimeout(() => {
          button.textContent = '复制';
        }, 1500);
      } catch {
        button.textContent = '复制失败';
      }
    });
    pre.appendChild(button);
  });

  const images = container.querySelectorAll<HTMLImageElement>('img');
  images.forEach((img) => {
    img.loading = 'lazy';
  });
  detachZoom();
  if (images.length) {
    nextTick(() => {
      setTimeout(() => {
        if (markdownContainer.value !== container) return;
        detachZoom();
        zoomInstance = mediumZoom(images, {
          margin: 24,
          background: '#FDFBF7',
        });
      }, 100);
    });
  }
  nextTick(updateScrollState);
};

// ==========================================
// 评论逻辑（保持原有功能）
// ==========================================
const fetchComments = async (id: number) => {
  try {
    const data: any = await getComments(id);
    if (String(route.params.id) !== String(id)) return;
    comments.value = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error('获取评论失败', err);
    if (String(route.params.id) === String(id)) comments.value = [];
  }
};

const handleReply = (comment: any) => {
  replyTarget.value = { id: comment.id, name: comment.guestName };
  document.getElementById('comment-form-section')?.scrollIntoView({ behavior: 'smooth' });
};

const toggleExpand = (id: number) => {
  if (expandedComments.value.includes(id)) {
    expandedComments.value = expandedComments.value.filter((i) => i !== id);
  } else {
    expandedComments.value.push(id);
  }
};

const handleCommentSubmit = async () => {
  if (!commentForm.value.guestName.trim() || !commentForm.value.content.trim()) {
    return alert('昵称和想说的话不能为空哦！');
  }

  isSubmitting.value = true;
  try {
    const articleId = Number(route.params.id);
    await request.post(`/articles/${articleId}/comments`, {
      ...commentForm.value,
      parentId: replyTarget.value?.id || null,
      replyTo: replyTarget.value?.name || null,
    });
    commentForm.value.content = '';
    replyTarget.value = null;
    await fetchComments(articleId);
  } catch (err: any) {
    alert(err.response?.data?.message || '发送电波失败了');
  } finally {
    isSubmitting.value = false;
  }
};

// ==========================================
// 文章加载
// ==========================================
const fetchRelated = async (current: any, seq: number) => {
  if (!current?.categoryId) {
    relatedArticles.value = [];
    return;
  }
  try {
    const data: any = await request.get('/articles', {
      params: { categoryId: current.categoryId, pageSize: 4 },
    });
    if (seq !== loadSeq || String(route.params.id) !== String(current.id)) return;
    relatedArticles.value = (data.list || [])
      .filter((item: any) => item.id !== current.id)
      .slice(0, 3);
  } catch (err) {
    if (seq === loadSeq && String(route.params.id) === String(current.id)) {
      relatedArticles.value = [];
    }
  }
};

const loadArticle = async () => {
  const seq = ++loadSeq;
  const routeParamId = String(route.params.id);
  const requestedId = Number(routeParamId);

  loading.value = true;
  error.value = '';
  article.value = null;
  htmlContent.value = '';
  tocItems.value = [];
  relatedArticles.value = [];
  headingEls = [];
  activeTocId.value = '';
  readingProgress.value = 0;
  comments.value = [];
  commentForm.value = { guestName: '', guestEmail: '', content: '' };
  replyTarget.value = null;
  expandedComments.value = [];
  isSubmitting.value = false;
  detachZoom();

  const isStale = () => seq !== loadSeq || String(route.params.id) !== routeParamId;

  try {
    if (!Number.isInteger(requestedId)) throw new Error('invalid article id');
    const data: any = await request.get(`/articles/${requestedId}`);
    if (isStale()) return;
    article.value = data;
    htmlContent.value = renderMarkdown(data.content || '');

    let commentData: any[] = [];
    try {
      commentData = (await getComments(requestedId)) as any;
    } catch (commentErr) {
      console.error('获取评论失败', commentErr);
    }
    if (isStale()) return;
    comments.value = Array.isArray(commentData) ? commentData : [];

    loading.value = false;
    await nextTick();
    if (isStale()) return;
    setupMarkdownEnhancements();
    fetchRelated(data, seq);
    updateScrollState();
  } catch (err) {
    if (isStale()) return;
    console.error('获取文章失败', err);
    error.value = '这篇文章像风一样飘走了，可能已经被移走。';
    loading.value = false;
  }
};

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  loadArticle();
});

watch(
  () => route.params.id,
  () => {
    if (route.name === 'ArticleDetail') loadArticle();
  },
);

onBeforeUnmount(() => {
  loadSeq += 1;
  detachZoom();
  window.removeEventListener('scroll', onScroll);
  if (scrollRaf) cancelAnimationFrame(scrollRaf);
});
</script>

<template>
  <div class="pb-24 animate-fade-in relative z-10">
    <!-- 阅读进度条 -->
    <div class="fixed left-0 top-0 z-50 h-[3px] w-full pointer-events-none">
      <div
        class="h-full bg-gradient-to-r from-sakura via-[#f3a5b8] to-lavender transition-[width] duration-150 ease-out"
        :style="{ width: `${readingProgress}%` }"
      ></div>
    </div>

    <!-- 加载骨架 -->
    <div v-if="loading" class="mt-6 space-y-5">
      <div class="h-8 w-2/3 rounded-xl bg-white/55 animate-pulse"></div>
      <div class="h-4 w-1/3 rounded-full bg-white/45 animate-pulse"></div>
      <div class="h-72 w-full rounded-[2rem] bg-white/55 animate-pulse"></div>
      <div class="space-y-3 rounded-[2rem] bg-white/45 p-6">
        <div class="h-4 w-full rounded bg-white/60 animate-pulse"></div>
        <div class="h-4 w-11/12 rounded bg-white/60 animate-pulse"></div>
        <div class="h-4 w-4/5 rounded bg-white/60 animate-pulse"></div>
      </div>
    </div>

    <!-- 错误/空状态 -->
    <div v-else-if="error || !article" class="rounded-[2rem] border border-white/70 bg-white/60 p-12 text-center">
      <div class="mb-3 text-5xl">🍃</div>
      <p class="text-sm font-bold text-ink-light">{{ error || '风把文章吹走了...' }}</p>
      <router-link
        to="/archive"
        class="mt-5 inline-flex rounded-full border border-sakura/30 bg-sakura/10 px-5 py-2 text-xs font-bold text-sakura transition-all hover:bg-sakura hover:text-white"
      >
        返回文章库
      </router-link>
    </div>

    <template v-else>
      <!-- 面包屑 -->
      <nav class="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-light/60">
        <router-link
          to="/archive"
          class="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/55 px-3 py-1.5 transition-colors hover:border-sakura/50 hover:text-sakura"
        >
          ← 知识仓库
        </router-link>
        <span class="text-sakura/40">/</span>
        <router-link
          :to="categoryArchiveLink"
          class="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/55 px-3 py-1.5 font-bold transition-colors hover:border-sakura/60"
          :style="{ color: catMeta.color }"
        >
          <span>{{ catMeta.icon }}</span>
          <span>{{ article.category?.name || '未分类' }}</span>
        </router-link>
      </nav>

      <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <article class="min-w-0">
          <!-- 标题区 -->
          <header class="mb-7">
            <h1 class="text-2xl font-bold leading-tight tracking-tight text-ink-main md:text-4xl">
              {{ article.title }}
            </h1>
            <p
              v-if="article.summary"
              class="mt-5 border-l-2 border-sakura/60 pl-4 text-sm leading-7 text-ink-light/85 md:text-[15px]"
            >
              {{ article.summary }}
            </p>
            <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-light/65">
              <span>📅 {{ formatDate(article.createdAt) }}</span>
              <span>⏱️ 约 {{ readingMinutes }} 分钟阅读</span>
              <span>👁️ {{ article.views ?? 0 }} 次相遇</span>
            </div>
            <div
              v-if="showHeaderCover"
              class="mt-6 overflow-hidden rounded-[1.5rem] border border-white/70 shadow-[0_20px_50px_-30px_rgba(44,62,80,0.4)]"
            >
              <img :src="headerCoverUrl" :alt="article.title" class="max-h-[420px] w-full object-cover" />
            </div>
          </header>

          <!-- 移动端目录 -->
          <details
            v-if="tocItems.length"
            class="mb-5 rounded-2xl border border-white/70 bg-white/55 px-4 py-3 lg:hidden"
          >
            <summary class="cursor-pointer text-xs font-bold text-ink-main">
              📑 本文目录（{{ tocItems.length }}）
            </summary>
            <nav class="mt-3 space-y-1.5">
              <button
                v-for="item in tocItems"
                :key="item.id"
                type="button"
                class="block w-full truncate text-left text-xs transition-colors cursor-pointer"
                :class="[
                  item.level === 3 ? 'pl-4' : '',
                  activeTocId === item.id ? 'font-bold text-sakura' : 'text-ink-light/75 hover:text-sakura',
                ]"
                @click="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </button>
            </nav>
          </details>

          <!-- 正文纸张 -->
          <div
            class="article-paper rounded-[2rem] border border-white/70 px-5 py-7 shadow-[0_22px_60px_-34px_rgba(44,62,80,0.4)] md:px-10 md:py-10"
          >
            <div
              ref="markdownContainer"
              class="prose prose-sakura article-prose max-w-none"
              v-html="htmlContent"
            ></div>
          </div>

          <!-- 标签与回到顶部 -->
          <div class="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div class="flex flex-wrap gap-2">
              <router-link
                v-for="tag in article.tags"
                :key="tag.id"
                :to="{ path: '/archive', query: { tag: tag.name } }"
                class="rounded-full border border-sakura/25 bg-white/65 px-3 py-1 text-[11px] font-bold text-sakura transition-all hover:bg-sakura hover:text-white"
              >
                # {{ tag.name }}
              </router-link>
            </div>
            <button
              type="button"
              class="rounded-full border border-sakura/20 bg-white/55 px-3 py-1 text-[11px] font-bold text-ink-light/60 transition-all hover:border-sakura/50 hover:text-sakura cursor-pointer"
              @click="scrollToTop"
            >
              回到顶部 ↑
            </button>
          </div>

          <!-- 同分类文章 -->
          <section v-if="relatedArticles.length" class="mt-12">
            <div class="mb-4 flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 text-lg font-bold text-ink-main">
                <span>📚</span> 同分类文章
              </h2>
              <router-link
                :to="categoryArchiveLink"
                class="text-xs font-bold text-sakura hover:underline"
              >
                查看全部 {{ article.category?.name || '未分类' }} →
              </router-link>
            </div>
            <div class="grid gap-4 sm:grid-cols-3">
              <router-link
                v-for="item in relatedArticles"
                :key="item.id"
                :to="`/article/${item.id}`"
                class="group overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-sakura-soft"
              >
                <div class="aspect-[16/9] overflow-hidden rounded-xl bg-lavender/20">
                  <img
                    :src="relatedCover(item)"
                    class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    alt="相关文章封面"
                    loading="lazy"
                  />
                </div>
                <div class="px-2 pb-1 pt-3">
                  <p class="text-[10px] font-medium text-ink-light/50">{{ formatDate(item.createdAt) }}</p>
                  <h3 class="mt-1 text-sm font-bold leading-snug text-ink-main transition-colors group-hover:text-sakura line-clamp-2">
                    {{ item.title }}
                  </h3>
                </div>
              </router-link>
            </div>
          </section>
        </article>

        <!-- 桌面端粘性目录 -->
        <aside class="hidden lg:block sticky top-28">
          <div class="rounded-[1.5rem] border border-white/70 bg-white/60 p-4 shadow-[0_16px_40px_-30px_rgba(44,62,80,0.35)]">
            <p class="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-widest text-ink-main">
              📑 本文目录
            </p>
            <nav
              v-if="tocItems.length"
              class="max-h-[62vh] space-y-1.5 overflow-y-auto border-l border-sakura/20 pl-3 pr-1"
            >
              <button
                v-for="item in tocItems"
                :key="item.id"
                type="button"
                class="block w-full truncate text-left text-[11px] leading-5 transition-colors cursor-pointer"
                :class="[
                  item.level === 3 ? 'pl-3' : '',
                  activeTocId === item.id ? 'font-bold text-sakura' : 'text-ink-light/65 hover:text-sakura',
                ]"
                @click="scrollToHeading(item.id)"
              >
                {{ item.text }}
              </button>
            </nav>
            <p v-else class="text-[11px] text-ink-light/50">这篇文章没有小标题</p>
          </div>
        </aside>
      </div>

      <!-- 留言结界 -->
      <section id="comment-form-section" class="mt-14">
        <div class="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 class="flex items-center gap-2 text-xl font-bold text-ink-main">
              <span>💬</span> 留言结界
            </h2>
            <p class="mt-1 text-xs text-ink-light/55">留下你的想法，和来访的朋友聊两句。</p>
          </div>
          <span class="rounded-full border border-sakura/25 bg-white/60 px-3 py-1 text-[11px] font-bold text-sakura">
            共 {{ comments.length }} 条电波
          </span>
        </div>

        <div class="mb-8 rounded-[1.5rem] border border-white/70 bg-white/65 p-5 shadow-[0_16px_40px_-30px_rgba(44,62,80,0.35)]">
          <div
            v-if="replyTarget"
            class="mb-3 flex items-center justify-between rounded-xl border border-sakura/20 bg-sakura/10 px-3 py-1.5 text-xs font-bold text-sakura"
          >
            <span>正在回复 @{{ replyTarget.name }}</span>
            <button type="button" class="opacity-60 hover:opacity-100 cursor-pointer" @click="replyTarget = null">
              取消
            </button>
          </div>

          <div class="mb-3 flex flex-col gap-3 md:flex-row">
            <input
              v-model="commentForm.guestName"
              type="text"
              placeholder="你的昵称 (必填) *"
              class="flex-1 rounded-xl border border-sakura/25 bg-white/80 px-3 py-2 text-sm outline-none transition-all focus:border-sakura focus:ring-2 focus:ring-sakura/20"
            />
            <input
              v-model="commentForm.guestEmail"
              type="email"
              placeholder="邮箱 (选填)"
              class="flex-1 rounded-xl border border-sakura/25 bg-white/80 px-3 py-2 text-sm outline-none transition-all focus:border-sakura focus:ring-2 focus:ring-sakura/20"
            />
          </div>

          <textarea
            v-model="commentForm.content"
            rows="3"
            :placeholder="replyTarget ? `回复 @${replyTarget.name}...` : '写下你的足迹吧...'"
            class="w-full resize-none rounded-xl border border-sakura/25 bg-white/80 px-3 py-2 text-sm outline-none transition-all focus:border-sakura focus:ring-2 focus:ring-sakura/20"
          ></textarea>

          <div class="mt-3 flex justify-end">
            <button
              type="button"
              :disabled="isSubmitting"
              class="rounded-full bg-gradient-to-r from-sakura to-[#f5a3b6] px-6 py-1.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-sakura-soft disabled:opacity-60 cursor-pointer"
              @click="handleCommentSubmit"
            >
              {{ isSubmitting ? '正在冷却...' : '发送电波' }}
            </button>
          </div>
        </div>

        <div v-if="comments.length > 0" class="space-y-4">
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="group rounded-[1.5rem] border border-white/70 bg-white/60 p-4 transition-shadow hover:shadow-sm md:p-5"
          >
            <div class="flex gap-3">
              <img
                :src="mediaUrl(comment.avatar)"
                class="h-10 w-10 rounded-full border border-sakura/20 bg-white"
                alt="评论头像"
              />
              <div class="min-w-0 flex-1">
                <div class="mb-1 flex items-start justify-between gap-3">
                  <div class="flex flex-col">
                    <span class="text-xs font-bold text-sakura">{{ comment.guestName }}</span>
                    <span class="text-[9px] text-ink-light/45">{{ comment.ua }} · {{ formatDate(comment.createdAt) }}</span>
                  </div>
                  <button
                    type="button"
                    class="text-[10px] font-bold text-sakura transition-opacity hover:underline md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
                    @click="handleReply(comment)"
                  >
                    回复
                  </button>
                </div>
                <p class="whitespace-pre-wrap text-[13px] leading-6 text-ink-main">{{ comment.content }}</p>

                <div v-if="comment.replies && comment.replies.length > 0" class="mt-4 space-y-3">
                  <div
                    v-for="reply in (expandedComments.includes(comment.id) ? comment.replies : comment.replies.slice(0, 2))"
                    :key="reply.id"
                    class="ml-3 flex gap-2 rounded-xl border border-white/70 bg-white/50 p-3 md:ml-4"
                  >
                    <img :src="mediaUrl(reply.avatar)" class="h-7 w-7 rounded-full border border-sakura/10" alt="回复头像" />
                    <div class="min-w-0 flex-1">
                      <div class="mb-0.5 flex flex-wrap items-center gap-2">
                        <span class="text-[11px] font-bold text-sakura">{{ reply.guestName }}</span>
                        <span v-if="reply.replyTo" class="rounded bg-sakura/10 px-1.5 py-0.5 text-[9px] font-bold text-sakura">@{{ reply.replyTo }}</span>
                        <span class="text-[9px] text-ink-light/40">{{ reply.ua }}</span>
                      </div>
                      <p class="text-xs leading-normal text-ink-main">{{ reply.content }}</p>
                    </div>
                  </div>

                  <button
                    v-if="comment.replies.length > 2"
                    type="button"
                    class="ml-4 mt-1 text-[10px] font-bold text-sakura/60 transition-colors hover:text-sakura cursor-pointer"
                    @click="toggleExpand(comment.id)"
                  >
                    {{ expandedComments.includes(comment.id) ? '▲ 收起' : `▼ 展开其余 ${comment.replies.length - 2} 条回复` }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-else
          class="rounded-[1.5rem] border border-white/60 bg-white/40 p-8 text-center text-xs text-ink-light/50"
        >
          还没有留言，来写下第一条电波吧～
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.article-paper {
  background-color: #fffdf9;
  background-image: url('/noise.png');
  background-repeat: repeat;
}

.article-prose {
  font-size: 15px;
  line-height: 1.95;
}

:deep(.article-prose > :first-child) {
  margin-top: 0;
}

:deep(.article-prose h2) {
  margin-top: 2.1em;
  margin-bottom: 0.8em;
  padding-bottom: 0.45em;
  border-bottom: 1px solid rgba(255, 183, 197, 0.35);
  font-size: 1.35em;
  font-weight: 700;
  color: #2c3e50;
  scroll-margin-top: 110px;
}

:deep(.article-prose h3) {
  margin-top: 1.6em;
  margin-bottom: 0.6em;
  font-size: 1.13em;
  font-weight: 700;
  color: #2c3e50;
  scroll-margin-top: 110px;
}

:deep(.article-prose p) {
  margin-top: 0.9em;
  margin-bottom: 0.9em;
}

:deep(.article-prose a) {
  color: #cf7290;
  text-decoration: none;
  border-bottom: 1px dashed rgba(255, 183, 197, 0.7);
  word-break: break-all;
}

:deep(.article-prose a:hover) {
  color: #b55c7a;
  border-bottom-color: #b55c7a;
}

:deep(.article-prose blockquote) {
  margin: 1.2em 0;
  border-left: 3px solid #ffb7c5;
  border-radius: 0 12px 12px 0;
  background: rgba(255, 183, 197, 0.08);
  padding: 0.5em 1.1em;
  color: #4a4a4a;
  font-style: normal;
}

:deep(.article-prose pre) {
  position: relative;
  margin: 1.2em 0;
  overflow-x: auto;
  border-radius: 16px;
  background: #2e3440 !important;
  padding: 1.1rem 1.2rem;
  font-size: 12px;
  line-height: 1.7;
}

:deep(.article-prose pre code) {
  background: transparent !important;
  color: #d8dee9 !important;
  padding: 0 !important;
  font-size: inherit;
}

:deep(.article-prose :not(pre) > code) {
  border-radius: 6px;
  background: rgba(255, 183, 197, 0.16);
  color: #b45870;
  padding: 0.15em 0.4em;
  font-size: 0.88em;
}

:deep(.article-prose :not(pre) > code::before),
:deep(.article-prose :not(pre) > code::after) {
  content: '';
}

:deep(.article-prose img) {
  max-width: 100%;
  height: auto;
  border-radius: 16px;
  box-shadow: 0 12px 30px -18px rgba(44, 62, 80, 0.35);
  cursor: zoom-in;
}

:deep(.article-prose > p > img),
:deep(.article-prose > img) {
  display: block;
  width: auto;
  max-width: 85%;
  max-height: 460px;
  margin: 1.4em auto;
}

:deep(.article-prose .custom-chat-bubble img) {
  max-width: none;
  max-height: none;
  margin: 0;
  border-radius: 9999px;
  box-shadow: none;
  cursor: default;
}

:deep(.article-prose table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  font-size: 0.9em;
}

:deep(.article-prose th),
:deep(.article-prose td) {
  border: 1px solid rgba(255, 183, 197, 0.3);
  padding: 6px 10px;
}

:deep(.article-prose hr) {
  margin: 2em 0;
  border-color: rgba(255, 183, 197, 0.35);
}

:deep(.article-prose ul),
:deep(.article-prose ol) {
  margin: 0.8em 0;
  padding-left: 1.5em;
}

:deep(.article-prose li) {
  margin: 0.35em 0;
}

:deep(.article-prose strong) {
  color: #2c3e50;
}

:deep(.article-prose .code-copy-btn) {
  position: absolute;
  top: 10px;
  right: 10px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.08);
  color: #d8dee9;
  padding: 2px 9px;
  font-size: 10px;
  line-height: 1.6;
  opacity: 0;
  transition: opacity 0.2s ease, background 0.2s ease;
  cursor: pointer;
}

:deep(.article-prose pre:hover .code-copy-btn),
:deep(.article-prose .code-copy-btn:focus-visible) {
  opacity: 1;
}

:deep(.article-prose .code-copy-btn:hover) {
  background: rgba(255, 255, 255, 0.16);
}

@media (max-width: 768px) {
  .article-prose {
    font-size: 14.5px;
    line-height: 1.9;
  }

  :deep(.article-prose > p > img),
  :deep(.article-prose > img) {
    max-width: 100%;
    max-height: none;
  }
}
</style>
