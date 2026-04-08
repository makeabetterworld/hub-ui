// 统一解析当前上下文应该使用的 mosaicFlag
// 入参包含当前路由和（可选的）当前视频对象
export function resolveMosaicFlag({ route, video } = {}) {
  // 1. 优先使用 URL 上的 ?mosaicFlag=xxx
  const queryFlag = route && route.query && route.query.mosaicFlag;
  if (queryFlag !== undefined && queryFlag !== null && queryFlag !== '') {
    const n = Number(queryFlag);
    if (!Number.isNaN(n)) {
      return n;
    }
  }

  // 2. 详情页优先使用视频自身的 mosaicFlag
  if (video && typeof video.mosaicFlag === 'number') {
    return video.mosaicFlag;
  }

  // 3. 根据当前页面类型给默认值
  const routeName = route && route.name;
  switch (routeName) {
    case 'Uncensored':
    case 'SecretArea':
      return -1;
    case 'Guochan':
      return -2;
    case 'Oumei':
      return -3;
    // 其他页面（Home、Favorite、Top 等）统一当作有码
    default:
      return 1;
  }
}

