<template>
  <div class="nav-bar">
    <div class="nav-row top-row">
      <!-- 移动端返回按钮 -->
      <!--      <div class="mobile-back-btn" @click="goBack">-->
      <!--        <el-icon><Back /></el-icon>-->
      <!--      </div>-->


      <div
        class="logo"
        @click="goHome"
      >
        <h1>无极资源</h1>
      </div>

      <!-- 搜索框 -->
      <div
        class="search-container"
        :class="{ 'show-search': showSearch }"
      >
        <el-input
          v-model="searchQuery"
          :placeholder="$t('navbar.searchPlaceholder')"
          class="search-input"
          @keyup.enter="handleSearch"
        >
          <template #suffix>
            <el-icon
              class="search-icon"
              @click="handleSearch"
            >
              <Search />
            </el-icon>
          </template>
        </el-input>
      </div>


      <!-- 移动端菜单按钮 -->
      <div class="mobile-menu-btn">
        <el-button
          type="primary"
          @click="toggleSidebar"
        >
          更多影片
        </el-button>
      </div>

      <!-- 移动端搜索按钮 -->
      <div
        class="mobile-search-btn"
        @click="toggleSearch"
      >
        <el-icon><Search /></el-icon>
      </div>

      <!-- 用户信息 -->
      <div class="user-area">
        <template v-if="isLoggedIn">
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <span class="username">{{ userInfo.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  {{ $t('navbar.profile') }}
                </el-dropdown-item>
                <el-dropdown-item
                  command="logout"
                  divided
                >
                  {{ $t('navbar.logout') }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <router-link
            to="/login"
            class="el-button el-button--primary "
          >
            {{ $t('navbar.login') }}
          </router-link>
        </template>
      </div>
    </div>

    <div class="nav-row bottom-row">
      <!-- 导航链接 -->
      <div class="nav-links">
        <div
          class="nav-item"
          @click="goHome"
        >
          {{ $t('navbar.home') }}
        </div>
        <!--        <router-link to="/" class="nav-item">{{ $t('navbar.home') }}</router-link>-->
        <!--        <router-link to="/uncensored" class="nav-item">{{ $t('navbar.uncensored') }}</router-link>-->
        <div
          class="nav-item"
          @click="goUncensored"
        >
          {{ $t('navbar.uncensored') }}
        </div>
        <div
          class="nav-item"
          @click="goGuochan"
        >
          {{ $t('navbar.guochan') }}
        </div>
        <div
          class="nav-item"
          @click="goOumei"
        >
          {{ $t('navbar.oumei') }}
        </div>
        <!--        <router-link to="/hot" class="nav-item">{{ $t('navbar.hot') }}</router-link>-->
        <router-link
          to="/favorite"
          class="nav-item"
        >
          {{ $t('navbar.favorite') }}
        </router-link>
        <router-link
          to="/top"
          class="nav-item special-item"
        >
          {{ $t('navbar.top') }}
        </router-link>
        <router-link
          to="/aiface"
          class="nav-item special-item"
        >
          {{ $t('navbar.aiFace') }}
        </router-link>
        <router-link
          to="/secret/nomosaic"
          class="nav-item special-item"
        >
          {{ $t('navbar.noMosaic') }}
        </router-link>
      </div>

      <div class="warning-text">
        {{ $t('navbar.warning') }}
      </div>

      <div class="lang-switch">
        <el-select
          v-model="currentLocale"
          size="small"
          style="width: 130px;"
          @change="changeLocale"
        >
          <el-option
            label="简体中文"
            value="zh-CN"
          />
          <el-option
            label="繁體中文"
            value="zh-TW"
          />
          <el-option
            label="English"
            value="en-US"
          />
        </el-select>
      </div>
    </div>

    <!-- 移动端侧边栏 -->
    <div
      class="mobile-sidebar"
      :class="{ 'show': showSidebar }"
    >
      <div class="sidebar-header">
        <h2>无极资源</h2>
        <el-icon
          class="close-btn"
          @click="toggleSidebar"
        >
          <Close />
        </el-icon>
      </div>

      <div class="sidebar-content">
        <div class="sidebar-nav">
          <router-link
            to="/"
            class="sidebar-item"
            @click="closeSidebar"
          >
            <el-icon><House /></el-icon>
            <span>{{ $t('navbar.home') }}</span>
          </router-link>
          <router-link
            to="/uncensored"
            class="sidebar-item"
            @click="closeSidebar"
          >
            <el-icon><VideoPlay /></el-icon>
            <span>{{ $t('navbar.uncensored') }}</span>
          </router-link>
          <router-link
            to="/guochan"
            class="sidebar-item"
            @click="closeSidebar"
          >
            <el-icon><VideoPlay /></el-icon>
            <span>{{ $t('navbar.guochan') }}</span>
          </router-link>
          <router-link
            to="/oumei"
            class="sidebar-item"
            @click="closeSidebar"
          >
            <el-icon><VideoPlay /></el-icon>
            <span>{{ $t('navbar.oumei') }}</span>
          </router-link>
          <router-link
            to="/favorite"
            class="sidebar-item"
            @click="closeSidebar"
          >
            <el-icon><Star /></el-icon>
            <span>{{ $t('navbar.favorite') }}</span>
          </router-link>
          <router-link
            to="/top"
            class="sidebar-item special-item"
            @click="closeSidebar"
          >
            <el-icon><Trophy /></el-icon>
            <span>{{ $t('navbar.top') }}</span>
          </router-link>
          <router-link
            to="/aiface"
            class="sidebar-item special-item"
            @click="closeSidebar"
          >
            <el-icon><Setting /></el-icon>
            <span>{{ $t('navbar.aiFace') }}</span>
          </router-link>
          <router-link
            to="/secret/nomosaic"
            class="sidebar-item special-item"
            @click="closeSidebar"
          >
            <el-icon><Lock /></el-icon>
            <span>{{ $t('navbar.noMosaic') }}</span>
          </router-link>
        </div>

        <div class="sidebar-footer">
          <div class="sidebar-warning">
            {{ $t('navbar.warning') }}
          </div>
          <div class="sidebar-lang">
            <el-select
              v-model="currentLocale"
              size="small"
              style="width: 100%;"
              @change="changeLocale"
            >
              <el-option
                label="简体中文"
                value="zh-CN"
              />
              <el-option
                label="繁體中文"
                value="zh-TW"
              />
              <el-option
                label="English"
                value="en-US"
              />
            </el-select>
          </div>
        </div>
      </div>
    </div>

    <!-- 侧边栏遮罩层 -->
    <div
      class="sidebar-overlay"
      :class="{ 'show': showSidebar }"
      @click="closeSidebar"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search, ArrowDown, Menu, Close, House, VideoPlay, Star, Trophy, Setting, Lock, Back } from '@element-plus/icons-vue';
import { TokenService } from '../services/auth';
import request from '../utils/request';
import { resolveMosaicFlag } from '../utils/mosaicFlag';

const router = useRouter();
const route = useRoute();
const { locale } = useI18n();
const searchQuery = ref('');
const showSearch = ref(false);
const showSidebar = ref(false);
const userInfo = ref({});
const currentLocale = ref(localStorage.getItem('app-locale') || locale.value);

// 从 localStorage 获取缓存的用户信息
const getCachedUserInfo = () => {
  const cachedUserInfo = localStorage.getItem('userInfo');
  if (cachedUserInfo) {
    try {
      return JSON.parse(cachedUserInfo);
    } catch (e) {
      console.error('解析缓存的用户信息失败', e);
      return {};
    }
  }
  return {};
};

// 缓存用户信息到 localStorage
const cacheUserInfo = (info) => {
  if (info) {
    localStorage.setItem('userInfo', JSON.stringify(info));
  }
};

// 清除缓存的用户信息
const clearCachedUserInfo = () => {
  localStorage.removeItem('userInfo');
};

// 是否已登录
const isLoggedIn = computed(() => {
  return TokenService.getToken() && !TokenService.isTokenExpired() && userInfo.value.username;
});

// 跳转到首页
const goHome = () => {
  localStorage.setItem('lastVideoListPage', 1);
  router.push('/');
};

const goUncensored = () => {
  localStorage.setItem('lastNoVideoListPage', 1);
  router.push('/uncensored');
};
const goGuochan = () => {
  localStorage.setItem('lastGuochanVideoListPage', 1);
  router.push('/guochan');
};

const goOumei = () => {
  localStorage.setItem('lastOumeiVideoListPage', 1);
  router.push('/oumei');
};


// 返回上一步（无历史则回首页）
const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    goHome();
  }
};

