<script setup lang="ts">
import { ref, onMounted } from 'vue';
import request from '@/utils/request';
import { MEDIA_BASE } from '@/config'


const articles = ref<any[]>([]);
const loading = ref(true);

const fetchArticles = async () => {
  try {
    const data: any = await request.get('/articles?pageSize=50'); // 列表页多拉取一些
    articles.value = data.list;
  } finally {
    loading.value = false;
  }
};
const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });

onMounted(fetchArticles);
</script>

<template>
  <div class="max-w-4xl mx-auto pb-20 animate-fade-in">
    <header class="mb-10 text-center">
      <h1 class="text-3xl font-bold text-ink-main mb-2">知识仓库 📚</h1>
      <p class="text-ink-light text-sm">高效检索所有的魔法卷轴 (共 {{ articles.length }} 篇)</p>
    </header>

    <div v-if="loading" class="space-y-4">
      <div v-for="i in 8" :key="i" class="h-20 glass-card animate-pulse"></div>
    </div>

    <!-- 🌟 高密度紧凑列表 -->
    <div v-else class="glass-card p-4 md:p-6 shadow-sm">
      <div 
        v-for="article in articles" 
        :key="article.id"
        @click="$router.push(`/article/${article.id}`)"
        class="group flex items-center gap-4 p-3 rounded hover:bg-white/60 cursor-pointer transition-colors border-b border-sakura/10 last:border-0"
      >
        <!-- 极小缩略图 -->
        <div class="w-16 h-12 md:w-20 md:h-16 rounded overflow-hidden flex-shrink-0 bg-lavender/30">
          <img v-if="article.coverUrl" :src="`${MEDIA_BASE}${article.coverUrl}`" class="w-full h-full object-cover group-hover:scale-110 transition-duration-500" />
        </div>
        
        <!-- 紧凑信息区 -->
        <div class="flex-1 min-w-0">
          <h3 class="text-sm md:text-base font-bold text-ink-main truncate group-hover:text-sakura transition-colors">
            {{ article.title }}
          </h3>
          <div class="flex items-center gap-3 mt-1 text-[10px] text-ink-light">
            <span class="text-sakura font-bold">{{ formatDate(article.createdAt) }}</span>
            <span class="hidden md:inline">·</span>
            <span class="hidden md:inline truncate">
              标签: <span v-for="tag in article.tags" :key="tag.id" class="mr-1">#{{ tag.name }}</span>
            </span>
          </div>
        </div>

        <div class="hidden md:block text-[10px] px-2 py-0.5 bg-sakura/10 text-sakura border border-sakura/20 rounded">
          {{ article.category?.name || '未分类' }}
        </div>
      </div>
    </div>
  </div>
</template>