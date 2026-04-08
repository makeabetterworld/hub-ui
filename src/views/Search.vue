<template>
  <div class="search">
    <seo-head
      :title="generateTitle()"
      :description="generateDescription()"
      :keywords="generateKeywords()"
      :canonical-url="generateCanonicalUrl()"
    />
    <el-container>
      <el-header class="fixed-header">
        <nav-bar />
      </el-header>

      <el-main class="scrollable-main">
        <div class="search-header">
          <h2>{{ $t('searchPage.title', { type: searchTypeI18n }) }}</h2>
          <div class="search-info">
            <span>{{ searchInfo }}</span>
            <span
              v-if="total > 0"
              class="result-count"
            >{{ $t('searchPage.resultCount', { count: total }) }}</span>
          </div>
        </div>

        <!-- BT状态切换 -->
        <!--        <div class="filter-section">-->
        <!--          <el-tabs v-model="btFilter" @tab-change="handleBtFilterChange">-->
        <!--            <el-tab-pane :label="$t('tabs.btOnly')" name="1"></el-tab-pane>-->
        <!--            <el-tab-pane :label="$t('tabs.all')" name=""></el-tab-pane>-->
        <!--          </el-tabs>-->
        <!--        </div>-->

        <!-- 视频列表网格 -->
        <div class="content-wrapper">
          <div
            v-loading="loading"
            class="video-grid"
            :element-loading-text="$t('searchPage.loading')"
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
              <el-empty :description="$t('searchPage.empty')" />
            </div>
          </div>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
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
import { videoApi, entityApi } from '../api';
import SeoHead from '../components/SeoHead.vue';
import request from '../utils/request';

