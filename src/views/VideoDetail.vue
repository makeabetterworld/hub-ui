<template>
  <div class="video-detail-container">
    <article
      v-loading="loading"
      element-loading-text="加載中..."
      element-loading-background="rgba(255, 255, 255, 0.9)"
    >
      <template v-if="video">
        <seo-head
          :title="generateSeoTitle()"
          :description="generateDescription()"
          :keywords="generateKeywords()"
          :canonical-url="generateCanonicalUrl()"
          :og-image="video.mainImagePath"
        />
        <el-container>
          <el-header class="fixed-header">
            <nav-bar />
          </el-header>

          <el-main>
            <div class="detail-container">
              <!-- 标题区域 -->
              <header class="title-section">
                <div class="title-wrapper">
                  <h1 class="video-title">
                    {{ video.serialNumber }} {{ video.title }}
                  </h1>
                  <el-button
                    :type="isFavorite ? 'danger' : 'primary'"
                    class="favorite-btn"
                    @click="toggleFavorite"
                  >
                    {{ isFavorite ? $t('detail.favorited') : $t('detail.favorite') }}
                  </el-button>
                </div>
              </header>

              <!-- 主要信息区域 -->
              <section class="main-info">
                <!-- 主图 -->
                <figure class="main-image-container">
                  <img
                    :src="video.mainImagePath"
                    :alt="video.title"
                    class="main-image"
                    loading="lazy"
                  >
                </figure>

                <!-- 视频信息 -->
                <div class="video-info">
                  <!-- 番号和时长 -->
                  <div class="serial-section">
                    <div class="serial-number">
                      {{ video.serialNumber }}
                    </div>
                    <div class="info-badges">
                      <div class="duration-badge">
                        {{ video.duration }}{{ $t('common.minutes') }}
                      </div>
                    </div>
                  </div>

                  <!-- 添加评分显示 -->
                  <div
                    v-if="video.score"
                    class="score-badge"
                  >
                    <el-rate
                      v-model="video.score"
                      :max="10"
                      disabled
                      show-score
                      score-template="{value}分"
                      :colors="['#FF9900', '#FF9900', '#FF9900']"
                    />
                  </div>

                  <!-- 基本信息列表 -->
                  <div class="info-list">
                    <!-- 演员信息 -->
                    <div
                      v-if="video.actressDTOList && video.actressDTOList.length > 0"
                      class="info-item"
                    >
                      <div class="info-content">
                        <span class="label">{{ $t('common.actor') }}：</span>
                        <div class="actress-list">
                          <router-link
                            v-for="actress in video.actressDTOList"
                            :key="actress.id"
                            :to="getSearchRoute(`/search/actor/${actress.id}`)"
                            class="actress-link link"
                          >
                            {{ actress.actressName }}
                          </router-link>
                        </div>
                      </div>
                    </div>
                    <div class="info-item">
                      <div class="info-content">
                        <span class="label">{{ $t('common.releaseDate') }}：</span>
                        <span class="value">{{ new Date(video.releaseDate).toLocaleDateString() }}</span>
                      </div>
                    </div>
                    <div class="info-item">
                      <div class="info-content">
                        <span class="label">{{ $t('common.director') }}：</span>
                        <span
                          class="value link"
                          style="cursor: pointer"
                          @click="$router.push(getSearchRoute(`/search/directors/${video.directorDTO.id}`))"
                        >
                          {{ video.directorDTO.directorName }}
                        </span>
                      </div>
                    </div>
                    <div class="info-item">
                      <div class="info-content">
                        <span class="label">{{ $t('common.producer') }}：</span>
                        <span
                          class="value link"
                          style="cursor: pointer"
                          @click="$router.push(getSearchRoute(`/search/producers/${video.producerDTO.id}`))"
                        >
                          {{ video.producerDTO.producerName }}
                        </span>
                      </div>
                    </div>
                    <div class="info-item">
                      <div class="info-content">
                        <span class="label">{{ $t('common.publisher') }}：</span>
                        <span
                          class="value link"
                          style="cursor: pointer"
                          @click="$router.push(getSearchRoute(`/search/publishers/${video.publisherDTO.id}`))"
                        >
                          {{ video.publisherDTO.publisherName }}
                        </span>
                      </div>
                    </div>
                    <div class="info-item">
                      <div class="info-content">
                        <span class="label">{{ $t('common.series') }}：</span>
                        <span
                          class="value link"
                          style="cursor: pointer"
                          @click="$router.push(getSearchRoute(`/search/series/${video.seriesDTO.id}`))"
                        >
                          {{ video.seriesDTO.seriesName }}
                        </span>
                      </div>
                    </div>
                    <!-- 标签列表 -->
                    <div class="info-content">
                      <span class="label">{{ $t('common.categories') }}：</span>
                      <div class="tag-list">
                        <el-tag
                          v-for="tag in video.tagDTOList"
                          :key="tag.id"
                          size="small"
                          class="category-tag"
                          @click="$router.push(getSearchRoute(`/search/tags/${tag.id}`))"
                        >
                          {{ tag.tagName }}
                        </el-tag>
                      </div>
                    </div>
                  </div>
                </div>
              </section>


              <section>
                <!-- 添加评分区域 -->
                <div class="rating-section">
                  <div class="rating-wrapper">
                    <div class="rating-stars">
                      <span class="rating-label">{{ $t('detail.rating') }}</span>
                      <el-rate
                        v-model="rating.score"
                        :max="10"
                        :colors="['#FF9900', '#FF9900', '#FF9900']"
                        :show-score="true"
                        score-template="{value}分"
                        :texts="['1分', '2分', '3分', '4分', '5分', '6分', '7分', '8分', '9分', '10分']"
                      />
                    </div>

                    <el-input
                      v-model="rating.comment"
                      type="textarea"
                      :rows="2"
                      :placeholder="$t('detail.commentPlaceholder')"
                      maxlength="200"
                      show-word-limit
                      class="rating-comment"
                    />

                    <div class="rating-actions">
                      <el-button
                        type="primary"
                        :disabled="!rating.score"
                        :loading="ratingLoading"
                        @click="submitRating"
                      >
                        {{ $t('detail.submitRating') }}
                      </el-button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- 预览图片区域 -->
              <section
                v-if="video.videoPreviewDTOList?.length"
                class="preview-section"
              >
                <h2>{{ $t('detail.previewImages') }}</h2>
                <div class="image-grid">
                  <img
                    v-for="(preview, index) in video.videoPreviewDTOList"
                    :key="preview.id"
                    :src="getPreviewUrl(preview.imagePath, false)"
                    :alt="`${video.title} 預覽圖 ${index + 1}`"
                    class="preview-img"
                    loading="lazy"
                    @click="showPreview(index)"
                  >
                </div>
              </section>

              <!-- 磁力链接区域 -->
              <div class="magnet-section">
                <div class="section-title">
                  {{ $t('common.magnetLinks') }}
                </div>
                <div class="magnet-list">
                  <div
                    v-for="(magnet, index) in video.magnetDTOList"
                    :key="index"
                    class="magnet-item"
                  >
                    <div class="magnet-content">
                      <!-- 添加磁力名称显示 -->
                      <div class="magnet-name">
                        {{ magnet.magnetName }}
                      </div>

                      <div class="magnet-info">
                        <span class="magnet-size">{{ magnet.fileSize }}</span>
                        <span class="magnet-date">{{ new Date(magnet.shareDate).toLocaleDateString() }}</span>
                      </div>

                      <div class="magnet-actions">
                        <el-button
                          type="primary"
                          size="small"
                          class="copy-btn"
                          @click="copyMagnet(magnet.magnetUrl)"
                        >
                          {{ $t('detail.copy') }}
                        </el-button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-main>
        </el-container>

        <!-- 更多影片推荐 -->
        <section
          v-if="moreVideos.length > 0"
          class="more-videos-section"
        >
          <h2>更多影片推薦</h2>
          <div class="video-list">
            <div
              v-for="video in moreVideos"
              :key="video.id"
              class="video-item"
              @click="goToAiFace(video.id)"
            >
              <div class="video-cover">
                <img
                  :src="video.coverPath"
                  :alt="video.title"
                >
              </div>

              <div class="video-info">
                <h3 class="video-title">
                  {{ video.title }}
                </h3>
                <div class="video-serial">
                  {{ video.serialNumber }}
                </div>

                <!--                                <div class="actress-list" v-if="video.actressDTOList && video.actressDTOList.length > 0">-->
                <!--                                    <span>演員：</span>-->
                <!--                                    <span v-for="(actress, idx) in video.actressDTOList" :key="actress.id" class="actress-item">-->
                <!--                                        {{ actress.actressName }}{{ idx < video.actressDTOList.length - 1 ? '、' : '' }}-->
                <!--                                    </span>-->
                <!--                                </div>-->
              </div>
            </div>
          </div>
        </section>

        <!-- 图片预览弹窗 -->
        <el-image-viewer
          v-if="showViewer"
          :initial-index="currentPreviewIndex"
          :url-list="previewUrls"
          @close="showViewer = false"
        />
      </template>
    </article>
  </div>
