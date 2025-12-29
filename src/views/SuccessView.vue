<template>
  <div class="panel">
    <h2>결제 성공</h2>

    <div class="grid grid-3 mt-16">
      <div>
        <label>paymentKey</label>
        <div class="code">{{ paymentKey }}</div>
      </div>
      <div>
        <label>orderId</label>
        <div class="code">{{ orderId }}</div>
      </div>
      <div>
        <label>amount</label>
        <div class="code">{{ amount }}</div>
      </div>
    </div>

    <div class="mt-24">
      <button class="btn btn-secondary" @click="$router.push('/checkout')">계속 쇼핑</button>
    </div>

    <div class="mt-24">
      <h3>서버 승인 결과</h3>
      <div v-if="loading" class="muted mt-16">승인 확인 중...</div>
      <div v-else-if="confirmError" style="color: var(--c-danger)" class="mt-16">{{ confirmError }}</div>
      <pre v-else class="code mt-16">{{ prettyJson(confirmed) }}</pre>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const sp = new URLSearchParams(location.search)
const paymentKey = sp.get('paymentKey')
const orderId = sp.get('orderId')
const amount = Number(sp.get('amount') || '0')

const loading = ref(false)
const confirmError = ref('')
const confirmed = ref(null)

function prettyJson(v) {
  try { return JSON.stringify(v, null, 2) } catch { return String(v) }
}

onMounted(async () => {
  // If you don’t want to call backend here, you can skip this block.
  // Assuming Java backend exposes POST /api/payments/confirm
  const base = import.meta.env.VITE_API_BASE || '/api'
  loading.value = true
  confirmError.value = ''
  try {
    const res = await fetch(`${base}/payments/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    confirmed.value = await res.json()
  } catch (e) {
    console.error(e)
    confirmError.value = '서버 승인 API 호출에 실패했습니다.'
  } finally {
    loading.value = false
  }
})
</script>

