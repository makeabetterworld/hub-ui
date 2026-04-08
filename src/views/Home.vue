<template>
  <div class="home">
    <seo-head
      :title="$t('pages.home.title') + ' - 无极资源'"
      :description="'无极资源,磁力,番号,种子,日本大片,日本电影'"
      :keywords="'无极资源,磁力,番号,种子,日本大片,日本电影'"
      :canonical-url="'https://www.502502001.xyz'"
      :structured-data="homeStructuredData"
    />
    <el-container class="main-container">
      <!-- 顶部导航 -->
      <el-header class="fixed-header">
        <nav-bar />
      </el-header>

      <!-- 主内容区 -->
      <el-main class="scrollable-main">
        <div class="notice-section">
          <!--          <div class="notice-card notice-warning">-->
          <!--            <h3>服務器遭受攻擊，停服半日升級服務，望諒解。</h3>-->
          <!--          </div>-->
          <div class="notice-card notice-warning">
            <h3>{{ $t('home.notice') }}</h3>
          </div>
          <div class="notice-card notice-info">
            <h3>{{ $t('home.notice2') }}</h3>
          </div>
          <div class="notice-card notice-link">
            <h3>
              <!--              <a href="https://www.502502001.xyz/" target="_blank" rel="noopener noreferrer">-->
              <!--                {{ $t('home.backupLink') }}-->
              <!--              </a>-->
              {{ $t('home.backupLink') }}
            </h3>
          </div>

        </div>

        <!-- 排序选项 -->
        <div class="filter-section">
          <div class="filter-container">
            <el-button
              :type="sortByUpdateTime ? 'primary' : 'default'"
              size="large"
              class="sort-button"
              @click="handleSortByUpdateTime"
            >
              {{ sortByUpdateTime ? $t('home.sortByUpdateTimeActive') : $t('home.sortByUpdateTime') }}
            </el-button>
          </div>
        </div>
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
            class="mobile-pagination"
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
import SeoHead from '../components/SeoHead.vue';
import { videoApi } from '../api';
import { resolveMosaicFlag } from '../utils/mosaicFlag';

export default {
  name: 'Home',
  components: {
    NavBar,
    VideoCard,
    SeoHead,
  },
  data() {
    return {
      currentPage: parseInt(localStorage.getItem('lastVideoListPage')) || 1,
      pageSize: 20,
      total: 0,
      videoList: [],
      keyword: '',
      loading: false,
      btFilter: localStorage.getItem('btFilter') || '1', // 默认显示有BT
      sortByUpdateTime: false, // 是否按更新时间排序
      homeStructuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: '无极资源',
        url: 'https://www.502502001.xyz',
        description: '提供最新最全的日本影片磁力资源、番号查询、种子下载',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://www.502502001.xyz/search?keyword={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    };
  },
  created() {
    this.fetchVideoList();
  },
  methods: {
    handleBtFilterChange(value) {
      this.btFilter = value;
      localStorage.setItem('btFilter', value);
      this.currentPage = 1;
      localStorage.setItem('lastVideoListPage', 1);
      this.fetchVideoList();
    },
    handleSortByUpdateTime() {
      this.sortByUpdateTime = !this.sortByUpdateTime;
      this.currentPage = 1;
      localStorage.setItem('lastVideoListPage', 1);
      this.fetchVideoList();
    },
    handlePageChange(page) {
      this.currentPage = page;
      localStorage.setItem('lastVideoListPage', page);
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
          orderBy: this.sortByUpdateTime ? 'lastUpdateTime' : '',
          // 使用统一解析逻辑，保证与顶部搜索/详情页一致（默认有码）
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
    }
  },
};
</script>

<style scoped>
.main-container {
  min-height: 100vh;
  position: relative;
  background-color: #ffffff;
}

.fixed-header {
  position: static;
  z-index: auto;
  background: #ffffff;
  height: 100px;
}

.scrollable-main {
  padding: 0;
  margin-top: 0;
  min-height: calc(100vh - 64px);
  position: relative;
  background-color: #ffffff;
}

/* 通知区域样式 */
.notice-section {
  padding: 24px 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-bottom: 1px solid #e0e0e0;
}

.notice-card {
  margin-bottom: 16px;
  padding: 16px 20px;
  border-radius: 8px;
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.notice-card:last-child {
  margin-bottom: 0;
}

.notice-warning {
  background: #fff5f5;
  border-color: #fecaca;
}

.notice-info {
  background: #f0f9ff;
  border-color: #bae6fd;
}

.notice-link {
  background: #fef3c7;
  border-color: #fde68a;
}

.notice-card h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
}

.notice-warning h3 {
  color: #dc2626;
}

.notice-info h3 {
  color: #2563eb;
}

.notice-link h3 {
  color: #d97706;
}

.notice-link h3 a {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}

.notice-link h3 a:hover {
  color: #b45309;
}

.content-wrapper {
  padding: 10px 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 24px;
  padding: 32px 0;
  min-height: calc(100vh - 300px);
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
  padding: 32px 0;
  background: #ffffff;
  display: flex;
  justify-content: center;
  width: 100%;
  border-top: 1px solid #e0e0e0;
}

.pagination-wrapper.top {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid #e0e0e0;
}

.pagination-wrapper.bottom {
  margin-top: 0;
}

.filter-section {
  padding: 24px 20px;
  background: #ffffff;
  border-bottom: 1px solid #e0e0e0;
}

.filter-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
}

.sort-button {
  font-weight: 500;
  padding: 12px 24px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.sort-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }


  .notice-section {
    padding: 16px 12px;
  }

  .notice-card {
    padding: 12px 16px;
    margin-bottom: 12px;
  }

  .notice-card h3 {
    font-size: 14px;
  }

  .filter-section {
    padding: 16px 12px;
  }

  .content-wrapper {
    padding: 10px 0;
  }

  .video-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    padding: 16px 0;
  }

  .pagination-wrapper {
    padding: 16px 0;
  }

  .sort-button {
    padding: 10px 20px;
    font-size: 14px;
  }

  .el-pagination {
    display: flex;
    flex-wrap: wrap; /* 允许按钮换行 */
    gap: 4px;      /* 缩小按钮间距 */
    justify-content: center;
  }

  .el-pagination .btn-prev,
  .el-pagination .btn-next {
    padding: 0 6px; /* 缩小左右按钮内边距 */
  }
}

/* 小屏手机适配 */
@media screen and (max-width: 375px) {
  .fixed-header {
    height: 56px;
  }

  .video-grid {
    gap: 8px;
    padding: 12px 0;
  }

  .notice-section {
    padding: 12px 8px;
  }

  .filter-section {
    padding: 12px 8px;
  }

  .content-wrapper {
    padding: 10px 0;
  }
}
</style>
