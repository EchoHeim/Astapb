import type { Engine } from './types';

/**
 * 搜索框上方那一排搜索引擎。
 * 顺序沿用原 main.js 的 SearchData；条目本身允许为了「国内能直接打开」做替换
 * （Google 地图 → 高德地图），所以不再保证与原站逐项相同。
 */
export const ENGINES: Engine[] = [
  { icon: 'bing', name: '必应', query: 'https://cn.bing.com/search?q=' },
  { icon: 'google', name: 'Google', query: 'https://www.google.com/search?q=' },
  { icon: 'douban', name: '豆瓣', query: 'https://www.douban.com/search?q=' },
  { icon: 'sinaweibo', name: '新浪微博', query: 'https://s.weibo.com/weibo?q=' },
  // `tbm=isch` 必须放在 `q=` 之前：query 是拼接前缀，关键词会直接接在末尾。
  // 旧值指向普通网页搜索，点「Google 图片」得到的是搜索结果而不是图片。
  { icon: 'googleimage', name: 'Google 图片', query: 'https://www.google.com/search?tbm=isch&q=' },
  { icon: 'pinterest', name: 'Pinterest', query: 'https://www.pinterest.com/search/pins/?q=' },
  { icon: 'twitter', name: 'Twitter', query: 'https://twitter.com/search?q=' },
  // google.cn/maps 是服务撤出后的落地页，只回一句「请收藏 www.google.com.hk/maps」，
  // 关键词被丢掉；换成 google.com 又要挂代理。地图这种高频查询直接换国内能用的高德：
  // `/search?query=` 会 302 到 SSR 结果页，标题里带查询词，确认过不会丢关键词。
  { icon: 'amap', name: '高德地图', query: 'https://www.amap.com/search?query=' },
  // youdict.com 的 HTTPS 证书主机名对不上，浏览器直接拦截，页面根本打不开。
  // 有道词典的正式入口是 dict.youdao.com/search。
  { icon: 'youdict', name: '有道词典', query: 'https://dict.youdao.com/search?q=' },
];

/**
 * 在搜索框里按回车时使用的引擎。
 *
 * 旧代码里界面上写的是「按回车搜索 Google」，实际跳的却是 cn.bing.com —— 文案和
 * 行为对不上。这里把默认引擎显式写成数据，提示文案由它生成，两者不会再走偏。
 */
export const DEFAULT_ENGINE_ID = 'bing';
