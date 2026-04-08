<template>
  <el-container>
    <el-header class="fixed-header">
      <nav-bar />
    </el-header>

    <el-main class="scrollable-main">
      <div class="top-title">
        <h2>{{ $t('pages.top.title') }}</h2>
        <div class="top-subtitle">
          {{ $t('pages.top.subtitle') }}
        </div>
      </div>

      <div class="content-wrapper">
        <div
          v-loading="loading"
          class="video-grid"
          element-loading-text="加載中..."
        >
          <template v-if="videoList.length > 0">
            <div
              v-for="video in videoList"
              :key="video.id"
              class="video-wrapper"
            >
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

export default {
  name: 'Top',
  components: {
    NavBar,
    VideoCard,
  },
  data() {
    return {
      videoList: [],
      loading: false,
    };
  },
  created() {
    this.fetchTopVideos();
  },
  methods: {
    async fetchTopVideos() {
      this.loading = true;
      try {
        const { code, msg, data } = await videoApi.getTopVideos();
        if (code === 0) {
          // 後端約定返回 List<video>，這裡兼容兩種情況
          this.videoList = Array.isArray(data) ? data : (data?.list || []);
        } else {
          this.$message.error(msg || this.$t('messages.fetchTopFailed'));
        }
      } catch (e) {
        console.error('獲取高分影片失敗', e);
        this.$message.error(this.$t('messages.fetchTopFailed'));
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
  background: #fff;

  height: 100px;
}

.top-title {
  text-align: center;
  margin: 20px 0 30px;
}

.top-title h2 {
  font-size: 28px;
  color: #303133;
  margin: 0;
}

.top-subtitle {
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

@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }

  .top-title h2 {
    font-size: 22px;
  }

  .top-subtitle {
    font-size: 12px;
  }

  .content-wrapper {
    padding: 10px 0;
  }

  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

@media screen and (max-width: 375px) {
  .fixed-header {
    height: 56px;
  }

  .el-main{
    padding: 5px;
  }

  .content-wrapper {
    padding: 0;
  }

  .video-grid {
    gap: 5px;
    padding: 0;
    margin: 0;
  }
}
</style>

