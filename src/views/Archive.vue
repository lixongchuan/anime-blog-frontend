<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import request from '@/utils/request';
import { MEDIA_BASE } from '@/config';

const articles = ref<any[]>([]);
const loading = ref(true);
const searchQuery = ref(''); // ✨ 新增：用于魔法检索的关键词

// 🌸 引入本地保底图库
const defaultCovers = [
  '/fengmian/1.jpg', '/fengmian/2.png', '/fengmian/3.jpg',
  '/fengmian/4.jpg', '/fengmian/5.png', '/fengmian/6.jpg',
  '/fengmian/7.png', '/fengmian/8.png', '/fengmian/9.jpg',
  '/fengmian/10.png', '/fengmian/11.png', '/fengmian/12.jpg',
  '/fengmian/13.png', '/fengmian/14.png', '/fengmian/15.jpg'

];

const fetchArticles = async () => {
  try {
    const data: any = await request.get('/articles?pageSize=100'); // 列表页多拉取一些以供检索
    articles.value = data.list;
  } finally {
    loading.value = false;
  }
};

// 📅 日期格式化优化
const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });

// 🖼️ 封面获取逻辑
const getArticleCover = (article: any) => {
  if (article.coverUrl) {
    if (article.coverUrl.startsWith('http')) return article.coverUrl;
    return `${MEDIA_BASE}${article.coverUrl}`;
  }
  const index = article.id ? (article.id % defaultCovers.length) : 0;
  return defaultCovers[index];
};

// 🔍 纯前端秒搜逻辑：根据标题过滤文章
const filteredArticles = computed(() => {
  if (!searchQuery.value.trim()) return articles.value;
  const keyword = searchQuery.value.toLowerCase();
  return articles.value.filter(article => 
    article.title.toLowerCase().includes(keyword)
  );
});

onMounted(fetchArticles);
</script>

<template>
  <div class="max-w-4xl mx-auto pb-24 px-4 animate-fade-in relative z-10">
    
    <!-- 头部与检索区 -->
    <header class="mb-12 text-center flex flex-col items-center">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sakura/10 mb-4 shadow-inner border border-sakura/20">
        <span class="text-3xl">📚</span>
      </div>
      <h1 class="text-3xl font-bold text-ink-main mb-3 tracking-widest">知识仓库</h1>
      <p class="text-ink-light text-sm mb-8">在这里，沉淀了 {{ articles.length }} 篇魔法卷轴</p>

      <!-- ✨ 魔法检索框 -->
      <div class="relative w-full max-w-lg group">
        <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span class="text-xl opacity-50 group-focus-within:opacity-100 transition-opacity">🔍</span>
        </div>
        <input 
          v-model="searchQuery"
          type="text" 
          class="w-full bg-white/60 backdrop-blur-md border-2 border-sakura/20 text-ink-main text-sm rounded-full focus:ring-4 focus:ring-sakura/20 focus:border-sakura block pl-12 p-3.5 outline-none transition-all shadow-sm placeholder:text-ink-light/50 font-medium" 
          placeholder="输入卷轴名称进行施法检索..."
        >
      </div>
    </header>

    <!-- 骨架屏加载状态 -->
    <div v-if="loading" class="space-y-5">
      <div v-for="i in 8" :key="i" class="h-28 glass-card animate-pulse bg-white/40"></div>
    </div>

    <!-- 无检索结果提示 -->
    <div v-else-if="filteredArticles.length === 0" class="text-center py-20 glass-card">
      <span class="text-5xl opacity-50 mb-4 block">🫥</span>
      <p class="text-ink-light font-bold tracking-wider">结界内没有找到相关的卷轴...</p>
    </div>

    <!-- 🌟 优化后的独立云端卡片列表 -->
    <div v-else class="space-y-4">
      <div 
        v-for="article in filteredArticles" 
        :key="article.id"
        @click="$router.push(`/article/${article.id}`)"
        class="glass-card p-3 md:p-4 flex flex-col md:flex-row items-center gap-4 md:gap-6 hover:-translate-y-1 hover:shadow-sakura-soft cursor-pointer transition-all duration-300 group relative overflow-hidden"
      >
        <!-- 装饰性光晕 -->
        <div class="absolute -right-10 -top-10 w-32 h-32 bg-sakura/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

        <!-- 🖼️ 黄金比例缩略图 (左侧) -->
        <div class="w-full md:w-36 h-32 md:h-24 rounded-lg overflow-hidden flex-shrink-0 shadow-sm relative">
          <img 
            :src="getArticleCover(article)" 
            class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
            alt="文章封面"
          />
          <!-- 移动端显示的分类角标 -->
          <span class="md:hidden absolute top-2 left-2 px-2 py-0.5 bg-white/80 backdrop-blur-sm text-sakura rounded text-[10px] font-bold shadow-sm">
            {{ article.category?.name || '未分类' }}
          </span>
        </div>
        
        <!-- 📝 紧凑信息区 (中间) -->
        <div class="flex-1 min-w-0 w-full flex flex-col justify-center">
          <h3 class="text-base md:text-lg font-bold text-ink-main truncate group-hover:text-sakura transition-colors mb-2 md:mb-1.5">
            {{ article.title }}
          </h3>
          
          <div class="flex items-center gap-3 text-xs text-ink-light mt-auto">
            <span class="text-sakura/80 font-bold flex items-center gap-1">
              🕒 {{ formatDate(article.createdAt) }}
            </span>
            <span class="hidden md:inline text-sakura/30">|</span>
            <span class="flex gap-1.5 overflow-hidden">
              <span 
                v-for="tag in article.tags?.slice(0, 3)" 
                :key="tag.id" 
                class="px-2 py-0.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] whitespace-nowrap shadow-sm"
              >
                #{{ tag.name }}
              </span>
            </span>
          </div>
        </div>

        <!-- 🏷️ 数据与分类区 (右侧，PC端显示) -->
        <div class="hidden md:flex flex-col items-end justify-center shrink-0 pr-2">
          <div class="text-[11px] px-3 py-1 bg-sakura/5 text-sakura border border-sakura/20 rounded-full font-bold shadow-sm mb-2 group-hover:bg-sakura group-hover:text-white transition-colors">
            {{ article.category?.name || '未分类' }}
          </div>
          <div class="text-xs text-ink-light/60 font-medium flex items-center gap-1">
            👁️ {{ article.views || 0 }} 阅
          </div>
        </div>
        
      </div>
    </div>
  </div>
</template>