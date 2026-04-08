<template>
  <div class="secret-layout">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>

      <el-main>
        <div class="secret-content">
          <!--          <div class="sidebar">-->
          <!--            <div class="sidebar-title">{{ $t('secret.center') }}</div>-->
          <!--            <div class="sidebar-menu">-->
          <!--              &lt;!&ndash; <router-link to="/secret/profile" class="menu-item">我的資料</router-link> &ndash;&gt;-->
          <!--              <router-link to="/secret/nomosaic" class="menu-item">{{ $t('secret.noMosaic') }}</router-link>-->
          <!--              &lt;!&ndash; 可以添加更多菜单项 &ndash;&gt;-->
          <!--            </div>-->
          <!--          </div>-->

          <div class="main-content">
            <router-view />
          </div>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import NavBar from '../components/NavBar.vue';

export default {
  components: {
    NavBar,
  },
};
</script>

<style scoped>
.secret-content {
  display: flex;
  max-width: 1200px;
  margin: 20px auto;
  min-height: calc(100vh - 120px);
}

.sidebar {
  width: 200px;
  margin-right: 20px;
  border-right: 1px solid #e6e6e6;
}

.sidebar-title {
  font-size: 18px;
  padding: 10px 0;
  margin-bottom: 15px;
  border-bottom: 1px solid #e6e6e6;

}

.sidebar-menu {
  display: flex;
  flex-direction: column;
}

.menu-item {
  padding: 12px 0;
  color: #606266;
  text-decoration: none;
  transition: all 0.3s;
}

.menu-item:hover,
.menu-item.router-link-active {
  color: #409EFF;
}

.main-content {
  flex: 1;
  padding: 0 15px;
}

@media screen and (max-width: 768px) {
  .secret-content {
    flex-direction: column;
    margin: 10px auto;
  }

  .sidebar {
    width: 100%;
    margin-right: 0;
    margin-bottom: 20px;
    border-right: none;
    border-bottom: 1px solid #e6e6e6;
  }

  .sidebar-menu {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 15px;
    padding-bottom: 15px;
  }

  .menu-item {
    padding: 8px 12px;
  }
}
</style>
