import { createRouter, createWebHistory } from 'vue-router';
import { TokenService } from '../services/auth';
import i18n from '../i18n';

// 路由组件按需加载，避免首屏体积过大
const Home = () => import('../views/Home.vue');
const Uncensored = () => import('../views/Uncensored.vue');
const Guochan = () => import('../views/Guochan.vue');
const Oumei = () => import('../views/Oumei.vue');
const Login = () => import('../views/Login.vue');
const Hot = () => import('../views/Hot.vue');

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      titleKey: 'pages.home.title',
      description: '提供最新最全的日本影片磁力资源、资讯。',
      keepAlive: true,
    },
  },
  {
    path: '/uncensored',
    name: 'Uncensored',
    component: Uncensored,
    meta: {
      titleKey: 'pages.uncensored.title',
      description: '无码日本影片磁力资源、资讯。',
      keepAlive: true,
    },
  },
  {
    path: '/guochan',
    name: 'Guochan',
    component: Guochan,
    meta: {
      titleKey: 'pages.guochan.title',
      description: '国产影片磁力资源、资讯。',
      keepAlive: true,
    },
  },
  {
    path: '/oumei',
    name: 'Oumei',
    component: Oumei,
    meta: {
      titleKey: 'pages.oumei.title',
      description: '欧美影片磁力资源、资讯。',
      keepAlive: true,
    },
  },
  {
    path: '/top',
    name: 'Top',
    component: () => import('../views/Top.vue'),
    meta: {
      titleKey: 'pages.top.title',
      description: '查看高分影片排行，根據評分排序。',
      keepAlive: true,
    },
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      noAuth: true,
      keepAlive: false,
    },
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/Search.vue'),
    meta: {
      titleKey: 'pages.search.title',
      description: '搜索您想要的影片、演員、導演等資訊。',
      keepAlive: true,
    },
  },
  {
    path: '/search/tags/:tagId',
    name: 'TagSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/search/actor/:actorId',
    name: 'ActorSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/detail/:serialNumber.html',
    name: 'VideoDetail',
    component: () => import('../views/VideoDetail.vue'),
    meta: {
      titleKey: 'pages.detail.title',
      description: '查看完整影片資訊，包含預覽圖和下載資源。',
      keepAlive: false, // 详情页不需要缓存，每次进入都应该重新加载
    },
  },
  {
    path: '/search/directors/:directorId',
    name: 'DirectorSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/search/producers/:producerId',
    name: 'ProducerSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/search/publishers/:publisherId',
    name: 'PublisherSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/search/series/:seriesId',
    name: 'SeriesSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/search/all/:keyword',
    name: 'KeywordSearch',
    component: () => import('../views/Search.vue'),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: '/hot',
    name: 'Hot',
    component: () => import('../views/Hot.vue'),
    meta: {
      titleKey: 'pages.hot.title',
      description: '查看最受歡迎的影片排行榜。',
      keepAlive: true,
    },
  },
  {
    path: '/favorite',
    name: 'Favorite',
    component: () => import('../views/Favorite.vue'),
    meta: {
      titleKey: 'pages.favorite.title',
      keepAlive: true,
    },
  },
  {
    path: '/secret',
    name: 'SecretArea',
    component: () => import('../views/SecretLayout.vue'),
    children: [
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('../views/secret/Profile.vue'),
      },
      {
        path: 'nomosaic',
        name: 'NoMosaic',
        component: () => import('../views/secret/NoMosaic.vue'),
      },
    ],
  },
  {
    path: '/aiface',
    name: 'AiFace',
    component: () => import('../views/AiFace.vue'),
    meta: {
      titleKey: 'pages.aiface.title',
      keepAlive: false, // AI页面不需要缓存
    },
  },
  {
    path: '/order',
    name: 'Order',
    component: () => import('../views/Order.vue'),
    meta: {
      title: '会员注册码购买 - 无极资源',
      noAuth: true,
      keepAlive: false,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue'),
    meta: { noAuth: true }, // 无需验证
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.beforeEach((to, from, next) => {
  if (to.path.startsWith('/secret')) {
    if (TokenService.getToken() && !TokenService.isTokenExpired()) {
      next();
    } else {
      localStorage.setItem('redirect', to.fullPath);
      next('/login');
      return;
    }
  }

  if (to.meta.titleKey) {
    const { t } = i18n.global;
    document.title = `${t(to.meta.titleKey)} - 无极资源`;
  } else if (to.meta.title) {
    document.title = to.meta.title;
  }

  next();
});

export default router;
