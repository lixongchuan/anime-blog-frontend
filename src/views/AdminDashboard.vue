<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import request from '@/utils/request'; // 引入请求工具，供新增分类使用
import { getDashboardStats, getCategories, publishArticle } from '@/utils/api';
import { MEDIA_BASE } from '@/config'


// ==== 1. 状态控制 ====
const isWriting = ref(false); 
const isManagingCategories = ref(false); // 控制分类管理弹窗
const stats = ref({ articlesTotal: 0, categoriesTotal: 0, tagsTotal: 0, visitors: 0 });
const categories = ref<any[]>([]);

// ==== 2. 表单与实例 ====
const form = ref({ title: '', categoryId: 1, tagsInput: '', content: '' });
const newCategory = ref({ name: '', desc: '' }); // 新增分类的表单

const vditorRef = ref<HTMLDivElement | null>(null);
let vditorInstance: Vditor | null = null; // Vditor 实例缓存

// ==== 3. 核心初始化 ====
const loadData = async () => {
  try {
    const [statsData, catesData] = await Promise.all([
      getDashboardStats(),
      getCategories()
    ]);
    stats.value = statsData;
    categories.value = catesData as any;
    if (categories.value.length > 0 && !form.value.categoryId) {
      form.value.categoryId = categories.value[0].id;
    }
  } catch (error) {
    console.error('结界数据读取失败', error);
  }
};

onMounted(loadData);

// ==== 4. Vditor 魔法生命周期管理 (深度修复) ====
const toggleWritePanel = () => {
  isWriting.value = !isWriting.value;
  
  if (isWriting.value) {
    // 展开面板：等待 DOM 挂载后初始化
    nextTick(() => {
      // ⚠️ 修复关键：如果实例存在，先彻底销毁，防止旧实例污染新 DOM
      if (vditorInstance) {
        vditorInstance.destroy();
        vditorInstance = null;
      }
      
      if (vditorRef.value) {
        vditorInstance = new Vditor(vditorRef.value, {
          height: '60vh',
          mode: 'ir', 
          toolbarConfig: { pin: true },
          cache: { enable: false }, // 禁用本地缓存，避免写一半退出的数据残留
          placeholder: '开始施放你的文字魔法...\n\n试试输入: [say name="我" emotion="happy"]Hello[/say]',
          theme: 'classic',
          // 初始化完成后，将之前可能缓存的内容填回去
          after: () => {
             if (form.value.content) vditorInstance?.setValue(form.value.content);
          }
        });
      }
    });
  } else {
    // ⚠️ 修复关键：收起面板时，先保存当前输入内容到表单，再彻底销毁实例
    if (vditorInstance) {
      form.value.content = vditorInstance.getValue();
      vditorInstance.destroy();
      vditorInstance = null;
    }
  }
};

// ==== 5. 发布文章 ====
const handlePublish = async () => {
  if (!vditorInstance) return;
  
  const content = vditorInstance.getValue();
  if (!form.value.title || !content) {
    alert('标题和内容不能为空哦！');
    return;
  }

  try {
    const tags = form.value.tagsInput.split(/[,，]/).map(t => t.trim()).filter(Boolean);
    await publishArticle({
      title: form.value.title,
      content,
      categoryId: form.value.categoryId,
      tags
    });
    
    alert('🎉 魔法卷轴发布成功！');
    
    // 清空表单数据
    form.value.title = '';
    form.value.tagsInput = '';
    form.value.content = ''; // 清除缓存内容
    
    toggleWritePanel(); // 关闭面板并销毁编辑器
    await loadData();   // 刷新大盘数据
    
  } catch (error) {
    alert('发布失败，结界波动...');
  }
};

// ==== 6. 新增分类魔法 ====
const handleAddCategory = async () => {
  if (!newCategory.value.name) return alert('分类名称不能为空');
  try {
    // 调用我们在后端写好的 POST /api/categories 接口
    await request.post('/categories', {
      name: newCategory.value.name,
      desc: newCategory.value.desc
    });
    alert('✨ 新的魔法分类已诞生！');
    newCategory.value = { name: '', desc: '' }; // 清空输入
    isManagingCategories.value = false;         // 关闭弹窗
    await loadData();                           // 刷新数据（让下拉框有新选项）
  } catch (error) {
    alert('分类创建失败，可能是名字重复了哦');
  }
};
</script>