</template>

<script>
import NavBar from '../components/NavBar.vue';
import VideoCard from '../components/VideoCard.vue';
import { ElImageViewer } from 'element-plus';
import { Download, Star, StarFilled } from '@element-plus/icons-vue';
import { videoApi } from '../api';
import SeoHead from '../components/SeoHead.vue';
import { API_URLS } from '../config/api';
import { FavoriteManager } from '../utils/favorite';
import { resolveMosaicFlag } from '../utils/mosaicFlag';

export default {
  components: {
    NavBar,
    VideoCard,
    ElImageViewer,
    Download,
    SeoHead,
    Star,
    StarFilled,
  },
  data() {
    return {
      video: null,
      relatedVideos: [],
      showViewer: false,
      currentPreviewIndex: 0,
      loading: true,
      isFavorite: false,
      rating: {
        score: 0,
        comment: '',
      },
      ratingLoading: false,
      moreVideos: [],
      moreVideosLoading: false,
    };
  },
  computed: {
    previewUrls() {
      return this.video?.videoPreviewDTOList?.map((preview) =>
        this.getPreviewUrl(preview.imagePath, true)) || [];
    },
  },
  watch: {
    '$route.params.serialNumber': {
      async handler() {
        await this.fetchVideoDetail();
        this.fetchMoreVideos();
      },
      immediate: true,
    },
    video: {
      handler(newVideo) {
        if (newVideo) {
          this.$nextTick(() => {
            this.injectStructuredData();
          });
        }
      },
      immediate: true,
    },
  },
  mounted() {
    // 在组件挂载时注入结构化数据
    this.injectStructuredData();
  },
  unmounted() {
    // 组件卸载时移除结构化数据
    const script = document.querySelector('#structured-data');
    if (script) {
      script.remove();
    }
  },
  methods: {
    getSearchRoute(path) {
      // 详情页内部搜索：优先用当前视频的 mosaicFlag，其次 URL / 路由名
      const mosaicFlag = resolveMosaicFlag({ route: this.$route, video: this.video });
      return {
        path,
        query: { mosaicFlag },
      };
    },
    getPreviewUrl(url, isJp = true) {
      return isJp ? url.replace(/(-\d+\.jpg)$/, 'jp$1') : url;
    },
    showPreview(index) {
      this.currentPreviewIndex = index;
      this.showViewer = true;
    },
    // 详情页不再直接跳转磁力链接，只做复制在 copyMagnet 中处理
    handleMagnetClick(magnetUrl) {
      this.copyMagnet(magnetUrl);
    },
    async fetchVideoDetail() {
      this.loading = true;
      try {
        const { serialNumber } = this.$route.params;
        const { code, msg, data } = await videoApi.getVideoDetail(serialNumber);
        if (code === 0) {
          this.video = data;
          // 过滤空的元素
          const filteredList = (this.video.actressDTOList || [])
            .filter((item) => item !== null && item !== undefined && item !== '');
          this.video.actressDTOList = filteredList;
          // console.log('获取到的视频详情:', this.video)
          this.checkFavoriteStatus();
        } else {
          console.error('获取视频详情失败:', msg);
          this.$message.error(msg || '获取视频详情失败');
        }
      } catch (error) {
        console.error('获取视频详情失败:', error);
        this.$message.error('获取视频详情失败');
      } finally {
        this.loading = false;
      }
    },
    getHdFlagType(hdFlag) {
      switch (hdFlag) {
        case 'FHD':
          return 'success';
        case 'HD':
          return 'warning';
        case 'SD':
          return 'info';
        default:
          return '';
      }
    },
    generateSeoTitle() {
      if (!this.video) return '无极资源';
      const actressNames = this.video.actressDTOList.map((a) => a?.actressName ?? '').join('、');
      return `${this.video.serialNumber} ${actressNames} ${this.video.title} - 无极资源`;
    },
    generateDescription() {
      if (!this.video) return '';
      const actressNames = this.video.actressDTOList.map((a) => a?.actressName ?? '').join('、');
      const tags = this.video.tagDTOList.map((t) => t.tagName).join('、');
      return `${this.video.serialNumber} ${this.video.title} - ` +
          `演員：${actressNames} - ` +
          `類別：${tags} - ` +
          `時長：${this.video.duration}分鐘 - ` +
          `發行日期：${new Date(this.video.releaseDate).toLocaleDateString()} - ` +
          `發行商：${this.video.publisherDTO.publisherName}`;
    },
    generateKeywords() {
      if (!this.video) return '';
      return [
        this.video.serialNumber,
        this.video.title,
        ...this.video.actressDTOList.map((a) => a?.actressName ?? ''),
        ...this.video.tagDTOList.map((t) => t.tagName),
        this.video.directorDTO?.directorName,
        this.video.producerDTO?.producerName,
        this.video.publisherDTO?.publisherName,
        this.video.seriesDTO?.seriesName,
      ].filter(Boolean).join(',');
    },
    generateCanonicalUrl() {
      return `https://www.502502001.xyz/detail/${this.video.serialNumber}`;
    },
    injectStructuredData() {
      if (!this.video) return;

      const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'Movie',
        name: this.video.title,
        datePublished: this.video.releaseDate,
        duration: `PT${this.video.duration}M`,
        director: {
          '@type': 'Person',
          name: this.video.directorDTO?.directorName,
        },
        actor: this.video.actressDTOList.map((actress) => ({
          '@type': 'Person',
          name: actress.actressName,
        })),
      };

      // 移除旧的结构化数据
      const existingScript = document.querySelector('#structured-data');
      if (existingScript) {
        existingScript.remove();
      }

      // 注入新的结构化数据
      const script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('id', 'structured-data');
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    },
    goBack() {
      // 如果是从视频列表页来的，就返回上一页
      if (document.referrer.includes(window.location.origin)) {
        this.$router.go(-1);
      } else {
        // 如果是直接访问的详情页，就回到首页
        this.$router.push('/');
      }
    },
    checkFavoriteStatus() {
      if (this.video) {
        this.isFavorite = FavoriteManager.isFavorite(this.video.serialNumber);
      }
    },
    toggleFavorite() {
      if (this.isFavorite) {
        FavoriteManager.removeFavorite(this.video.serialNumber);
        this.$message.success(this.$t('messages.favoriteRemoved'));
      } else {
        // 构建用于收藏的视频对象，包含所有需要的信息
        const favoriteVideo = {
          id: this.video.id,
          serialNumber: this.video.serialNumber,
          title: this.video.title,
          coverPath: this.video.coverPath,
          mainImagePath: this.video.mainImagePath,
          releaseDate: this.video.releaseDate,
          duration: this.video.duration,
          actressDTOList: this.video.actressDTOList,
          tagDTOList: this.video.tagDTOList,
          btFlag: this.video.btFlag,
          lastUpdateTime: this.video.lastUpdateTime,
        };
        FavoriteManager.addFavorite(favoriteVideo);
        this.$message.success(this.$t('messages.favoriteAdded'));
      }
      this.isFavorite = !this.isFavorite;
    },
    async copyMagnet(link) {
      try {
        await navigator.clipboard.writeText(link);
        this.$message.success(this.$t('detail.copied'));
      } catch (err) {
        // 如果clipboard API不可用，使用传统方法
        const textarea = document.createElement('textarea');
        textarea.value = link;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          this.$message.success(this.$t('detail.copied'));
        } catch (e) {
          this.$message.error(this.$t('detail.copyFailed'));
        }
        document.body.removeChild(textarea);
      }
    },
    // 提交评分
    async submitRating() {
      if (!this.rating.score) {
        this.$message.warning(this.$t('detail.rateFirst'));
        return;
      }

      this.ratingLoading = true;
      try {
        const videoId = this.video.id;
        const res = await videoApi.submitVideoScore(videoId, {
          type: 1,
          score: this.rating.score,
          comment: this.rating.comment || undefined,
        });

        if (res.code === 0) {
          this.$message.success(this.$t('detail.rateSuccess'));
          // 重置评分表单
          this.rating.score = 0;
          this.rating.comment = '';
        } else {
          this.$message.error(res.msg || this.$t('detail.rateFailed'));
        }
      } catch (error) {
        console.error('評分失敗:', error);
        this.$message.error(this.$t('detail.rateFailed'));
      } finally {
        this.ratingLoading = false;
      }
    },
    async fetchMoreVideos() {
      this.moreVideosLoading = true;
      try {
        const res = await videoApi.getMoreVideos();
        if (res.code === 0) {
          const payload = res.data;
          // 兼容 data 为数组或对象含 list 两种返回结构
          this.moreVideos = Array.isArray(payload)
            ? payload
            : (Array.isArray(payload?.list) ? payload.list : []);
        } else {
          console.error('获取更多影片失败:', res.msg);
        }
      } catch (error) {
        console.error('获取更多影片失败:', error);
      } finally {
        this.moreVideosLoading = false;
      }
    },
    goToAiFace(videoId) {
      this.$router.push('/aiface');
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


.actress-link {
  margin-right: 10px;
  cursor: pointer;
  text-decoration: none;
}

.actress-link:hover {
  text-decoration: underline;
}


.video-detail-container {
  position: relative;
  min-height: 100vh;
}

.video-detail {
  min-height: 100vh;
}

:deep(.el-loading-mask) {
  position: fixed;
  z-index: 2000;
}

.detail-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.title-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}