// 处理搜索
const handleSearch = () => {
  const keyword = searchQuery.value.trim();
  if (!keyword) return;

  // 使用统一解析函数，基于当前 tab/详情页/URL 参数选择合适的 mosaicFlag
  const mosaicFlag = resolveMosaicFlag({ route });

  router.push({
    path: `/search/all/${encodeURIComponent(keyword)}`,
    query: { mosaicFlag },
  });
  searchQuery.value = '';
  showSearch.value = false;
};
const changeLocale = (val) => {
  locale.value = val;
  localStorage.setItem('app-locale', val);
};

// 切换搜索框显示
const toggleSearch = () => {
  showSearch.value = !showSearch.value;
};

// 切换侧边栏显示
const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value;
};

// 关闭侧边栏
const closeSidebar = () => {
  showSidebar.value = false;
};

// 获取用户信息
const getUserInfo = async () => {
  if (!TokenService.getToken() || TokenService.isTokenExpired()) {
    clearCachedUserInfo();
    return;
  }

  // 先尝试从缓存获取
  const cachedInfo = getCachedUserInfo();
  if (cachedInfo.username) {
    userInfo.value = cachedInfo;
    return;
  }

  try {
    const timestamp = new Date().getTime();
    const response = await request({
      url: `/sys/user/info?_t=${timestamp}`,
      method: 'get',
    });

    if (response.code === 0 && response.data) {
      userInfo.value = response.data;
      cacheUserInfo(response.data);
    }
  } catch (error) {
    console.error('获取用户信息失败', error);
  }
};

