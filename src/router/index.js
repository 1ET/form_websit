import { createRouter, createWebHistory } from 'vue-router'
import ProductList from '../views/ProductList.vue'
import ProductForm from '../views/ProductForm.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/products' },
    { path: '/products', name: 'products', component: ProductList },
    { path: '/products/new', name: 'product-new', component: ProductForm },
    { path: '/products/:id/edit', name: 'product-edit', component: ProductForm },
  ],
})

export default router
