import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import Home from '@/views/Home.vue';


// 定义路由表
const routes: Array<RouteRecordRaw> = [
  // ==== 🌸 前台沉浸式视界 ====
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '主理人小屋 - 首页' }
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/ArticleDetail.vue'),
    meta: { title: '阅读中...' }
  },
  {
    path: '/archive',
    name: 'Archive',
    component: () => import('@/views/Archive.vue'),
    meta: { title: '文章库 - 知识检索引擎' }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/views/About.vue'),
    meta: { title: '关于主理人 & 友链' }
  },
  // ==== ⚙️ 后台管理结界 ====
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('@/views/AdminDashboard.vue'),
    meta: { 
      title: '结界控制台',
      requiresAuth: true // 标记需要权限校验
    }
  },

  // ==== 🪄 404 迷路森林 ====
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '啊哦，迷路了 (。・_・。)' }
  }
];

const router = createRouter({
  // 采用 History 模式
  history: createWebHistory(),
  routes,
  // 核心体验：每次路由跳转，页面平滑滚动回顶部；进入首页时直接回到顶部全景展示 Hero
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.name === 'Home') {
      return { top: 0 };
    }
    return { top: 0, behavior: 'smooth' };
  }
});

// 全局前置守卫：动态修改网页标题 & 现代化的权限拦截
router.beforeEach((to, from) => {
  // 标签页标题
  if (to.meta.title) {
    document.title = `${to.meta.title} | 🌸 我的二次元小屋`;
  }
  
  if (to.meta.requiresAuth) {
    const isLoggedIn = localStorage.getItem('token'); // 假定 Token
    if (!isLoggedIn) {
      console.warn('⛔ 结界尚未开启，请先登录');
      // 直接 return 放行，或者 return { name: 'NotFound' } 进行拦截
      return true; // 目前开发阶段先放行
    }
  }
  return true; 
});

export default router;