.video-title {
  margin: 0;
  font-size: 24px;
  color: #303133;
  flex: 1;
}

.favorite-btn {
  flex-shrink: 0;
  font-size: 14px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.basic-info {
  display: flex;
  gap: 20px;
  color: #606266;
  font-size: 14px;
  flex-wrap: wrap;
}

.serial-number {
  color: #409EFF;

}

.release-date {
  color: #606266;
}

.duration {
  color: #606266;
}

.main-info {
  display: flex;
  /* gap: 30px; */
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.main-image-container {
  flex: none;
  width: 800px;
}

.main-image {
  width: 100%;
  height: auto;
  border-radius: 4px;
}

.video-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}

.serial-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #ebeef5;
}

.serial-number {
  font-size: 28px;
  color: #409EFF;

  font-family: Microsoft YaHei;
  letter-spacing: 1px;
}

.info-badges {
  display: flex;
  align-items: center;
  gap: 15px;
}

.score-badge {
  display: flex;
  align-items: center;
}

.score-badge :deep(.el-rate) {
  display: flex;
  align-items: center;
  height: 20px;
}

.score-badge :deep(.el-rate__icon) {
  font-size: 16px;
  margin-right: 2px;
}

.score-badge :deep(.el-rate__text) {
  color: #FF9900;
  font-size: 14px;

}

