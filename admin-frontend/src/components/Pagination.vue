<template>
  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :page-sizes="pageSizes"
    :total="total"
    layout="total, sizes, prev, pager, next, jumper"
    background
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 当前页码 */
  current: { type: Number, default: 1 },
  /** 每页条数 */
  size: { type: Number, default: 10 },
  /** 总条数 */
  total: { type: Number, default: 0 },
  /** 可选每页条数 */
  pageSizes: { type: Array, default: () => [10, 20, 50, 100] }
})

const emit = defineEmits(['update:current', 'update:size', 'change'])

const currentPage = computed({
  get: () => props.current,
  set: (val) => emit('update:current', val)
})

const pageSize = computed({
  get: () => props.size,
  set: (val) => emit('update:size', val)
})

/**
 * 每页条数变化
 */
function handleSizeChange(val) {
  emit('update:size', val)
  emit('update:current', 1)
  emit('change', { page: 1, size: val })
}

/**
 * 页码变化
 */
function handleCurrentChange(val) {
  emit('update:current', val)
  emit('change', { page: val, size: props.size })
}
</script>

<style scoped>
.el-pagination {
  padding: 8px 0;
}
</style>
