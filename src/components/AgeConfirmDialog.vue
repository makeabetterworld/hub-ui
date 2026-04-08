<template>
  <el-dialog
    v-model="visible"
    title="年齡確認"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    width="90%"
    center
  >
    <div class="age-confirm-content">
      <el-alert
        title="溫馨提示"
        type="warning"
        :closable="false"
        show-icon
      >
        本網站包含受限內容，您必須達到法定年齡才能訪問
      </el-alert>

      <div class="terms">
        <p>請確認：</p>
        <ul>
          <li><i class="el-icon-check" /> 我已年滿20歲</li>
          <li><i class="el-icon-check" /> 我理解並同意訪問受限內容</li>
          <li><i class="el-icon-check" /> 我同意遵守網站的使用條款</li>
          <li><i class="el-icon-check" /> 我理解並同意遵守當地法律法規</li>
        </ul>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-checkbox
          v-model="rememberChoice"
          label="30天內不再提示"
          size="small"
        />
        <div class="buttons">
          <el-button @click="handleReject">
            拒絕
          </el-button>
          <el-button
            type="primary"
            @click="handleConfirm"
          >
            我已滿20歲，同意繼續
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      visible: true,
      rememberChoice: false,
    };
  },
  created() {
    // 檢查是否已經確認過年齡
    const ageConfirmed = document.cookie.split(';').some((item) => item.trim().startsWith('ageConfirmed='));
    if (ageConfirmed) {
      this.visible = false;
      this.$emit('confirm');
    }
  },
  methods: {
    handleConfirm() {
      if (this.rememberChoice) {
        // 設置30天的cookie
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);
        document.cookie = `ageConfirmed=true; expires=${expiryDate.toUTCString()}; path=/`;
      } else {
        // 設置session cookie
        document.cookie = 'ageConfirmed=true; path=/';
      }
      this.visible = false;
      this.$emit('confirm');
    },
    handleReject() {
      window.location.href = 'https://www.biying.com';
    },
  },
};
</script>

<style scoped>


.age-confirm-content {
  padding: 16px 0;
}

:deep(.el-alert) {
  border-radius: 8px;
  padding: 12px 16px;
}

:deep(.el-alert__title) {
  font-size: 15px;
  line-height: 1.5;
}

:deep(.el-alert__content) {
  padding: 0 8px;
}

.terms {
  margin-top: 20px;
  font-size: 14px;
}

.terms p {
  margin: 0 0 12px 0;
  /*font-weight: bold;*/
  color: #303133;
}

.terms ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.terms li {
  margin-bottom: 12px;
  color: #606266;
  display: flex;
  align-items: center;
  line-height: 1.5;
  padding-left: 8px;
}

.terms li i {
  color: #67c23a;
  margin-right: 8px;
  font-size: 16px;
}

.dialog-footer {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
  margin-top: 8px;
}

.buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  width: 100%;
}

:deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  padding: 16px;
  margin-right: 0;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-dialog__body) {
  padding: 16px;
}

:deep(.el-dialog__footer) {
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

@media screen and (max-width: 768px) {
  :deep(.el-dialog__body) {
    padding: 12px;
  }

  .terms {
    font-size: 13px;
  }

  .terms li {
    margin-bottom: 10px;
  }

  .buttons {
    flex-direction: column;
    width: 100%;
  }

  .buttons .el-button {
    width: 100%;
    margin: 0;
  }

  :deep(.el-checkbox) {
    transform: scale(0.9);
    margin-left: -8px;
  }
}
</style>
