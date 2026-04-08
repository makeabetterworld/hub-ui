<template>
  <div class="order-page">
    <!-- 导航栏 -->
    <NavBar />

    <div class="order-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">
          <shop-outlined /> 会员注册码购买
        </h1>
        <p class="page-subtitle">安全便捷 · 即时到账</p>
      </div>

      <!-- 商品信息卡片 -->
      <div class="section-card">
        <div class="card-header">
          <div class="header-icon">
            <gift-outlined />
          </div>
          <div class="header-info">
            <h2 class="product-name">{{ productInfo.name || 'VIP 会员注册码' }}</h2>
            <p class="product-desc">{{ productInfo.description || '开通 VIP 会员，享受无限资源特权' }}</p>
          </div>
        </div>

        <div class="product-price">
          <span class="price-label">价格</span>
          <span class="price-value">
            <span class="currency">$</span>
            {{ (productInfo.price || 14.00).toFixed(2) }}
          </span>
          <span v-if="productInfo.priceCny" class="price-original">
            ≈ ¥{{ productInfo.priceCny.toFixed(2) }}
          </span>
        </div>

        <!-- 购买数量 -->
        <div class="purchase-quantity">
          <div class="quantity-label">
            <shopping-cart-outlined /> 购买数量
          </div>
          <a-input-number
              v-model:value="quantity"
              :min="1"
              :max="10"
              :disabled="loading"
              class="quantity-input"
              size="large"
          />
        </div>

        <!-- 订单金额 -->
        <div class="order-total">
          <span class="total-label">订单金额</span>
          <span class="total-value">
            <span class="currency">$</span>
            {{ ((productInfo.price || 14.00) * quantity).toFixed(2) }}
          </span>
          <span class="total-cny">
            ≈ ¥{{ ((productInfo.priceCny || 100.80) * quantity).toFixed(2) }}
          </span>
        </div>
      </div>

      <!-- 下单表单 -->
      <div class="section-card">
        <h3 class="section-title">
          <user-outlined /> 下单信息
        </h3>

        <a-form
            ref="orderFormRef"
            :model="orderForm"
            :rules="formRules"
            layout="vertical"
            size="large"
        >
          <a-form-item label="联系信息" name="contactInfo">
            <a-input
                v-model:value="orderForm.contactInfo"
                id="contactInfo-input"
                placeholder="请输入您的邮箱或手机号，用于查询订单信息"
                size="large"
            >
              <template #prefix>
                <mail-outlined />
              </template>
            </a-input>
          </a-form-item>

          <a-form-item label="支付方式（支付宝更便宜）" name="paymentMethod">
            <a-radio-group v-model:value="orderForm.paymentMethod" class="payment-group">
              <a-radio value="wxpay" class="payment-radio">
                <div class="payment-option">
                  <pay-circle-outlined class="payment-icon wechat-icon" />
                  <span>微信支付</span>
                </div>
              </a-radio>
              <a-radio value="alipay" class="payment-radio">
                <div class="payment-option">
                  <alipay-circle-outlined class="payment-icon alipay-icon" />
                  <span>支付宝</span>
                </div>
              </a-radio>
            </a-radio-group>
          </a-form-item>
        </a-form>
      </div>

      <!-- 订单创建成功提示 -->
      <div v-if="orderCreated" class="section-card order-created-card">
        <div class="order-created-header">
          <check-circle-outlined class="success-icon" />
          <span class="success-title">订单已创建</span>
        </div>
        <div class="order-created-content">
          <div class="order-id-label">订单 ID</div>
          <div class="order-id-box">
            <span class="id-value">{{ orderId }}</span>
            <a-button type="primary" size="small" @click="copyOrderId">
              <template #icon>
                <copy-outlined />
              </template>
              复制订单 ID
            </a-button>
          </div>
        </div>
      </div>

      <!-- 支付处理中状态 -->
      <div v-if="showPaymentStatus" class="section-card payment-status-card">
        <div class="payment-status-header">
          <loading-outlined :spin="true" class="loading-icon" />
          <span class="status-title">正在打开支付页面</span>
        </div>
        <div class="payment-status-content">
          <p class="status-desc">请稍等...</p>
          <div class="order-id-box">
            <span class="id-value">{{ orderId }}</span>
            <a-button type="primary" size="small" @click="copyOrderId">
              <template #icon>
                <copy-outlined />
              </template>
              复制订单 ID
            </a-button>
          </div>
        </div>
      </div>

      <!-- 支付完成确认 -->
      <div v-if="showPaymentComplete" class="section-card payment-complete-card">
        <div class="payment-complete-header">
          <check-circle-outlined class="complete-icon" />
          <span class="complete-title">请完成支付后点击</span>
        </div>
        <div class="payment-complete-content">
          <p class="complete-desc">您已在新的标签页打开支付页面，完成支付后请点击下方按钮</p>
          <div class="order-id-box">
            <span class="id-value">{{ orderId }}</span>
            <a-button type="primary" size="small" @click="copyOrderId">
              <template #icon>
                <copy-outlined />
              </template>
              复制订单 ID
            </a-button>
          </div>
        </div>
        <div class="payment-complete-actions">
          <!-- 去支付按钮：防止浏览器拦截弹窗 -->
          <a-button
              v-if="payUrl"
              type="default"
              block
              size="large"
              @click="openPayUrl"
              style="margin-bottom: 12px;"
          >
            <template #icon>
              <export-outlined />
            </template>
            去支付
          </a-button>
          <a-button
              type="primary"
              block
              size="large"
              :loading="confirmingPayment"
              @click="handleConfirmPayment"
          >
            <template #icon>
              <check-circle-outlined />
            </template>
            我已支付
          </a-button>
        </div>
      </div>

      <!-- 支付完成提示 -->
      <div v-if="showSyncWait" class="section-card sync-wait-card">
        <div class="sync-wait-header">
          <check-circle-outlined class="wait-icon" style="color: #52c41a; animation: none;" />
          <span class="wait-title" style="color: #52c41a;">支付完成，数据同步中</span>
        </div>
        <div class="sync-wait-content">
          <p class="wait-desc">由于网络延迟，支付后可能需要几分钟才能查询到订单信息</p>
          <div class="order-id-box">
            <span class="id-value">{{ orderId }}</span>
            <a-button type="primary" size="small" @click="copyOrderId">
              <template #icon>
                <copy-outlined />
              </template>
              复制订单 ID
            </a-button>
          </div>
          <p class="wait-desc" style="margin-top: 12px; color: #666;">
            复制上方订单号，使用下方查询功能查询订单
          </p>
        </div>
      </div>

      <!-- 下单按钮 -->
      <div v-if="!orderCreated" class="action-section">
        <a-button
            type="primary"
            size="large"
            block
            :loading="loading"
            class="submit-btn"
            @click="handleCreateOrder"
        >
          <template #icon>
            <pay-circle-outlined />
          </template>
          {{ loading ? '下单中...' : `立即支付 $${((productInfo.price || 14.00) * quantity).toFixed(2)} (≈ ¥${((productInfo.priceCny || 100.80) * quantity).toFixed(2)})` }}
        </a-button>
      </div>

      <!-- 订单查询区域 -->
      <div class="section-card query-section">
        <h3 class="section-title">
          <search-outlined /> 订单查询
        </h3>
        <!--        <p class="query-desc">请输入订单号或邮箱或手机号，查询您的订单信息</p>-->

        <a-form
            ref="queryFormRef"
            :model="queryForm"
            layout="vertical"
            size="large"
        >
          <!--          <a-form-item label="查询方式">-->
          <!--            <a-radio-group v-model:value="queryType" class="query-type-group">-->
          <!--              <a-radio value="email">邮箱查询</a-radio>-->
          <!--              <a-radio value="orderNo">订单号查询</a-radio>-->
          <!--            </a-radio-group>-->
          <!--          </a-form-item>-->

          <a-form-item label="查询内容">
            <a-input
                v-model:value="queryForm.value"
                id="query-input"
                placeholder="请输入订单号或邮箱或手机号"
                size="large"
                @pressEnter="handleQueryOrder"
            >
              <template #prefix>
                <search-outlined />
              </template>
            </a-input>
          </a-form-item>

          <a-button
              type="default"
              size="large"
              block
              :loading="queryLoading"
              class="query-btn"
              @click="handleQueryOrder"
          >
            <template #icon>
              <search-outlined />
            </template>
            {{ queryLoading ? '查询中...' : '查询订单' }}
          </a-button>
        </a-form>
      </div>

      <!-- 订单结果展示 -->
      <div v-if="orderList" class="section-card order-result">
        <div v-if="orderList.items && orderList.items.length > 0">
          <!-- 订单列表 -->
          <div class="order-list">
            <div
                v-for="(order, index) in orderList.items"
                :key="order.id"
                :class="['order-item', { 'selected': selectedOrder && selectedOrder.id === order.id }]"
                @click="selectOrder(order)"
            >
              <div class="order-item-header">
                <span class="order-sku-name">{{ order.skuName }}</span>
                <div :class="['status-badge', 'status-sm', getStatusClass(order.status)]">
                  <component :is="getStatusIcon(order.status)" />
                  <span>{{ getStatusText(order.status) }}</span>
                </div>
              </div>
              <div class="order-item-info">
                <span>数量：{{ order.quantity }}</span>
                <span class="price-color">${{ Number(order.price).toFixed(2) }}</span>
              </div>
              <div class="order-item-date">{{ order.date }}</div>
            </div>
          </div>

          <!-- 选中订单详情 -->
          <div v-if="selectedOrder" class="order-detail">
            <div class="detail-title">订单详情</div>
            <div class="order-info-list">
              <div class="info-item">
                <span class="info-label">订单 ID</span>
                <span class="info-value">{{ selectedOrder.id }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">商品名称</span>
                <span class="info-value">{{ selectedOrder.skuName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">购买数量</span>
                <span class="info-value">{{ selectedOrder.quantity }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">订单金额</span>
                <span class="info-value price-color">${{ Number(selectedOrder.price).toFixed(2) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">订单状态</span>
                <span class="info-value">{{ getStatusText(selectedOrder.status) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">日期</span>
                <span class="info-value">{{ selectedOrder.date }}</span>
              </div>
            </div>

            <!-- DONE 状态订单显示注册码按钮 -->
            <div v-if="selectedOrder.status === 'DONE'" class="order-actions">
              <a-button
                  type="primary"
                  block
                  :loading="loadingDetail"
                  @click="handleGetOrderDetail(selectedOrder.id)"
              >
                <template #icon>
                  <key-outlined />
                </template>
                {{ loadingDetail ? '加载中...' : '查看注册码' }}
              </a-button>
            </div>

            <!-- 注册码展示 -->
            <div v-if="voucherList && voucherList.length > 0" class="voucher-list">
              <div class="voucher-header">
                <check-circle-outlined class="voucher-icon" />
                <span class="voucher-title">注册码</span>
              </div>
              <div
                  v-for="(voucher, index) in voucherList"
                  :key="voucher.id || index"
                  class="voucher-item"
              >
                <span class="voucher-code">{{ voucher.voucherCode }}</span>
                <a-button type="primary" size="small" @click="copyVoucher(voucher.voucherCode)">
                  <template #icon>
                    <copy-outlined />
                  </template>
                  复制
                </a-button>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="empty-result">
          <a-empty description="未找到相关订单" />
        </div>
      </div>

      <!-- 微信风格提示 -->
      <div class="wechat-tip">
        <info-circle-outlined class="tip-icon" />
        <span class="tip-text">支付安全保障，资金安全可信赖</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import {
  ShopOutlined,
  GiftOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  MailOutlined,
  PayCircleOutlined,
  AlipayCircleOutlined,
  SearchOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
  CopyOutlined,
  ExportOutlined,
  KeyOutlined,
} from '@ant-design/icons-vue';
import NavBar from '../components/NavBar.vue';
import { addOrder, queryOrder, payOrder, getSiteConfig, getOrderDetail } from '../api/order';

// 路由
import { useRouter } from 'vue-router';

const router = useRouter();

// 加载状态
const loading = ref(false);
const queryLoading = ref(false);
const paying = ref(false);
const confirmingPayment = ref(false);

// 支付流程状态
const orderCreated = ref(false);
const showPaymentStatus = ref(false);
const showPaymentComplete = ref(false);
const showSyncWait = ref(false);

// 订单 ID
const orderId = ref('');
const payUrl = ref('');

// 订单详情加载状态
const loadingDetail = ref(false);

// 注册码列表
const voucherList = ref([]);

// 站点配置
const siteConfig = ref({
  siteNameEn: '',
  siteNameCn: '',
  siteUrl: '',
  minPriceUsd: 14.00,
});

// 商品信息（从站点配置获取）
const productInfo = ref({
  name: 'VIP 会员注册码',
  description: '开通 VIP 会员，享受无限资源特权',
  price: 14.00, // USD
  priceCny: 100.80, // CNY 参考金额（汇率 7.2）
});

// 购买数量
const quantity = ref(1);

// 订单表单
const orderFormRef = ref(null);
const orderForm = reactive({
  contactInfo: '',
  paymentMethod: 'wxpay', // 改为 wxpay 对应后端枚举
});

// 表单验证规则
const formRules = {
  contactInfo: [
    { required: true, message: '请输入联系信息', trigger: 'blur' },
  ],
  paymentMethod: [
    { required: true, message: '请选择支付方式', trigger: 'change' },
  ],
};

// 查询表单
const queryFormRef = ref(null);
const queryType = ref('email');
const queryForm = reactive({
  value: '',
});

// 查询结果
const orderList = ref(null);
const selectedOrder = ref(null);

// 当前站点名
const currentSiteName = ref('');

// 获取站点配置
async function fetchSiteConfig() {
  try {
    // 从当前域名提取 siteName（域名前缀）
    const hostname = window.location.hostname; // 例如：test1.web.com
    const siteName = hostname.split('.')[0]; // 提取：test1
    currentSiteName.value = siteName;

    const res = await getSiteConfig(siteName);
    if (res.code === 0 && res.data) {
      siteConfig.value = res.data;
      // 从站点配置获取会员定价（USD 为主，CNY 为参考金额）
      if (res.data.minPriceUsd) {
        productInfo.value.price = parseFloat(res.data.minPriceUsd);
        productInfo.value.priceCny = parseFloat((res.data.minPriceUsd * 7.2).toFixed(2));
      }
    }
  } catch (error) {
    console.error('获取站点配置失败', error);
  }
}

// 创建订单
async function handleCreateOrder() {
  try {
    await orderFormRef.value.validate();

    loading.value = true;

    const orderData = {
      quantity: quantity.value,
      contactInfo: orderForm.contactInfo,
      siteName: currentSiteName.value,
    };

    const res = await addOrder(orderData);

    if (res.code === 0 && res.data) {
      // res.data 直接就是 orderId 字符串，如："69c2adc4d75dd5c49ae4e0ce"
      orderId.value = res.data;

      // 拿到 orderId 后，立即调用 /front/order/pay 接口
      await callPayInterface(orderId.value);
    }
  } catch (error) {
    console.error('创建订单失败', error);
    loading.value = false;
    if (error.response?.data?.msg) {
      message.error(error.response.data.msg);
    } else {
      message.error('创建订单失败，请重试');
    }
  }
}

// 调用支付接口
async function callPayInterface(id) {
  try {
    paying.value = true;

    const payData = {
      id: id,
      method: orderForm.paymentMethod,
    };

    const res = await payOrder(payData);

    if (res.code === 0 && res.data) {
      // 获取支付 URL
      payUrl.value = res.data.payUrl;

      // 显示订单 ID 和支付状态
      orderCreated.value = true;
      loading.value = false;

      // 显示"我已支付"按钮
      showPaymentComplete.value = true;

      // 先尝试直接打开支付页面（可能在某些浏览器仍会被拦截）
      // 用户也可以使用页面上的"去支付"按钮
      if (payUrl.value) {
        const newWindow = window.open(payUrl.value, '_blank');
        if (newWindow) {
          message.success('已打开支付页面，请在新的标签页中完成支付');
        } else {
          message.warning('支付页面被浏览器拦截，请点击下方"去支付"按钮');
        }
      }
    }
  } catch (error) {
    console.error('调用支付接口失败', error);
    loading.value = false;
    if (error.response?.data?.msg) {
      message.error(error.response.data.msg);
    } else {
      message.error('调用支付接口失败，请重试');
    }
  } finally {
    paying.value = false;
  }
}

// 打开支付 URL
function openPayUrl() {
  if (payUrl.value) {
    window.open(payUrl.value, '_blank');
    showPaymentStatus.value = false;
    message.success('已打开支付页面，请在新的标签页中完成支付');
  }
}

// 用户确认已完成支付
async function handleConfirmPayment() {
  confirmingPayment.value = true;
  showPaymentComplete.value = false;
  showSyncWait.value = true;
  confirmingPayment.value = false;
}

// 复制订单 ID
function copyOrderId() {
  if (!orderId.value) {
    message.warning('订单 ID 为空');
    return;
  }
  // 使用备用方案复制文本
  const input = document.createElement('input');
  input.value = orderId.value;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    message.success('订单 ID 已复制');
  } catch (err) {
    message.error('复制失败，请手动复制');
  }
  document.body.removeChild(input);
}

// 复制注册码
function copyVoucher(code) {
  if (!code) {
    message.warning('注册码为空');
    return;
  }
  const input = document.createElement('input');
  input.value = code;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    message.success('注册码已复制');
  } catch (err) {
    message.error('复制失败，请手动复制');
  }
  document.body.removeChild(input);
}

// 获取订单详情（注册码）
async function handleGetOrderDetail(orderIdParam) {
  try {
    loadingDetail.value = true;
    voucherList.value = [];

    const res = await getOrderDetail(orderIdParam);

    if (res.code === 0 && res.data) {
      voucherList.value = res.data;
      if (res.data && res.data.length > 0) {
        message.success(`获取成功，找到 ${res.data.length} 个注册码`);
      } else {
        message.warning('未找到注册码');
      }
    }
  } catch (error) {
    console.error('获取订单详情失败', error);
    if (error.response?.data?.msg) {
      message.error(error.response.data.msg);
    } else {
      message.error('获取订单详情失败，请重试');
    }
  } finally {
    loadingDetail.value = false;
  }
}

// 查询订单
async function handleQueryOrder() {
  if (!queryForm.value) {
    message.warning('请输入查询内容');
    return;
  }

  try {
    queryLoading.value = true;
    orderList.value = null;
    selectedOrder.value = null;
    voucherList.value = [];

    const params = {query: queryForm.value};

    const res = await queryOrder(params);

    if (res.code === 0 && res.data) {
      orderList.value = res.data;
      if (res.data.items && res.data.items.length > 0) {
        message.success(`查询成功，找到 ${res.data.items.length} 个订单`);
      } else {
        message.warning('未找到相关订单');
      }
    }
  } catch (error) {
    console.error('查询订单失败', error);
    if (error.response?.data?.msg) {
      message.error(error.response.data.msg);
    }
  } finally {
    queryLoading.value = false;
  }
}

// 选择订单查看详情
function selectOrder(order) {
  selectedOrder.value = order;
  voucherList.value = [];
}

// 支付订单
async function handlePayOrder(orderNo) {
  try {
    const res = await payOrder(orderNo, orderForm.paymentMethod);

    if (res.code === 0) {
      message.success('支付成功');
      // 重新查询订单
      handleQueryOrder();
    }
  } catch (error) {
    console.error('支付失败', error);
    if (error.response?.data?.msg) {
      message.error(error.response.data.msg);
    }
  }
}

// 获取状态样式
function getStatusClass(status) {
  const statusMap = {
    NEW: 'status-new',
    DONE: 'status-done',
    EXPIRED: 'status-expired',
    REFUND: 'status-refund',
  };
  return statusMap[status] || '';
}

// 获取状态图标
function getStatusIcon(status) {
  const iconMap = {
    NEW: ClockCircleOutlined,
    DONE: CheckCircleOutlined,
    EXPIRED: CloseCircleOutlined,
    REFUND: CloseCircleOutlined,
  };
  return iconMap[status] || InfoCircleOutlined;
}

// 获取状态文本
function getStatusText(status) {
  const textMap = {
    NEW: '新订单',
    DONE: '已支付',
    PAYING: '待支付',
    EXPIRED: '过期未支付',
    REFUND: '已退款',
  };
  return textMap[status] || '未知状态';
}

// 初始化
onMounted(() => {
  fetchSiteConfig();
});
</script>

<style scoped>
/* 页面整体布局 */
.order-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40px;
}

.order-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px 16px;
}

/* 页面头部 */
.page-header {
  text-align: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.page-subtitle {
  font-size: 14px;
  color: #888;
  margin: 0;
}

/* 卡片样式 */
.section-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #07c160 0%, #34b67a 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
}

.header-info {
  flex: 1;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.product-desc {
  font-size: 13px;
  color: #888;
  margin: 0;
}

/* 价格样式 */
.product-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.price-label {
  font-size: 14px;
  color: #666;
}

.price-value {
  font-size: 28px;
  font-weight: 700;
  color: #ff4d4f;
}

.currency {
  font-size: 16px;
  margin-right: 2px;
}

.price-original {
  font-size: 14px;
  color: #999;
  margin-left: 8px;
}

.price-cny {
  font-size: 14px;
  color: #999;
  margin-left: 8px;
}

/* 购买数量 */
.purchase-quantity {
  margin-bottom: 16px;
}

.quantity-label {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.quantity-input {
  width: 100%;
}

/* 订单金额 */
.order-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-label {
  font-size: 14px;
  color: #666;
}

.total-value {
  font-size: 24px;
  font-weight: 700;
  color: #ff4d4f;
}

.total-cny {
  font-size: 14px;
  color: #999;
  margin-left: 12px;
}

/* 区域标题 */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 支付方式 */
.payment-group {
  width: 100%;
}

.payment-radio {
  display: block;
  margin-bottom: 12px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  transition: all 0.3s;
}

.payment-radio:checked + .payment-option,
.payment-option:has(+ .ant-radio-input:checked) {
  border-color: #07c160;
  background: #f6ffed;
}

.payment-icon {
  font-size: 24px;
}

.wechat-icon {
  color: #07c160;
}

.alipay-icon {
  color: #1677ff;
}

/* 下单按钮 */
.action-section {
  margin-bottom: 16px;
}

.submit-btn {
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #07c160 0%, #34b67a 100%);
  border: none;
  border-radius: 25px;
}

.submit-btn:hover {
  background: linear-gradient(135deg, #06ad58 0%, #2fa36e 100%);
}

/* 查询区域 */
.query-section {
  background: #fafafa;
}

.query-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 16px;
}

.query-type-group {
  margin-bottom: 16px;
}

.query-btn {
  height: 44px;
  border-radius: 22px;
}

/* 订单结果 */
.order-result {
  border: 1px solid #e8e8e8;
}

.result-header {
  text-align: center;
  margin-bottom: 20px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.status-badge.status-sm {
  padding: 4px 12px;
  font-size: 12px;
}

.status-completed,
.status-new {
  background: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-pending,
.status-done {
  background: #e6f7ff;
  color: #1677ff;
  border: 1px solid #91d5ff;
}

.status-refunded,
.status-refund {
  background: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.status-expired {
  background: #f5f5f5;
  color: #888;
  border: 1px solid #d9d9d9;
}

/* 订单列表 */
.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.order-item {
  padding: 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.order-item:hover {
  border-color: #1677ff;
  background: #f0f5ff;
}

.order-item.selected {
  border-color: #1677ff;
  background: #f0f5ff;
  box-shadow: 0 2px 8px rgba(22, 119, 255, 0.2);
}

.order-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.order-sku-name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
}

.order-item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.order-item-date {
  font-size: 13px;
  color: #999;
}

/* 订单详情 */
.order-detail {
  border-top: 1px solid #e8e8e8;
  padding-top: 20px;
}

.detail-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 16px;
}

.empty-result {
  padding: 40px 0;
  text-align: center;
}

.order-info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 14px;
  color: #666;
}

.info-value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.price-color {
  color: #ff4d4f;
  font-weight: 600;
}

/* 微信风格提示 */
.wechat-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  background: #f6ffed;
  border-radius: 8px;
  color: #52c41a;
  font-size: 13px;
}

.tip-icon {
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .order-container {
    padding: 16px 12px;
  }

  .page-title {
    font-size: 20px;
  }

  .price-value {
    font-size: 24px;
  }

  .section-card {
    padding: 16px;
  }
}

/* 订单创建成功卡片 */
.order-created-card {
  border: 2px solid #52c41a;
  background: #f6ffed;
}

.order-created-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 20px;
}

.success-icon {
  font-size: 32px;
  color: #52c41a;
}

.success-title {
  font-size: 18px;
  font-weight: 600;
  color: #52c41a;
}

.order-created-content {
  text-align: center;
  margin-bottom: 20px;
}

.order-id-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.order-created-actions {
  margin-top: 16px;
}

/* 支付状态卡片 */
.payment-status-card {
  border: 2px solid #1677ff;
  background: #e6f7ff;
}

.payment-status-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.loading-icon {
  font-size: 24px;
  color: #1677ff;
}

.status-title {
  font-size: 16px;
  font-weight: 600;
  color: #1677ff;
}

.payment-status-content {
  text-align: center;
}

.status-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

/* 支付完成确认卡片 */
.payment-complete-card {
  border: 2px solid #52c41a;
  background: #f6ffed;
}

.payment-complete-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.complete-icon {
  font-size: 28px;
  color: #52c41a;
}

.complete-title {
  font-size: 16px;
  font-weight: 600;
  color: #52c41a;
}

.payment-complete-content {
  text-align: center;
  margin-bottom: 16px;
}

.complete-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.payment-complete-actions {
  margin-top: 16px;
}

/* 同步等待卡片 */
.sync-wait-card {
  border: 2px solid #52c41a;
  background: #f6ffed;
}

.sync-wait-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.wait-icon {
  font-size: 24px;
}

.wait-title {
  font-size: 16px;
  font-weight: 600;
}

.sync-wait-content {
  text-align: center;
}

.wait-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.order-id-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: #fff;
  border-radius: 8px;
  margin-top: 12px;
}

.id-label {
  font-size: 14px;
  color: #666;
}

.id-value {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

/* 订单 ID 盒子 */
.order-id-box {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  margin-top: 12px;
}

.order-id-box .id-value {
  font-size: 18px;
  font-weight: 700;
  color: #1677ff;
}

/* 打开支付按钮 */
.open-pay-btn {
  height: 50px;
  font-size: 16px;
  border-radius: 25px;
}

/* 注册码列表 */
.voucher-list {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e8e8e8;
}

.voucher-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.voucher-icon {
  font-size: 24px;
  color: #52c41a;
}

.voucher-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.voucher-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
  border: 1px solid #e8e8e8;
}

.voucher-code {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  font-family: monospace;
  letter-spacing: 1px;
}

.voucher-item .ant-btn {
  flex-shrink: 0;
}
</style>
