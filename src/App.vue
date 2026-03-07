<template>
  <div class="min-h-screen text-ink-main font-sans relative selection:bg-sakura/30">
    
    <!-- 🌸 物理实体装饰层  -->
    <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      
      <!-- 1. 左侧：【实体序列吊牌】 (模拟挂在墙上的索引牌) -->
      <div class="hidden xl:flex absolute left-6 top-0 flex-col items-center">
        <!-- 金属挂钩线 -->
        <div class="w-[2px] h-20 bg-gray-300 shadow-sm"></div>
        <!-- 实体吊牌本体 -->
        <div class="w-12 h-44 bg-[#F2F2F2] shadow-xl rounded-b-sm border-x border-b border-gray-300 relative flex flex-col items-center pt-10">
          <!-- 金属圆环扣 -->
          <div class="absolute top-4 w-4 h-4 rounded-full bg-white border-2 border-gray-300 shadow-inner flex items-center justify-center">
             <div class="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
          </div>
          <!-- 垂直文字：加深颜色，提高密度 -->
          <div class="flex flex-col gap-10">
            <span class="text-[11px] font-black tracking-[0.2em] text-gray-400 rotate-90 whitespace-nowrap">INDEX // 01</span>
            <span class="text-[11px] font-black tracking-[0.2em] text-sakura rotate-90 whitespace-nowrap">LOG // ARCHIVE</span>
          </div>
          <!-- 底部装饰细线 -->
          <div class="absolute bottom-4 w-6 h-[1px] bg-sakura/40"></div>
        </div>
      </div>

      <!-- 2. 右侧：【双胶带固定的拍立得】 (增加色彩饱和度与厚度) -->
      <div class="hidden xl:block absolute right-12 top-28">
        <!-- 拍立得相纸本体 -->
        <div class="relative w-48 bg-[#FCFCFC] p-3 pb-12 shadow-[10px_15px_30px_rgba(0,0,0,0.15)] border border-gray-200 rounded-sm rotate-2">
          
          <!-- 实体和纸胶带 1 (左上) -->
          <div class="absolute -top-4 -left-4 w-20 h-6 bg-sakura/60 backdrop-blur-sm -rotate-12 shadow-sm border-x border-white/40 flex items-center justify-center">
            <div class="w-full h-[1px] bg-white/20"></div>
          </div>
          <!-- 实体和纸胶带 2 (右下) -->
          <div class="absolute -bottom-2 -right-6 w-16 h-6 bg-lavender/80 backdrop-blur-sm rotate-45 shadow-sm border-x border-white/40"></div>
          
          <!-- 相片内容：增加对比度 -->
          <div class="w-full h-40 bg-gray-200 overflow-hidden rounded-sm relative shadow-inner">
             <img src="https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&q=80&w=400" class="w-full h-full object-cover grayscale-[0.1] contrast-110" />
             <!-- 模拟反光层 -->
             <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
          </div>
          
          <!-- 手写标注：加深颜色 -->
          <div class="mt-4 text-center text-ink-main/60 text-xs font-bold font-sans tracking-wide italic">
            " 记录这段治愈时光 "
          </div>
        </div>
      </div>

      <!-- 3. 左下角：【深度重构·实体感】樱花口红胸针 (Lipstick Brooch) -->
      <!-- 逻辑：别在纸张上的个人物件，增加重力感与色彩密度 -->
      <div class="hidden md:flex absolute left-14 bottom-24 items-center justify-center w-32 h-24 select-none z-0 rotate-[-12deg] group">
        
        <!-- A. 别针金属杆 (The Pin) -->
        <!-- 模拟一根细长的银色金属针，穿透纸张的视觉暗示 -->
        <div class="absolute w-24 h-0.5 bg-gray-300/60 shadow-sm rotate-[10deg] -z-10"></div>
        
        <!-- B. 口红本体 (The Lipstick Entity) -->
        <div class="relative flex items-end drop-shadow-[10px_12px_15px_rgba(0,0,0,0.12)] transition-transform duration-700 group-hover:scale-105">
          
          <!-- 1. 口红管体：磨砂金 + 樱花粉珐琅 (Frost Gold & Enamel) -->
          <div class="w-8 h-20 bg-gradient-to-b from-[#F9E27E] via-[#D4AF37] to-[#8C6D1F] rounded-sm relative overflow-hidden border border-white/20">
             <!-- 中间的粉色珐琅装饰块 -->
             <div class="absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 bg-sakura/80 border-y border-white/30 backdrop-blur-sm"></div>
             <!-- 金属拉丝高光 -->
             <div class="absolute inset-y-0 left-1 w-1.5 bg-white/20 blur-[0.5px]"></div>
          </div>

          <!-- 2. 旋转出的膏体：柔和的樱花色 (Sakura Paste) -->
          <div class="w-6 h-10 -ml-7 mb-16 relative">
            <!-- 内部金色旋转轴 -->
            <div class="absolute bottom-0 w-full h-4 bg-[#D4AF37] border-t border-black/10"></div>
            <!-- 膏体本体：切面效果 -->
            <div class="w-full h-8 bg-gradient-to-tr from-sakura via-[#FFC0CB] to-white rounded-t-sm shadow-inner" 
                 style="clip-path: polygon(0 20%, 100% 0, 100% 100%, 0 100%);">
            </div>
            <!-- 膏体上的微弱光泽 -->
            <div class="absolute top-1 right-1 w-1 h-3 bg-white/40 rounded-full blur-[1px]"></div>
          </div>

          <!-- 3. 脱落的口红盖 (The Cap)：增加凌乱的实体感 -->
          <div class="w-8 h-12 bg-gradient-to-b from-[#D4AF37] to-[#8C6D1F] rounded-sm ml-4 rotate-[40deg] translate-y-4 shadow-md border border-white/10">
             <div class="w-full h-2 bg-sakura/30 mt-2"></div>
          </div>
        </div>

        <!-- C. 物理阴影：接触面阴影增强 -->
        <div class="absolute -bottom-4 left-10 w-24 h-6 bg-black/10 rounded-full blur-xl -z-20"></div>
      </div>

      <!-- 4. 全局：【纸张纹理增强】 -->
      <div class="absolute inset-0 opacity-[0.03] pointer-events-none" style="background-image: url(&quot;data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;);"></div>    </div>

    <!-- 1. 顶部导航栏 (Z轴40，保持不变) -->
    <nav class="fixed top-0 w-full z-40 p-4 pointer-events-none">
      <!-- 内部开启 pointer-events-auto 让按钮可点，外部 none 让穿透的区域不挡底下的点击 -->
      <div class="glass-card max-w-5xl mx-auto flex justify-between items-center px-6 py-3 pointer-events-auto shadow-sm border-white/60">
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
    <!-- Z-index 提升至 10，确保内容盖在氛围层之上 -->
    <main class="pt-24 pb-12 max-w-5xl mx-auto px-4 min-h-[calc(100vh-80px)] relative z-10 flex flex-col">
      <router-view v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" class="flex-1" />
        </transition>
      </router-view>
    </main>

    </div>
   <footer class="py-6 text-center text-ink-light/50 text-[11px] relative z-10 border-t border-sakura/10 bg-paper/50 backdrop-blur-sm mt-auto">
      <p>© {{ new Date().getFullYear() }} 🌸 我的二次元数字小屋 | 心之所向，皆是星光</p>
      <p class="mt-1"><a href="#" class="hover:text-sakura transition-colors">萌ICP备2023xxxx号</a></p>
    </footer>
</template>

<script setup lang="ts">

</script>

<style>
/* 动画样式保持你原来的一致即可，省略... */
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




</style>

