<script setup lang="ts">
import { ref } from 'vue';

// 🧰 工具箱数据
const tools = ref([
  { name: 'Markdown 锻造台', url: 'https://md.bupang.xyz', icon: '📝', desc: '纯净的云端码字空间' },
  { name: '音源解析中枢', url: 'https://music.bupang.xyz', icon: '🎧', desc: '音乐文件的魔法转化' },
  { name: '图床法阵', url: 'https://img.bupang.xyz/imageKit.html', icon: '🖼️', desc: '静态资源的安放之地' },
]);

// 🤖 AI 核心数据
const ais = ref([
  { name: 'DeepSeek', url: 'https://chat.deepseek.com/', icon: '🐳' },
  { name: 'Google AI Studio', url: 'https://aistudio.google.com/prompts/new_chat', icon: '✨' },
  { name: '豆包 Doubao', url: 'https://www.doubao.com/chat', icon: '🥟' },
  { name: 'ModelScope', url: 'https://www.modelscope.cn/models', icon: '🔮' },
]);

// 🔗 真实友链数据
const friends = ref([
  { name: 'Kbai', desc: '代码与生活的记录者', url: 'https://blog.kbai.cc/', avatar: '/icon/1icon.png' },
  { name: 'Mrxn\'s Blog', desc: '技术安全与硬核分享', url: 'https://mrxn.net/', avatar: '/icon/2icon.png' },
]);
</script>

