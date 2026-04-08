<template>
  <div class="not-found-container">
    <div class="error-content">
      <div class="error-code">
        404
      </div>
      <h1 class="error-title">
        {{ $t('notFound.title') }}
      </h1>
      <!--      <p class="error-description">-->
      <!--        {{ $t('notFound.description') || '抱歉，您访问的页面不存在或已被移除。' }}-->
      <!--      </p>-->
      <div class="action-buttons">
        <router-link
          to="/"
          class="primary-button"
        >
          {{ $t('notFound.backHome') }}
        </router-link>
        <!--        <button @click="goBack" class="secondary-button">-->
        <!--          {{ $t('notFound.goBack') || '返回上一页' }}-->
        <!--        </button>-->
      </div>
    </div>
    <div class="graphic-element">
      <div class="cursor-graphic">
        <div class="code-bracket">
          {
        </div>
        <div class="code-line">
          404: "Page Not Found"
        </div>
        <div class="code-bracket">
          }
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound',
  methods: {
    goBack() {
      this.$router.go(-1);
    },
  },
};
</script>

<style scoped>
.not-found-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.error-content {
  text-align: center;
  max-width: 480px;
  margin-right: 60px;
}

.error-code {
  font-size: 120px;
  font-weight: 800;
  color: #3b82f6;
  line-height: 1;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.error-title {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 16px;
}

.error-description {
  font-size: 16px;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 32px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.primary-button {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  background: #3b82f6;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s ease;
  border: 2px solid #3b82f6;
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.2);
}

.primary-button:hover {
  background: #2563eb;
  border-color: #2563eb;
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.3);
  transform: translateY(-1px);
}

.secondary-button {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  background: white;
  color: #3b82f6;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s ease;
  border: 2px solid #e2e8f0;
  cursor: pointer;
}

.secondary-button:hover {
  border-color: #3b82f6;
  background: #f8fafc;
  transform: translateY(-1px);
}

.graphic-element {
  display: flex;
  align-items: center;
  justify-content: center;
}

.cursor-graphic {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  font-family: 'Fira Code', 'Courier New', monospace;
  text-align: left;
}

.code-bracket {
  color: #3b82f6;
  font-weight: bold;
  font-size: 18px;
}

.code-line {
  color: #1e293b;
  font-size: 16px;
  margin: 8px 0 8px 20px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .not-found-container {
    flex-direction: column;
    text-align: center;
  }

  .error-content {
    margin-right: 0;
    margin-bottom: 40px;
  }

  .error-code {
    font-size: 80px;
  }

  .error-title {
    font-size: 24px;
  }

  .action-buttons {
    flex-direction: column;
    align-items: center;
  }

  .primary-button,
  .secondary-button {
    width: 100%;
    max-width: 280px;
    justify-content: center;
  }
}

/* 动画效果 */
.not-found-container {
  animation: fadeIn 0.6s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.primary-button,
.secondary-button {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
