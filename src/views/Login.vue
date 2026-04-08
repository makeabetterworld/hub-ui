<template>
  <el-container>
    <el-header>
      <nav-bar />
    </el-header>
    <el-main>
      <div class="login-container">
        <div class="form-container">
          <!-- 切换标签 -->
          <div class="form-tabs">
            <div
              class="tab-item"
              :class="{ 'active': activeTab === 'login' }"
              @click="activeTab = 'login'"
            >
              {{ $t('auth.tabs.login') }}
            </div>
            <div
              class="tab-item"
              :class="{ 'active': activeTab === 'register' }"
              @click="activeTab = 'register'"
            >
              {{ $t('auth.tabs.register') }}
            </div>
          </div>

          <!-- 会员权益提示 -->
          <div class="vip-benefits">
            <div class="vip-title">
              {{ $t('auth.vipTitle') }}
            </div>
            <div class="vip-desc">
              {{ $t('auth.vipDesc') }}
            </div>
          </div>

          <!-- 登录表单 -->
          <el-form
            v-show="activeTab === 'login'"
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                :placeholder="$t('auth.username')"
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                :placeholder="$t('auth.password')"
                show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="captcha">
              <div class="captcha-container">
                <div class="captcha-input-wrapper">
                  <el-input
                    v-model="loginForm.captcha"
                    :placeholder="$t('auth.captcha')"
                    class="captcha-input"
                  >
                    <template #prefix>
                      <el-icon><Key /></el-icon>
                    </template>
                  </el-input>
                </div>
                <div
                  class="captcha-image"
                  @click="refreshCaptcha"
                >
                  <img
                    :src="captchaUrl"
                    :alt="$t('auth.captcha')"
                  >
                </div>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                class="submit-button"
                @click="handleLogin"
              >
                {{ $t('auth.loginBtn') }}
              </el-button>
            </el-form-item>
          </el-form>

          <!-- 注册表单 -->
          <el-form
            v-show="activeTab === 'register'"
            ref="regFormRef"
            :model="regForm"
            :rules="regRules"
            class="form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="regForm.username"
                :placeholder="$t('auth.username')"
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="regForm.password"
                :placeholder="$t('auth.password')"
                show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="regForm.confirmPassword"
                :placeholder="$t('auth.password')"
                show-password
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="regForm.email"
                :placeholder="$t('auth.email')"
              >
                <template #prefix>
                  <el-icon><Message /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="voucherCode">
              <div class="voucher-container">
                <div class="voucher-input-wrapper">
                  <el-input
                    v-model="regForm.voucherCode"
                    :placeholder="$t('auth.registerCode')"
                    class="voucher-input"
                  >
                    <template #prefix>
                      <el-icon><Ticket /></el-icon>
                    </template>
                  </el-input>
                </div>
                <el-button
                  type="danger"
                  class="buy-code-btn"
                  @click="buyVoucherCode"
                >
                  {{ $t('auth.buyCode') }}
                </el-button>

              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                :loading="regLoading"
                class="submit-button"
                @click="handleRegister"
              >
                {{ $t('auth.registerBtn') }}
              </el-button>
            </el-form-item>
          </el-form>
          <div class="vip-desc">
            {{ $t('auth.contact', { email: 'wangcursor@proton.me' }) }}
          </div>
        </div>
      </div>
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { User, Lock, Key, Message, Ticket, Back } from '@element-plus/icons-vue';
import { login, getCaptchaUrl, generateUUID, TokenService } from '../services/auth';
import request from '../utils/request';
import { API_URLS } from '../config/api';
import NavBar from '../components/NavBar.vue';

const router = useRouter();
const { t } = useI18n();
const loading = ref(false);
const regLoading = ref(false);
const captchaUrl = ref('');
const loginFormRef = ref(null);
const regFormRef = ref(null);
const activeTab = ref('login');

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  uuid: '',
  captcha: '',
});

// 注册表单数据
const regForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
  voucherCode: '',
});

