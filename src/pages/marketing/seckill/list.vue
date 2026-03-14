<template>
  <div>
    <el-card shadow="never" class="border-0">
      <div class="flex items-center justify-between mb-4">
        <el-form :inline="true" :model="searchForm" class="flex items-center">
          <el-form-item label="活动名称">
            <el-input v-model="searchForm.keyword" placeholder="请输入活动名称" clearable></el-input>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="全部" value=""></el-option>
              <el-option label="未开始" value="1"></el-option>
              <el-option label="进行中" value="2"></el-option>
              <el-option label="已结束" value="3"></el-option>
              <el-option label="已禁用" value="4"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
        <div>
          <el-button type="primary" size="small" @click="handleCreate">新增活动</el-button>
          <el-button type="warning" size="small" @click="fetchData">刷新</el-button>
        </div>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%;" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="活动名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="goods_name" label="商品名称" min-width="120" show-overflow-tooltip />
        <el-table-column prop="goods_cover" label="商品图片" width="80">
          <template #default="scope">
            <el-image :src="scope.row.goods_cover" style="width: 50px; height: 50px;" fit="cover"></el-image>
          </template>
        </el-table-column>
        <el-table-column prop="original_price" label="原价" width="100">
          <template #default="scope">
            ¥{{ scope.row.original_price }}
          </template>
        </el-table-column>
        <el-table-column prop="seckill_price" label="秒杀价" width="100">
          <template #default="scope">
            <span class="text-red-500 font-bold">¥{{ scope.row.seckill_price }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" />
        <el-table-column prop="sold" label="已售" width="80">
          <template #default="scope">
            <span :class="scope.row.sold >= scope.row.stock ? 'text-red-500' : 'text-green-500'">
              {{ scope.row.sold }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="start_time" label="开始时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleDetail(scope.row)">详情</el-button>
            <el-button type="success" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-popconfirm title="是否要删除该活动？" @confirm="handleDelete(scope.row.id)">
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
          layout="prev, pager, next"
          :total="total"
          :current-page="currentPage"
          :page-size="pageSize"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <FormDrawer ref="formDrawerRef" :title="isEdit ? '编辑活动' : '新增活动'" @submit="handleSubmit">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="活动名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="商品名称" prop="goods_name">
          <el-input v-model="form.goods_name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="原价" prop="original_price">
          <el-input-number v-model="form.original_price" :precision="2" :min="0" />
        </el-form-item>
        <el-form-item label="秒杀价" prop="seckill_price">
          <el-input-number v-model="form.seckill_price" :precision="2" :min="0" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" />
        </el-form-item>
        <el-form-item label="限购数量" prop="limit_num">
          <el-input-number v-model="form.limit_num" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="开始时间" prop="start_time">
          <el-date-picker
            v-model="form.start_time"
            type="datetime"
            placeholder="选择开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="end_time">
          <el-date-picker
            v-model="form.end_time"
            type="datetime"
            placeholder="选择结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
    </FormDrawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import FormDrawer from '~/components/FormDrawer.vue'
import { useSeckillList, useSeckillForm } from '~/composables/useSeckill'
import { toast } from '~/composables/util'

const router = useRouter()

const { 
  loading, 
  tableData, 
  total, 
  currentPage, 
  pageSize, 
  searchForm, 
  fetchData, 
  handlePageChange, 
  handleSearch, 
  handleReset 
} = useSeckillList()

const { 
  formDrawerRef, 
  formRef, 
  isEdit, 
  form, 
  rules, 
  openForm, 
  submitForm, 
  handleDelete: deleteItem 
} = useSeckillForm()

const getStatusType = (status) => {
  const typeMap = {
    1: 'info',
    2: 'success',
    3: 'danger',
    4: 'warning'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    1: '未开始',
    2: '进行中',
    3: '已结束',
    4: '已禁用'
  }
  return textMap[status] || '未知'
}

const handleCreate = () => {
  openForm()
}

const handleEdit = (row) => {
  openForm(row)
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  formDrawerRef.value.showLoading()
  const success = await submitForm()
  formDrawerRef.value.hideLoading()
  
  if (success) {
    fetchData()
  }
}

const handleDelete = async (id) => {
  const success = await deleteItem(id)
  if (success) {
    fetchData()
  }
}

const handleDetail = (row) => {
  router.push(`/marketing/seckill/detail?id=${row.id}`)
}

onMounted(() => {
  fetchData()
})
</script>
