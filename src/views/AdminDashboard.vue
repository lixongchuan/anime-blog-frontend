<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import request from '@/utils/request'; 
import { getDashboardStats, getCategories } from '@/utils/api';
import { MEDIA_BASE } from '@/config';

// ==========================================
// 🛡️ 1. 魔法结界 (密码锁) 状态 
// ==========================================
const ADMIN_TOKEN_KEY = 'admin_token';

const isUnlocked = ref(
  typeof window !== 'undefined' && Boolean(localStorage.getItem(ADMIN_TOKEN_KEY))
);
const secretCode = ref('');
const isShaking = ref(false);
const unlockError = ref('');

// 校验管理口令：后端 /api/admin/login 通过后下发管理令牌并解锁
const tryUnlock = async () => {
  const password = secretCode.value.trim();
  if (!password) {
    isShaking.value = true;
    setTimeout(() => { isShaking.value = false; }, 500);
    return;
  }
  try {
    const data: any = await request.post('/admin/login', { password });
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
    isUnlocked.value = true;
    unlockError.value = '';
    secretCode.value = '';
    loadData(); // 解锁后才去拉取后台机密数据
  } catch (error) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    unlockError.value = '咒语错误，结界拒绝了你的请求...';
    isShaking.value = true;
    secretCode.value = '';
    setTimeout(() => { isShaking.value = false; }, 500);
  }
};
// ==========================================
// 2. 控制台核心状态
// ==========================================
const isWriting = ref(false); 
const isManagingCategories = ref(false); 

// 🌟 专属的打开弹窗函数
const openCategoryPanel = () => {
  isManagingCategories.value = true;
};
const stats = ref({ articlesTotal: 0, categoriesTotal: 0, tagsTotal: 0, visitors: 0 });
const categories = ref<any[]>([]);
const adminArticles = ref<any[]>([]);

const form = ref<{ id: number | null, title: string, categoryId: number, tagsInput: string, content: string }>({ 
  id: null, title: '', categoryId: 1, tagsInput: '', content: '' 
});
const newCategory = ref({ name: '', desc: '' }); 

const vditorRef = ref<HTMLDivElement | null>(null);
let vditorInstance: Vditor | null = null; 

// ==========================================
// 3. 数据拉取
// ==========================================
const loadData = async () => {
  try {
    const [statsData, catesData, articlesData] = await Promise.all([
      getDashboardStats(),
      getCategories(),
      request.get<any>('/articles?pageSize=30') 
    ]);
    stats.value = statsData;
    categories.value = catesData as any;
    
    // 兼容后端数据结构解析
    adminArticles.value = articlesData.list ? articlesData.list : articlesData;

    if (categories.value.length > 0 && !form.value.categoryId) {
      form.value.categoryId = categories.value[0].id;
    }
  } catch (error) {
    console.error('结界数据读取失败', error);
  }
};

onMounted(async () => {
  if (!isUnlocked.value) return;
  try {
    // 已有令牌先校验一次，失效则回到结界界面
    await request.get('/admin/verify');
    loadData();
  } catch {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    isUnlocked.value = false;
  }
});

// ==========================================
// 📷 Vditor 图片上传魔法阵
// ==========================================
const vditorUploadConfig = {
  accept: 'image/png, image/jpeg, image/gif, image/webp', 
  handler: async (files: File[]) => {
    if (!vditorInstance) return null;
    
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file); // 这里的 'file' 对应后端 multer 的 .single('file')

      try {
        // 请求你的后端上传接口
        const res: any = await request.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        // 兼容你的 Axios 拦截器。
        // 如果拦截器直接返回了 data，就是 res.url；如果没有拦截，就是 res.data.data.url
        const resultData = res.data ? res.data : res; 
        const imagePath = resultData.url;

        if (imagePath) {
          // 注意：你在代码顶部引入了 MEDIA_BASE，这里要拼接上完整域名！
          // 例如：http://localhost:3000 + /uploads/xxx.png
          const fullImageUrl = `${MEDIA_BASE}${imagePath}`;
          const imgMarkdown = `\n![${file.name}](${fullImageUrl})\n`;
          
          vditorInstance.insertValue(imgMarkdown);
        } else {
          alert('解析图片链接失败，灵力中断...');
        }
      } catch (error) {
        console.error('图片上传失败:', error);
        alert('图片上传失败，结界拒绝了你的请求！');
      }
    }
    return null; // 告诉 Vditor：我已经处理好了，你别管了
  }
};

