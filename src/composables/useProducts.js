import { ref, computed } from 'vue'
import { loadProducts, saveProducts, generateId } from '../utils/storage'

const products = ref(loadProducts())

function persist() {
  saveProducts(products.value)
}

export function useProducts() {
  const onShelfProducts = computed(() =>
    products.value.filter((p) => p.status === 'on_shelf')
  )

  const offShelfProducts = computed(() =>
    products.value.filter((p) => p.status === 'off_shelf')
  )

  function getProductById(id) {
    return products.value.find((p) => p.id === id)
  }

  function addProduct(data) {
    const now = Date.now()
    const product = {
      id: generateId(),
      name: data.name,
      price: data.price,
      stock: data.stock,
      category: data.category,
      images: data.images || [],
      specs: data.specs || [],
      description: data.description || '',
      status: 'on_shelf',
      createdAt: now,
      updatedAt: now,
    }
    products.value.unshift(product)
    persist()
    return product
  }

  function updateProduct(id, data) {
    const index = products.value.findIndex((p) => p.id === id)
    if (index === -1) return null

    products.value[index] = {
      ...products.value[index],
      ...data,
      updatedAt: Date.now(),
    }
    persist()
    return products.value[index]
  }

  function offShelfProduct(id) {
    return updateProduct(id, { status: 'off_shelf' })
  }

  function onShelfProduct(id) {
    return updateProduct(id, { status: 'on_shelf' })
  }

  function deleteProduct(id) {
    const index = products.value.findIndex((p) => p.id === id)
    if (index === -1) return false
    products.value.splice(index, 1)
    persist()
    return true
  }

  return {
    products,
    onShelfProducts,
    offShelfProducts,
    getProductById,
    addProduct,
    updateProduct,
    offShelfProduct,
    onShelfProduct,
    deleteProduct,
  }
}
