<template>
  <div
    ref="widgetRef"
    class="fixed z-[9990] w-[148px] h-[148px] select-none cursor-pointer active:cursor-grabbing"
    :style="{ left: `${x}px`, top: `${y}px` }"
  >
    
    <!-- ========================================== -->
    <!-- 状态 1：迷你悬浮图标 -->
    <!-- ========================================== -->
    <transition name="fade">
      <div 
        v-show="!isExpanded" 
        class="relative w-full h-full group drop-shadow-[0_10px_20px_rgba(0,0,0,0.15)] hover:drop-shadow-[0_20px_35px_rgba(255,183,197,0.4)] transition-all duration-500"
        @dblclick="toggleExpand"
      >
        <div 
          @mousedown.stop 
          class="absolute top-1/2 -translate-y-1/2 right-[95%] flex items-center bg-white/95 backdrop-blur-md border border-sakura/20 rounded-full px-4 py-2 gap-3 transition-all duration-300 origin-right translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 shadow-lg cursor-default whitespace-nowrap z-0"
        >
          <button @click.stop="musicStore.togglePlay" class="text-ink-main/60 hover:text-sakura transition-colors">
            <svg v-if="musicStore.isPlaying" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd" /></svg>
          </button>
          <button @click.stop="musicStore.nextTrack" class="text-ink-main/60 hover:text-sakura transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" /></svg>
          </button>
          <div class="w-px h-5 bg-gray-200"></div>
          <button @click.stop="toggleExpand" class="text-sakura font-bold text-sm hover:scale-105 transition-transform">
            唤醒终端
          </button>
        </div>

        <div class="relative w-full h-full pointer-events-none z-10 flex flex-col items-center justify-center">
          <img 
            src="/music-bg.png" 
            class="w-full h-full object-contain select-none transition-transform duration-500 group-hover:scale-105" 
            draggable="false"
            alt="魔法使"
          />
          <div 
            class="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center border border-sakura/10"
            :class="{ 'animate-pulse bg-sakura/20': isGenerating, 'animate-bounce': musicStore.isPlaying && !isGenerating }"
          >
            <span class="text-[14px]">✨</span>
          </div>
          <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[12px] font-bold text-ink-main shadow-[0_4px_10px_rgba(255,183,197,0.3)] border border-white/60 whitespace-nowrap max-w-[130px] flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
            <span v-if="musicStore.isPlaying" class="text-sakura animate-pulse text-[10px]">🎶</span>
            <span v-else class="text-gray-400 text-[10px]">🎵</span>
            <span class="truncate">{{ musicStore.currentTrack?.title || '未播放音乐' }}</span>
          </div>
        </div>
      </div>
    </transition>

    <!-- ========================================== -->
    <!-- 状态 2：完整展开面板 -->
    <!-- ========================================== -->
    <transition :name="panelTransitionName">
      <div
        v-show="isExpanded"
        class="absolute w-[340px] h-[520px] bg-white/95 backdrop-blur-2xl border border-white/80 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] rounded-[20px] flex flex-col overflow-hidden cursor-default"
        :class="[expandOriginClass, expandPositionClass]"
      >
        <!-- A. 顶部把手栏 (高度极限压缩至 36px) -->
        <div class="h-9 bg-gradient-to-r from-sakura/10 to-transparent flex items-center justify-between px-4 border-b border-sakura/10 cursor-pointer active:cursor-grabbing shrink-0">
          <div class="flex items-center space-x-1.5 text-ink-main font-bold tracking-wider text-[12px] select-none pointer-events-none">
            <span>🌸 魔法使终端</span>
          </div>
          <button @mousedown.stop @click="toggleExpand" class="w-6 h-6 flex items-center justify-center rounded-full text-ink-main/40 hover:text-sakura hover:bg-white/80 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>

        <!-- B. 音乐控制器 (高度和留白压缩) -->
        <div @mousedown.stop class="px-4 py-2.5 border-b border-gray-100/60 bg-white/60 flex items-center space-x-3 shrink-0 relative">
          <!-- 唱片稍微缩小一圈 -->
          <div class="w-11 h-11 rounded-full border border-gray-200 shadow-sm overflow-hidden flex items-center justify-center bg-gray-50 shrink-0 relative group" :class="{ 'animate-record-spin': musicStore.isPlaying }">
            <img v-if="musicStore.coverFullUrl" :src="musicStore.coverFullUrl" class="w-full h-full object-cover pointer-events-none" draggable="false" />
            <span v-else class="text-xs text-gray-400">🎵</span>
            <div class="absolute w-2 h-2 bg-white/90 backdrop-blur-sm rounded-full shadow-inner border border-gray-200/50"></div>
          </div>
          
          <div class="flex-1 min-w-0 pr-1 flex flex-col justify-center">
            <div class="text-[13px] font-bold text-ink-main truncate leading-tight">{{ musicStore.currentTrack?.title || '未播放音乐' }}</div>
            <div class="text-[10px] mt-0.5 flex items-center gap-1.5 truncate">
              <span class="text-ink-main/50 shrink-0">{{ musicStore.currentTrack?.artist || '等待注入...' }}</span>
              <span class="text-sakura/80 font-medium truncate flex-1" v-if="musicStore.isPlaying">{{ musicStore.currentLyric || '♪ 旋律流转中...' }}</span>
            </div>
            
            <div class="w-full mt-1.5 h-2 flex items-center cursor-pointer group/slider" @click="handleSeekClick">
              <div class="w-full h-1 bg-gray-200/60 rounded-full overflow-hidden relative pointer-events-none">
                <div class="absolute top-0 left-0 h-full bg-sakura/80 transition-all duration-150" :style="{ width: `${(musicStore.currentTime / (musicStore.duration || 1)) * 100}%` }"></div>
              </div>
            </div>
          </div>

          <!-- 播放按钮也微缩一点 -->
          <div class="flex flex-col items-center justify-center space-y-1 text-ink-main/70 shrink-0 pl-1">
            <button @click="musicStore.togglePlay" class="hover:text-sakura hover:scale-110 transition-transform text-2xl drop-shadow-sm">{{ musicStore.isPlaying ? '⏸' : '▶' }}</button>
            <button @click="musicStore.nextTrack" class="hover:text-sakura hover:scale-110 transition-transform text-[10px]">⏭</button>
          </div>
        </div>

        <!-- C. 导航 Tabs (留白压缩) -->
        <div class="flex bg-gray-50/50 border-b border-gray-100/50 p-1 shrink-0 gap-1 px-2">
          <button @click="activeTab = 'chat'" class="flex-1 py-1 text-[12px] font-bold rounded-lg transition-all" :class="activeTab === 'chat' ? 'bg-white text-sakura shadow-sm border border-sakura/20' : 'text-ink-main/50 hover:text-sakura/70'">💬 魔法问答</button>
          <button @click="activeTab = 'list'" class="flex-1 py-1 text-[12px] font-bold rounded-lg transition-all" :class="activeTab === 'list' ? 'bg-white text-sakura shadow-sm border border-sakura/20' : 'text-ink-main/50 hover:text-sakura/70'">🎵 唱片仓库</button>
        </div>

        <div @mousedown.stop class="flex-1 overflow-hidden relative bg-white/30">
          
          <!-- 视图 1：AI 聊天区域 (空间大幅增加) -->
          <div v-show="activeTab === 'chat'" class="absolute inset-0 flex flex-col bg-slate-50/20">

            <!-- 聊天记录区 -->
            <div class="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar" ref="chatBoxRef">
              <div v-for="(msg, index) in chatHistory" :key="index" class="flex flex-col">
                <div v-if="msg.role === 'user'" class="flex justify-end items-end gap-2">
                  <div class="bg-gradient-to-br from-sakura/90 to-sakura text-white px-3.5 py-2 rounded-2xl rounded-tr-sm max-w-[85%] text-[13px] shadow-[0_2px_8px_rgba(255,183,197,0.3)] break-words leading-relaxed">
                    {{ msg.content }}
                  </div>
                </div>
                <div v-else class="flex justify-start items-start gap-2">
                  <div class="w-7 h-7 rounded-full bg-white border border-sakura/30 shadow-sm flex items-center justify-center shrink-0 text-xs mt-0.5">🌸</div>
                  <div class="bg-white text-ink-main px-3.5 py-2 rounded-2xl rounded-tl-sm max-w-[85%] text-[13px] shadow-sm border border-gray-100 break-words leading-relaxed relative">
                    <span v-if="msg.content">{{ msg.content }}</span>
                    <div v-else class="flex items-center space-x-1 h-4 px-1">
                      <div class="w-1.5 h-1.5 bg-sakura/60 rounded-full animate-bounce" style="animation-delay: 0s"></div>
                      <div class="w-1.5 h-1.5 bg-sakura/60 rounded-full animate-bounce" style="animation-delay: 0.15s"></div>
                      <div class="w-1.5 h-1.5 bg-sakura/60 rounded-full animate-bounce" style="animation-delay: 0.3s"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 输入框区域 -->
            <div class="p-2.5 bg-white/90 border-t border-gray-100/80 backdrop-blur-md">
              <div class="flex items-end space-x-2 bg-gray-50/80 rounded-xl border border-gray-200 p-1 focus-within:border-sakura focus-within:bg-white focus-within:shadow-[0_0_15px_rgba(255,183,197,0.2)] transition-all">
                <button @click="clearChat" title="清除记忆" class="p-1.5 text-ink-main/30 hover:text-sakura transition-colors mb-0.5" :disabled="isGenerating">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
                <textarea v-model="inputMessage" @keydown.enter.prevent="sendMessage" class="flex-1 max-h-24 min-h-[32px] bg-transparent border-none focus:ring-0 resize-none text-[13px] p-1.5 outline-none text-ink-main leading-relaxed" placeholder="询问魔法使..." rows="1"></textarea>
                <button @click="sendMessage" :disabled="isGenerating || !inputMessage.trim()" class="w-8 h-8 mb-0.5 mr-0.5 flex items-center justify-center bg-gradient-to-br from-sakura to-[#ff9eb5] text-white rounded-lg hover:shadow-[0_4px_12px_rgba(255,183,197,0.5)] disabled:opacity-50 disabled:shadow-none transition-all"><svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 transform rotate-90" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg></button>
              </div>
            </div>
          </div>

          <!-- 视图 2：音乐列表 -->
          <div v-show="activeTab === 'list'" class="absolute inset-0 overflow-y-auto custom-scrollbar p-1.5 bg-slate-50/20">
            <div v-if="musicStore.playlist.length === 0" class="text-center text-ink-main/40 text-[12px] mt-12">列表为空，魔法阵似乎失去了能量...</div>
            <div v-else v-for="(track, index) in musicStore.playlist" :key="track.id" @click="musicStore.playTrack(index)" class="flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-all hover:bg-white group" :class="musicStore.currentTrackIndex === index ? 'bg-white shadow-sm border border-sakura/20' : 'border border-transparent'">
              <div class="w-6 text-center shrink-0">
                <span v-if="musicStore.currentTrackIndex === index && musicStore.isPlaying" class="text-sakura text-xs animate-pulse">🎶</span>
                <span v-else class="text-ink-main/30 text-[11px] font-medium group-hover:text-sakura/60">{{ index + 1 }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-bold truncate transition-colors" :class="musicStore.currentTrackIndex === index ? 'text-sakura' : 'text-ink-main group-hover:text-sakura'">{{ track.title }}</div>
                <div class="text-[11px] text-ink-main/50 truncate mt-0.5">{{ track.artist }}</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </transition>

  </div>
</template>

<script setup lang="ts">

import { ref, computed, nextTick, onMounted, watch } from 'vue';
import { useDraggable, useWindowSize } from '@vueuse/core';
import { useMusicStore } from '@/store/musicStore'; 
import { API_BASE } from '@/config'; 

const musicStore = useMusicStore();
const { width: windowWidth, height: windowHeight } = useWindowSize();

const isExpanded = ref(false); 
const activeTab = ref<'chat' | 'list'>('chat'); 
const widgetRef = ref<HTMLElement | null>(null);

// =========================================================
// ⚡ 坐标记忆持久化 (localStorage) ⚡
// =========================================================
const defaultX = typeof window !== 'undefined' ? window.innerWidth - 200 : 800;
const defaultY = typeof window !== 'undefined' ? window.innerHeight - 200 : 600;

let initX = defaultX;
let initY = defaultY;

// 1. 初始化时尝试读取本地存储的坐标
if (typeof window !== 'undefined') {
  const savedPos = localStorage.getItem('magic_terminal_pos');
  if (savedPos) {
    try {
      const parsed = JSON.parse(savedPos);
      // 安全边界检查，防止用户改变屏幕分辨率后坐标跑出屏幕外
      if (parsed.x >= 0 && parsed.x <= window.innerWidth - 50 &&
          parsed.y >= 0 && parsed.y <= window.innerHeight - 50) {
        initX = parsed.x;
        initY = parsed.y;
      }
    } catch (e) {
      console.warn('读取魔法终端坐标失败', e);
    }
  }
}

const { x, y } = useDraggable(widgetRef, {
  initialValue: { x: initX, y: initY },
});

// 2. 监听坐标变化，只要拖动了，就立刻存入 localStorage
watch([x, y], ([newX, newY]) => {
  localStorage.setItem('magic_terminal_pos', JSON.stringify({ x: newX, y: newY }));
});

onMounted(() => {
  // 极端情况下的安全保护：如果初始坐标完全出界，强行拉回来
  if (typeof window !== 'undefined') {
    if (x.value > window.innerWidth - 100) x.value = window.innerWidth - 180;
    if (y.value > window.innerHeight - 100) y.value = window.innerHeight - 200;
  }
  musicStore.fetchPlaylist();
});

// =========================================================
// 自适应展开逻辑
// =========================================================
const lockPosition = ref({ isLeft: false, isTop: false });

const toggleExpand = () => {
  if (!isExpanded.value) {
    lockPosition.value.isLeft = x.value < windowWidth.value / 2;
    lockPosition.value.isTop = y.value < windowHeight.value / 2;
  }
  isExpanded.value = !isExpanded.value;
  
  if (isExpanded.value) {
    const PANEL_W = 340; 
    const PADDING = 20;
    const { isLeft } = lockPosition.value;
    
    if (!isLeft && x.value + 148 < PANEL_W + PADDING) {
      x.value = PANEL_W + PADDING - 148;
    }
  }
};

const expandOriginClass = computed(() => {
  const { isLeft, isTop } = lockPosition.value;
  if (isLeft && isTop) return 'origin-top-left';
  if (!isLeft && isTop) return 'origin-top-right';
  if (isLeft && !isTop) return 'origin-bottom-left';
  return 'origin-bottom-right';
});

const expandPositionClass = computed(() => {
  const { isLeft, isTop } = lockPosition.value;
  return {
    'top-0': isTop,
    'bottom-0': !isTop,
    'left-0': isLeft,
    'right-0': !isLeft
  };
});

const panelTransitionName = computed(() => {
  const { isTop } = lockPosition.value;
  return isTop ? 'scale-down' : 'scale-up'; 
});

const handleSeekClick = (event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const percentage = Math.max(0, Math.min(1, offsetX / rect.width));
  
  if (musicStore.duration) {
    musicStore.seek(percentage * musicStore.duration);
  }
};

// ==============================
// AI 聊天逻辑
// ==============================
const inputMessage = ref('');
const chatHistory = ref<{ role: 'user' | 'assistant', content: string }[]>([
  { role: 'assistant', content: '欢迎来到二次元小屋！点击上方的「🎵唱片仓库」可以听歌哦🌸' }
]);
const isGenerating = ref(false);
const chatBoxRef = ref<HTMLElement | null>(null);

const scrollToBottom = async () => {
  await nextTick();
  if (chatBoxRef.value) {
    chatBoxRef.value.scrollTop = chatBoxRef.value.scrollHeight;
  }
};

const clearChat = () => {
  chatHistory.value = [
    { role: 'assistant', content: '记忆已清除！让我们重新开始吧~ 🌸' }
  ];
};

// 执行后端下发的播放指令（真实控制播放器）
const applyAction = (action: any) => {
  if (!action || !action.type) return;
  try {
    if (action.type === 'play') {
      const tryPlay = (retries = 0) => {
        if (musicStore.playById(action.trackId)) return;
        // 歌单可能还没加载完，稍后重试
        if (retries < 40) setTimeout(() => tryPlay(retries + 1), 250);
      };
      tryPlay();
    } else if (action.type === 'next') {
      if (musicStore.playlist.length > 0) musicStore.nextTrack();
    } else if (action.type === 'pause') {
      musicStore.pause();
    }
  } catch (e) {
    console.warn('[sakura] 播放指令执行失败:', e);
  }
};

const handleSseLine = (line: string, aiMsgIndex: number) => {
  if (!line.startsWith('data: ')) return;
  const dataStr = line.slice(6).trim();
  if (!dataStr || dataStr === '[DONE]') return;
  try {
    const parsed = JSON.parse(dataStr);
    if (parsed.content) {
      chatHistory.value[aiMsgIndex].content += parsed.content;
      scrollToBottom();
    }
    if (parsed.action) {
      applyAction(parsed.action);
    }
  } catch (e) {
    /* 忽略无法解析的分片 */
  }
};

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isGenerating.value) return;

  const userMsg = inputMessage.value.trim();
  inputMessage.value = '';
  
  chatHistory.value.push({ role: 'user', content: userMsg });
  scrollToBottom();

  const aiMsgIndex = chatHistory.value.length;
  chatHistory.value.push({ role: 'assistant', content: '' });
  isGenerating.value = true;
  scrollToBottom();

  try {
    const response = await fetch(`${API_BASE}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMsg,
        history: chatHistory.value.slice(0, -2).map(m => ({ role: m.role, content: m.content }))
      }),
    });

    if (!response.ok) {
      let errorMsg = `请求失败 (状态码: ${response.status})`;
      try {
        const errorData = await response.json();
        if (errorData.error || errorData.message) {
          errorMsg = errorData.error || errorData.message;
        }
      } catch (e) {}
      throw new Error(errorMsg);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        // 累积缓冲，避免 SSE 行被网络分片截断
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          handleSseLine(line.trim(), aiMsgIndex);
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) handleSseLine(buffer.trim(), aiMsgIndex);
    }

    if (!chatHistory.value[aiMsgIndex].content) {
      chatHistory.value[aiMsgIndex].content = '（已执行播放指令）';
    }
  } catch (error) {
    console.error(error);
    chatHistory.value[aiMsgIndex].content = '魔力耗尽，请稍后再试...';
  } finally {
    isGenerating.value = false;
  }
};

const toggleWidget = () => {
  toggleExpand();
};

// 🌟 核心修改：显式暴露方法给父组件
defineExpose({
  toggleWidget
});
</script>

<style scoped>
@keyframes record-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-record-spin {
  animation: record-spin 12s linear infinite;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.scale-up-enter-active, .scale-up-leave-active,
.scale-down-enter-active, .scale-down-leave-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.15); 
}
.scale-up-enter-from, .scale-up-leave-to,
.scale-down-enter-from, .scale-down-leave-to {
  opacity: 0;
  transform: scale(0.4);
}

.custom-scrollbar::-webkit-scrollbar { width: 5px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 183, 197, 0.5); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 183, 197, 0.9); }
</style>
