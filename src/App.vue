<template>
  <age-confirm-dialog
    v-if="!ageConfirmed"
    @confirm="handleAgeConfirm"
  />
  <router-view
    v-if="ageConfirmed"
    v-slot="{ Component, route }"
  >
    <transition
      name="fade"
      mode="out-in"
    >
      <keep-alive :include="cachedViews">
        <component
          :is="Component"
          :key="getComponentKey(route)"
        />
      </keep-alive>
    </transition>
  </router-view>
</template>

<script>
import AgeConfirmDialog from './components/AgeConfirmDialog.vue';

export default {
  components: {
    AgeConfirmDialog,
  },
  data() {
    return {
      ageConfirmed: false,
      cachedViews: ['Home', 'Uncensored', 'Guochan', 'Oumei', 'Hot', 'Top', 'Search', 'Favorite'],
    };
  },
  created() {
    this.checkAgeConfirmation();
  },
  methods: {
    handleAgeConfirm() {
      this.ageConfirmed = true;
    },
    checkAgeConfirmation() {
      const ageConfirmed = document.cookie.split(';').some((item) => item.trim().startsWith('ageConfirmed='));
      if (ageConfirmed) {
        this.ageConfirmed = true;
      }
    },
    getComponentKey(route) {
      // 如果不需要缓存，使用fullPath确保每次都重新创建
      if (route.meta.keepAlive === false) {
        return route.fullPath;
      }
      // 对于Search组件，使用fullPath以支持不同搜索类型的独立缓存
      if (route.name && route.name.includes('Search')) {
        return route.fullPath;
      }
      // 其他需要缓存的组件，使用name作为key
      return route.name || route.fullPath;
    },
  },
};
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  font-weight: 400;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  -webkit-text-size-adjust: 100%;
  color: #1a1a1a;
  background-color: #ffffff;
}

#app {
  font-family: inherit;
  min-height: 100vh;
  background-color: #ffffff;
}

* {
  font-family: inherit;
}

/* Element Plus 组件样式覆盖 */
.el-overlay {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  bottom: 0;
  height: 100%;
  left: 0;
  overflow: auto;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 2000;
}

.el-dialog {
  border-radius: 12px;
  box-shadow: 0 20px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid #e0e0e0;
}

.el-dialog--center {
  text-align: center;
  max-width: 500px;
}

.el-button {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.el-button--primary {
  background-color: #1a1a1a;
  border-color: #1a1a1a;
}

.el-button--primary:hover {
  background-color: #333;
  border-color: #333;
}

.el-input__wrapper {
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  transition: all 0.2s ease;
}

.el-input__wrapper:hover {
  border-color: #d0d0d0;
}

.el-input__wrapper.is-focus {
  border-color: #1a1a1a;
  box-shadow: 0 0 0 3px rgba(26, 26, 26, 0.1);
}

.el-card {
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.el-pagination {
  --el-pagination-font-size: 14px;
  --el-pagination-bg-color: #ffffff;
  --el-pagination-text-color: #666;
  --el-pagination-border-radius: 6px;
  --el-pagination-hover-color: #1a1a1a;
}

.el-pagination .el-pager li {
  border-radius: 6px;
  margin: 0 2px;
}

.el-pagination .el-pager li.is-active {
  background-color: #1a1a1a;
  color: #ffffff;
}

.el-loading-mask {
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(2px);
}

.el-empty {
  --el-empty-text-color: #999;
}

.el-tabs__item {
  font-weight: 500;
  color: #666;
}

.el-tabs__item.is-active {
  color: #1a1a1a;
}

.el-tabs__active-bar {
  background-color: #1a1a1a;
}

.el-dropdown-menu {
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.el-dropdown-menu__item {
  font-weight: 500;
}

.el-dropdown-menu__item:hover {
  background-color: #f5f5f5;
  color: #1a1a1a;
}

.el-select {
  --el-select-border-color-hover: #d0d0d0;
  --el-select-input-color: #1a1a1a;
}

.el-select-dropdown {
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.el-select-dropdown__item {
  font-weight: 500;
}

.el-select-dropdown__item:hover {
  background-color: #f5f5f5;
}

.el-select-dropdown__item.selected {
  background-color: #f0f0f0;
  color: #1a1a1a;
}

@media screen and (max-width: 768px) {
  body {
    line-height: 1.6;
    letter-spacing: 0.01em;
  }

  .el-dialog {
    margin: 20px;
    max-width: calc(100vw - 40px);
  }

  .el-button {
    font-size: 14px;
  }
}

/* 页面切换过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
