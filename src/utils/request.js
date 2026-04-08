import axios from 'axios';
import router from '../router';
import { ElMessage } from 'element-plus';

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 10000,
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.token = `${token}`;
    }
    return config;
  },
  (error) => {
    console.error('请求错误', error);
    return Promise.reject(error);
  },
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    const res = response.data;

    // 如果返回的不是 JSON 格式，直接返回数据
    if (response.config.responseType === 'blob' || response.config.responseType === 'arraybuffer') {
      return response.data;
    }

    // 业务状态码处理
    if (res.code !== 0) {
      // 401: 未授权
      if (res.code === 401) {
        // 清除本地 token
        localStorage.removeItem('token');

        // 将当前页面路径保存到 localStorage，登录成功后跳回
        const currentPath = window.location.pathname;
        if (currentPath !== '/login') {
          localStorage.setItem('redirect', currentPath);
        }

        ElMessage.error(res.msg);

        // 跳转到登录页
        router.replace('/login');

        return Promise.reject(new Error('未授权，请重新登录'));
      }

      // 其他错误统一提示
      ElMessage.error(res.msg || '操作失败');
      return Promise.reject(new Error(res.msg || '操作失败'));
    }

    // 正常情况返回数据
    return res;
  },
  (error) => {
    console.error('响应错误', error);
    ElMessage.error(error.message || '系统异常，请稍后再试');
    return Promise.reject(error);
  },
);

export default service;
