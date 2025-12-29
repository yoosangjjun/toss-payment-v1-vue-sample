<template>
  <div class="panel">
    <h2>결제 실패</h2>

    <div class="grid grid-3 mt-16">
      <div>
        <label>orderId</label>
        <div class="code">{{ orderId }}</div>
      </div>
      <div>
        <label>errorCode</label>
        <div class="code">{{ errorCode }}</div>
      </div>
      <div>
        <label>errorMessage</label>
        <div class="code">{{ errorMessage }}</div>
      </div>
    </div>

    <div class="mt-24">
      <button class="btn btn-block" @click="$router.push('/checkout')">다시 시도</button>
    </div>
  </div>
</template>

<script setup>
const sp = new URLSearchParams(location.search)
const orderId = sp.get('orderId')
const errorCode = sp.get('code') || sp.get('errorCode')
const errorMessage = sp.get('message') || sp.get('errorMessage')
</script>