export default {
  name: 'Search',
  components: {
    NavBar,
    VideoCard,
    SeoHead,
  },
  data() {
    return {
      videoList: [],
      currentPage: 1,
      pageSize: 20,
      total: 0,
      searchParams: {},
      searchTarget: null,
      loading: false,
      btFilter: localStorage.getItem('btFilter') || '1', // 默认显示有BT
      searchQuery: '',
    };
  },
  computed: {
    searchType() {
      if (this.$route.params.tagId) return 'tag';
      if (this.$route.params.actorId) return 'actor';
      if (this.$route.params.directorId) return 'director';
      if (this.$route.params.producerId) return 'producer';
      if (this.$route.params.publisherId) return 'publisher';
      if (this.$route.params.seriesId) return 'series';
      if (this.$route.params.keyword) return 'keyword';
      return 'search';
    },
    searchTypeI18n() {
      return this.$t(`searchPage.types.${this.searchType}`);
    },
    searchInfo() {
      if (this.searchTarget) {
        const type = this.searchType;
        switch (type) {
          case 'tag':
            return `${type} - ${this.searchTarget.tagName}`;
          case 'actor':
            return `${type} - ${this.searchTarget.actressNames.join(', ')}`;
          case 'director':
            return `${type} - ${this.searchTarget.directorName}`;
          case 'producer':
            return `${type} - ${this.searchTarget.producerName}`;
          case 'publisher':
            return `${type} - ${this.searchTarget.publisherName}`;
          case 'series':
            return `${type} - ${this.searchTarget.seriesName}`;
        }
      }
      const { params } = this.$route;
      if (params.keyword) {
        return `${this.$t('searchPage.types.keyword')}: ${decodeURIComponent(params.keyword)}`;
      }
      return '';
    },
  },
  watch: {
    // 监听路由参数变化
    '$route.query.q': {
      handler(newQuery) {
        this.searchQuery = newQuery || '';
      },
      immediate: true,
    },
  },
  watch: {
    $route: {
      handler() {
        this.currentPage = 1;
        this.updateSearchParams();
        this.fetchSearchResults();
      },
      immediate: true,
    },
  },
  created() {
    // 从 URL 参数获取搜索关键词
    this.searchQuery = this.$route.query.q || '';
  },
  methods: {
    generateTitle() {
      // 根据搜索类型和目标生成标题
      if (this.searchTarget) {
        switch (this.searchType) {
          case '标签':
            return `${this.searchTarget.tagName} - 无极资源標籤搜索`;
          case '演员':
            return `${this.searchTarget.actressNames.join('、')} - 无极资源演員作品`;
          case '导演':
            return `${this.searchTarget.directorName} - 无极资源導演作品`;
          case '制作商':
            return `${this.searchTarget.producerName} - 无极资源製作商作品`;
          case '发行商':
            return `${this.searchTarget.publisherName} - 无极资源發行商作品`;
          case '系列':
            return `${this.searchTarget.seriesName} - 无极资源系列作品`;
        }
      }

      // 关键词搜索
      if (this.$route.params.keyword) {
        return `${decodeURIComponent(this.$route.params.keyword)} - 无极资源搜索結果`;
      }

      // 默认搜索页标题
      return '无极资源搜索';
    },
    generateDescription() {
      return this.searchQuery
        ? `搜索「${this.searchQuery}」的結果，包含相關影片、演員、導演等資訊。`
        : '搜索您想要的影片、演員、導演等資訊。';
    },
    generateKeywords() {
      const baseKeywords = '无极资源,搜索,在線預覽,BT下載';
      return this.searchQuery
        ? `${this.searchQuery},${baseKeywords}`
        : baseKeywords;
    },
    generateCanonicalUrl() {
      const baseUrl = 'https://www.502502001.xyz/search';
      return this.searchQuery
        ? `${baseUrl}?q=${encodeURIComponent(this.searchQuery)}`
        : baseUrl;
    },
    async fetchEntityInfo() {
      const { params } = this.$route;
      try {
        if (params.tagId || params.actorId || params.directorId || params.producerId || params.publisherId || params.seriesId) {
          let response;
          if (params.tagId) response = await entityApi.getTagDetail(params.tagId);
          if (params.actorId) response = await entityApi.getActressDetail(params.actorId);
          if (params.directorId) response = await entityApi.getDirectorDetail(params.directorId);
          if (params.producerId) response = await entityApi.getProducerDetail(params.producerId);
          if (params.publisherId) response = await entityApi.getPublisherDetail(params.publisherId);
          if (params.seriesId) response = await entityApi.getSeriesDetail(params.seriesId);

          const { code, data } = response;
          if (code === 0) {
            if (params.tagId) {
              this.searchTarget = { id: data.id, tagName: data.tagName };
            } else if (params.actorId) {
              this.searchTarget = {
                id: data.id,
                actressNames: Array.isArray(data.actressName) ? data.actressName : [data.actressName],
              };
            } else if (params.directorId) {
              this.searchTarget = { id: data.id, directorName: data.directorName };
            } else if (params.producerId) {
              this.searchTarget = { id: data.id, producerName: data.producerName };
            } else if (params.publisherId) {
              this.searchTarget = { id: data.id, publisherName: data.publisherName };
            } else if (params.seriesId) {
              this.searchTarget = { id: data.id, seriesName: data.seriesName };
            }
          }
        }
      } catch (error) {
        console.error('获取实体信息失败:', error);
      }
    },
    handleBtFilterChange(value) {
      this.btFilter = value;
      localStorage.setItem('btFilter', value);
      this.currentPage = 1;
      this.fetchSearchResults();
    },
    async fetchSearchResults() {
      this.loading = true;
      try {
        // 从 URL query 参数中读取 mosaicFlag
        const queryMosaicFlag = this.$route.query.mosaicFlag;
        const mosaicFlag = queryMosaicFlag !== undefined && queryMosaicFlag !== null
          ? parseInt(queryMosaicFlag, 10)
          : undefined;

        const params = {
          page: this.currentPage,
          limit: this.pageSize,
          btFlag: this.btFilter || undefined,
          ...this.searchParams,
        };

        // 如果 URL query 中有 mosaicFlag，传递给 API
        if (mosaicFlag !== undefined && !isNaN(mosaicFlag)) {
          params.mosaicFlag = mosaicFlag;
        }

        const response = await videoApi.searchVideos(params);
        //
        // const response = await axios.get(API_URLS.VIDEO.SEARCH, {
        //   params
        // })

        const { code, msg, data } = response;
        if (code === 0) {
          this.videoList = data.list;
          this.total = data.total;
        } else {
          console.error('获取搜索结果失败:', msg);
          this.$message.error(msg || '获取搜索结果失败');
        }
      } catch (error) {
        console.error('获取搜索结果失败:', error);
        // this.$message.error('获取搜索结果失败')
      } finally {
        this.loading = false;
      }
    },
    handlePageChange(page) {
      this.currentPage = page;
      this.fetchSearchResults();
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    },
    updateSearchParams() {
      const { params } = this.$route;
      this.searchParams = {};
      this.searchTarget = null;

      if (params.tagId) {
        this.searchParams.tagId = params.tagId;
        this.fetchEntityInfo();
      } else if (params.actorId) {
        this.searchParams.actressId = params.actorId;
        this.fetchEntityInfo();
      } else if (params.directorId) {
        this.searchParams.directorId = params.directorId;
        this.fetchEntityInfo();
      } else if (params.producerId) {
        this.searchParams.producerId = params.producerId;
        this.fetchEntityInfo();
      } else if (params.publisherId) {
        this.searchParams.publisherId = params.publisherId;
        this.fetchEntityInfo();
      } else if (params.seriesId) {
        this.searchParams.seriesId = params.seriesId;
        this.fetchEntityInfo();
      } else if (params.keyword) {
        this.searchParams.keyword = decodeURIComponent(params.keyword);
      }
    },
  },
};
</script>

<style scoped>
.fixed-header {
  position: static;
  z-index: auto;
  background: #ffffff;
  height: 100px;
}


.search-header {
  margin-bottom: 20px;
}

.search-info {
  color: #666;
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.result-count {
  color: #409EFF;

}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 163px);
  gap: 30px;
  padding: 10px;
  justify-content: center;
  min-height: 500px;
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
  margin-top: 30px;
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.filter-section {
  margin: 20px 0;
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

  .search-header {
    padding: 0 22px; /* 调整与视频网格对齐 */
  }

  .search-header h2 {
    font-size: 18px;
  }

  .search-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }

  .content-wrapper {
    padding: 10px 0;
  }

  .video-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)); /* 使用minmax确保两列等宽 */
    gap: 12px;
    padding: 5px;
    margin: 0; /* 添加左右外边距，与列间距相等 */
  }

  .filter-section {
    padding: 0 12px; /* 减小padding */
    margin: 15px 0; /* 减小上下间距 */
  }

  .empty-state {
    padding: 20px;
  }

  :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
    padding: 10px;
  }

  .scrollable-main {
    padding: 0;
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

  .search-header,
  .filter-section {
    padding: 0 16px; /* 调整与视频网格对齐 */
  }
}
</style>