<template>
  <div class="animate-fade-in pb-20 relative z-10">
    
    <!-- 头部欢迎区 -->
    <header class="mb-10 flex justify-between items-end border-b border-sakura/20 pb-6">
      <div>
        <h1 class="text-3xl font-bold text-ink-main mb-2">魔法结界控制台 ⚙️</h1>
        <p class="text-ink-light text-sm tracking-widest">在这里，管理你的二次元数字小屋</p>
      </div>
      <div class="flex gap-4">
        <!-- 如果不在写作，显示分类管理按钮 -->
        <button 
          v-if="!isWriting"
          @click="isManagingCategories = true"
          class="px-5 py-2 border-2 border-sakura/30 text-sakura rounded-full font-bold hover:bg-sakura hover:text-white transition-all duration-300"
        >
          📂 新建分类
        </button>
        <button 
          @click="toggleWritePanel"
          class="px-6 py-2 bg-sakura text-white rounded-full font-bold shadow-sakura-soft hover:bg-lavender hover:text-ink-main hover:scale-105 transition-all duration-300"
        >
          {{ isWriting ? '🔙 返回大盘' : '✍️ 执笔施法' }}
        </button>
      </div>
    </header>

    <!-- ==== 状态一：数据大盘 (未写作时展示) ==== -->
    <section v-show="!isWriting" class="grid grid-cols-2 md:grid-cols-4 gap-6">
      <!-- (看板代码保持不变，依旧毛玻璃与四色高亮) -->
      <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft cursor-pointer border-t-4 border-sakura">
        <span class="text-3xl mb-2 group-hover:animate-bounce">📄</span>
        <span class="text-4xl font-bold text-ink-main">{{ stats.articlesTotal }}</span>
        <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">已发布文章</span>
      </div>
      <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft cursor-pointer border-t-4 border-lavender">
        <span class="text-3xl mb-2 group-hover:animate-bounce">🏷️</span>
        <span class="text-4xl font-bold text-ink-main">{{ stats.tagsTotal }}</span>
        <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">魔法标签</span>
      </div>
      <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft cursor-pointer border-t-4 border-blue-200">
        <span class="text-3xl mb-2 group-hover:animate-bounce">📁</span>
        <span class="text-4xl font-bold text-ink-main">{{ stats.categoriesTotal }}</span>
        <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">知识分类</span>
      </div>
      <div class="glass-card p-6 flex flex-col items-center justify-center text-center group hover:-translate-y-2 transition-soft cursor-pointer border-t-4 border-emerald-200">
        <span class="text-3xl mb-2 group-hover:animate-bounce">👣</span>
        <span class="text-4xl font-bold text-ink-main">{{ stats.visitors }}</span>
        <span class="text-xs text-ink-light mt-1 font-bold tracking-widest">结界访客</span>
      </div>
    </section>

    <!-- ==== 状态二：沉浸式写作面板 ==== -->
    <transition name="fade-slide">
      <section v-if="isWriting" class="glass-card p-8 shadow-glass mt-6 border-white/60 relative">
        <div class="absolute top-0 right-0 p-4 opacity-20 pointer-events-none text-6xl">🌸</div>
        <div class="space-y-6">
          <!-- 标题输入 -->
          <div>
            <input 
              v-model="form.title" 
              type="text" 
              placeholder="输入引人入胜的标题..." 
              class="w-full text-3xl font-bold bg-transparent border-b-2 border-sakura/30 focus:border-sakura outline-none py-3 text-ink-main transition-colors placeholder:text-ink-light/30"
            />
          </div>
          <!-- 属性配置区 -->
          <div class="flex gap-6">
            <div class="flex-1">
              <label class="block text-xs font-bold text-ink-light mb-2">选择卷轴分类</label>
              <select v-model="form.categoryId" class="w-full bg-white/50 border border-sakura/20 rounded-md px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sakura/30 transition-all cursor-pointer">
                <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div class="flex-[2]">
              <label class="block text-xs font-bold text-ink-light mb-2">添加魔法标签 (逗号分隔)</label>
              <input 
                v-model="form.tagsInput" 
                type="text" 
                placeholder="例如: Vue3, 二次元, 随笔" 
                class="w-full bg-white/50 border border-sakura/20 rounded-md px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-sakura/30 transition-all"
              />
            </div>
          </div>
          <!-- 核心：Vditor 编辑器容器 -->
          <div class="mt-4 rounded-md overflow-hidden border border-sakura/30 shadow-inner">
            <div ref="vditorRef" class="w-full"></div>
          </div>
          <!-- 操作栏 -->
          <div class="flex justify-end pt-4 gap-4">
            <button @click="toggleWritePanel" class="px-6 py-2 text-ink-light font-bold hover:text-sakura transition-colors">取消施法</button>
            <button @click="handlePublish" class="px-8 py-2 bg-sakura text-white rounded-full font-bold shadow-sakura-soft hover:bg-lavender hover:text-ink-main hover:scale-105 transition-all duration-300">
              🚀 注入灵魂并发布
            </button>
          </div>
        </div>
      </section>
    </transition>

    <!-- ==== 状态三：分类管理弹窗 (Modal) ==== -->
    <transition name="fade-slide">
      <div v-if="isManagingCategories" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-main/20 backdrop-blur-sm">
        <div class="glass-card w-96 p-8 relative shadow-2xl">
          <!-- 关闭按钮 -->
          <button @click="isManagingCategories = false" class="absolute top-4 right-4 text-ink-light hover:text-sakura transition-colors font-bold text-xl">×</button>
          
          <h2 class="text-xl font-bold mb-6 flex items-center gap-2">📂 缔造新分类</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-ink-light mb-1">分类名称</label>
              <input v-model="newCategory.name" type="text" placeholder="例如: 动漫推荐" class="w-full bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura transition-colors" />
            </div>
            <div>
              <label class="block text-xs font-bold text-ink-light mb-1">分类描述 (可选)</label>
              <textarea v-model="newCategory.desc" rows="3" placeholder="描述一下这个分类..." class="w-full bg-white/60 border border-sakura/30 rounded px-3 py-2 text-sm outline-none focus:border-sakura transition-colors resize-none"></textarea>
            </div>
            <button @click="handleAddCategory" class="w-full py-2 bg-sakura text-white rounded font-bold shadow-sm hover:bg-lavender hover:text-ink-main transition-colors mt-2">
              ✨ 确认缔造
            </button>
          </div>
        </div>
      </div>
    </transition>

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
</style>