<template>
  <div class="max-w-3xl mx-auto pb-24 animate-fade-in space-y-12 relative z-10 px-4">
    
    <!-- ========================================== -->
    <!-- 1. 🌟 主理人名片区 -->
    <!-- ========================================== -->
    <section class="glass-card p-8 md:p-12 text-center relative overflow-hidden shadow-sm">
      <!-- 背景装饰 -->
      <div class="absolute -right-10 -bottom-10 text-9xl opacity-5 select-none pointer-events-none">🌸</div>

      <!-- 头像  -->
      <div class="w-32 h-32 mx-auto rounded-full border-4 border-white shadow-sakura-soft overflow-hidden mb-6 relative z-10">
        <img src="/fengmian/6.jpg" class="w-full h-full object-cover" alt="Avatar" />
      </div>
      
      <h1 class="text-2xl font-bold text-ink-main mb-2 relative z-10">lixongchuan</h1>
      <p class="text-sm text-ink-light mb-6 tracking-widest relative z-10">全栈开发魔法使 / 治愈系收集者</p>
      
      <!-- 社交联系徽章 -->
      <div class="flex flex-wrap justify-center gap-3 mb-8 relative z-10">
        <a href="https://github.com/lixongchuan" target="_blank" class="px-4 py-1.5 bg-gray-50 border border-gray-200 text-ink-main text-xs font-bold rounded-full hover:border-black hover:bg-black hover:text-white transition-all shadow-sm flex items-center gap-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
          GitHub
        </a>
        <a href="mailto:lixongchuan@outlook.com" class="px-4 py-1.5 bg-blue-50 border border-blue-100 text-blue-600 text-xs font-bold rounded-full hover:bg-blue-500 hover:text-white transition-all shadow-sm flex items-center gap-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          Email
        </a>
         <a 
          href="tencent://AddContact/?fromId=45&fromSubId=1&subcmd=all&uin=2220914495" 
          class="px-4 py-1.5 bg-sakura/5 border border-sakura/20 text-sakura text-xs font-bold rounded-full hover:bg-sakura hover:text-white transition-all shadow-sm flex items-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
          QQ: 2220914495
        </a>
      </div>

      <div class="prose prose-sakura max-w-none text-[13px] leading-relaxed text-left relative z-10 bg-white/40 p-6 rounded-2xl border border-white/60">
        <p>你好！欢迎来到我的数字避难所。建立这个博客的初衷，是为了逃离那些充满广告和工业气息的技术社区。我希望这里有<strong>纸张的温度、有治愈的 FLAC 音乐、有能让人安静阅读的空间</strong>。</p>
        <ul class="mt-4 space-y-2 text-ink-light">
          <li>💻 <strong class="text-ink-main">技能树：</strong> Vue3 / Node.js / Prisma / TailwindCSS</li>
          <li>🎧 <strong class="text-ink-main">歌单偏好：</strong> 吉卜力原声 / 动漫 OP / 纯音乐</li>
          <li>🎮 <strong class="text-ink-main">日常爱好：</strong> 编码、听歌、在数字世界里流浪</li>
        </ul>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- 2. 🧰 魔法工具箱 & AI 驱动 -->
    <!-- ========================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3 justify-center mb-8">
        <span class="text-2xl">🧰</span>
        <h2 class="text-xl font-bold text-ink-main">魔法储藏室</h2>
      </div>

      <!-- 工具类 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a 
          v-for="(tool, index) in tools" 
          :key="index" 
          :href="tool.url" 
          target="_blank" 
          class="glass-card p-4 hover:-translate-y-1 hover:shadow-sakura-soft transition-all group flex flex-col items-center text-center gap-2 border-t-2 border-sakura/50"
        >
          <span class="text-2xl group-hover:scale-110 transition-transform">{{ tool.icon }}</span>
          <h3 class="text-[13px] font-bold text-ink-main group-hover:text-sakura transition-colors">{{ tool.name }}</h3>
          <p class="text-[10px] text-ink-light line-clamp-2">{{ tool.desc }}</p>
        </a>
      </div>

      <!-- AI 模型链接 (小尺寸药丸状) -->
      <div class="flex flex-wrap justify-center gap-3 pt-4">
        <span class="text-xs font-bold text-ink-light flex items-center mr-2"> AI ：</span>
        <a 
          v-for="(ai, index) in ais" 
          :key="index" 
          :href="ai.url" 
          target="_blank"
          class="px-4 py-1.5 bg-white/60 border border-white/80 shadow-sm rounded-full text-xs font-bold text-ink-main hover:bg-sakura hover:text-white hover:border-sakura transition-colors flex items-center gap-1.5"
        >
          <span>{{ ai.icon }}</span> {{ ai.name }}
        </a>
      </div>
    </section>

    <!-- ========================================== -->
    <!-- 3. 🔗 友链结界 -->
    <!-- ========================================== -->
    <section class="pt-6">
      <div class="flex items-center gap-3 mb-8 justify-center">
        <span class="text-2xl">🔗</span>
        <h2 class="text-xl font-bold text-ink-main">友链结界 (Friends)</h2>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 真实友链渲染 -->
        <a 
          v-for="(friend, index) in friends" 
          :key="index" 
          :href="friend.url" 
          target="_blank" 
          class="glass-card p-4 flex items-center gap-4 hover:-translate-y-1 hover:shadow-sakura-soft transition-all group border-l-4 border-transparent hover:border-sakura"
        >
          <img :src="friend.avatar" class="w-14 h-14 rounded-full border-2 border-white shadow-sm group-hover:rotate-12 transition-transform duration-500" />
          <div class="flex-1 min-w-0">
            <h3 class="text-sm font-bold text-ink-main group-hover:text-sakura transition-colors truncate">{{ friend.name }}</h3>
            <p class="text-[11px] text-ink-light mt-1 truncate">{{ friend.desc }}</p>
          </div>
        </a>

        <!-- 申请友链的占位卡片 -->
        <a 
          href="mailto:lixongchuan@outlook.com?subject=申请友链" 
          class="glass-card p-4 flex items-center gap-4 hover:-translate-y-1 transition-all group border-2 border-dashed border-sakura/30 hover:border-sakura/80 bg-white/60"
        >
          <div class="w-14 h-14 rounded-full border-2 border-dashed border-sakura/40 flex items-center justify-center text-sakura/50 text-xl group-hover:text-sakura transition-colors bg-sakura/5">
            +
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="text-sm font-bold text-ink-main/60 group-hover:text-sakura transition-colors">申请加入</h3>
            <p class="text-[11px] text-ink-light/50 mt-1 truncate">发邮件给我，建立结界连接...</p>
          </div>
        </a>
      </div>
    </section>

  </div>
</template>