<template>
  <!-- 需要一个空的 template，因为这个组件只处理 meta 信息 -->
  <div style="display: none;" />
</template>

<script>
export default {
  name: 'SeoHead',
  props: {
    title: {
      type: String,
      required: true,
    },
    titleKey: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    descriptionKey: {
      type: String,
      default: '',
    },
    keywords: {
      type: String,
      default: '',
    },
    keywordsKey: {
      type: String,
      default: '',
    },
    canonicalUrl: {
      type: String,
      required: true,
    },
    ogImage: {
      type: String,
      default: '',
    },
    structuredData: {
      type: Object,
      default: null,
    },
  },
  // 监听属性变化
  watch: {
    title() {
      this.updateMetaInfo();
    },
    description() {
      this.updateMetaInfo();
    },
    keywords() {
      this.updateMetaInfo();
    },
    canonicalUrl() {
      this.updateMetaInfo();
    },
    ogImage() {
      this.updateMetaInfo();
    },
    structuredData() {
      this.updateMetaInfo();
    },
  },
  created() {
    this.updateMetaInfo();
  },
  methods: {
    updateMetaInfo() {
      const titleText = this.titleKey ? this.$t(this.titleKey) : this.title;
      const descText = this.descriptionKey ? this.$t(this.descriptionKey) : this.description;
      const keywordsText = this.keywordsKey ? this.$t(this.keywordsKey) : this.keywords;

      // 更新基础meta信息
      document.title = titleText;
      this.updateMeta('description', descText);
      this.updateMeta('keywords', keywordsText);

      // 更新Open Graph信息
      this.updateMeta('og:title', titleText);
      this.updateMeta('og:description', descText);
      this.updateMeta('og:url', this.canonicalUrl);
      if (this.ogImage) {
        this.updateMeta('og:image', this.ogImage);
      }

      // 更新结构化数据
      this.updateStructuredData();
    },

    updateStructuredData() {
      if (this.structuredData) {
        // 移除现有的结构化数据
        const existingScript = document.querySelector('script[type="application/ld+json"]');
        if (existingScript) {
          existingScript.remove();
        }

        // 添加新的结构化数据
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(this.structuredData);
        document.head.appendChild(script);
      }
    },
    updateMeta(name, content) {
      let meta = document.querySelector(`meta[name="${name}"]`) ||
                 document.querySelector(`meta[property="${name}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(name.startsWith('og:') ? 'property' : 'name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    },
    updateCanonical(href) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    },
  },
};
</script>
