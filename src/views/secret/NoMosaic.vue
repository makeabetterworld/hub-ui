<template>
  <div class="nomosaic-container">
    <h2 class="page-title">
      {{ $t('nomosaic.title') }}
    </h2>

    <div
      v-loading="loading"
      class="nomosaic-content"
    >
      <el-empty
        v-if="videoList.length === 0 && !loading"
        :description="$t('common.empty')"
      />

      <div
        v-else
        class="video-list"
      >
        <div
          v-for="video in videoList"
          :key="video.id"
          class="video-item"
        >
          <div class="video-cover">
            <img
              :src="video.coverPath"
              :alt="video.title"
            >
            <!-- 必看标签 -->
            <div
              v-if="video.score && video.score > 8.9"
              class="must-watch-tag"
            >
              <span class="tag-text">必看</span>
            </div>
          </div>

          <div class="video-info">
            <h3 class="video-title">
              {{ video.title }}
            </h3>
            <div class="video-serial">
              {{ video.serialNumber }}
            </div>

            <div
              v-if="video.actressDTOList && video.actressDTOList.length > 0"
              class="actress-list"
            >
              <span>{{ $t('nomosaic.actress') }}</span>
              <span
                v-for="(actress, idx) in video.actressDTOList"
                :key="actress.id"
                class="actress-item"
              >
                {{ actress.actressName }}{{ idx < video.actressDTOList.length - 1 ? '、' : '' }}
              </span>
            </div>

            <div
              v-if="video.magnetDTOList && video.magnetDTOList.length > 0"
              class="magnet-list"
            >
              <div
                v-for="(magnet, index) in video.magnetDTOList"
                :key="index"
                class="magnet-item"
              >
                <a
                  :href="magnet.magnetUrl"
                  class="magnet-link"
                  @click.prevent="handleMagnetClick(magnet.magnetUrl, magnet.fileSize || `${$t('common.magnetLinks')}${index + 1}`)"
                >
                  <el-button
                    type="primary"
                    size="small"
                  >
                    {{ $t('nomosaic.magnetSize', { size: magnet.fileSize || (index + 1) }) }}
                  </el-button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <a
      ref="downloadLink"
      style="display: none;"
    />
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import request from '../../utils/request';
import { API_URLS } from '../../config/api';

export default {
  name: 'NoMosaic',
  setup() {
    const videoList = ref([]);
    const loading = ref(false);
    const downloadLink = ref(null);

    // 获取无码视频列表
    const fetchNoMosaicVideos = async () => {
      loading.value = true;
      try {
        const response = await request({
          url: API_URLS.MOSAIC.NO,
          method: 'get',
        });

        if (response.code === 0) {
          videoList.value = Array.isArray(response.data) ? response.data : [];
        } else {
          ElMessage.error(response.msg || '獲取數據失敗');
        }
      } catch (error) {
        console.error('獲取無碼數據失敗', error);
        ElMessage.error('登錄查看全部資源！');
      } finally {
        loading.value = false;
      }
    };

    // 处理磁力链接点击：仅复制，不再尝试直接打开或下载
    const handleMagnetClick = (link, name) => {
      if (!link) {
        ElMessage.error('無效的磁力鏈接');
        return;
      }

      copyToClipboard(link);
      ElMessage.success(`已複製磁力鏈接 (${name})`);
    };

    // 复制到剪贴板（PC + 移动端通用，带降级处理）
    const copyToClipboard = (text) => {
      // 使用 navigator.clipboard API
      navigator.clipboard.writeText(text)
        .catch(() => {
          // 兼容性处理：使用传统方法
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          document.body.appendChild(textarea);
          textarea.select();

          try {
            document.execCommand('copy');
          } catch (err) {
            console.error('複製失敗', err);
          }

          document.body.removeChild(textarea);
        });
    };

    // 页面加载时获取数据
    onMounted(() => {
      fetchNoMosaicVideos();
    });

    return {
      videoList,
      loading,
      downloadLink,
      handleMagnetClick,
    };
  },
};
</script>

<style scoped>
.nomosaic-container {
  padding: 0 15px;
}

.page-title {
  margin-top: 40px;
  margin-bottom: 25px;
  font-size: 22px;
  color: #303133;
}

.nomosaic-content {
  min-height: 300px;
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
  width: 100%; /* 在移动端让按钮占满宽度 */
}

.magnet-item button {
  width: 100%;
  justify-content: center;
  padding: 8px; /* 增加按钮高度，更易点击 */
}

.magnet-item button:hover {
  opacity: 0.9;
  transform: translateY(-2px);
}

.magnet-link {
  text-decoration: none;
  display: block;
}

/* 必看标签样式 */
.must-watch-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: #fff;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  z-index: 10;
  box-shadow: 0 4px 15px rgba(103, 194, 58, 0.4);
  border: 2px solid rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  transform: scale(1);
}

.must-watch-tag:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(103, 194, 58, 0.6);
}

.tag-text {
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  font-family: 'Microsoft YaHei', '微软雅黑', sans-serif;
  letter-spacing: 1px;
}

/* 移动端优化 */
@media screen and (max-width: 768px) {
  .nomosaic-container {
    padding: 0 8px;
  }

  .page-title {
    font-size: 20px;
    margin: 10px 0 15px 0;
    text-align: center;
  }

  .video-list {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .video-item {
    padding: 10px;
  }

  .video-cover {
    padding-bottom: 56%; /* 移动端使用 16:9 比例更合适 */
  }

  .video-title {
    font-size: 15px;
    -webkit-line-clamp: 2;
    height: auto;
    max-height: 2.8em;
  }

  .video-serial {
    font-size: 14px;
    margin-bottom: 6px;
  }

  .actress-list {
    font-size: 12px;
    margin-bottom: 8px;
  }

  .magnet-item {
    width: 100%; /* 在移动端让按钮占满宽度 */
  }

  .magnet-item button {
    width: 100%;
    justify-content: center;
    padding: 8px; /* 增加按钮高度，更易点击 */
  }

  /* 移动端必看标签样式 */
  .must-watch-tag {
    top: 8px;
    right: 8px;
    padding: 4px 10px;
    font-size: 11px;
    border-radius: 16px;
  }
}
</style>
