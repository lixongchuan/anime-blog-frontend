import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import request from '@/utils/request';
import type { Track } from '@/types'; 
import { API_BASE } from '@/config';

// 按照你的接口文档定义解析后的歌词类型
interface ParsedLyric {
  time: number;
  text: string;
}

export const useMusicStore = defineStore('music', () => {
  // == 核心状态 ==
  const playlist = ref<Track[]>([]);
  const currentTrackIndex = ref(0);
  const isPlaying = ref(false);
  const currentTime = ref(0);
  const duration = ref(0);
  
  // == 歌词状态 ==
  const parsedLyrics = ref<ParsedLyric[]>([]); // 存放从后端拉取的歌词数组
  const currentLyric = ref('♪ 旋律流转中...');   // 当前正在播放的这句歌词文本

  // 单例 Audio 实例
  const audio = new Audio();
  // 不预加载：FLAC 单曲可达 80MB+，页面加载时预加载元数据容易卡住并导致点击播放无声
  audio.preload = 'none';

  // == 计算属性 ==
  const currentTrack = computed(() => playlist.value[currentTrackIndex.value] || null);

  // 封面完整 URL：由于使用了 Vite proxy，前端直接请求 /covers 即可被代理到 3000 端口
  const coverFullUrl = computed(() => {
    if (!currentTrack.value?.coverUrl) return '';
    // 如果你在 vite.config.ts 配置了 /covers 的代理，这里直接返回路径即可
    return currentTrack.value.coverUrl; 
  });

  // == ✨ 核心：拉取并更新歌词 ==
  const fetchLyrics = async (trackId: number) => {
    try {
      // 假设你的 request.js 已经拦截并返回了 data.data
      const data = await request.get<ParsedLyric[]>(`/music/lyric/${trackId}`);
      if (Array.isArray(data) && data.length > 0) {
        parsedLyrics.value = data;
        currentLyric.value = data[0].text; // 默认显示第一句
      } else {
        parsedLyrics.value = [];
        currentLyric.value = '♪ 纯音乐，请享受这治愈的旋律...';
      }
    } catch (error) {
      console.error('🎵 歌词加载失败', error);
      parsedLyrics.value = [];
      currentLyric.value = '♪ 歌词随风飘散了...';
    }
  };

  // == 根据进度条寻找当前歌词 ==
  const updateTime = () => { 
    currentTime.value = audio.currentTime; 
    
    // 遍历寻找当前时间对应的歌词
    if (parsedLyrics.value.length > 0) {
      // 找到时间小于等于当前时间的最后一句歌词
      const activeLines = parsedLyrics.value.filter(l => l.time <= currentTime.value);
      if (activeLines.length > 0) {
        currentLyric.value = activeLines[activeLines.length - 1].text;
      }
    }
  };

  const updateDuration = () => { duration.value = audio.duration; };
  
  // 播放结束自动下一首
  const handleEnded = () => { nextTrack(); };

  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('durationchange', updateDuration);
  audio.addEventListener('ended', handleEnded);

  // == 核心交互方法 ==
  const fetchPlaylist = async () => {
    try {
      const data = await request.get<Track[]>('/music/list');
      if (Array.isArray(data) && data.length > 0) {
        playlist.value = data;
        // 注意：这里不预设 audio.src，避免页面加载时进入挂起的媒体加载状态
        // 实际播放时再设置地址（按需加载）
        fetchLyrics(playlist.value[0].id);
      }
    } catch (error) {
      console.error('🎵 歌单加载失败', error);
    }
  };

  const togglePlay = () => {
    if (playlist.value.length === 0) return;
    if (audio.paused) {
      const track = playlist.value[currentTrackIndex.value];
      // 首次播放或地址尚未设置时，按当前曲目补上流地址
      if (track && !audio.src) {
        audio.src = `/api/music/stream/${track.id}`;
        fetchLyrics(track.id);
      }
      audio.play().catch(e => console.error('自动播放被拦截:', e));
      isPlaying.value = true;
    } else {
      audio.pause();
      isPlaying.value = false;
    }
  };

  const playTrack = (index: number) => {
    if (index < 0 || index >= playlist.value.length) return;
    currentTrackIndex.value = index;
    
    const trackId = playlist.value[index].id;
    // 切换流媒体地址（按需加载，不调用 load() 以免打断 play()）
    audio.src = `/api/music/stream/${trackId}`;
    audio.play().catch(e => console.error('播放失败:', e));
    isPlaying.value = true;
    
    // 切换歌曲时，拉取新歌的歌词
    fetchLyrics(trackId); 
  };

  const nextTrack = () => {
    if (playlist.value.length === 0) return;
    const nextIndex = (currentTrackIndex.value + 1) % playlist.value.length;
    playTrack(nextIndex);
  };

  // 按歌曲 id 播放（供 AI 点歌指令使用）
  const playById = (trackId: number): boolean => {
    const index = playlist.value.findIndex(t => t.id === trackId);
    if (index < 0) return false;
    playTrack(index);
    return true;
  };

  // 暂停播放（与 togglePlay 区分，避免重复触发）
  const pause = () => {
    audio.pause();
    isPlaying.value = false;
  };

  const seek = (time: number) => {
    if (time >= 0 && time <= duration.value) {
      audio.currentTime = time;
    }
  };

  const destroy = () => {
    audio.removeEventListener('timeupdate', updateTime);
    audio.removeEventListener('durationchange', updateDuration);
    audio.removeEventListener('ended', handleEnded);
    audio.pause();
    audio.src = '';
  };

  return {
    playlist,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    currentTrack,
    coverFullUrl,
    currentLyric, // 暴露给组件渲染
    fetchPlaylist,
    togglePlay,
    playTrack,
    playById,
    pause,
    nextTrack,
    seek,
    destroy,
  };
});