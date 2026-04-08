<template>
  <el-card
    :body-style="{ padding: '0px' }"
    class="star-card"
    @click="goToDetail"
  >
    <div class="cover-container">
      <img
        :src="getImageUrl(star.avatar)"
        class="avatar"
      >
      <div class="rank-number">
        # {{ star.rank }}
      </div>
    </div>
    <div class="info">
      <h3 class="name">
        {{ star.name }}
      </h3>
      <div class="scores">
        <div class="score-item">
          <span class="label">人气指数</span>
          <el-rate
            v-model="star.popularity"
            disabled
            text-color="#ff9900"
          />
        </div>
        <div class="score-item">
          <span class="label">实力评分</span>
          <el-rate
            v-model="star.ability"
            disabled
            text-color="#67c23a"
          />
        </div>
        <div class="score-item">
          <span class="label">口碑评分</span>
          <el-rate
            v-model="star.reputation"
            disabled
            text-color="#409EFF"
          />
        </div>
      </div>
      <div class="tags">
        <el-tag
          v-for="tag in star.tags"
          :key="tag"
          size="small"
          :type="getTagType(tag)"
        >
          {{ tag }}
        </el-tag>
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  props: {
    star: {
      type: Object,
      required: true,
    },
  },
  methods: {
    getImageUrl(name) {
      return new URL(`../assets/images/${name}`, import.meta.url).href;
    },
    goToDetail() {
      this.$router.push({
        name: 'StarDetail',
        params: { id: this.star.id },
      });
    },
    getTagType(tag) {
      const types = {
        演员: '',
        歌手: 'success',
        主持人: 'warning',
        网红: 'danger',
      };
      return types[tag] || '';
    },
  },
};
</script>

<style scoped>
.star-card {
  width: 240px;
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
}

.star-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
}

.cover-container {
  position: relative;
}

.avatar {
  width: 240px;
  height: 320px;
  object-fit: cover;
}

.rank-number {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(0,0,0,0.7);
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  /*font-weight: bold;*/
}

.info {
  padding: 10px 0;
}

.name {
  font-size: 18px;
  margin: 0 0 10px 0;
  text-align: center;
}

.scores {
  margin-bottom: 15px;
}

.score-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.label {
  width: 70px;
  font-size: 13px;
  color: #666;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: center;
}
</style>