// ==========================================
// 4. Vditor 魔法生命周期
// ==========================================
const toggleWritePanel = () => {
  isWriting.value = !isWriting.value;
  
  if (isWriting.value) {
    nextTick(() => {
      if (vditorInstance) { vditorInstance.destroy(); vditorInstance = null; }
      if (vditorRef.value) {
        vditorInstance = new Vditor(vditorRef.value, {
          height: '65vh', mode: 'ir', toolbarConfig: { pin: true }, cache: { enable: false }, 
          upload: vditorUploadConfig, 
          placeholder: '开始施放你的文字魔法...\n\n试试输入: [say name="我" emotion="happy"]Hello[/say]',
          theme: 'classic',
          after: () => { if (form.value.content) vditorInstance?.setValue(form.value.content); }
        });
      }
    });
  } else {
    if (vditorInstance) {
      form.value.content = vditorInstance.getValue();
      vditorInstance.destroy(); vditorInstance = null;
    }
    form.value.id = null; form.value.title = ''; form.value.tagsInput = ''; form.value.content = '';
  }
};

// ==========================================
// 5. 增/改/删 文章逻辑
// ==========================================
const handlePublish = async () => {
  if (!vditorInstance) return;
  const content = vditorInstance.getValue();
  if (!form.value.title || !content) return alert('标题和内容不能为空哦！');

  try {
    const tags = form.value.tagsInput.split(/[,，]/).map(t => t.trim()).filter(Boolean);
    const payload = { title: form.value.title, content, categoryId: form.value.categoryId, tags };

    if (form.value.id) {
      await request.put(`/articles/${form.value.id}`, payload);
      alert('🎉 魔法卷轴修改成功！摘要已重新生成！');
    } else {
      await request.post('/articles', payload);
      alert('🎉 魔法卷轴发布成功！AI已提取摘要！');
    }
    
    form.value = { id: null, title: '', categoryId: form.value.categoryId, tagsInput: '', content: '' };
    isWriting.value = false;
    if (vditorInstance) { vditorInstance.destroy(); vditorInstance = null; }
    await loadData(); 
  } catch (error) {
    alert('施法失败，结界波动...');
  }
};

const handleEdit = async (articleId: number) => {
  try {
    const res: any = await request.get(`/articles/${articleId}`);
    const detail = res.data ? res.data : res;

    form.value.id = detail.id;
    form.value.title = detail.title || '';
    form.value.categoryId = detail.categoryId || categories.value[0]?.id;
    form.value.tagsInput = detail.tags?.map((t: any) => t.name).join(', ') || '';
    form.value.content = detail.content || '';

    isWriting.value = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    nextTick(() => {
      if (vditorInstance) { vditorInstance.destroy(); vditorInstance = null; }
      if (vditorRef.value) {
        vditorInstance = new Vditor(vditorRef.value, {
          height: '65vh', mode: 'ir', toolbarConfig: { pin: true }, cache: { enable: false },
          upload: vditorUploadConfig,
          after: () => { if (form.value.content) vditorInstance?.setValue(form.value.content); }
        });
      }
    });
  } catch (error) {
    alert('连接结界失败，无法读取卷轴内容...');
  }
};

