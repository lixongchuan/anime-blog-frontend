<template>
  <div class="min-h-screen text-ink-main font-sans relative selection:bg-sakura/30">
    
    <!-- 🌸 物理实体装饰层  -->
    <div 
      v-if="showDecor"
      class="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      
      <!-- 1. 左侧：【实体序列吊牌】 -->
      <div class="hidden xl:flex absolute left-6 top-0 flex-col items-center">
        <div class="w-[2px] h-20 bg-gray-300 shadow-sm"></div>
        <div class="w-12 h-44 bg-[#F2F2F2] shadow-xl rounded-b-sm border-x border-b border-gray-300 relative flex flex-col items-center pt-10">
          <div class="absolute top-4 w-4 h-4 rounded-full bg-white border-2 border-gray-300 shadow-inner flex items-center justify-center">
             <div class="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
          </div>
          <div class="flex flex-col gap-10">
            <span class="text-[11px] font-black tracking-[0.2em] text-gray-400 rotate-90 whitespace-nowrap">INDEX // 01</span>
            <span class="text-[11px] font-black tracking-[0.2em] text-sakura rotate-90 whitespace-nowrap">LOG // ARCHIVE</span>
          </div>
          <div class="absolute bottom-4 w-6 h-[1px] bg-sakura/40"></div>
        </div>
      </div>

      <!-- 2. 右侧：【双胶带固定的拍立得】 -->
      <div class="hidden xl:block absolute right-12 top-28">
        <div class="relative w-48 bg-[#FCFCFC] p-3 pb-12 shadow-[10px_15px_30px_rgba(0,0,0,0.15)] border border-gray-200 rounded-sm rotate-2">
          <div class="absolute -top-4 -left-4 w-20 h-6 bg-sakura/70 -rotate-12 shadow-sm border-x border-white/40 flex items-center justify-center">
            <div class="w-full h-[1px] bg-white/20"></div>
          </div>
          <div class="absolute -bottom-2 -right-6 w-16 h-6 bg-lavender/90 rotate-45 shadow-sm border-x border-white/40"></div>
          <div class="w-full h-40 bg-gray-200 overflow-hidden rounded-sm relative shadow-inner">
             <img src="/fengmian/8.png" class="w-full h-full object-cover grayscale-[0.1] contrast-110" />
             <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
          </div>
          <div class="mt-4 text-center text-ink-main/60 text-xs font-bold font-sans tracking-wide italic">
            " 记录这段治愈时光 "
          </div>
        </div>
      </div>

      <!-- 3. 樱花口红胸针 -->
      <div class="hidden md:flex absolute left-14 bottom-24 items-center justify-center w-32 h-24 select-none z-0 rotate-[-12deg] group">
        <div class="absolute w-24 h-0.5 bg-gray-300/60 shadow-sm rotate-[10deg] -z-10"></div>
        <div class="relative flex items-end drop-shadow-[10px_12px_15px_rgba(0,0,0,0.12)] transition-transform duration-700 group-hover:scale-105">
          <div class="w-8 h-20 bg-gradient-to-b from-[#F9E27E] via-[#D4AF37] to-[#8C6D1F] rounded-sm relative overflow-hidden border border-white/20">
             <div class="absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 bg-sakura/80 border-y border-white/30"></div>
             <div class="absolute inset-y-0 left-1 w-1.5 bg-white/20 blur-[0.5px]"></div>
          </div>
          <div class="w-6 h-10 -ml-7 mb-16 relative">
            <div class="absolute bottom-0 w-full h-4 bg-[#D4AF37] border-t border-black/10"></div>
            <div class="w-full h-8 bg-gradient-to-tr from-sakura via-[#FFC0CB] to-white rounded-t-sm shadow-inner" style="clip-path: polygon(0 20%, 100% 0, 100% 100%, 0 100%);"></div>
            <div class="absolute top-1 right-1 w-1 h-3 bg-white/40 rounded-full blur-[1px]"></div>
          </div>
          <div class="w-8 h-12 bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] rounded-sm ml-4 rotate-[40deg] translate-y-4 shadow-md border border-white/10">
             <div class="w-full h-2 bg-sakura/30 mt-2"></div>
          </div>
        </div>
        <div class="absolute -bottom-4 left-10 w-24 h-6 bg-black/10 rounded-full blur-xl -z-20"></div>
      </div>

      <!-- 4. 全局：纸张纹理（已改为 body 上的 PNG 平铺，不再叠加 SVG 滤镜层） -->
    </div>

    <!-- 🌟 顶部导航栏添加动态隐藏类和过渡动画 -->
    <nav 
      class="fixed top-0 w-full z-40 p-4 pointer-events-none transition-transform duration-500 ease-in-out"
      :class="showNav ? 'translate-y-0' : '-translate-y-full'"
      :aria-hidden="!showNav"
    >
      <!-- 内部开启 pointer-events-auto 让按钮可点，外部 none 让穿透的区域不挡底下的点击 -->
      <div class="glass-nav max-w-5xl mx-auto flex justify-between items-center px-6 py-3 pointer-events-auto shadow-sm border-white/60">
        <router-link to="/" class="group flex items-center gap-2">
          <span class="text-2xl group-hover:rotate-12 transition-transform duration-300">🌸</span>
          <span class="font-bold text-lg group-hover:text-sakura transition-colors">我的二次元小屋</span>
        </router-link>
        
        <div class="flex items-center gap-5 text-sm md:gap-6">
          <router-link to="/" class="hover:text-sakura font-bold transition-colors">首页</router-link>
          <router-link to="/archive" class="hover:text-sakura font-bold transition-colors">文章库</router-link>
          <router-link to="/about" class="hover:text-sakura font-bold transition-colors hidden md:block">关于我</router-link>
          
          <router-link to="/admin" class="px-4 py-1.5 bg-sakura/10 text-sakura rounded-full hover:bg-sakura hover:text-white transition-all duration-300 font-bold text-[11px] tracking-wider ml-2 shadow-sm">
            魔法结界
          </router-link>
        </div>
      </div>
    </nav>

    <!-- 2. 路由-->
    <main
      class="pb-12 relative z-10 flex flex-col min-h-[calc(100vh-80px)]"
      :class="isHome ? '' : 'pt-24 max-w-5xl mx-auto px-4'"
    >
      <router-view v-slot="{ Component }">
        <transition :name="route.name === 'Home' || route.path.startsWith('/admin') ? 'fade' : 'fade-slide'" mode="out-in">
          <component :is="Component" class="flex-1" />
        </transition>
      </router-view>
    </main>

  </div>
  
  <footer class="relative z-10 mt-auto px-4 pb-10 pt-4">
    <div class="max-w-5xl mx-auto">
      <div class="mb-6 flex items-center gap-3" aria-hidden="true">
        <span class="h-px flex-1 bg-gradient-to-r from-transparent via-sakura/30 to-sakura/35"></span>
        <span class="text-sm text-sakura/70">🌸</span>
        <span class="h-px flex-1 bg-gradient-to-l from-transparent via-sakura/30 to-sakura/35"></span>
      </div>

      <div class="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
        <p class="text-[11px] tracking-wide text-ink-light/60">
          © {{ new Date().getFullYear() }}
          <span class="font-bold text-ink-main/75">我的二次元数字小屋</span>
          <span class="mx-1.5 text-sakura/40">·</span>
          心之所向，皆是星光
        </p>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="scrollToTop"
            class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-ink-light/55 transition-colors hover:bg-sakura/5 hover:text-sakura cursor-pointer"
          >
            回到顶部
            <svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 19V5" />
              <path d="M5 12l7-7 7 7" />
            </svg>
          </button>

          <a
            href="#"
            class="inline-flex items-center gap-1.5 rounded-full border border-sakura/30 bg-white/55 px-3 py-1 text-[11px] font-bold tracking-wide text-ink-light/65 shadow-[0_2px_10px_rgba(255,183,197,0.18)] transition-all hover:-translate-y-0.5 hover:border-sakura/70 hover:bg-white/80 hover:text-sakura"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-sakura/70" aria-hidden="true"></span>
            萌ICP备2023xxxx号
          </a>
        </div>
      </div>
    </div>
  </footer>
  <div
    class="transition-opacity duration-500"
    :class="showFloating ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'"
    :aria-hidden="!showFloating"
  >
    <MusicAiWidget ref="aiWidget" />
  </div>
    