// 下拉菜单命令处理
const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('確定要退出登錄嗎?', '提示', {
      confirmButtonText: '確定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      logout();
    }).catch(() => {});
  } else if (command === 'profile') {
    router.push('/secret/profile');
  }
};

// 退出登录
const logout = async () => {
  try {
    const response = await request({
      url: '/logout',
      method: 'post',
    });

    if (response.code === 0) {
      TokenService.removeToken();
      userInfo.value = {};
      clearCachedUserInfo();
      ElMessage.success('退出登錄成功');

      // 如果当前在需要登录的页面，则跳转到首页
      if (router.currentRoute.value.path.startsWith('/secret')) {
        localStorage.setItem('lastVideoListPage', 1);
        router.push('/');
      }
    }
  } catch (error) {
    console.error('退出登录失败', error);
  }
};

// 组件挂载时获取用户信息
onMounted(() => {
  getUserInfo();
  // 初始化语言
  if (currentLocale.value !== locale.value) {
    locale.value = currentLocale.value;
  }
});
</script>

<style scoped>
.nav-bar {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-row {
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.top-row {
  height: 64px;
  justify-content: space-between;
}

.bottom-row {
  height: 40px;
  justify-content: space-between;
}

.logo {
  cursor: pointer;
}

.logo h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: -0.02em;
}

.nav-links {
  display: flex;
  gap: 20px;
}

.nav-item {
  color: #666;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s;
  white-space: nowrap;
}

.nav-item:hover {
  color: #1a1a1a;
  background: #f5f5f5;
}

.nav-item.router-link-active {
  color: #1a1a1a;
  background: #f0f0f0;
}

.special-item {
  color: #ff6b6b;
}

.special-item:hover {
  color: #ff5252;
  background: #fff5f5;
}

.special-item.router-link-active {
  color: #ff5252;
  background: #fff0f0;
}

.search-container {
  flex: 1;
  max-width: 400px;
  margin: 0 20px;
}

.search-input {
  width: 100%;
}

.search-icon {
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.search-icon:hover {
  color: #666;
}

.warning-text {
  color: #999;
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.lang-switch {
  margin-left: 12px;
}

.mobile-menu-btn {
  display: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  margin-right: 8px;
  color: #666;
  border-radius: 6px;
  transition: all 0.2s;
}

.mobile-back-btn {
  display: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  margin-right: 4px;
  color: #666;
  border-radius: 6px;
  transition: all 0.2s;
}

.mobile-back-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.mobile-menu-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.mobile-search-btn {
  display: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  color: #666;
  border-radius: 6px;
  transition: all 0.2s;
}

.mobile-search-btn:hover {
  background: #f5f5f5;
  color: #333;
}

/* 用户区域样式 */
.user-area {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  height: 40px;
  border-radius: 6px;
  transition: all 0.2s;
}

.user-info:hover {
  background: #f5f5f5;
}

.username {
  margin-right: 6px;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}


@media screen and (max-width: 768px) {
  .nav-row {
    padding: 0 16px;
  }

  .top-row {
    height: 56px;
  }

  .bottom-row {
    display: none;
  }

  .logo h1 {
    font-size: 20px;
    font-weight: 600;
  }

  .search-container {
    display: none;
    position: absolute;
    top: 56px;
    left: 0;
    right: 0;
    padding: 16px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin: 0;
    max-width: none;
    z-index: 100;
  }

  .search-container.show-search {
    display: block;
  }

  .mobile-menu-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
  }

  .mobile-back-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    cursor: pointer;
    padding: 8px;
    margin-right: 4px;
    color: #666;
    border-radius: 6px;
    transition: all 0.2s;
  }

  .mobile-back-btn:hover {
    background: #f5f5f5;
    color: #333;
  }

  .mobile-search-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
  }

  .user-area {
    margin-left: 8px;
  }

  .username {
    max-width: 100px;
    font-size: 14px;
    font-weight: 500;
  }


}

