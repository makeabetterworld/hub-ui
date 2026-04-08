<template>
  <el-container>
    <el-header class="fixed-header">
      <nav-bar />
    </el-header>

    <el-main class="scrollable-main">
      <div class="favorite-header">
        <h2>{{ $t('favorite.title') }}</h2>
        <div class="favorite-count">
          {{ $t('favorite.count', { count: favorites.length }) }}
        </div>
      </div>

      <div class="content-wrapper">
        <div
          v-if="favorites.length > 0"
          class="video-grid"
        >
          <video-card
            v-for="video in favorites"
            :key="video.serialNumber"
            :video="video"
            @unfavorite="removeFavorite"
          />
        </div>
        <el-empty
          v-else
          :description="$t('favorite.empty')"
          :image-size="200"
        >
          <el-button
            type="primary"
            @click="$router.push('/')"
          >
            {{ $t('favorite.goHome') }}
          </el-button>
        </el-empty>
      </div>
    </el-main>
  </el-container>
</template>

<script>
import NavBar from '../components/NavBar.vue';
import VideoCard from '../components/VideoCard.vue';
import { FavoriteManager } from '../utils/favorite';

export default {
  name: 'Favorite',
  components: {
    NavBar,
    VideoCard,
  },
  data() {
    return {
      favorites: [],
    };
  },
  created() {
    this.loadFavorites();
  },
  methods: {
    loadFavorites() {
      this.favorites = FavoriteManager.getFavorites();
    },
    removeFavorite(serialNumber) {
      this.favorites = this.favorites.filter((f) => f.serialNumber !== serialNumber);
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

.el-main{
  padding: 20px 0;
}
.favorite-header {
  padding: 20px;
  text-align: center;
}

.favorite-header h2 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.favorite-count {
  margin-top: 8px;
  color: #909399;
  font-size: 14px;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  padding: 20px;
}

@media screen and (max-width: 768px) {
  .fixed-header {
    height: 56px;
  }

  .favorite-header h2 {
    font-size: 20px;
  }

  .video-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 5px;
    padding: 0 5px;
  }
}
</style>
