<template>
  <div class="p-4">
    <el-card shadow="never" class="border-0">
      <div class="flex flex-wrap gap-4 mb-4 items-center justify-between">
        <div class="flex flex-wrap gap-4 items-center">
          <el-input
            v-model="keyword"
            placeholder="请输入活动名称/商品名称"
            class="w-60"
            clearable
          />
          <el-select v-model="statusFilter" placeholder="请选择状态" class="w-32" clearable>
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
            <el-option label="已下架" :value="3" />
          </el-select>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button type="warning" @click="handleRefresh">刷新</el-button>
        </div>
        <el-button type="primary" @click="handleCreate">新增活动</el-button>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="活动名称" min-width="150" />
        <el-table-column prop="goods_name" label="商品名称" min-width="150" />
        <el-table-column prop="original_price" label="原价" width="100">
          <template #default="scope">¥{{ scope.row.original_price }}</template>
        </el-table-column>
        <el-table-column prop="seckill_price" label="秒杀价" width="100">
          <template #default="scope">¥{{ scope.row.seckill_price }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" />
        <el-table-column prop="sold" label="已售" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="start_time" label="开始时间" min-width="150" />
        <el-table-column prop="end_time" label="结束时间" min-width="150" />
        <el-table-column label="操作" width="280">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button type="success" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-dropdown @command="(status) => handleStatusChange(scope.row.id, status)">
              <el-button type="warning" size="small">
                修改状态
                <el-icon class="el-icon--right">
                  <ArrowDown />
                </el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="0">未开始</el-dropdown-item>
                  <el-dropdown-item :command="1">进行中</el-dropdown-item>
                  <el-dropdown-item :command="2">已结束</el-dropdown-item>
                  <el-dropdown-item :command="3">已下架</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-popconfirm title="确定要删除该活动吗？" @confirm="handleDelete(scope.row.id)">
              <template #reference>
                <el-button type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="flex items-center justify-center mt-4">
        <el-pagination
          background
          layout="prev, pager, next, total, sizes"
          :total="total"
          :current-page="currentPage"
          :page-size="pageSize"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <FormDrawer ref="formDrawerRef" title="秒杀活动" @submit="handleSubmit">
      <el-form :model="form" label-width="100px" class="p-4">
        <el-form-item label="活动名称">
          <el-input v-model="form.title" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="商品名称">
          <el-input v-model="form.goods_name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品ID">
          <el-input v-model="form.goods_id" placeholder="请输入商品ID" />
        </el-form-item>
        <el-form-item label="原价">
          <el-input-number v-model="form.original_price" :precision="2" :step="0.1" class="w-full" />
        </el-form-item>
        <el-form-item label="秒杀价">
          <el-input-number v-model="form.seckill_price" :precision="2" :step="0.1" class="w-full" />
        </el-form-item>
        <el-form-item label="库存">
          <el-input-number v-model="form.stock" class="w-full" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" class="w-full">
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
            <el-option label="已下架" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="form.start_time"
            type="datetime"
            placeholder="请选择开始时间"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="form.end_time"
            type="datetime"
            placeholder="请选择结束时间"
            class="w-full"
          />
        </el-form-item>
      </el-form>
    </FormDrawer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import FormDrawer from '~/components/FormDrawer.vue'
import { useSeckill } from '~/composables/useSeckill'

const {
  tableData,
  total,
  currentPage,
  pageSize,
  loading,
  formDrawerRef,
  form,
  fetchList,
  handleCreate,
  handleEdit,
  handleDelete,
  handleSubmit,
  handleStatusChange
} = useSeckill()

const keyword = ref('')
const statusFilter = ref('')

const getStatusType = (status) => {
  const types = ['info', 'success', 'warning', 'danger']
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = ['未开始', '进行中', '已结束', '已下架']
  return texts[status] || '未知'
}

const handleSearch = () => {
  currentPage.value = 1
  fetchList({
    keyword: keyword.value,
    status: statusFilter.value
  })
}

const handleRefresh = () => {
  keyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchList()
}

const handlePageChange = (page) => {
  currentPage.value = page
  handleSearch()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  handleSearch()
}

const handleView = (row) => {
  window.open(`/seckill/detail/${row.id}`, '_blank')
}

onMounted(() => {
  fetchList()
})
</script>
