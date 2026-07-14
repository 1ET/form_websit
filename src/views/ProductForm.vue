<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProducts } from '../composables/useProducts'

const route = useRoute()
const router = useRouter()
const { getProductById, addProduct, updateProduct } = useProducts()

const isEdit = computed(() => !!route.params.id)
const pageTitle = computed(() => (isEdit.value ? '编辑商品' : '上架商品'))
const pageDesc = computed(() =>
  isEdit.value ? '修改商品信息并保存' : '填写商品信息，提交后上架销售'
)

const form = ref({
  name: '',
  price: '',
  stock: '',
  category: '',
  images: [],
  specs: [{ key: '', value: '' }],
  description: '',
})

const errors = ref({})
const toast = ref('')
let toastTimer = null

onMounted(() => {
  if (isEdit.value) {
    const product = getProductById(route.params.id)
    if (!product) {
      router.replace('/products')
      return
    }
    form.value = {
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      images: [...product.images],
      specs: product.specs.length
        ? product.specs.map((s) => ({ ...s }))
        : [{ key: '', value: '' }],
      description: product.description,
    }
  }
})

function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2500)
}

function validate() {
  const e = {}
  if (!form.value.name.trim()) e.name = '请输入商品名称'
  if (!form.value.price || Number(form.value.price) <= 0) e.price = '请输入有效价格'
  if (form.value.stock === '' || Number(form.value.stock) < 0) e.stock = '请输入有效库存'
  if (!form.value.category.trim()) e.category = '请选择或输入分类'
  errors.value = e
  return Object.keys(e).length === 0
}

function handleImageUpload(event) {
  const files = Array.from(event.target.files || [])
  files.forEach((file) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.images.push(e.target.result)
    }
    reader.readAsDataURL(file)
  })
  event.target.value = ''
}

function removeImage(index) {
  form.value.images.splice(index, 1)
}

function addSpec() {
  form.value.specs.push({ key: '', value: '' })
}

function removeSpec(index) {
  if (form.value.specs.length <= 1) {
    form.value.specs[0] = { key: '', value: '' }
    return
  }
  form.value.specs.splice(index, 1)
}

function buildPayload() {
  return {
    name: form.value.name.trim(),
    price: Number(form.value.price),
    stock: Number(form.value.stock),
    category: form.value.category.trim(),
    images: form.value.images,
    specs: form.value.specs.filter((s) => s.key.trim() && s.value.trim()),
    description: form.value.description.trim(),
  }
}

function handleSubmit() {
  if (!validate()) return

  const payload = buildPayload()

  if (isEdit.value) {
    updateProduct(route.params.id, payload)
    showToast('商品已更新')
  } else {
    addProduct(payload)
    showToast('商品上架成功')
  }

  setTimeout(() => router.push('/products'), 800)
}

function handleCancel() {
  router.push('/products')
}
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title">{{ pageTitle }}</h1>
      <p class="page-desc">{{ pageDesc }}</p>
    </div>

    <div class="card">
      <form @submit.prevent="handleSubmit">
        <!-- 基本信息 -->
        <div class="form-section">
          <h3 class="form-section-title">基本信息</h3>
          <div class="form-grid">
            <div class="form-group full-width">
              <label class="form-label">
                商品名称<span class="required">*</span>
              </label>
              <input
                v-model="form.name"
                class="form-input"
                placeholder="请输入商品名称"
              />
              <span v-if="errors.name" class="error-msg">{{ errors.name }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">
                售价（元）<span class="required">*</span>
              </label>
              <input
                v-model="form.price"
                type="number"
                step="0.01"
                min="0"
                class="form-input"
                placeholder="0.00"
              />
              <span v-if="errors.price" class="error-msg">{{ errors.price }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">
                库存<span class="required">*</span>
              </label>
              <input
                v-model="form.stock"
                type="number"
                min="0"
                class="form-input"
                placeholder="0"
              />
              <span v-if="errors.stock" class="error-msg">{{ errors.stock }}</span>
            </div>

            <div class="form-group">
              <label class="form-label">
                分类<span class="required">*</span>
              </label>
              <select v-model="form.category" class="form-select">
                <option value="" disabled>请选择分类</option>
                <option value="数码电子">数码电子</option>
                <option value="服装鞋包">服装鞋包</option>
                <option value="家居生活">家居生活</option>
                <option value="美妆护肤">美妆护肤</option>
                <option value="食品生鲜">食品生鲜</option>
                <option value="其他">其他</option>
              </select>
              <span v-if="errors.category" class="error-msg">{{ errors.category }}</span>
            </div>
          </div>
        </div>

        <!-- 商品图片 -->
        <div class="form-section">
          <h3 class="form-section-title">商品图片</h3>
          <label class="image-upload-area">
            <input type="file" accept="image/*" multiple @change="handleImageUpload" />
            <div>📷 点击上传图片</div>
            <p class="form-hint" style="margin-top: 8px">支持 JPG、PNG，可多选，图片存储在本地</p>
          </label>

          <div v-if="form.images.length" class="image-preview-grid">
            <div
              v-for="(img, index) in form.images"
              :key="index"
              class="image-preview-item"
            >
              <img :src="img" :alt="`商品图片 ${index + 1}`" />
              <button
                type="button"
                class="image-remove-btn"
                @click="removeImage(index)"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <!-- 规格参数 -->
        <div class="form-section">
          <h3 class="form-section-title">规格参数</h3>
          <div class="spec-list">
            <div v-for="(spec, index) in form.specs" :key="index" class="spec-row">
              <input
                v-model="spec.key"
                class="form-input"
                placeholder="规格名，如：颜色"
              />
              <input
                v-model="spec.value"
                class="form-input"
                placeholder="规格值，如：黑色"
              />
              <button type="button" class="btn btn-secondary btn-sm" @click="removeSpec(index)">
                删除
              </button>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            style="margin-top: 12px"
            @click="addSpec"
          >
            + 添加规格
          </button>
        </div>

        <!-- 商品描述 -->
        <div class="form-section">
          <h3 class="form-section-title">商品描述</h3>
          <div class="form-group">
            <textarea
              v-model="form.description"
              class="form-textarea"
              placeholder="请输入商品详细描述，包括功能特点、使用说明等..."
              rows="6"
            />
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            {{ isEdit ? '保存修改' : '立即上架' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="handleCancel">
            取消
          </button>
        </div>
      </form>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>
