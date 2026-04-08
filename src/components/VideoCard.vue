<template>
  <div class="video-wrapper">
    <div class="video-container">
      <div v-if="!video">
        {{ $t('common.loading') }}
      </div>
      <pre v-else-if="debug">{{ video }}</pre>
      <div v-else>
        <div class="tags-row">
          <div
            v-if="video.btFlag === 1"
            class="bt-tag"
          >
            {{ $t('video.bt') }}
          </div>
          <div
            v-else
            class="no-bt-tag"
          >
            {{ $t('video.noBt') }}
          </div>
          <div
            v-if="showUpdateTag"
            :class="['update-tag', {'new-today': isToday}]"
          >
            {{ updateTagTextI18n }}
          </div>
        </div>
        <router-link :to="getDetailRoute(`/detail/${video.serialNumber}.html`)">
          <el-card
            :body-style="{ padding: '0px' }"
            class="video-card"
          >
            <div class="cover-container">
              <img
                :src="cleanedCoverPath"
                class="cover"
                loading="lazy"
                :alt="video.title || '视频封面'"
                @error="handleImageError"
              >
            </div>
            <div class="info">
              <div class="id-date-row">
                <div class="video-number">
                  {{ video.serialNumber }}
                </div>
                <div class="upload-date">
                  {{ formatDate(video.releaseDate) }}
                </div>
              </div>
              <h3 class="title">
                {{ video.title }}
              </h3>
              <div class="tags">
                <el-tag
                  class="score-badge"
                  size="small"
                >
                  {{ video.score }} {{ $t('video.scoreLabel') }}
                </el-tag>
                <a
                  v-for="tag in video.tagDTOList"
                  :key="tag.id"
                  :href="`/search/tags/${tag.id}`"
                  class="tag-link"
                  @click.prevent="handleTagClick(tag)"
                >
                  <el-tag size="small">
                    {{ tag.tagName }}
                  </el-tag>
                </a>
              </div>
            </div>
          </el-card>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { Picture, Star, StarFilled } from '@element-plus/icons-vue';
import { FavoriteManager } from '../utils/favorite';
import { resolveMosaicFlag } from '../utils/mosaicFlag';

export default {
  components: {
    Picture,
    Star,
    StarFilled,
  },
  props: {
    video: {
      type: Object,
      required: true,
      validator(value) {
        const valid = value &&
          value.id &&
          value.title &&
          value.serialNumber &&
          value.coverPath &&
          value.mainImagePath;
        if (!valid) {
          console.warn('视频数据格式不正确:', value);
        }
        return valid;
      },
    },
  },
  data() {
    return {
      debug: false,
      isFavorite: false,
      imageError: false,
    };
  },
  computed: {
    cleanedCoverPath() {
      if (!this.video?.coverPath) {
        return '';
      }

      let url = String(this.video.coverPath).trim();

      // 如果为空字符串，返回空
      if (!url) {
        return '';
      }

      // 修复双斜杠（但保留协议后的双斜杠，如 https://）
      // 将路径中的多个连续斜杠替换为单个斜杠
      url = url.replace(/([^:]\/)\/+/g, '$1');

      return url;
    },
    daysDiff() {
      const today = new Date();
      const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      const updateDate = new Date(this.video.lastUpdateTime);
      const updateOnlyDate = new Date(updateDate.getFullYear(), updateDate.getMonth(), updateDate.getDate());

      const diffTime = todayDate - updateOnlyDate;
      return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    },
    isToday() {
      return this.daysDiff === 0;
    },
    showUpdateTag() {
      return this.video.btFlag === 1 && this.daysDiff <= 7;
    },
    updateTagText() {
      if (this.isToday) {
        return '今天新种';
      }
      return `${this.daysDiff}天前更新`;
    },
    updateTagTextI18n() {
      if (this.isToday) {
        return this.$t('video.todayNew');
      }
      return this.$t('video.daysAgo', { days: this.daysDiff });
    },
  },
  created() {
    this.isFavorite = FavoriteManager.isFavorite(this.video.serialNumber);
  },
  mounted() {
  },
  methods: {
    formatDate(dateStr) {
      const date = new Date(dateStr);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    },
    getDetailRoute(path) {
      // 统一通过当前路由 + 当前视频解析 mosaicFlag，保持列表/详情一致性
      const mosaicFlag = resolveMosaicFlag({ route: this.$route, video: this.video });
      return {
        path,
        query: { mosaicFlag },
      };
    },
    handleTagClick(tag) {
      // 使用统一解析逻辑，优先 URL 上的 mosaicFlag，其次根据页面/视频类型
      const mosaicFlag = resolveMosaicFlag({ route: this.$route, video: this.video });

      this.$router.push({
        path: `/search/tags/${tag.id}`,
        query: { mosaicFlag },
      });
    },
    toggleFavorite(e) {
      e.stopPropagation();
      if (this.isFavorite) {
        FavoriteManager.removeFavorite(this.video.serialNumber);
        this.$message.success(this.$t('messages.favoriteRemoved'));
      } else {
        FavoriteManager.addFavorite(this.video);
        this.$message.success(this.$t('messages.favoriteAdded'));
      }
      this.isFavorite = !this.isFavorite;
    },
    handleImageError(e) {
      // 如果当前加载的是 coverPath，尝试使用 mainImagePath 作为备用
      const currentSrc = e.target.src;
      const cleanedCover = this.cleanedCoverPath;

      // 检查是否当前正在加载 coverPath
      if (currentSrc.includes(cleanedCover) || currentSrc === cleanedCover) {
        // 尝试使用 mainImagePath 作为备用
        if (this.video?.mainImagePath) {
          let fallbackUrl = String(this.video.mainImagePath).trim();
          fallbackUrl = fallbackUrl.replace(/([^:]\/)\/+/g, '$1');
          // 避免无限循环：只有当备用 URL 不同时才设置
          if (fallbackUrl !== currentSrc) {
            e.target.src = fallbackUrl;
            this.imageError = false;
            return;
          }
        }
      }

      // 如果备用图片也失败，标记错误状态
      this.imageError = true;
      console.warn('图片加载失败:', currentSrc);
    },
  },
};
</script>

