import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import request from '@/utils/request';
import type { Track } from '@/types'

// 从环境变量读取 API 基础地址，默认开发地址
import { API_BASE } from '@/config'

export const useMusicStore = defineStore('music', () => {
  // == 核心状态 ==
  const playlist = ref<Track[]>([]);
  const currentTrackIndex = ref(0);
  const isPlaying = ref(false);
  const currentTime = ref(0);
  const duration = ref(0);
  const showKanban = ref(true); // 控制看板娘显隐（如需全局控制）

  // 单例 Audio 实例（跨路由保持）
  const audio = new Audio();
  audio.preload = 'metadata';

  // == 计算属性 ==
  const currentTrack = computed(() => playlist.value[currentTrackIndex.value] || null);

  // 封面完整 URL（使用环境变量）
  const coverFullUrl = computed(() => {
    if (!currentTrack.value?.coverUrl) return '';
    return `${API_BASE}${currentTrack.value.coverUrl}`;
  });

  // == 内部事件处理（便于后续移除监听）==
  const updateTime = () => { currentTime.value = audio.currentTime; };
  const updateDuration = () => { duration.value = audio.duration; };
  const handleEnded = () => { nextTrack(); };

  // 绑定原生事件（只执行一次，store 为单例）
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('durationchange', updateDuration);
  audio.addEventListener('ended', handleEnded);

  // == 核心交互方法 ==

  /**
   * 获取歌单并初始化第一首歌的播放地址
   */
  const fetchPlaylist = async () => {
    try {
      // 使用泛型明确返回类型
      const data = await request.get<Track[]>('/music/list');
      if (Array.isArray(data) && data.length > 0) {
        playlist.value = data;
        // 预设第一首的流地址（不自动播放）
        audio.src = `${API_BASE}/api/music/stream/${playlist.value[0].id}`;
      }
    } catch (error) {
      console.error('🎵 歌单加载失败', error);
    }
  };

  /**
   * 播放/暂停切换
   */
  const togglePlay = () => {
    if (playlist.value.length === 0) return;
    if (audio.paused) {
      audio.play().catch(e => console.error('自动播放被拦截:', e));
      isPlaying.value = true;
    } else {
      audio.pause();
      isPlaying.value = false;
    }
  };

  /**
   * 播放指定索引的歌曲
   */
  const playTrack = (index: number) => {
    if (index < 0 || index >= playlist.value.length) return;
    currentTrackIndex.value = index;
    audio.src = `${API_BASE}/api/music/stream/${playlist.value[index].id}`;
    audio.play().catch(e => console.error('播放失败:', e));
    isPlaying.value = true;
  };

  /**
   * 下一首（自动循环）
   */
  const nextTrack = () => {
    const nextIndex = (currentTrackIndex.value + 1) % playlist.value.length;
    playTrack(nextIndex);
  };

  /**
   * 跳转到指定时间（用于进度条点击）
   */
  const seek = (time: number) => {
    if (time >= 0 && time <= duration.value) {
      audio.currentTime = time;
    }
  };

  /**
   * 清理函数：移除事件监听并释放音频（可选，一般在应用销毁时调用）
   */
  const destroy = () => {
    audio.removeEventListener('timeupdate', updateTime);
    audio.removeEventListener('durationchange', updateDuration);
    audio.removeEventListener('ended', handleEnded);
    audio.pause();
    audio.src = '';
  };

  return {
    // 状态
    playlist,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    showKanban,
    // 计算属性
    currentTrack,
    coverFullUrl,
    // 方法
    fetchPlaylist,
    togglePlay,
    playTrack,
    nextTrack,
    seek,
    destroy,
  };
});