const handleDelete = async (articleId: number, title: string) => {
  if (!confirm(`⚠️ 警告！你确定要施放毁灭魔法，永久粉碎卷轴《${title}》吗？`)) return;
  try {
    await request.delete(`/articles/${articleId}`);
    alert('💥 卷轴已化为灰烬...');
    await loadData();
  } catch (error) {
    alert('毁灭失败，对方使用了结界护盾！');
  }
};

// ==========================================
// 6. 分类管理
// ==========================================
const handleAddCategory = async () => {
  if (!newCategory.value.name) return alert('分类名称不能为空');
  try {
    await request.post('/categories', { name: newCategory.value.name, desc: newCategory.value.desc });
    alert('✨ 新的魔法分类已诞生！');
    newCategory.value = { name: '', desc: '' }; isManagingCategories.value = false;         
    await loadData();                           
  } catch (error) {
    alert('分类创建失败，可能是名字重复了哦');
  }
};

const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('zh-CN');

// ==========================================
// 🎵 音乐库扫描控制
// ==========================================
const isScanningMusic = ref(false);

const handleScanMusic = async () => {
  if (!confirm('🎵 确定要消耗魔力，重新扫描服务器的唱片库（FLAC文件夹）吗？')) return;
  
  isScanningMusic.value = true;
  try {
    // 调用你之前 API 规范里定义的 POST /music/scan
    const res: any = await request.post('/music/scan');
    // 根据你后端的实际返回字段提示
    alert(`结界内的旋律已更新！`); 
  } catch (error) {
    console.error(error);
    alert(' 失败，请检查后端音乐引擎是否正常。');
  } finally {
    isScanningMusic.value = false;
  }
};

// ==========================================
// 💬 评论管理逻辑 
// ==========================================
const isManagingComments = ref(false);
// 改为存放分组后的数据
const groupedComments = ref<Array<{ articleTitle: string, comments: any[] }>>([]);

const loadComments = async () => {
  try {
    const res: any = await request.get('/comments/all'); 
    const flatComments = res.data || res;

    // 🌟 将扁平的评论按【文章标题】进行分组
    const groups: Record<string, any[]> = {};
    
    flatComments.forEach((c: any) => {
      const title = c.article?.title || '被遗忘的残卷 (文章已删)';
      if (!groups[title]) {
        groups[title] = [];
      }
      groups[title].push(c);
    });

    // 转换为数组方便 v-for 渲染
    groupedComments.value = Object.keys(groups).map(title => ({
      articleTitle: title,
      comments: groups[title]
    }));

  } catch (error) {
    console.error('无法读取评论记录');
  }
};

const handleDeleteComment = async (comment: any) => {
  if (!confirm(`⚠️ 确定要抹除 ${comment.guestName} 的评论吗？此操作不可逆！`)) return;
  try {
    await request.delete(`/comments/${comment.id}`);
    alert('💥 电波已粉碎');
    await loadComments(); // 重新拉取并重新分组
  } catch (error) {
    alert('毁灭失败...');
  }
};

const toggleCommentPanel = () => {
  isManagingComments.value = !isManagingComments.value;
  if (isManagingComments.value) loadComments();
};

</script>