.duration-badge {
  background: #67c23a;
  color: white;
  padding: 5px 5px;
  border-radius: 4px;

  font-size: 16px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 10px 10px 10px;
}

.info-item {
  display: flex;
  align-items: flex-start;
}

.info-content {
  display: flex;
  align-items: flex-start;
  gap: 5px;
}

.label {
  color: #909399;
  font-size: 14px;
  white-space: nowrap;
}

.value {
  color: #303133;
  font-size: 14px;
}

.actor {
  color: #409EFF;

  font-size: 16px;
}

.category-tags {
  margin-top: auto;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
}

.category-tag {
  cursor: pointer;
  transition: all 0.3s;
}

.category-tag:hover {
  opacity: 0.8;
}

.preview-section {
  background: #fff;
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.preview-img {
  width: 100%;
  aspect-ratio: 3/4;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.3s;
}

.preview-img:hover {
  transform: scale(1.05);
}

.related-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 163px);
  gap: 20px;
  justify-content: center;
  margin-top: 20px;
}

h3 {
  font-size: 18px;
  color: #303133;
  margin: 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.link {
  color: #409EFF;
  transition: opacity 0.3s;
}

.link:hover {
  opacity: 0.8;
}

.magnet-section {
  margin: 20px 0;
  padding: 15px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 16px;

  margin-bottom: 15px;
  color: #333;
}

.magnet-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.magnet-item {
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}

.magnet-content {
  padding: 12px;
}

/* 磁力链接文本框样式 */
.magnet-text {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fff;
  color: #606266;
  font-size: 14px;
  line-height: 1.4;
  min-height: 40px;
  resize: none;
  margin-bottom: 8px;
  /* 确保可以选择文本 */
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
  -ms-user-select: text;
  /* 禁用文本框默认样式 */
  outline: none;
  -webkit-appearance: none;
}

.magnet-info {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 12px;
  color: #909399;
}

.magnet-size {
  margin-right: 10px;
}

.magnet-date {
  flex: 1;
}

.copy-btn {
  margin-left: 10px;
}

.magnet-actions {
  margin-top: 8px;
}

.magnet-actions .copy-btn {
  width: 100%;
  margin-left: 0;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {

  .fixed-header {
    height: 56px;
  }


  .video-detail-container {
    min-height: calc(100vh - 60px);
  }

  .video-detail {
    min-height: calc(100vh - 60px);
  }

  .detail-container {
    padding: 10px;
  }

  .title-section {
    padding: 10px 0;
  }

  .title-wrapper {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 0 10px;
  }

  .video-title {
    font-size: 20px;

  }

  .favorite-btn {
    width: 100%;
    justify-content: center;
  }

  .main-info {
    flex-direction: column;
    padding: 0px;
  }

  .main-image-container {
    width: 100%;
    max-width: 400px;
    margin: 0 auto;
  }

  .video-info {
    width: 100%;
    padding: 0;
  }

  .info-item {
    margin-bottom: 10px;
  }

  .info-content {
    flex-direction: column;
    gap: 5px;
  }

  .actress-list {
    flex-wrap: wrap;
    gap: 5px;
  }

  .tags {
    flex-wrap: wrap;
    gap: 5px;
  }

  :deep(.el-tag) {
    margin: 2px;
  }

  .magnet-section {
    margin: 10px 0;
    padding: 12px;
  }

  .magnet-content {
    padding: 10px;
  }

  .magnet-text {
    font-size: 13px;
    padding: 10px;
    /* 增加移动端点击区域 */
    min-height: 44px;
    /* 确保在iOS上也能选择文本 */
    -webkit-touch-callout: default;
  }

  .copy-btn {
    /* 增加按钮点击区域 */
    height: 36px;
    padding: 0 15px;
  }

  /* 优化移动端长按体验 */
  .magnet-text:active,
  .magnet-text:focus {
    background-color: rgba(0, 0, 0, 0.02);
  }

  .magnet-name {
    font-size: 13px;
    padding: 0 2px;
  }

  .info-badges {
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }

  .score-badge :deep(.el-rate) {
    transform: scale(0.9);
    transform-origin: right;
  }

  .score-badge :deep(.el-rate__text) {
    font-size: 12px;
  }
}

/* iOS设备特殊处理 */
@supports (-webkit-touch-callout: none) {
  .magnet-text {
    /* iOS设备上的特殊处理 */
    -webkit-touch-callout: default;
    -webkit-user-select: text;
    /* 防止iOS上的缩放 */
    font-size: 16px;
  }
}

.magnet-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
  word-break: break-all;
  line-height: 1.4;
}

.rating-section {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.rating-wrapper {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.rating-stars {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rating-label {
  font-size: 14px;
  color: #606266;
}

.rating-comment {
  width: 100%;
}

.rating-actions {
  display: flex;
  justify-content: flex-end;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }

  .rating-section {
    margin-top: 15px;
    padding: 15px 10px 0;
  }

  .rating-stars {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  :deep(.el-rate) {
    gap: 0px;
  }

  :deep(.el-rate__item) {
    margin-right: 0px !important;
    transform: scale(0.9);
  }

  :deep(.el-rate__text) {
    font-size: 14px;
  }

  .rating-comment {
    font-size: 14px;
  }

  .rating-actions {
    padding-top: 10px;
  }

  .rating-actions .el-button {
    width: 100%;
  }
}

/* 优化10分制评分组件的显示 */
:deep(.el-rate) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0px;
}

:deep(.el-rate__item) {
  margin-right: 4px !important;
}

:deep(.el-rate__text) {
  margin-left: 10px;
  font-size: 16px;
  color: #FF9900;
}

.more-videos-section {
  margin-top: 40px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.more-videos-section h2 {
  font-size: 20px;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.video-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(375px, 1fr));
  gap: 25px;
}

.video-item {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 15px;
  transition: all 0.3s;
  background-color: #fff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.video-item:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-5px);
}

.video-cover {
  width: 100%;
  margin-bottom: 15px;
  height: 0;
  padding-bottom: 66.67%;
  position: relative;
  overflow: hidden;
  border-radius: 4px;
}

.video-cover img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.video-item:hover .video-cover img {
  transform: scale(1.05);
}

.video-title {
  margin: 0 0 8px 0;
  font-size: 16px;

  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  height: 2.8em;
}

.video-serial {
  color: #606266;
  font-size: 14px;
  margin-bottom: 8px;

}

.actress-list {
  margin-bottom: 12px;
  display: flex;
  flex-wrap: wrap;
  color: #606266;
  font-size: 13px;
  line-height: 1.5;
}

.actress-item {
  color: #67c23a;

}

.magnet-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.magnet-item {
  width: 100%;
}

.magnet-item button {
  width: 100%;
  justify-content: center;
  padding: 8px;
}

.magnet-item button:hover {
  opacity: 0.9;
  transform: translateY(-2px);
}

.magnet-link {
  text-decoration: none;
  display: block;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }

  .more-videos-section {
    margin-top: 20px;
    padding: 12px;
  }

  .more-videos-section h2 {
    font-size: 18px;
    margin-bottom: 10px;
  }

  .video-list {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .video-item {
    padding: 10px 12px;
    flex-direction: row;
    align-items: center;
    box-shadow: none;
    border-radius: 6px;
  }

  .video-cover {
    flex: none;
    width: 120px;
    height: 72px;
    margin-bottom: 0;
    padding-bottom: 0;
  }

  .video-cover img {
    position: static;
    width: 100%;
    height: 100%;
    border-radius: 4px;
  }

  .video-info {
    flex: 1;
    margin-left: 12px;
  }

  .video-title {
    font-size: 14px;
    -webkit-line-clamp: 2;
    height: auto;
    max-height: 2.8em;
  }

  .video-serial {
    font-size: 12px;
    margin-bottom: 6px;
  }

  .actress-list {
    font-size: 12px;
    margin-bottom: 8px;
  }

  .magnet-item {
    width: 100%;
  }

  .magnet-item button {
    width: 100%;
    justify-content: center;
    padding: 8px;
  }
}
</style>
