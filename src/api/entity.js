import request from '../utils/request';
import { API_URLS } from '../config/api';

export function getTagDetail(id) {
  return request({ url: API_URLS.TAG.DETAIL(id), method: 'get' });
}

export function getActressDetail(id) {
  return request({ url: API_URLS.ACTRESS.DETAIL(id), method: 'get' });
}

export function getDirectorDetail(id) {
  return request({ url: API_URLS.DIRECTOR.DETAIL(id), method: 'get' });
}

export function getProducerDetail(id) {
  return request({ url: API_URLS.PRODUCER.DETAIL(id), method: 'get' });
}

export function getPublisherDetail(id) {
  return request({ url: API_URLS.PUBLISHER.DETAIL(id), method: 'get' });
}

export function getSeriesDetail(id) {
  return request({ url: API_URLS.SERIES.DETAIL(id), method: 'get' });
}

