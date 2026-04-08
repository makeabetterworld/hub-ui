<template>
  <el-container>
    <el-header class="fixed-header">
      <nav-bar />
    </el-header>

    <el-main class="scrollable-main">
      <div class="hot-title">
        <h2>{{ $t('pages.hot.title') }}</h2>
        <div class="hot-subtitle">
          {{ $t('pages.hot.subtitle') }}
        </div>
      </div>

      <!-- 视频列表网格 -->
      <div class="content-wrapper">
        <div
          v-loading="loading"
          class="video-grid"
          element-loading-text="加載中..."
        >
          <template v-if="videoList.length > 0">
            <div
              v-for="(video, index) in videoList"
              :key="video.id"
              class="video-wrapper"
            >
              <!-- 排名标签 -->
              <div class="rank-wrapper">
                <div
                  class="hot-rank"
                  :class="getRankClass(index)"
                >
                  <span class="rank-number">{{ index + 1 }}</span>
                </div>
              </div>
              <!-- 视频卡片 -->
              <video-card :video="video" />
            </div>
          </template>
          <div
            v-else
            class="empty-state"
          >
            <el-empty :description="$t('common.empty')" />
          </div>
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script>
import { videoApi } from '../api';
import NavBar from '../components/NavBar.vue';
import VideoCard from '../components/VideoCard.vue';
import { Star } from '@element-plus/icons-vue';

export default {
  name: 'Hot',
  components: {
    NavBar,
    VideoCard,
    Star,
  },
  data() {
    return {
      videoList: [],
      loading: false,
    };
  },
  created() {
    this.fetchHotVideos();
  },
  methods: {
    getRankClass(index) {
      const ranks = ['rank-first', 'rank-second', 'rank-third'];
      return index < 3 ? ranks[index] : '';
    },
    async fetchHotVideos() {
      this.loading = true;
      try {
        const { code, msg, data } = await videoApi.getHotVideos();
        if (code === 0) {
          this.videoList = data.list;
        } else {
          this.$message.error(msg || this.$t('messages.fetchHotFailed'));
        }
      } catch (error) {
        console.error('獲取熱榜失敗:', error);
        this.$message.error(this.$t('messages.fetchHotFailed'));
      } finally {
        this.loading = false;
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


.hot-title {
  text-align: center;
  margin: 20px 0 30px;
}

.hot-title h2 {
  font-size: 28px;
  color: #303133;
  margin: 0;

}

.hot-subtitle {
  color: #909399;
  font-size: 14px;
  margin-top: 8px;
}

.content-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: 10px 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(163px, 1fr));
  gap: 30px;
  justify-content: center;
}

.video-wrapper {
  position: relative;
  transition: transform 0.2s;
}

.video-wrapper:hover {
  transform: translateY(-5px);
}

.rank-wrapper {
  position: absolute;
  top: -10px;
  left: -10px;
  z-index: 2;
}

.hot-rank {
  background-color: #909399;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;

  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.rank-first {
  background: linear-gradient(135deg, #ffd700 0%, #ffb800 100%);
  width: 28px;
  height: 28px;
  font-size: 16px;
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0 0%, #a9a9a9 100%);
  width: 26px;
  height: 26px;
  font-size: 15px;
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32 0%, #b36a27 100%);
  width: 26px;
  height: 26px;
  font-size: 15px;
}

@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }

  .el-main{
    padding: 5px;

  }
  .hot-title h2 {
    font-size: 22px;
  }

  .hot-subtitle {
    font-size: 12px;
  }

  .content-wrapper {
    padding: 10px 0;
  }

  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .rank-wrapper {
    top: -8px;
    left: -8px;
  }

  .hot-rank {
    width: 20px;
    height: 20px;
    font-size: 12px;
  }

  .rank-first {
    width: 24px;
    height: 24px;
    font-size: 14px;
  }

  .rank-second,
  .rank-third {
    width: 22px;
    height: 22px;
    font-size: 13px;
  }
}

@media screen and (max-width: 375px) {
  .fixed-header {
    height: 56px;
  }

  .el-main{
    padding: 5px;
  }


  .video-grid {
    gap: 5px;
    padding: 0;
    margin: 0; /* 调整左右外边距，与列间距相等 */
  }
}
</style>
