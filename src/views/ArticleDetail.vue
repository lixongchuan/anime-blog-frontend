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

// 定义一个 ref 用于获取渲染完毕的 DOM 容器
const markdownContainer = ref<HTMLElement | null>(null);

const fetchArticleDetail = async () => {
  try {
    const id = Number(route.params.id);
    const data: any = await request.get(`/articles/${id}`);
    article.value = data;
    await fetchComments(id);
    htmlContent.value = renderMarkdown(data.content);

    // 两次 DOM 更新循环
    nextTick(() => {
      setTimeout(() => {
        if (markdownContainer.value) {
          // 获取这个容器内部的 img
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
const replyTarget = ref<{ id: number, name: string } | null>(null);
const expandedComments = ref<number[]>([]); // 记录哪些父评论被展开了

// --- 新增：处理回复点击 ---
const handleReply = (comment: any) => {
  replyTarget.value = { id: comment.id, name: comment.guestName };
  // 平滑滚动到评论框位置
  document.getElementById('comment-form-section')?.scrollIntoView({ behavior: 'smooth' });
};

// --- 新增：切换折叠状态 ---
const toggleExpand = (id: number) => {
  if (expandedComments.value.includes(id)) {
    expandedComments.value = expandedComments.value.filter(i => i !== id);
  } else {
    expandedComments.value.push(id);
  }
};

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
    // 这里的参数要和后端对接：包含 parentId 和 replyTo
    await request.post(`/articles/${articleId}/comments`, {
      ...commentForm.value,
      parentId: replyTarget.value?.id || null,
      replyTo: replyTarget.value?.name || null
    });
    
    // 清空逻辑
    commentForm.value.content = '';
    replyTarget.value = null; // 发送后重置回复对象
    
    await fetchComments(articleId);
  } catch (error: any) {
    // 捕获后端的 429 冷却错误并显示
    alert(error.response?.data?.message || '发送电波失败了');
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
      <!-- 头部信息紧凑化 -->
      <header class="mb-6 mt-4 text-center space-y-3">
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
    <!-- 边距紧凑-->
    <section v-if="!loading && article" id="comment-form-section" class="mt-12 pt-8 border-t border-sakura/20">
  <h3 class="text-xl font-bold text-ink-main mb-6 flex items-center gap-2">
    <span class="text-2xl animate-bounce">💬</span> 
    留言结界 
    <span class="text-xs font-normal text-ink-light bg-sakura/10 px-2 py-0.5 rounded-full ml-auto">
      共 {{ comments.length }} 条电波
    </span>
  </h3>

  <!-- ✍️ 发送表单 -->
  <div class="glass-card p-5 mb-8 shadow-sm border border-white/60 relative group">
    <!-- 🌟 新增：正在回复谁的提示 -->
    <div v-if="replyTarget" class="flex justify-between items-center bg-sakura/10 px-3 py-1.5 rounded text-xs text-sakura font-bold mb-3 border border-sakura/20">
      <span>正在回复 @{{ replyTarget.name }}</span>
      <button @click="replyTarget = null" class="opacity-60 hover:opacity-100">取消</button>
    </div>

    <div class="flex flex-col md:flex-row gap-3 mb-3 relative z-10">
      <input v-model="commentForm.guestName" type="text" placeholder="你的昵称 (必填) *" class="flex-1 bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50" />
      <input v-model="commentForm.guestEmail" type="email" placeholder="邮箱 (选填)" class="flex-1 bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50" />
    </div>
    
    <textarea v-model="commentForm.content" rows="3" :placeholder="replyTarget ? `回复 @${replyTarget.name}...` : '写下你的足迹吧...'" class="w-full bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura focus:ring-1 focus:ring-sakura/50 resize-none"></textarea>

    <div class="flex justify-end mt-3 relative z-10">
      <button @click="handleCommentSubmit" :disabled="isSubmitting" class="px-6 py-1.5 bg-sakura text-white rounded font-bold text-sm shadow-sm hover:bg-lavender hover:text-ink-main transition-all">
        {{ isSubmitting ? '正在冷却...' : 'B..iu' }}
      </button>
    </div>
  </div>

  <!-- 📜 评论展示列表 -->
  <div v-if="comments.length > 0" class="space-y-6">
    <div v-for="comment in comments" :key="comment.id" class="group">
      <!-- 父级评论 -->
      <div class="glass-card p-4 flex gap-3 border border-white/40 hover:shadow-sm transition-all relative">
        <!-- 随机头像逻辑：这里路径根据后端返回的 avatar 字段 -->
        <img :src="`${MEDIA_BASE}${comment.avatar}`" class="w-10 h-10 rounded-full border border-sakura/20 bg-white" />
        
        <div class="flex-1">
          <div class="flex items-center justify-between mb-1">
            <div class="flex flex-col">
              <span class="font-bold text-sakura text-xs">{{ comment.guestName }}</span>
              <!-- 🌟 UA 和系统信息展示 -->
              <span class="text-[9px] text-ink-light opacity-50">{{ comment.ua }} · {{ formatDate(comment.createdAt) }}</span>
            </div>
            <!-- 🌟 回复按钮 -->
            <button @click="handleReply(comment)" class="text-[10px] font-bold text-sakura opacity-0 group-hover:opacity-100 transition-opacity">回复</button>
          </div>
          <p class="text-ink-main text-[13px] leading-normal whitespace-pre-wrap">{{ comment.content }}</p>

          <!-- 🌟 楼中楼渲染 -->
          <div v-if="comment.replies && comment.replies.length > 0" class="mt-4 space-y-3">
            <!-- 折叠逻辑：如果不在 expandedComments 里，只显示前 2 条 -->
            <div 
              v-for="(reply, idx) in (expandedComments.includes(comment.id) ? comment.replies : comment.replies.slice(0, 2))" 
              :key="reply.id"
              class="flex gap-2 bg-white/30 p-2 rounded-lg border border-white/40 ml-4 animate-fade-in"
            >
              <img :src="`${MEDIA_BASE}${reply.avatar}`" class="w-7 h-7 rounded-full border border-sakura/10" />
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="font-bold text-sakura text-[11px]">{{ reply.guestName }}</span>
                  <!-- 🌟 @ 展示 -->
                  <span v-if="reply.replyTo" class="px-1.5 py-0.5 bg-sakura/10 text-sakura text-[9px] rounded font-bold">@{{ reply.replyTo }}</span>
                  <span class="text-[9px] text-ink-light opacity-40">{{ reply.ua }}</span>
                </div>
                <p class="text-ink-main text-[12px] leading-snug">{{ reply.content }}</p>
              </div>
            </div>

            <!-- 展开/收起按钮 -->
            <button v-if="comment.replies.length > 2" @click="toggleExpand(comment.id)" class="text-[10px] font-bold text-sakura/60 hover:text-sakura ml-6 mt-1 transition-colors">
              {{ expandedComments.includes(comment.id) ? '▲ 收起' : `▼ 展开其余 ${comment.replies.length - 2} 条回复` }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
  </div>
</template>

<style scoped>
/* ==========================================
    文章图片尺寸约束
   ========================================== */
:deep(.prose > p > img), 
:deep(.prose > img) {
  max-width: 70% !important; /* 最大宽度限制为容器的 60%（可按需调成 50% 或 80%） */
  max-height: 380px !important; /* 限制最大高度，防止竖屏长图霸屏 */
  width: auto !important; 
  height: auto !important;
  display: block !important;    /* 配合 margin 实现居中 */
  margin: 20px auto !important; /* 上下留白，左右居中 */
  border-radius: 8px !important; /* 二次元必备的圆角 */
  box-shadow: 0 4px 12px rgba(255, 183, 197, 0.3) !important; /* 樱花色柔和阴影 */
  transition: transform 0.3s ease;
  cursor: zoom-in; /* 配合 medium-zoom 提示用户可点击放大 */

}

/* 如果图片是在自定义的短代码容器里，重置约束 */
:deep(.prose [class*="say"] img),
:deep(.prose [class*="avatar"] img),
:deep(.prose .no-zoom img) {
  max-width: none !important;
  max-height: none !important;
  margin: 0 !important;
  display: inline-block !important;
  box-shadow: none !important;
  cursor: default !important;
}

/* 📱 移动端自适应：让图片占满屏幕宽度以节省空间 */
@media (max-width: 768px) {
  :deep(.prose > p > img), :deep(.prose > img) {
    max-width: 100% !important;
    border-radius: 6px !important;
  }
}

/* 其他小动画 */
.animate-fade-in {
  animation: fadeIn 0.5s ease forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>