<template>
  <div class="relative min-h-screen">
    
   <!-- 🛡️ 状态 0：魔法结界 (未解锁时全屏遮罩) -->
    <transition name="fade-blur">
      <div v-if="!isUnlocked" class="fixed inset-0 z-[99999] grid place-items-center bg-paper/90 backdrop-blur-md" style="transform: translateZ(0);">
        
        <div class="glass-card p-10 flex flex-col items-center shadow-2xl border-white/80 max-w-sm w-full mx-4" :class="{ 'animate-shake border-red-300': isShaking }">
          <!-- 里面的樱花图标和密码输入框 -->
          <div class="w-20 h-20 rounded-full bg-sakura/10 flex items-center justify-center text-4xl mb-6 shadow-inner border border-sakura/20">
            🌸
          </div>
          <h2 class="text-2xl font-bold text-ink-main mb-2 tracking-widest">魔法结界</h2>
          <p class="text-xs text-ink-light mb-8 font-medium">非主理人禁止入内，请输入唤醒咒语</p>
          
          <div class="w-full relative group">
            <input v-model="secretCode" @keydown.enter="tryUnlock" type="password" placeholder="Spell..." class="w-full bg-white/50 border border-sakura/30 rounded-full px-6 py-3 text-center text-ink-main tracking-[0.3em] font-bold outline-none focus:border-sakura focus:ring-4 focus:ring-sakura/20 transition-all placeholder:tracking-normal placeholder:font-normal" />
            <button @click="tryUnlock" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-sakura text-white rounded-full hover:scale-110 transition-transform shadow-sm">➔</button>
          </div>
          <p v-if="isShaking" class="text-[10px] text-red-400 font-bold mt-4 absolute bottom-4">{{ unlockError || '咒语错误，结界拒绝了你的请求...' }}</p>
        </div>

      </div>
    </transition>

    <!-- 🌟 状态 1 & 2：控制台本体 (解锁后显示) -->
    <div v-show="isUnlocked" class="animate-fade-in pb-20 relative z-10 max-w-6xl mx-auto pt-6 px-4">
      
      <!-- 头部欢迎区 -->
      <header class="mb-10 flex flex-col md:flex-row md:justify-between md:items-end border-b border-sakura/20 pb-6 gap-4">
        <div>
          <h1 class="text-3xl font-bold text-ink-main mb-2">魔法结界控制台 ⚙️</h1>
          <p class="text-ink-light text-sm tracking-widest">在这里，管理你的二次元数字小屋</p>
        </div>
        <div class="flex gap-4">

          <!-- 🎵 音乐库扫描按钮 -->
          <button @click="handleScanMusic" :disabled="isScanningMusic" class="px-4 py-2 border border-emerald-300 text-emerald-500 rounded-full font-bold text-sm hover:bg-emerald-500 hover:text-white transition-all shadow-sm flex items-center gap-1">
            <span :class="{'animate-spin': isScanningMusic}">💿</span>
            {{ isScanningMusic ? '扫描中...' : '重载音乐库' }}
          </button>

          <!-- 💬 评论管理按钮 -->
          <button @click="toggleCommentPanel" class="px-4 py-2 border border-blue-300 text-blue-500 rounded-full font-bold text-sm hover:bg-blue-500 hover:text-white transition-all shadow-sm">
            💬 监管评论
          </button>

          <!-- 分类标签 -->
          <button 
            v-if="!isWriting" 
            @click.stop="openCategoryPanel" 
            class="px-5 py-2 border-2 border-sakura/30 text-sakura rounded-full font-bold hover:bg-sakura hover:text-white transition-all duration-300"
          >
            📂 新建分类
          </button>

          <button @click="toggleWritePanel" class="px-6 py-2 bg-sakura text-white rounded-full font-bold shadow-sakura-soft hover:bg-lavender hover:text-ink-main hover:scale-105 transition-all duration-300">
            {{ isWriting ? '🔙 放弃修改并返回' : '✍️ 缔造新卷轴' }}
          </button>
          
        </div>
      </header>

      <!-- ==== 状态一：数据大盘与文章管理列表 (未写作时展示) ==== -->
      <div v-show="!isWriting" class="space-y-10">
        
        <section class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft border-t-4 border-sakura">
            <span class="text-3xl mb-2 group-hover:animate-bounce">📄</span>
            <span class="text-4xl font-bold text-ink-main">{{ stats.articlesTotal }}</span>
            <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">已发布文章</span>
          </div>
          <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft border-t-4 border-lavender">
            <span class="text-3xl mb-2 group-hover:animate-bounce">🏷️</span>
            <span class="text-4xl font-bold text-ink-main">{{ stats.tagsTotal }}</span>
            <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">魔法标签</span>
          </div>
          <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft border-t-4 border-blue-200">
            <span class="text-3xl mb-2 group-hover:animate-bounce">📁</span>
            <span class="text-4xl font-bold text-ink-main">{{ stats.categoriesTotal }}</span>
            <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">知识分类</span>
          </div>
          <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft border-t-4 border-emerald-300">
            <span class="text-3xl mb-2 group-hover:animate-bounce">👣</span>
            <span class="text-4xl font-bold text-emerald-500">{{ stats.visitors }}</span>
            <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">结界访客</span>
          </div>
        </section>

        <!-- 后台文章管理列表 -->
        <section>
          <div class="flex items-center gap-3 mb-6">
            <span class="text-2xl">📚</span>
            <h2 class="text-xl font-bold text-ink-main">卷轴管理所</h2>
            <div class="h-[1px] flex-1 bg-gradient-to-r from-sakura/30 to-transparent ml-4"></div>
          </div>

          <div class="glass-card overflow-hidden">
            <div v-if="adminArticles.length === 0" class="p-8 text-center text-ink-light">魔法书库空空如也，快去缔造新的卷轴吧...</div>
            <ul v-else class="divide-y divide-sakura/10">
              <li v-for="article in adminArticles" :key="article.id" class="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/40 transition-colors">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span v-if="article.isTop" class="px-2 py-0.5 bg-red-50 text-red-500 text-[10px] font-bold rounded shadow-sm border border-red-100">置顶</span>
                    <span class="px-2 py-0.5 bg-sakura/10 text-sakura text-[10px] font-bold rounded shadow-sm border border-sakura/20">{{ article.category?.name || '未分类' }}</span>
                    <span class="text-xs text-ink-light">👁️ {{ article.views }}</span>
                    <span class="text-xs text-ink-light ml-2">{{ formatDate(article.createdAt) }}</span>
                  </div>
                  <h3 class="text-base font-bold text-ink-main truncate" :title="article.title">{{ article.title }}</h3>
                  <div class="text-xs text-ink-light mt-1 flex gap-1.5 truncate">
                    <span v-for="tag in article.tags" :key="tag.id">#{{ tag.name }}</span>
                  </div>
                </div>
                <div class="flex items-center gap-3 shrink-0">
                  <button @click="handleEdit(article.id)" class="px-4 py-1.5 text-xs font-bold text-blue-500 bg-blue-50 border border-blue-100 rounded-full hover:bg-blue-500 hover:text-white transition-all shadow-sm">✏️ 修改</button>
                  <button @click="handleDelete(article.id, article.title)" class="px-4 py-1.5 text-xs font-bold text-red-500 bg-red-50 border border-red-100 rounded-full hover:bg-red-500 hover:text-white transition-all shadow-sm">🗑️ 毁灭</button>
                </div>
              </li>
            </ul>
          </div>
        </section>

      </div>

      <!-- ==== 状态二：沉浸式写作面板 ==== -->
      <transition name="fade-slide">
        <section v-if="isWriting" class="glass-card p-6 md:p-8 shadow-glass mt-2 border-white/60 relative">
          <div class="absolute top-4 right-6 text-sm font-bold opacity-80" :class="form.id ? 'text-blue-500' : 'text-sakura'">
            {{ form.id ? '✏️ 正在修改旧卷轴' : '✨ 正在缔造新卷轴' }}
          </div>
          
          <div class="space-y-6 pt-6 md:pt-0">
            <div>
              <input v-model="form.title" type="text" placeholder="输入引人入胜的标题..." class="w-full text-2xl md:text-3xl font-bold bg-transparent border-b-2 border-sakura/30 focus:border-sakura outline-none py-3 text-ink-main transition-colors placeholder:text-ink-light/30" />
            </div>
            <div class="flex flex-col md:flex-row gap-6">
              <div class="flex-1">
                <label class="block text-xs font-bold text-ink-light mb-2">选择卷轴分类</label>
                <select v-model="form.categoryId" class="w-full bg-white/50 border border-sakura/20 rounded-md px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sakura/30 transition-all cursor-pointer">
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="flex-[2]">
                <label class="block text-xs font-bold text-ink-light mb-2">添加魔法标签 (逗号分隔)</label>
                <input v-model="form.tagsInput" type="text" placeholder="例如: Vue3, 二次元, 随笔" class="w-full bg-white/50 border border-sakura/20 rounded-md px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sakura/30 transition-all" />
              </div>
            </div>
            <div class="mt-4 rounded-md overflow-hidden border border-sakura/30 shadow-inner">
              <div ref="vditorRef" class="w-full"></div>
            </div>
            <div class="flex justify-end pt-4 gap-4">
              <button @click="toggleWritePanel" class="px-6 py-2 text-ink-light font-bold hover:text-sakura transition-colors">取消施法</button>
              <button @click="handlePublish" class="px-8 py-2 bg-sakura text-white rounded-full font-bold shadow-sakura-soft hover:bg-lavender hover:text-ink-main hover:scale-105 transition-all duration-300">
                {{ form.id ? '💾 保存并重新生成摘要' : '注入灵魂并发布' }}
              </button>
            </div>
          </div>
        </section>
      </transition>
      <!-- 🌟 分类管理弹窗 -->
      <transition name="fade-slide">
        <div v-if="isManagingCategories" class="fixed inset-0 z-[999999] flex items-center justify-center bg-ink-main/50 backdrop-blur-md">
          <div class="glass-card w-96 p-8 relative shadow-2xl">
            <button @click="isManagingCategories = false" class="absolute top-4 right-4 text-ink-light hover:text-sakura transition-colors font-bold text-2xl">×</button>
            <h2 class="text-xl font-bold mb-6 flex items-center gap-2">📂 缔造新分类</h2>
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-ink-light mb-1">分类名称</label>
                <input v-model="newCategory.name" type="text" placeholder="例如: 动漫推荐" class="w-full bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none" />
              </div>
              <button @click="handleAddCategory" class="w-full py-2 bg-sakura text-white rounded font-bold transition-colors">确认缔造</button>
            </div>
          </div>
        </div>
      </transition>

      <!-- ==== 状态四：全局评论监管面板 (按文章分组) ==== -->
      <transition name="fade-slide">
        <div v-if="isManagingComments" class="fixed inset-0 z-[99999] flex items-center justify-center bg-ink-main/30 backdrop-blur-sm">
          <div class="glass-card w-[95%] max-w-5xl h-[85vh] p-6 md:p-8 relative shadow-2xl flex flex-col rounded-xl border border-white/60">
            <button @click="isManagingComments = false" class="absolute top-4 right-5 text-ink-light hover:text-sakura transition-colors font-bold text-3xl">×</button>
            
            <h2 class="text-2xl font-bold mb-6 flex items-center gap-2 text-ink-main">
              💬 结界电波监测中心
            </h2>
            
            <!-- 评论滚动区 -->
            <div class="overflow-y-auto flex-1 pr-4 custom-scrollbar space-y-8">
              
              <!-- 🌟 遍历文章分组 -->
              <div v-for="group in groupedComments" :key="group.articleTitle" class="animate-fade-in">
                
                <!-- 文章标题头 -->
                <div class="sticky top-0 z-10 flex items-center justify-between bg-sakura/10 backdrop-blur-md px-4 py-2.5 rounded-t-lg border border-sakura/20 shadow-sm">
                  <h3 class="font-bold text-sakura text-sm md:text-base flex items-center gap-2">
                    📄 《{{ group.articleTitle }}》
                  </h3>
                  <span class="text-xs font-bold bg-white/60 text-sakura px-2 py-0.5 rounded-full shadow-inner">
                    {{ group.comments.length }} 条电波
                  </span>
                </div>

                <!-- 该文章下的评论列表 -->
                <div class="border border-t-0 border-sakura/20 rounded-b-lg p-3 bg-white/30 space-y-3 shadow-inner">
                  <div 
                    v-for="c in group.comments" 
                    :key="c.id" 
                    class="p-3 md:p-4 bg-white/70 rounded-md border border-white shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start group/item hover:bg-white transition-colors"
                  >
                    <!-- 左侧内容 -->
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2 mb-1.5">
                        <span class="font-bold text-ink-main text-sm">{{ c.guestName }}</span>
                        <!-- 区分是主评论还是回复别人 -->
                        <span v-if="c.replyTo" class="text-[10px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded border border-blue-100">
                          回复 @{{ c.replyTo }}
                        </span>
                        <span class="text-[10px] text-ink-light bg-paper px-2 py-0.5 rounded border border-gray-100 truncate max-w-[150px]">
                          {{ c.ua }}
                        </span>
                        <span class="text-[10px] text-ink-light/60">{{ formatDate(c.createdAt) }}</span>
                        <span class="text-[9px] text-red-400 font-mono bg-red-50 px-1 rounded">{{ c.ip }}</span>
                      </div>
                      <p class="text-ink-main text-[13px] leading-relaxed break-words">{{ c.content }}</p>
                    </div>

                    <!-- 右侧删除按钮 -->
                    <button 
                      @click="handleDeleteComment(c)" 
                      class="shrink-0 opacity-100 md:opacity-0 md:group-hover/item:opacity-100 px-4 py-1.5 bg-red-50 text-red-500 text-xs font-bold rounded shadow-sm border border-red-100 hover:bg-red-500 hover:text-white transition-all"
                    >
                      🗑️ 永久抹除
                    </button>
                  </div>
                </div>

              </div>

              <!-- 空状态 -->
              <div v-if="groupedComments.length === 0" class="text-center py-20">
                <div class="text-5xl mb-4 grayscale opacity-50">🍃</div>
                <div class="text-ink-light font-bold">结界内静悄悄的，暂无任何电波传回...</div>
              </div>
            </div>

          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<style scoped>
