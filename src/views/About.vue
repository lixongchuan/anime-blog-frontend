<template>
  <div class="max-w-3xl mx-auto pb-20 animate-fade-in space-y-12">
    
    <!-- 自我介绍区 -->
    <section class="glass-card p-8 md:p-12 text-center relative overflow-hidden shadow-sm">
      <div class="w-32 h-32 mx-auto rounded-full border-4 border-white shadow-sakura-soft overflow-hidden mb-6 relative z-10">
        <img src="https://api.dicebear.com/7.x/miniavs/svg?seed=Master&backgroundColor=ffb7c5" class="w-full h-full object-cover" />
      </div>
      <h1 class="text-2xl font-bold text-ink-main mb-4 relative z-10">关于主理人</h1>
      <div class="prose prose-sakura max-w-none text-sm leading-relaxed text-left relative z-10">
        <p>你好！欢迎来到我的数字避难所。我是一名热爱二次元文化的全栈开发者。</p>
        <p>建立这个博客的初衷，是为了逃离那些充满广告和工业气息的技术社区。我希望这里有<strong>纸张的温度、有治愈的 FLAC 音乐、有能让人安静阅读的空间</strong>。</p>
        <ul>
          <li>💻 技能树：Vue3 / Node.js / Prisma / TailwindCSS</li>
          <li>🎧 歌单偏好：吉卜力原声 / 动漫 OP / 纯音乐</li>
          <li>🎮 爱好：编码、听歌、在数字世界里流浪</li>
        </ul>
      </div>
    </section>

    <!-- 友链区 (高颜值卡片) -->
    <section>
      <div class="flex items-center gap-3 mb-6 justify-center">
        <span class="text-2xl">🔗</span>
        <h2 class="text-xl font-bold text-ink-main">友链结界 (Friends)</h2>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- 假数据模拟友链 -->
        <a v-for="i in 4" :key="i" href="#" target="_blank" class="glass-card p-4 flex items-center gap-4 hover:-translate-y-1 hover:shadow-sakura-soft transition-soft group">
          <img :src="`https://api.dicebear.com/7.x/bottts/svg?seed=Friend${i}`" class="w-12 h-12 rounded-full border border-sakura/30 bg-white" />
          <div>
            <h3 class="text-sm font-bold text-ink-main group-hover:text-sakura transition-colors">大佬的博客 {{ i }}</h3>
            <p class="text-[10px] text-ink-light mt-1 line-clamp-1">这是一个极其硬核的技术大佬，快去围观...</p>
          </div>
        </a>
      </div>
    </section>

  </div>
</template>