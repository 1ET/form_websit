<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">🛒</span>
        <span class="logo-text">电商后台</span>
      </div>
      <nav class="nav">
        <RouterLink to="/products/new" class="nav-item">
          <span class="nav-icon">➕</span>
          上架商品
        </RouterLink>
        <RouterLink to="/products" class="nav-item">
          <span class="nav-icon">📦</span>
          商品列表
        </RouterLink>
      </nav>
    </aside>
    <main class="main">
      <RouterView />
    </main>
  </div>
</template>
