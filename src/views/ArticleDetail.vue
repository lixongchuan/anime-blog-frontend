<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import request from '@/utils/request';
import { renderMarkdown } from '@/utils/markdown';
import mediumZoom from 'medium-zoom';
import { getComments, submitComment } from '@/utils/api';
import { MEDIA_BASE } from '@/config'



const route = useRoute();
const article = ref<any>(null);
const htmlContent = ref('');
const loading = ref(true);

// 定义一个 ref 用于精确获取渲染完毕的 DOM 容器
const markdownContainer = ref<HTMLElement | null>(null);

const fetchArticleDetail = async () => {
  try {
    const id = Number(route.params.id);
    const data: any = await request.get(`/articles/${id}`);
    article.value = data;
    await fetchComments(id);
    htmlContent.value = renderMarkdown(data.content);

    // 两次 DOM 更新循环，确保 v-if 结构和 v-html 内容彻底挂载完毕
    nextTick(() => {
      setTimeout(() => {
        if (markdownContainer.value) {
          // 只获取这个容器内部的 img，绝对精准
          const images = markdownContainer.value.querySelectorAll('img');
          if (images.length > 0) {
            mediumZoom(images, {
              margin: 24,
              background: '#FDFBF7', // 纸张纹理底色
            });
          }
        }
      }, 100); // 轻微延迟，防止大图片未渲染出占位
    });

  } catch (error) {
    console.error('获取文章失败', error);
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
};

onMounted(fetchArticleDetail);


// 评论区状态
const comments = ref<any[]>([]);
const commentForm = ref({ guestName: '', guestEmail: '', content: '' });
const isSubmitting = ref(false);

// 获取评论
const fetchComments = async (id: number) => {
  try {
    const data: any = await getComments(id);
    comments.value = data;
  } catch (error) {
    console.error('获取评论失败');
  }
};

// 提交评论
const handleCommentSubmit = async () => {
  if (!commentForm.value.guestName.trim() || !commentForm.value.content.trim()) {
    return alert('昵称和想说的话不能为空哦！');
  }
  
  isSubmitting.value = true;
  try {
    const articleId = Number(route.params.id);
    await submitComment(articleId, commentForm.value);
    
    // 清空表单，保留昵称和邮箱方便下次评论
    commentForm.value.content = '';
    // 重新拉取评论列表
    await fetchComments(articleId);
  } catch (error) {
    alert('发送电波失败了，请稍后再试');
  } finally {
    isSubmitting.value = false;
  }
};

</script>

<template>
  <div class="max-w-4xl mx-auto pb-20 animate-fade-in relative z-10">
    
    <div v-if="loading" class="space-y-4 mt-6">
      <div class="h-8 w-1/2 bg-white/50 rounded animate-pulse"></div>
      <div class="h-64 w-full bg-white/50 rounded animate-pulse mt-8"></div>
    </div>

    <article v-else-if="article">
      <!-- 头部信息紧凑化：mt-10 -> mt-4, space-y-5 -> space-y-3 -->
      <header class="mb-6 mt-4 text-center space-y-3">
        <!-- 标题字号下调：text-4xl -> text-2xl/3xl -->
        <h1 class="text-2xl md:text-3xl font-bold text-ink-main leading-tight drop-shadow-sm">
          {{ article.title }}
        </h1>
        <div class="flex items-center justify-center gap-3 text-[11px] font-bold text-ink-light tracking-wide">
          <span class="opacity-70">📅 {{ formatDate(article.createdAt) }}</span>
          <span class="opacity-70">👁️ {{ article.views }} 次相遇</span>
          <span class="px-2 py-0.5 bg-sakura/10 text-sakura border border-sakura/20 rounded">
            {{ article.category?.name || '未分类' }}
          </span>
        </div>
      </header>

      <!-- 封面图高度限制降低：max-h-[450px] -> max-h-[300px] -->
      <div v-if="article.coverUrl" class="mb-8 rounded-soft overflow-hidden shadow-sm max-h-[300px]">
        <img :src="`${MEDIA_BASE}${article.coverUrl}`" class="w-full h-full object-cover" />
      </div>

      <!-- 🌟 核心修改：移除 text-lg 和 leading-loose，缩减 p-12 -> p-6 -->
      <div 
        ref="markdownContainer"
        class="glass-card p-6 md:p-8 prose prose-sakura max-w-none shadow-sm font-sans text-sm md:text-[15px] leading-7 tracking-normal overflow-x-hidden"
        v-html="htmlContent"
      ></div>

      <!-- 底部标签紧凑化 -->
      <div class="mt-8 flex flex-wrap gap-2 justify-center">
        <span 
          v-for="tag in article.tags" 
          :key="tag.id"
          class="px-3 py-1 bg-white border border-sakura/30 text-sakura rounded text-[11px] font-bold shadow-sm"
        >
          # {{ tag.name }}
        </span>
      </div>
    </article>

    <!-- 404 空状态 -->
    <div v-else class="text-center py-40">
      <div class="text-6xl mb-4 animate-bounce">🍃</div>
      <p class="text-ink-light font-bold">风把文章吹走了...</p>
    </div>
    <!-- ================= 💭 留言结界 ================= -->
    <!-- 边距紧凑化：mt-20 -> mt-12, 标题字号 text-2xl -> text-xl -->
    <section v-if="!loading && article" class="mt-12 pt-8 border-t border-sakura/20">
      <h3 class="text-xl font-bold text-ink-main mb-6 flex items-center gap-2">
        <span class="text-2xl animate-bounce">💬</span> 
        留言结界 
        <span class="text-xs font-normal text-ink-light bg-sakura/10 px-2 py-0.5 rounded-full ml-auto">
          共 {{ comments.length }} 条电波
        </span>
      </h3>

      <!-- 表单变窄：p-8 -> p-5 -->
      <div class="glass-card p-5 mb-8 shadow-sm border border-white/60 relative overflow-hidden group">
        <div class="flex flex-col md:flex-row gap-3 mb-3 relative z-10">
          <!-- 输入框变薄：py-3 -> py-2 -->
          <input 
            v-model="commentForm.guestName" 
            type="text" 
            placeholder="你的昵称 (必填) *" 
            class="flex-1 bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50 text-ink-main"
          />
          <input 
            v-model="commentForm.guestEmail" 
            type="email" 
            placeholder="邮箱 (选填，保密)" 
            class="flex-1 bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50 text-ink-main"
          />
        </div>
        
        <div class="relative z-10">
          <textarea 
            v-model="commentForm.content" 
            rows="3" 
            placeholder="写下你的足迹吧..." 
            class="w-full bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50 text-ink-main resize-none"
          ></textarea>
        </div>

        <div class="flex justify-end mt-3 relative z-10">
          <button 
            @click="handleCommentSubmit"
            :disabled="isSubmitting"
            class="px-6 py-1.5 bg-sakura text-white rounded font-bold text-sm shadow-sm hover:bg-lavender hover:text-ink-main hover:-translate-y-0.5 transition-all"
          >
            {{ isSubmitting ? '发送中...' : 'B..iu' }}
          </button>
        </div>
      </div>

      <div v-if="comments.length > 0" class="space-y-4">
        <div 
          v-for="comment in comments" 
          :key="comment.id"
          class="glass-card p-4 flex gap-3 border border-white/40 hover:shadow-sm transition-all group"
        >
          <img 
            :src="`https://api.dicebear.com/7.x/miniavs/svg?seed=${comment.guestName}&backgroundColor=transparent`" 
            alt="avatar" 
            class="w-10 h-10 rounded-full border border-sakura/30 bg-white/50 group-hover:rotate-12 transition-transform"
          />
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="font-bold text-sakura text-xs">{{ comment.guestName }}</span>
              <span class="text-[9px] text-ink-light opacity-60">{{ formatDate(comment.createdAt) }}</span>
            </div>
            <p class="text-ink-main text-[13px] leading-normal whitespace-pre-wrap">{{ comment.content }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>