<template>
  <div class="profile-container">
    <div class="page-header">
      <div class="page-title">
        {{ $t('profile.title') }}
      </div>
    </div>

    <div
      v-loading="loading"
      class="profile-card"
    >
      <div class="profile-row">
        <div class="row-label">
          {{ $t('profile.name') }}
        </div>
        <div class="row-value">
          {{ displayName }}
        </div>
      </div>
      <div class="profile-row">
        <div class="row-label">
          {{ $t('profile.email') }}
        </div>
        <div class="row-value">
          {{ displayEmail }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getUserInfo } from '../../services/auth';

const loading = ref(false);
const user = ref(null);

function pickFirstString(obj, keys) {
  if (!obj) return '';
  for (const key of keys) {
    const value = obj?.[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
}

const displayName = computed(() => {
  const name = pickFirstString(user.value, ['username', 'userName', 'name', 'nickName', 'nickname']);
  return name || '-';
});

const displayEmail = computed(() => {
  const email = pickFirstString(user.value, ['email', 'mail']);
  return email || '-';
});

async function fetchUser() {
  loading.value = true;
  try {
    const res = await getUserInfo();
    user.value = res?.data ?? res ?? null;
  } catch (e) {
    user.value = null;
    ElMessage.error('获取个人资料失败');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchUser();
});
</script>

<style scoped>
.profile-container {
  padding: 12px 12px 24px;
  background: #f5f5f5;
  min-height: calc(100vh - 56px);
}

.page-header {
  padding: 8px 4px 12px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  line-height: 1.3;
}

.profile-card {
  background: #ffffff;
  border-radius: 10px;
  border: 1px solid #eeeeee;
  overflow: hidden;
}

.profile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 14px;
  gap: 10px;
}

.profile-row + .profile-row {
  border-top: 1px solid #f0f0f0;
}

.row-label {
  color: #374151;
  font-size: 14px;
  flex: none;
}

.row-value {
  color: #111827;
  font-size: 14px;
  text-align: right;
  word-break: break-all;
}

@media screen and (max-width: 768px) {
  .profile-container {
    padding: 10px 10px 18px;
  }

  .page-header {
    padding: 6px 2px 10px;
  }

  .page-title {
    font-size: 16px;
  }

  .profile-row {
    padding: 13px 12px;
  }
}
</style>
