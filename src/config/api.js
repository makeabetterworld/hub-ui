// API基础URL
export const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// API接口路径
export const API_URLS = {
  // 视频相关接口
  VIDEO: {
    SEARCH: `${BASE_URL}/front/video/search`,
    DETAIL: (serialNumber) => `${BASE_URL}/front/video/detail/serialNumber/${serialNumber}`,
    HOT: `${BASE_URL}/front/hot/video`,
    TOP: `${BASE_URL}/front/video/top`,
    SCORE: (id) => `${BASE_URL}/front/video/score/${id}`,
    MORE: `${BASE_URL}/front/video/more`,
  },
  // 演员相关接口
  ACTRESS: {
    DETAIL: (id) => `${BASE_URL}/front/actress/detail/${id}`,
  },
  // 导演相关接口
  DIRECTOR: {
    DETAIL: (id) => `${BASE_URL}/front/director/detail/${id}`,
  },
  // 制作商相关接口
  PRODUCER: {
    DETAIL: (id) => `${BASE_URL}/front/producer/detail/${id}`,
  },
  // 发行商相关接口
  PUBLISHER: {
    DETAIL: (id) => `${BASE_URL}/front/publisher/detail/${id}`,
  },
  // 系列相关接口
  SERIES: {
    DETAIL: (id) => `${BASE_URL}/front/series/detail/${id}`,
  },
  // 标签相关接口
  TAG: {
    DETAIL: (id) => `${BASE_URL}/front/tag/detail/${id}`,
  },
  // 無碼流出相关接口
  MOSAIC: {
    NO: `${BASE_URL}/hub/video/mosaic/no`,
  },
  // ai换脸相关接口
  AI: {
    FACE: `${BASE_URL}/hub/video/ai/face`,
  },
  // 认证相关接口
  AUTH: {
    LOGIN: `${BASE_URL}/login`,
    LOGOUT: `${BASE_URL}/logout`,
    USER_INFO: `${BASE_URL}/sys/user/info`,
  },
  // 推广与注册码相关接口
  VOUCHER: {
    REGISTER: `${BASE_URL}/front/user/reg`,
  },
  // 通用接口
  COMMON: {
    CAPTCHA: `${BASE_URL}/captcha`,
  },
  // 订单相关接口
  ORDER: {
    ADD: `${BASE_URL}/front/order/add`,
    QUERY: `${BASE_URL}/front/order/search`,
    PAY: `${BASE_URL}/front/order/pay`,
    DETAIL: (orderId) => `${BASE_URL}/front/order/detail/${orderId}`,
  },
  // 站点配置接口
  SITE: {
    CONFIG: (siteName) => `${BASE_URL}/front/site/config/${siteName}`,
  },
};
