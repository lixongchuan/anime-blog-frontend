<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import request from '@/utils/request';
import { MEDIA_BASE } from '@/config'

const articles = ref<any[]>([]);
const loading = ref(true);

// 🌸 引用本地 /public/fengmian 目录下的图片
const defaultCovers = [
  '/fengmian/1.jpg', '/fengmian/2.png', '/fengmian/3.jpg',
  '/fengmian/4.jpg', '/fengmian/5.png', '/fengmian/6.jpg',
  '/fengmian/7.png', '/fengmian/8.png', '/fengmian/9.jpg',
  '/fengmian/10.png', '/fengmian/11.png', '/fengmian/12.jpg',
  '/fengmian/13.png', '/fengmian/14.png', '/fengmian/15.jpg'

];
const fetchArticles = async () => {
  try {
    const data: any = await request.get('/articles');
    articles.value = data.list;
  } finally {
    loading.value = false;
  }
};

// 🌟 首页只取前 3 篇最新文章
const latestArticles = computed(() => articles.value.slice(0, 3));

// 📅 日期格式化
const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

// 🖼️ 获取封面图的核心逻辑
const getArticleCover = (article: any) => {
  // 1. 如果数据库里存了封面图
  if (article.coverUrl) {
    // 如果是完整的外部链接 (http开头)，直接返回
    if (article.coverUrl.startsWith('http')) {
      return article.coverUrl;
    }
    // 如果是后端上传的相对路径，拼接 MEDIA_BASE (例如 http://localhost:3000)
    return `${MEDIA_BASE}${article.coverUrl}`;
  }
  
  // 2. 如果数据库里没有封面 (null)，则从本地 fengmian 文件夹里随机取一张
  // 使用 ID 取模，确保同一篇文章每次刷新看到的保底图都是同一张
  const index = article.id ? (article.id % defaultCovers.length) : 0;
  return defaultCovers[index];
};

// 📝 获取摘要的逻辑 
const getArticleSummary = (article: any) => {
  if (article.summary) return article.summary;
  return '魔法使太忙啦，还没有为这篇文章施展摘要提取魔法。但点开看看，里面一定藏着治愈的星光... ✨';
};

onMounted(fetchArticles);
</script>

<template>
  <div class="space-y-12 pb-12 animate-fade-in">
    
    <!-- 1. 沉浸式头图  -->
    <header class="relative w-full h-[360px] md:h-[420px] rounded-soft overflow-hidden shadow-sakura-soft group">
      <div class="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105" style="background-image: url('/fengmian/9.jpg');"></div>

      <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col items-center justify-center text-white">
        <!-- 字体加大，增加阴影 -->
        <h1 class="text-4xl md:text-5xl font-bold tracking-tight drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] animate-fade-in">探索 · 治愈 · 代码</h1>
        <div class="mt-6 glass-card border-none bg-white/20 backdrop-blur-md px-8 py-2 rounded-full shadow-lg">
          <span class="font-sans text-sm md:text-base tracking-widest text-white drop-shadow-md">「 纸张的温度，代码的诗意 」</span>
        </div>
      </div>
    </header>

    <!-- 2. 🌟主理人名片-->
    <section class="glass-card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm relative overflow-hidden">
      <!-- 装饰背景 -->
      <div class="absolute -right-10 -top-10 text-9xl opacity-5 select-none pointer-events-none">🌸</div>
      
      <!-- 动态头像 -->
      <div class="w-24 h-24 rounded-full border-4 border-white shadow-sakura-soft overflow-hidden flex-shrink-0">
        <img src="/fengmian/6.jpg" class="w-full h-full object-cover" />
      </div>
      
      <div class="flex-1 text-center md:text-left">
        <h2 class="text-xl font-bold text-ink-main mb-2">主理人 / 魔法使</h2>
        <p class="text-sm text-ink-light leading-relaxed mb-4 max-w-xl">
          欢迎来到我的二次元数字小屋。我在这里记录全栈开发的打怪日常、分享好听的 FLAC 治愈系音乐，偶尔写写生活随笔。
        </p>
        <div class="flex gap-4 justify-center md:justify-start">
          <router-link to="/about" class="text-xs font-bold text-sakura bg-sakura/10 px-4 py-1.5 rounded-full hover:bg-sakura hover:text-white transition-colors">关于我 & 友链</router-link>
          <a href="https://github.com/lixongchuan" target="_blank" class="text-xs font-bold text-ink-light bg-white border border-sakura/20 px-4 py-1.5 rounded-full hover:border-sakura transition-colors">GitHub</a>
        </div>
      </div>
    </section>

    <!-- 3. 🌟 ：交错时间轴展示最新文章 -->
    <section>
      <div class="flex items-center gap-3 mb-8">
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
          class="relative flex flex-col md:flex-row items-center gap-8 group cursor-pointer"
          :class="{ 'md:flex-row-reverse': index % 2 !== 0 }" 
          @click="$router.push(`/article/${article.id}`)"
        >
          <div class="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-paper border-4 border-sakura z-10 shadow-[0_0_10px_rgba(255,183,197,0.5)] group-hover:scale-150 transition-transform"></div>

          <!-- ✨ 封面大图区 -->
          <div class="w-full md:w-1/2 h-48 md:h-56 glass-card p-1 overflow-hidden shadow-sm group-hover:shadow-sakura-soft transition-all duration-500"
               :class="{ 'md:origin-right group-hover:-rotate-1': index % 2 === 0, 'md:origin-left group-hover:rotate-1': index % 2 !== 0 }">
            <div class="w-full h-full bg-lavender/30 rounded overflow-hidden relative">
              
              <!-- 动态绑定封面 -->
              <img 
                :src="getArticleCover(article)" 
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                alt="封面图"
              />
              
              <span class="absolute top-3 left-3 px-3 py-1 bg-white/80 backdrop-blur-sm text-sakura rounded text-[10px] font-bold shadow-sm">
                {{ article.category?.name || '未分类' }}
              </span>
            </div>
          </div>

          <!-- ✨ 文字介绍区-->
          <div class="w-full md:w-1/2 flex flex-col justify-center" :class="{ 'md:text-right md:items-end': index % 2 === 0, 'md:text-left md:items-start': index % 2 !== 0 }">
            <span class="text-sakura text-xs font-bold mb-2 tracking-widest flex items-center gap-1">
              🕒 {{ formatDate(article.createdAt) }}
            </span>
            <h3 class="text-xl md:text-2xl font-bold text-ink-main mb-4 group-hover:text-sakura transition-colors line-clamp-2">
              {{ article.title }}
            </h3>
            
            <!-- 动态绑定摘要 -->
            <p class="text-sm text-ink-light leading-relaxed mb-6 line-clamp-3 md:w-5/6">
              {{ getArticleSummary(article) }}
            </p>
            
            <div class="flex items-center gap-2">
              <span v-for="tag in article.tags?.slice(0,3)" :key="tag.id" class="text-[10px] px-2 py-0.5 bg-white border border-sakura/20 text-ink-light rounded shadow-sm">
                #{{ tag.name }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-12 text-center">
        <router-link to="/archive" class="inline-block px-8 py-2.5 bg-white border border-sakura text-sakura font-bold rounded-full hover:bg-sakura hover:text-white transition-all shadow-sm hover:shadow-sakura-soft">
          查看全部文章检索 📚
        </router-link>
      </div>
    </section>

  </div>
</template>