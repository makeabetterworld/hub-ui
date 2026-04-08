<template>
  <div class="home">
    <el-container class="main-container">
      <!-- 顶部导航 -->
      <el-header class="fixed-header">
        <nav-bar />
      </el-header>

      <!-- 主内容区 -->
      <el-main class="scrollable-main">
        <!-- BT状态切换 -->
        <!--        <div class="filter-section">-->
        <!--          <el-tabs v-model="btFilter" @tab-change="handleBtFilterChange">-->
        <!--            <el-tab-pane :label="$t('tabs.btOnly')" name="1"></el-tab-pane>-->
        <!--            <el-tab-pane :label="$t('tabs.all')" name=""></el-tab-pane>-->
        <!--          </el-tabs>-->
        <!--        </div>-->
        <!--        <h1 style="color:red">-->
        <!--          {{ $t('home.notice') }}-->
        <!--        </h1>-->
        <!--        <h1 style="color:red">-->
        <!--           <a href="https://www.502502001.xyz/">{{ $t('home.backupLink') }}</a>-->
        <!--        </h1>-->
        <!-- 视频列表网格 -->
        <div class="content-wrapper">
          <div
            v-loading="loading"
            class="video-grid"
            :element-loading-text="$t('home.loading')"
          >
            <template v-if="videoList.length > 0">
              <video-card
                v-for="video in videoList"
                :key="video.id"
                :video="video"
              />
            </template>
            <div
              v-else
              class="empty-state"
            >
              <el-empty :description="$t('home.empty')" />
            </div>
          </div>
        </div>

        <!-- 底部分页 -->
        <div class="pagination-wrapper bottom">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            layout="prev, pager, next, jumper"
            :pager-count="7"
            background
            @current-change="handlePageChange"
          />
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import NavBar from '../components/NavBar.vue';
import VideoCard from '../components/VideoCard.vue';
// import axios from 'axios'
import { videoApi } from '../api';
import { resolveMosaicFlag } from '../utils/mosaicFlag';

export default {
  name: 'Guochan',
  components: {
    NavBar,
    VideoCard,
  },
  data() {
    return {
      currentPage: parseInt(localStorage.getItem('lastGuochanVideoListPage')) || 1,
      pageSize: 20,
      total: 0,
      videoList: [],
      keyword: '',
      loading: false,
      btFilter: localStorage.getItem('btFilter') || '1', // 默认显示有BT
    };
  },
  created() {
    this.currentPage = 1;
    this.fetchVideoList();
  },
  methods: {
    handleBtFilterChange(value) {
      this.btFilter = value;
      localStorage.setItem('btFilter', value);
      this.currentPage = 1;
      localStorage.setItem('lastGuochanVideoListPage', 1);
      this.fetchVideoList();
    },
    handlePageChange(page) {
      this.currentPage = page;
      localStorage.setItem('lastGuochanVideoListPage', page);
      this.fetchVideoList();
    },
    async fetchVideoList() {
      this.loading = true;
      try {
        // console.log('开始获取视频列表...')
        const response = await videoApi.searchVideos({
          page: this.currentPage,
          limit: this.pageSize,
          keyword: this.keyword,
          btFlag: this.btFilter || undefined,
          // 通过当前路由统一解析（默认国产 -2）
          mosaicFlag: resolveMosaicFlag({ route: this.$route }),
        });
        //
        // const response = await axios.get(API_URLS.VIDEO.SEARCH, {
        //   params: {
        //     page: this.currentPage,
        //     limit: this.pageSize,
        //     keyword: this.keyword,
        //     btFlag: this.btFilter || undefined // 当为空字符串时传undefined
        //   }
        // })
        // console.log('获取到的响应数据:', response.data)

        const { code, msg, data } = response;
        if (code === 0) {
          this.videoList = data.list;
          this.total = data.total;
          // console.log('处理后的视频列表:', this.videoList)
        } else {
          console.error('获取视频列表失败:', msg);
          this.$message.error(msg || '获取视频列表失败');
        }
      } catch (error) {
        console.error('获取视频列表失败:', error);
        // this.$message.error('获取视频列表失败')
      } finally {
        this.loading = false;
      }
    },

  },
};
</script>

<style scoped>
.main-container {
  min-height: 100vh;
  position: relative;
}

.fixed-header {
  position: static;
  z-index: auto;
  background: #fff;

  height: 100px;
}

.scrollable-main {
  padding: 0;
  margin-top: 0;
  min-height: calc(100vh - 60px);
  position: relative;
}

.content-wrapper {
  margin: 0 auto;
  padding: 10px 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 163px);
  gap: 30px;
  padding: 10px;
  padding-top: 30px;
  min-height: calc(100vh - 200px);
  justify-content: center;
  position: relative;
}

.empty-state {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
}

.pagination-wrapper {
  padding: 20px 0;
  background: #fff;
  display: flex;
  justify-content: center;
  width: 100%;
}

.pagination-wrapper.top {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid #e4e7ed;
}

.pagination-wrapper.bottom {
  border-top: 1px solid #e4e7ed;
  margin-top: 10px;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #409EFF;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: #409EFF;
}

.filter-section {
  margin-bottom: 20px;
  padding: 0 20px;
}

:deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e4e7ed;
}

:deep(.el-tabs__item) {
  font-size: 14px;
  height: 40px;
  line-height: 40px;
}

:deep(.el-tabs__item.is-active) {
  color: #409EFF;

}

:deep(.el-tabs__active-bar) {
  background-color: #409EFF;
  height: 3px;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {

  .fixed-header {
    height: 56px;
  }

  .content-wrapper {
    padding: 0;
  }

  .video-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)); /* 使用minmax确保两列等宽 */
    gap: 10px;
    padding: 10px;
    margin: 0; /* 添加左右外边距，与列间距相等 */
  }

  .filter-section {
    padding: 0 12px; /* 减小padding */
  }

  :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
    padding: 10px;
  }

  .scrollable-main {
    padding: 0;  /* 移除父容器的内边距 */
  }

  :deep(.el-tabs__item) {
    font-size: 13px; /* 减小字体大小 */
    padding: 0 12px !important; /* 减小tab的内边距 */
    height: 36px; /* 减小高度 */
    line-height: 36px;
  }

  :deep(.el-tabs__nav) {
    float: none; /* 确保居中 */
    display: flex;
    justify-content: center;
  }

  :deep(.el-tabs__header) {
    margin: 0 auto;
    width: fit-content;
  }
}

/* 小屏手机适配 */
@media screen and (max-width: 375px) {
  .fixed-header {
    height: 56px;
  }

  .video-grid {
    gap: 5px;
    padding: 5px;
    margin: 0; /* 调整左右外边距，与列间距相等 */
  }
}
</style>