</template>

<script setup lang="ts">
// 🌟 引入 onMounted 和 onUnmounted 钩子
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router'; 
import MusicAiWidget from '@/components/MusicAiWidget.vue'; 

const route = useRoute(); 
const aiWidget = ref<InstanceType<typeof MusicAiWidget> | null>(null);
// 路由尚未解析完成（首次挂载前）不要渲染任何全局悬浮层，避免首页先闪出导航/音乐/装饰
const routeReady = computed(() => route.matched.length > 0);
const isHome = computed(() => route.name === 'Home');
// 首页首屏只展示 Hero，不渲染全局装饰层
const showDecor = computed(() => routeReady.value && !route.path.startsWith('/admin') && route.name !== 'Home');
// 首页滚动过 Hero 之后，才显示导航栏与悬浮音乐/AI 组件
const pastHero = ref(false);

// ===================================
// 🌟  3：添加智能隐藏导航栏逻辑
// ===================================
const isNavVisible = ref(true); // 控制导航栏显示状态
const showNav = computed(() => {
  if (!routeReady.value) return false;
  return isHome.value ? pastHero.value : isNavVisible.value;
});
const showFloating = computed(() => routeReady.value && (!isHome.value || pastHero.value));
let lastScrollY = 0;            // 记录上一次的滚动位置

