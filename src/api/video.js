import request from '../utils/request';
import { API_URLS } from '../config/api';

export function searchVideos(params) {
  return request({
    url: API_URLS.VIDEO.SEARCH,
    method: 'get',
    params,
  });
}

export function getVideoDetail(serialNumber) {
  return request({
    url: API_URLS.VIDEO.DETAIL(serialNumber),
    method: 'get',
  });
}

export function getHotVideos() {
  return request({
    url: API_URLS.VIDEO.HOT,
    method: 'get',
  });
}

export function getTopVideos() {
  return request({
    url: API_URLS.VIDEO.TOP,
    method: 'get',
  });
}

export function getMoreVideos() {
  return request({
    url: API_URLS.VIDEO.MORE,
    method: 'get',
  });
}

export function submitVideoScore(videoId, payload) {
  return request({
    url: API_URLS.VIDEO.SCORE(videoId),
    method: 'post',
    data: payload,
  });
}

