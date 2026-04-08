import request from '../utils/request';
import { API_URLS } from '../config/api';

/**
 * 创建订单
 * @param {Object} data - 订单数据
 * @param {number} data.quantity - 购买数量
 * @param {string} data.contactInfo - 联系信息（邮箱或手机号）
 * @param {string} data.siteName - 站点名（域名前缀）
 * @returns {Promise}
 */
export function addOrder(data) {
  return request({
    url: API_URLS.ORDER.ADD,
    method: 'post',
    data,
  });
}

/**
 * 查询订单（通过订单号或邮箱）
 * @param {Object} params - 查询参数
 * @param {string} params.query - 查询条件（订单号或邮箱）
 * @returns {Promise}
 */
export function queryOrder(params) {
  return request({
    url: API_URLS.ORDER.QUERY,
    method: 'get',
    params,
  });
}

/**
 * 支付订单
 * @param {Object} data - 支付参数
 * @param {string} data.id - 订单 ID
 * @param {string} data.method - 支付方式 (alipay/wechat)
 * @returns {Promise}
 */
export function payOrder(data) {
  return request({
    url: API_URLS.ORDER.PAY,
    method: 'post',
    data,
  });
}

/**
 * 获取站点配置
 * @param {string} siteName - 站点名称（域名前缀）
 * @returns {Promise}
 */
export function getSiteConfig(siteName) {
  return request({
    url: API_URLS.SITE.CONFIG(siteName),
    method: 'get',
  });
}

/**
 * 查询订单详情
 * @param {string} orderId - 订单 ID
 * @returns {Promise}
 */
export function getOrderDetail(orderId) {
  return request({
    url: API_URLS.ORDER.DETAIL(orderId),
    method: 'get',
  });
}