<style scoped>
.video-wrapper {
  width: 147px;
  margin-bottom: 0;
}

.video-container {
  background: #ffffff;
  border-radius: 8px;
  padding: 0;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  width: 170px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
  height: auto;
  overflow: hidden;
}

.video-container:hover {
  transform: translateY(-2px);
  border-color: #d0d0d0;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  z-index: 3;
}

.tags-row {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
  flex-wrap: wrap;
  padding: 12px 12px 0 12px;
  align-self: flex-start;
  width: 100%;
}

.bt-tag, .no-bt-tag {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  color: white;
  white-space: nowrap;
}

.bt-tag {
  background-color: #10b981;
}

.no-bt-tag {
  background-color: #6b7280;
}

.update-tag {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  background-color: #10b981;
  color: white;
  white-space: nowrap;
}

.update-tag.new-today {
  background-color: #f59e0b;
}

.video-card {
  cursor: pointer;
  width: 147px;
  height: auto;
  display: flex;
  flex-direction: column;
  box-shadow: none !important;
  border: none;
  align-items: center;
  position: relative;
}

:deep(.el-card) {
  border: none;
  background: transparent;
}

.cover-container {
  position: relative;
  flex: none;
  width: 147px;
  height: 200px;
  display: flex;
  justify-content: center;
  overflow: hidden;
  z-index: 2;
}

.cover {
  width: 147px;
  height: 200px;
  object-fit: cover;
  display: block;
  border-radius: 0;
  border: none;
  position: relative;
  z-index: 1;
  transition: transform 0.2s ease;
}

.video-container:hover .cover {
  transform: scale(1.02);
}

.info {
  padding: 10px 0;
  min-height: 120px;
  height: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 147px;
}

.id-date-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.video-number {
  color: #1a1a1a;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.3px;
  background-color: #f5f5f5;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
}

.upload-date {
  color: #999;
  font-size: 11px;
  font-weight: 400;
}

.title {
  font-size: 14px;
  margin: 0;
  font-weight: 500;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  color: #1a1a1a;
  min-height: 28px;
  height: auto;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  overflow: visible;
  height: auto;
  margin-bottom: 8px;
}

.tags .score-badge {
  color: #ffffff !important;
  background-color: #f59e0b  !important;;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #f59e0b !important;;
}

.tags .el-tag {
  font-size: 11px;
  padding: 4px 8px;
  height: 20px;
  line-height: 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 4px;
  white-space: nowrap;
  font-weight: 500;
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #e0e0e0;
}

.tags .el-tag:hover {
  background-color: #e0e0e0;
  color: #333;
}

:deep(.el-card__body) {
  padding: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

a {
  text-decoration: none;
  color: inherit;
}

.tag-link {
  display: inline-block;
  margin: 0;
}

.tag-link:hover {
  text-decoration: none;
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .video-wrapper {
    width: 100%;
  }

  .video-container {
    width: 100%;
    border-radius: 8px;
  }

  .video-card {
    width: 100%;
  }

  .cover-container {
    width: 100%;
    height: auto;
  }

  .cover {
    width: 100%;
    height: 100%;
  }

  .info {
    width: 100%;
    padding: 10px 10px;
    min-height: 100px;
  }

  .title {
    font-size: 13px;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .tags .el-tag {
    font-size: 10px;
    padding: 3px 6px;
    height: 18px;
  }

  .tags .score-badge {
    font-size: 11px;
    padding: 3px 6px;
  }
}

@media screen and (max-width: 375px) {
  .video-wrapper {
    width: 100%;
  }

  .video-container {
    width: 100%;
  }

  .video-card {
    width: 100%;
  }

  .cover-container {
    width: 100%;
    height: auto;

  }

  .cover {
    width: 100%;
    height: 100%;
  }

  .info {
    width: 100%;
    padding: 10px 10px;
  }

  .title {
    font-size: 12px;
  }
}
</style>