const handleScroll = () => {
  const currentScrollY = window.scrollY;
  pastHero.value = isHome.value && currentScrollY > window.innerHeight * 0.5;

  // 如果滚动到最顶部（或者 iOS 的弹性回弹），强制显示
  if (currentScrollY <= 0) {
    isNavVisible.value = true;
    lastScrollY = currentScrollY;
    return;
  }

  // 向下滚动，并且滚动距离大于 60px 时隐藏
  if (currentScrollY > lastScrollY && currentScrollY > 50) {
    isNavVisible.value = false;
  } 
  // 向上滚动时显示
  else if (currentScrollY < lastScrollY) {
    isNavVisible.value = true;
  }

  // 更新最新的滚动位置
  lastScrollY = currentScrollY;
};

// 挂载时添加监听器 
onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
});

// 卸载时移除监听器，防止内存泄漏
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
// ===================================

// 呼出/隐藏面板的方法
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const openWidget = () => {
  if (aiWidget.value) {
    aiWidget.value.toggleWidget();
  } else {
    console.error('未找到魔法终端组件');
  }
};
</script>

<style>

.fade-slide-enter-active, .fade-slide-leave-active { transition: all 0.4s; }
.fade-slide-enter-from { opacity: 0; transform: translateY(20px); }
.fade-slide-leave-to { opacity: 0; transform: translateY(-20px); }
.list-pop-enter-active, .list-pop-leave-active { transition: all 0.4s; }
.list-pop-enter-from { opacity: 0; transform: scale(0.8) translateY(20px); filter: blur(10px); }
.list-pop-leave-to { opacity: 0; transform: scale(0.9) translateY(10px); }
@keyframes record-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-record-spin { animation: record-spin 12s linear infinite; }
@keyframes music-bar { 0%, 100% { height: 4px; } 50% { height: 12px; } }
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 183, 197, 0.4); border-radius: 10px; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.4s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>