/* 移动端侧边栏样式 */
.mobile-sidebar {
  position: fixed;
  top: 0;
  left: -300px;
  width: 300px;
  height: 100vh;
  background: #fff;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  transition: left 0.3s ease;
  overflow-y: auto;
}

.mobile-sidebar.show {
  left: 0;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
  background: #fff;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: -0.02em;
}

.close-btn {
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  color: #666;
  border-radius: 6px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 80px);
}

.sidebar-nav {
  flex: 1;
  padding: 16px 0;
}

.sidebar-item {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  color: #666;
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
  font-weight: 500;
}

.sidebar-item:hover {
  background: #f5f5f5;
  color: #333;
}

.sidebar-item.router-link-active {
  background: #f0f0f0;
  color: #1a1a1a;
  border-left-color: #1a1a1a;
}

.sidebar-item.special-item {
  color: #ff6b6b;
}

.sidebar-item.special-item:hover {
  color: #ff5252;
  background: #fff5f5;
}

.sidebar-item.special-item.router-link-active {
  color: #ff5252;
  background: #fff0f0;
  border-left-color: #ff5252;
}

.sidebar-item .el-icon {
  margin-right: 12px;
  font-size: 18px;
}

.sidebar-item span {
  font-size: 15px;
}

.sidebar-footer {
  padding: 24px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.sidebar-warning {
  color: #999;
  font-size: 13px;
  margin-bottom: 16px;
  line-height: 1.4;
}

.sidebar-lang {
  width: 100%;
}

/* 侧边栏遮罩层 */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  backdrop-filter: blur(2px);
}

.sidebar-overlay.show {
  opacity: 1;
  visibility: visible;
}
</style>
