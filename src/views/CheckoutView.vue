<template>
  <div class="panel">
    <h2>Checkout</h2>

    <div class="row mt-16">
      <div class="col">
        <h3>Order Summary</h3>
        <div class="mt-12">
          <img :src="imageUrl" alt="상품 이미지" class="product-image" />
        </div>
        <div class="grid grid-2 mt-16">
          <div>
            <label>주문번호</label>
            <div class="code">{{ orderId }}</div>
          </div>
          <div>
            <label>상품명</label>
            <input v-model="orderName" placeholder="예) 클래식 후드 티셔츠" />
          </div>
          <div>
            <label>결제 금액 (KRW)</label>
            <input v-model.number="amount" type="number" min="100" step="100" />
          </div>
        </div>

        <h3 class="mt-24">Buyer</h3>
        <div class="grid grid-2 mt-16">
          <div>
            <label>이름</label>
            <input v-model="buyer.name" placeholder="홍길동" />
          </div>
          <div>
            <label>이메일</label>
            <input v-model="buyer.email" placeholder="test@example.com" />
          </div>
        </div>

        <button class="btn btn-block mt-24" :disabled="loading" @click="openPayment">
          {{ loading ? "요청 중..." : "결제하기" }}
        </button>

        <div v-if="clientKeyMissing" class="mt-16 muted">
          환경변수 VITE_TOSS_CLIENT_KEY를 설정해 주세요.
        </div>
        <div v-if="error && !showPayment" class="mt-16" style="color: var(--c-danger)">
          {{ error }}
        </div>
      </div>
    </div>

    <!-- Payment Modal -->
    <div v-if="showPayment" class="modal-overlay" @click.self="closePayment">
      <div class="modal">
        <h3>결제</h3>
        <div id="payment-method" class="mt-16"></div>
        <div id="agreement" class="mt-16"></div>
        <div class="mt-24 btn-group">
          <button class="btn btn-block" :disabled="!ready || loading" @click="pay">
            {{ loading ? "요청 중..." : "결제 진행" }}
          </button>
          <button class="btn btn-secondary btn-block" @click="closePayment">취소</button>
        </div>
        <div v-if="error" class="mt-16" style="color: var(--c-danger)">
          {{ error }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import { getOrCreateCustomerKey } from "../utils/customerKey";

const amount = ref(49000);
const orderName = ref("클래식 후드 티셔츠");
const orderId = ref(`ORDER-${Date.now()}`);
// 로컬 자산 이미지 사용 (public/images)
const imageUrl = ref("/images/2resxa2resxa2res.png");

const buyer = ref({ name: "홍길동", email: "test@example.com" });

const ready = ref(false);
const loading = ref(false);
const error = ref("");
const clientKeyMissing = ref(false);
const showPayment = ref(false);

let paymentWidget = null;
let paymentMethodsWidget = null;

async function ensureWidgetRendered() {
  const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY;
  if (!clientKey) {
    clientKeyMissing.value = true;
    return false;
  }
  if (!window.PaymentWidget) {
    error.value = "Toss Payment Widget SDK 로드에 실패했습니다. 네트워크를 확인해 주세요.";
    return false;
  }
  try {
    if (!paymentWidget) {
      const customerKey = getOrCreateCustomerKey();
      paymentWidget = window.PaymentWidget(clientKey, customerKey);
    }
    // Ensure containers exist in DOM (modal just opened)
    await nextTick();
    paymentMethodsWidget = await paymentWidget.renderPaymentMethods(
      "#payment-method",
      { value: amount.value, currency: "KRW" },
      { variantKey: "DEFAULT" }
    );
    await paymentWidget.renderAgreement("#agreement");
    ready.value = true;
    return true;
  } catch (e) {
    console.error(e);
    error.value = "결제 위젯 초기화 중 오류가 발생했습니다.";
    return false;
  }
}

async function openPayment() {
  error.value = "";
  showPayment.value = true;
  await ensureWidgetRendered();
}

function closePayment() {
  showPayment.value = false;
}

watch(amount, async (v) => {
  if (!paymentWidget) return;
  try {
    // Prefer updating amount via payment methods widget if available
    if (paymentMethodsWidget?.updateAmount) {
      await paymentMethodsWidget.updateAmount({
        value: Number(v) || 0,
        currency: "KRW",
      });
    } else {
      // Fallback: re-render payment methods with new amount
      paymentMethodsWidget = await paymentWidget.renderPaymentMethods(
        "#payment-method",
        { value: Number(v) || 0, currency: "KRW" },
        { variantKey: "DEFAULT" }
      );
    }
  } catch (e) {
    console.error(e);
  }
});

async function pay() {
  if (!paymentWidget) return;
  loading.value = true;
  error.value = "";

  try {
    const origin = window.location.origin;
    await paymentWidget.requestPayment({
      orderId: orderId.value,
      orderName: orderName.value,
      successUrl: `${origin}/success`,
      failUrl: `${origin}/fail`,
      customerName: buyer.value.name,
      customerEmail: buyer.value.email,
    });
  } catch (e) {
    // requestPayment throws only for immediate validation errors
    console.error(e);
    error.value = e?.message || "결제 요청에 실패했습니다.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.product-image {
  width: 100%;
  max-width: 440px;
  border-radius: 8px;
  object-fit: cover;
  aspect-ratio: 4 / 3;
  background: var(--c-muted-2, #f2f4f6);
  display: block;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}
.modal {
  background: #ffffff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  width: 100%;
  max-width: 520px;
  padding: 20px;
}
.btn-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  width: 100%;
}
</style>
