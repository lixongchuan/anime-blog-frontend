<template>
  <div class="min-h-[70vh] flex flex-col items-center justify-center p-4">
    <!-- 🌸 核心卡片 -->
    <div class="glass-card max-w-lg w-full p-12 text-center relative overflow-hidden group">
      
      <!-- 背景装饰：漂浮的樱花瓣 -->
      <div class="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <span v-for="i in 6" :key="i" 
          class="absolute text-sakura/20 animate-float"
          :style="{ 
            left: Math.random() * 100 + '%', 
            top: Math.random() * 100 + '%',
            animationDelay: i * 0.5 + 's',
            fontSize: (10 + Math.random() * 20) + 'px'
          }"
        >🌸</span>
      </div>

      <!-- 404 数字标识 -->
      <div class="relative inline-block mb-8">
        <h1 class="text-8xl font-black text-sakura/10 select-none tracking-tighter">404</h1>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-6xl animate-bounce-slow">🍃</span>
        </div>
      </div>

      <!-- 文案区 -->
      <h2 class="text-2xl font-bold text-ink-main mb-4 tracking-widest">
        维度缝隙：卷轴失踪
      </h2>
      <p class="text-ink-light text-sm leading-relaxed mb-10 font-medium">
        不小心触碰到了结界的边缘...<br/>
        这里的空间似乎由于魔力波动而消失了。
      </p>

      <!-- 返回按钮 -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <router-link 
          to="/" 
          class="px-8 py-3 bg-sakura text-white rounded-full font-bold shadow-sakura-soft hover:bg-lavender hover:text-ink-main hover:scale-105 transition-all duration-300 flex items-center gap-2"
        >
          <span>🏠</span> 返回主结界
        </router-link>
        
        <button 
          @click="$router.back()" 
          class="px-8 py-3 border-2 border-sakura/20 text-sakura rounded-full font-bold hover:bg-sakura/5 transition-all duration-300"
        >
          返回上一层
        </button>
      </div>

      <!-- 底部装饰线 -->
      <div class="mt-12 flex items-center justify-center gap-2 opacity-30">
        <div class="h-[1px] w-8 bg-sakura"></div>
        <div class="w-1.5 h-1.5 rounded-full bg-sakura"></div>
        <div class="h-[1px] w-8 bg-sakura"></div>
      </div>
    </div>

    <!-- 诗意脚标 -->
    <p class="mt-8 text-[11px] text-ink-light/40 tracking-[0.2em] font-bold italic">
      " 迷失也是一种温柔的邂逅 "
    </p>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
@keyframes float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
  25% { opacity: 0.8; }
  50% { transform: translate(20px, -40px) rotate(180deg); opacity: 0.4; }
  75% { opacity: 0.8; }
}

.animate-float {
  animation: float 6s linear infinite;
}

@keyframes bounce-slow {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(10deg); }
}

.animate-bounce-slow {
  animation: bounce-slow 3s ease-in-out infinite;
}

.shadow-sakura-soft {
  box-shadow: 0 10px 25px -5px rgba(255, 183, 197, 0.4);
}
</style>