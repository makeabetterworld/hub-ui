// 收藏管理工具
export const FavoriteManager = {
  // 获取所有收藏
  getFavorites() {
    try {
      const favorites = localStorage.getItem('favorites');
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  },

  // 添加收藏
  addFavorite(video) {
    try {
      const favorites = this.getFavorites();
      // 检查是否已经收藏
      if (favorites.some((f) => f.serialNumber === video.serialNumber)) {
        return false;
      }
      // 添加收藏时间
      const favorite = {
        ...video,
        favoriteTime: new Date().getTime(),
      };
      favorites.unshift(favorite);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error('添加收藏失败:', error);
      return false;
    }
  },

  // 移除收藏
  removeFavorite(serialNumber) {
    try {
      const favorites = this.getFavorites();
      const index = favorites.findIndex((f) => f.serialNumber === serialNumber);
      if (index > -1) {
        favorites.splice(index, 1);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        return true;
      }
      return false;
    } catch (error) {
      console.error('移除收藏失败:', error);
      return false;
    }
  },

  // 检查是否已收藏
  isFavorite(serialNumber) {
    try {
      const favorites = this.getFavorites();
      return favorites.some((f) => f.serialNumber === serialNumber);
    } catch (error) {
      console.error('检查收藏状态失败:', error);
      return false;
    }
  },
};
