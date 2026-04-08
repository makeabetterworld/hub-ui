import request from '../utils/request';
import { API_URLS } from '../config/api';

// 获取验证码图片URL
export function getCaptchaUrl(uuid) {
  return `${API_URLS.COMMON.CAPTCHA}?uuid=${uuid}`;
}

// 生成UUID
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// 登录请求
export function login(data) {
  return request({
    url: API_URLS.AUTH.LOGIN,
    method: 'post',
    data,
  });
}

// 获取用户信息
export function getUserInfo() {
  const timestamp = new Date().getTime();
  return request({
    url: `${API_URLS.AUTH.USER_INFO}?_t=${timestamp}`,
    method: 'get',
  });
}

// 退出登录
export function logout() {
  return request({
    url: API_URLS.AUTH.LOGOUT,
    method: 'post',
  });
}

// Token相关操作
export const TokenService = {
  // 获取Token
  getToken() {
    return localStorage.getItem('token');
  },

  // 保存Token，增加处理expire参数
  setToken(token, expire) {
    localStorage.setItem('token', token);

    // 使用服务器返回的过期时间（秒）或默认365天
    const expireTime = expire
      ? new Date().getTime() + expire * 1000
      : new Date().getTime() + 365 * 24 * 60 * 60 * 1000;

    localStorage.setItem('tokenExpireTime', expireTime);
  },

  // 清除Token
  removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenExpireTime');
  },

  // 检查Token是否过期
  isTokenExpired() {
    const expireTime = localStorage.getItem('tokenExpireTime');
    if (!expireTime) return true;
    return new Date().getTime() > parseInt(expireTime);
  },
};
