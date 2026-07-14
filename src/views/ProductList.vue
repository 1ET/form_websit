<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useProducts } from '../composables/useProducts'

const router = useRouter()
const {
  onShelfProducts,
  offShelfProducts,
  offShelfProduct,
  onShelfProduct,
  deleteProduct,
} = useProducts()

const activeTab = ref('on_shelf')
const toast = ref('')
const confirmDialog = ref(null)
let toastTimer = null

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2500)
}

function formatPrice(price) {
  return Number(price).toFixed(2)
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function editProduct(id) {
  router.push(`/products/${id}/edit`)
}

function handleOffShelf(id) {
  offShelfProduct(id)
  showToast('商品已下架')
}

function handleOnShelf(id) {
  onShelfProduct(id)
  showToast('商品已重新上架')
}

function askDelete(product) {
  confirmDialog.value = {
    id: product.id,
    name: product.name,
  }
}

function confirmDelete() {
  if (confirmDialog.value) {
    deleteProduct(confirmDialog.value.id)
    showToast('商品已删除')
    confirmDialog.value = null
  }
}

function cancelDelete() {
  confirmDialog.value = null
}

const currentList = () =>
  activeTab.value === 'on_shelf' ? onShelfProducts.value : offShelfProducts.value
</script>

<template>
  <div>
    <div class="page-header" style="display: flex; align-items: flex-start; justify-content: space-between">
      <div>
        <h1 class="page-title">商品列表</h1>
        <p class="page-desc">管理已上架和已下架的商品</p>
      </div>
      <RouterLink to="/products/new" class="btn btn-primary">+ 上架新商品</RouterLink>
    </div>

    <div class="tabs">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'on_shelf' }"
        @click="activeTab = 'on_shelf'"
      >
        已上架 ({{ onShelfProducts.length }})
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'off_shelf' }"
        @click="activeTab = 'off_shelf'"
      >
        已下架 ({{ offShelfProducts.length }})
      </button>
    </div>

    <div v-if="currentList().length === 0" class="card empty-state">
      <div class="empty-state-icon">📭</div>
      <p class="empty-state-title">
        {{ activeTab === 'on_shelf' ? '暂无已上架商品' : '暂无已下架商品' }}
      </p>
      <p v-if="activeTab === 'on_shelf'">
        点击右上角「上架新商品」开始添加
      </p>
    </div>

    <div v-else class="product-grid">
      <div v-for="product in currentList()" :key="product.id" class="product-card">
        <div class="product-card-image">
          <img
            v-if="product.images.length"
            :src="product.images[0]"
            :alt="product.name"
          />
          <div v-else class="product-card-no-image">🖼️</div>
        </div>

        <div class="product-card-body">
          <span class="product-category">{{ product.category }}</span>
          <h3 class="product-card-name" :title="product.name">{{ product.name }}</h3>

          <div class="product-card-meta">
            <span class="product-price">
              <small>¥</small>{{ formatPrice(product.price) }}
            </span>
            <span class="product-stock">库存 {{ product.stock }}</span>
          </div>

          <span
            class="status-badge"
            :class="product.status === 'on_shelf' ? 'on-shelf' : 'off-shelf'"
          >
            {{ product.status === 'on_shelf' ? '已上架' : '已下架' }}
          </span>

          <p
            v-if="product.specs.length"
            class="form-hint"
            style="margin-top: 8px"
          >
            {{ product.specs.map((s) => `${s.key}: ${s.value}`).join(' · ') }}
          </p>

          <p class="form-hint" style="margin-top: 4px">
            更新于 {{ formatDate(product.updatedAt) }}
          </p>

          <div class="product-card-actions">
            <button class="btn btn-secondary btn-sm" @click="editProduct(product.id)">
              编辑
            </button>
            <button
              v-if="product.status === 'on_shelf'"
              class="btn btn-danger btn-sm"
              @click="handleOffShelf(product.id)"
            >
              下架
            </button>
            <button
              v-else
              class="btn btn-success btn-sm"
              @click="handleOnShelf(product.id)"
            >
              重新上架
            </button>
            <button class="btn btn-danger btn-sm" @click="askDelete(product)">
              删除
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <div
      v-if="confirmDialog"
      style="
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999;
      "
      @click.self="cancelDelete"
    >
      <div class="card" style="max-width: 400px; width: 90%">
        <h3 style="margin-bottom: 8px">确认删除</h3>
        <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 20px">
          确定要删除「{{ confirmDialog.name }}」吗？此操作不可恢复。
        </p>
        <div class="form-actions">
          <button class="btn btn-danger" @click="confirmDelete">确认删除</button>
          <button class="btn btn-secondary" @click="cancelDelete">取消</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>
