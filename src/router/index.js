import { createRouter, createWebHistory } from 'vue-router'

const CheckoutView = () => import('../views/CheckoutView.vue')
const SuccessView = () => import('../views/SuccessView.vue')
const FailView = () => import('../views/FailView.vue')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/checkout' },
    { path: '/checkout', component: CheckoutView },
    { path: '/success', component: SuccessView },
    { path: '/fail', component: FailView },
  ],
})

export default router

