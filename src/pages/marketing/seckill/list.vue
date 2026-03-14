<template>
  <div class="p-4">
    <el-card shadow="never" class="border-0">
      <!-- 搜索和操作栏 -->
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-4">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入活动名称或商品名称"
            size="small"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch(searchKeyword)"
          >
            <template #append>
              <el-button @click="handleSearch(searchKeyword)">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
          <el-select 
            v-model="queryParams.status" 
            placeholder="活动状态" 
            size="small" 
            clearable
            style="width: 120px"
            @change="handleStatusChange"
          >
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
            <el-option label="已取消" :value="3" />
          </el-select>
        </div>
        <div class="flex items-center gap-2">
          <el-button type="primary" size="small" @click="handleCreate">
            <el-icon class="mr-1"><Plus /></el-icon>新增活动
          </el-button>
          <el-button type="warning" size="small" @click="getData">
            <el-icon class="mr-1"><Refresh /></el-icon>刷新
          </el-button>
        </div>
      </div>

      <!-- 活动表格 -->
      <el-table :data="tableData" border stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column prop="title" label="活动标题" min-width="180" show-overflow-tooltip />
        <el-table-column label="商品信息" min-width="200">
          <template #default="scope">
            <div class="flex items-center gap-2">
              <el-image 
                :src="scope.row.goodsImage" 
                style="width: 50px; height: 50px; border-radius: 4px;"
                fit="cover"
              />
              <div class="flex flex-col">
                <span class="text-sm">{{ scope.row.goodsName }}</span>
                <span class="text-xs text-gray-400">ID: {{ scope.row.goodsId }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="150" align="center">
          <template #default="scope">
            <div class="flex flex-col">
              <span class="text-xs text-gray-400 line-through">¥{{ scope.row.originalPrice }}</span>
              <span class="text-red-500 font-bold">¥{{ scope.row.seckillPrice }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="库存" width="120" align="center">
          <template #default="scope">
            <div class="flex flex-col">
              <span>总库存: {{ scope.row.stock }}</span>
              <span class="text-green-500">已售: {{ scope.row.sold }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="活动时间" min-width="200">
          <template #default="scope">
            <div class="flex flex-col text-xs">
              <span>开始: {{ formatDateTime(scope.row.startTime) }}</span>
              <span>结束: {{ formatDateTime(scope.row.endTime) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ scope.row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="limitPerUser" label="限购" width="80" align="center">
          <template #default="scope">
            {{ scope.row.limitPerUser }}件/人
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" text @click="handleView(scope.row)">查看</el-button>
            <el-button type="success" size="small" text @click="handleEdit(scope.row)">编辑</el-button>
            <el-popconfirm 
              title="确认删除该活动？" 
              @confirm="handleDelete(scope.row.id)"
              width="200"
            >
              <template #reference>
                <el-button type="danger" size="small" text>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="flex items-center justify-center mt-4">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="total"
          :current-page="queryParams.page"
          :page-size="queryParams.pageSize"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 表单抽屉 -->
    <FormDrawer 
      ref="formDrawerRef" 
      :title="isEdit ? '编辑秒杀活动' : '新增秒杀活动'"
      size="50%"
      @submit="handleSubmit"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules" 
        label-width="100px"
        class="p-4"
      >
        <el-form-item label="活动标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入活动标题" />
        </el-form-item>
        
        <el-form-item label="选择商品" prop="goodsName">
          <div class="flex items-center gap-2">
            <el-input v-model="form.goodsName" placeholder="请选择商品" readonly />
            <el-button type="primary" @click="handleSelectGoods">选择商品</el-button>
          </div>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="原价">
              <el-input-number v-model="form.originalPrice" :precision="2" :min="0" disabled style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="秒杀价" prop="seckillPrice">
              <el-input-number v-model="form.seckillPrice" :precision="2" :min="0.01" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number v-model="form.stock" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="每人限购" prop="limitPerUser">
              <el-input-number v-model="form.limitPerUser" :min="1" :max="10" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="活动时间" prop="startTime">
          <el-date-picker
            v-model="timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 100%"
            @change="handleTimeChange"
          />
        </el-form-item>

        <el-form-item label="活动状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">未开始</el-radio>
            <el-radio :label="1">进行中</el-radio>
            <el-radio :label="2">已结束</el-radio>
            <el-radio :label="3">已取消</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </FormDrawer>

    <!-- 商品选择对话框 -->
    <el-dialog v-model="goodsDialogVisible" title="选择商品" width="60%">
      <el-table :data="goodsList" border stripe height="300">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="price" label="价格" width="100" />
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column label="操作" width="100" align="center">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleGoodsSelect(scope.row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Plus, Refresh } from '@element-plus/icons-vue'
import FormDrawer from '~/components/FormDrawer.vue'
import { useSeckillList, useSeckillForm } from '~/composables/useSeckill'

const router = useRouter()

// 搜索关键词
const searchKeyword = ref('')

// 引入composables
const { 
  loading, 
  tableData, 
  total, 
  queryParams, 
  getData, 
  handlePageChange, 
  handleStatusChange,
  handleSearch,
  handleDelete
} = useSeckillList()

const { 
  formDrawerRef, 
  form, 
  rules, 
  formRef, 
  isEdit, 
  open, 
  submit 
} = useSeckillForm()

// 时间范围
const timeRange = ref([])

// 商品选择对话框
const goodsDialogVisible = ref(false)
const goodsList = ref([
  { id: 1, name: 'iPhone 14 Pro', price: 7999, stock: 100 },
  { id: 2, name: 'MacBook Air M2', price: 9499, stock: 50 },
  { id: 3, name: 'AirPods Pro', price: 1899, stock: 200 },
  { id: 4, name: 'iPad Pro', price: 6199, stock: 80 },
  { id: 5, name: 'Apple Watch Series 8', price: 2999, stock: 120 }
])

// 获取状态标签类型
const getStatusType = (status) => {
  const types = ['info', 'success', 'warning', 'danger']
  return types[status] || 'info'
}

// 格式化日期时间
const formatDateTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 处理创建
const handleCreate = () => {
  open()
  timeRange.value = []
}

// 处理编辑
const handleEdit = (row) => {
  open(row)
  timeRange.value = [row.startTime, row.endTime]
}

// 处理查看
const handleView = (row) => {
  router.push(`/marketing/seckill/detail/${row.id}`)
}

// 处理表单提交
const handleSubmit = () => {
  submit(() => {
    getData()
  })
}

// 处理时间变化
const handleTimeChange = (val) => {
  if (val && val.length === 2) {
    form.startTime = val[0]
    form.endTime = val[1]
  }
}

// 处理选择商品
const handleSelectGoods = () => {
  goodsDialogVisible.value = true
}

// 处理商品选择
const handleGoodsSelect = (goods) => {
  form.goodsId = goods.id
  form.goodsName = goods.name
  form.originalPrice = goods.price
  goodsDialogVisible.value = false
}

// 初始化
onMounted(() => {
  getData()
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.line-through {
  text-decoration: line-through;
}
</style>