:deep(.vditor) {
  border: none !important;
  --vditor-toolbar-bg: rgba(255, 255, 255, 0.7);
  --vditor-border-color: transparent;
  --vditor-panel-bg: rgba(253, 251, 247, 0.8);
  border-radius: 8px;
}
:deep(.vditor-toolbar) {
  border-bottom: 1px dashed rgba(255, 183, 197, 0.5) !important;
}
:deep(.vditor-reset) {
  font-family: "LXGW WenKai TC", "Nunito", sans-serif !important;
  font-size: 16px;
  line-height: 2;
  color: #2C3E50;
}

:deep(.vditor-reset img) {
  max-width: 60% !important; /* 最大宽度限制为容器的 60%（可按需调成 50% 或 80%） */
  max-height: 300px !important; /* 限制最大高度，防止竖屏长图霸屏 */
  width: auto !important; 
  height: auto !important;
  display: block !important;    /* 配合 margin 实现居中 */
  margin: 20px auto !important; /* 上下留白，左右居中 */
  border-radius: 8px !important; /* 二次元必备的圆角 */
  box-shadow: 0 4px 12px rgba(255, 183, 197, 0.3) !important; /* 樱花色柔和阴影 */
  transition: transform 0.3s ease;
}



/* 密码错误时的傲娇摇晃动画 */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-8px) rotate(-1deg); }
  40%, 80% { transform: translateX(8px) rotate(1deg); }
}
.animate-shake {
  animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
}

/* 密码锁毛玻璃的淡入淡出 */
.fade-blur-enter-active, .fade-blur-leave-active {
  transition: all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.fade-blur-enter-from, .fade-blur-leave-to {
  opacity: 0;
  backdrop-filter: blur(0px);
}
</style>