// 登录表单校验规则
const loginRules = {
  username: [
    { required: true, message: t('auth.rules.usernameRequired'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: t('auth.rules.passwordRequired'), trigger: 'blur' },
  ],
  captcha: [
    { required: true, message: t('auth.rules.captchaRequired'), trigger: 'blur' },
  ],
};

// 注册表单校验规则
const regRules = {
  username: [
    { required: true, message: t('auth.rules.usernameRequired'), trigger: 'blur' },
    { min: 3, max: 20, message: t('auth.rules.usernameLen'), trigger: 'blur' },
  ],
  password: [
    { required: true, message: t('auth.rules.passwordRequired'), trigger: 'blur' },
    { min: 6, message: t('auth.rules.passwordLen'), trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: t('auth.rules.passwordRequired'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== regForm.password) {
          callback(new Error(t('auth.rules.passwordNotMatch')));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
  email: [
    { required: true, message: t('auth.rules.emailRequired'), trigger: 'blur' },
    { type: 'email', message: t('auth.rules.emailInvalid'), trigger: 'blur' },
  ],
  voucherCode: [
    { required: true, message: t('auth.rules.registerCodeRequired'), trigger: 'blur' },
  ],
};


// 初始化验证码
onMounted(() => {
  refreshCaptcha();

  // 修复移动端跳转后需要上滑的问题：确保页面滚动到顶部
  window.scrollTo(0, 0);

  // 对于移动端，还需要处理 body 的滚动位置
  if (document.body) {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }
});

// 刷新验证码
function refreshCaptcha() {
  loginForm.uuid = generateUUID();
  captchaUrl.value = getCaptchaUrl(loginForm.uuid);
}

// 购买注册码
function buyVoucherCode() {
  router.push('/order');
}



// 处理登录
async function handleLogin() {
  try {
    await loginFormRef.value.validate();

    loading.value = true;

    const response = await login(loginForm);

    // 登录成功，code=0
    if (response.code === 0) {
      ElMessage.success(t('auth.loginSuccess'));

      // 保存token和过期时间
      TokenService.setToken(response.data.token, response.data.expire);

      // 获取重定向路径
      const redirect = localStorage.getItem('redirect') || '/';
      localStorage.removeItem('redirect');

      // 跳转回原页面或首页
      router.replace(redirect);
    } else {
      // 登录失败，刷新验证码
      ElMessage.error(response.msg || t('auth.loginFailed'));
      refreshCaptcha();
    }
  } catch (error) {
    console.error('登錄失敗', error);
    refreshCaptcha();
  } finally {
    loading.value = false;
  }
}

// 处理注册
async function handleRegister() {
  try {
    await regFormRef.value.validate();

    regLoading.value = true;

    // 准备注册数据，移除确认密码字段
    const regData = {
      username: regForm.username,
      password: regForm.password,
      email: regForm.email,
      voucherCode: regForm.voucherCode,
    };

    const response = await request({
      url: API_URLS.VOUCHER.REGISTER,
      method: 'post',
      data: regData,
    });

    if (response.code === 0) {
      ElMessage.success(t('auth.registerSuccess'));

      // 清空注册表单
      regForm.username = '';
      regForm.password = '';
      regForm.confirmPassword = '';
      regForm.email = '';
      regForm.voucherCode = '';

      // 切换到登录标签
      activeTab.value = 'login';

      // 刷新验证码
      refreshCaptcha();
    } else {
      ElMessage.error(response.msg || t('auth.registerFailed'));
    }
  } catch (error) {
    console.error('注冊失敗', error);
    // ElMessage.error('注冊失敗，請檢查表單')
  } finally {
    regLoading.value = false;
  }
}

// 添加返回首页方法
function goHome() {
  localStorage.setItem('lastVideoListPage', 1);
  router.push('/');
}
</script>

<style scoped>
/* 在现有的样式底部添加以下内容 */

/* 解决移动端键盘弹出时的闪烁问题 */
.login-container {
  min-height: calc(100vh - 60px);
  position: static;
  overflow-y: visible;
}

.form-container {
  /* 确保表单容器不会因为键盘弹出而变化位置 */
  position: relative;
  margin: 40px auto;
  transform: none;
  width: 80%;
  max-width: 500px;
}


/* 删除返回首页按钮样式（已不再使用） */

.form-tabs {
  display: flex;
  margin-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.tab-item {
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 16px;
  color: #606266;
}

.tab-item.active {
  color: #409EFF;
  border-bottom: 2px solid #409EFF;
}

/* 会员权益样式 */
.vip-benefits {
  margin: 0 0 20px 0;
  padding: 12px 15px;
  background: linear-gradient(to right, #ff9a9e, #fad0c4);
  border-radius: 6px;
  color: #fff;
  text-align: center;
}

.vip-title {
  font-size: 16px;

  margin-bottom: 5px;
}

.vip-desc {
  font-size: 14px;
  line-height: 1.5;
}

.form {
  margin-top: 20px;
}

.captcha-container {
  display: flex;
  align-items: center;
}

.captcha-input-wrapper {
  flex: 1;
}

.captcha-image {
  width: 150px;
  height: 40px;
  margin-left: 10px;
  cursor: pointer;
  border-radius: 4px;
  overflow: hidden;
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 注册码输入和购买按钮 */
.voucher-container {
  display: flex;
  align-items: center;
}

.voucher-input-wrapper {
  flex: 1;
}

.buy-code-btn {
  margin-left: 10px;
  white-space: nowrap;
  font-size: 14px;
}

.free-code-btn {
  margin-left: 10px;
  white-space: nowrap;
  font-size: 14px;
}

.submit-button {
  width: 100%;
  margin-top: 10px;
  border-radius: 4px;
  padding: 12px 0;
  font-size: 16px;
}
</style>
