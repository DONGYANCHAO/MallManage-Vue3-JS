<template>
  <div class="p-4">
    <el-card shadow="never" class="border-0 mb-4">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-bold">活动详情</span>
          <el-button type="primary" size="small" @click="handleBack">返回列表</el-button>
        </div>
      </template>
      <div v-loading="loading">
        <el-descriptions :column="2" border v-if="detail">
          <el-descriptions-item label="活动名称">{{ detail.name }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ detail.goods_name }}</el-descriptions-item>
          <el-descriptions-item label="原价">¥{{ detail.original_price }}</el-descriptions-item>
          <el-descriptions-item label="秒杀价">
            <span class="text-red-500 font-bold">¥{{ detail.seckill_price }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="库存">{{ detail.stock }}</el-descriptions-item>
          <el-descriptions-item label="已售">{{ detail.sold }}</el-descriptions-item>
          <el-descriptions-item label="限购数量">{{ detail.limit_num }}件/人</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detail.status)">{{ getStatusText(detail.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ detail.start_time }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ detail.end_time }}</el-descriptions-item>
          <el-descriptions-item label="活动规则" :span="2">
            <div v-for="(rule, index) in detail.rules" :key="index" class="mb-1">
              {{ index + 1 }}. {{ rule }}
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card shadow="hover" class="text-center">
          <div class="text-gray-500 text-sm">总浏览量</div>
          <div class="text-2xl font-bold text-blue-500">{{ stats?.totalViews || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center">
          <div class="text-gray-500 text-sm">参与人数</div>
          <div class="text-2xl font-bold text-green-500">{{ stats?.totalParticipants || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center">
          <div class="text-gray-500 text-sm">成交订单</div>
          <div class="text-2xl font-bold text-orange-500">{{ stats?.totalOrders || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center">
          <div class="text-gray-500 text-sm">转化率</div>
          <div class="text-2xl font-bold text-purple-500">{{ stats?.conversionRate || 0 }}%</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">库存消耗趋势</span>
          </template>
          <div ref="stockChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-bold">转化数据</span>
            </div>
          </template>
          <div ref="conversionChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="border-0 mt-4">
      <template #header>
        <span class="font-bold">参与用户列表</span>
      </template>
      <el-table :data="users" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="user_nickname" label="用户昵称" width="150" />
        <el-table-column prop="user_avatar" label="头像" width="80">
          <template #default="scope">
            <el-image :src="scope.row.user_avatar" style="width: 40px; height: 40px;" fit="cover"></el-image>
          </template>
        </el-table-column>
        <el-table-column prop="order_no" label="订单号" min-width="200" />
        <el-table-column prop="quantity" label="购买数量" width="100" />
        <el-table-column prop="total_price" label="订单金额" width="120">
          <template #default="scope">
            ¥{{ scope.row.total_price }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getUserStatusType(scope.row.status)">{{ getUserStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="参与时间" width="160" />
      </el-table>
      <div class="flex items-center justify-center mt-4">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="usersTotal"
          :current-page="usersPage"
          :page-size="10"
          @current-change="handleUsersPageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useSeckillDetail } from '~/composables/useSeckill'

const route = useRoute()
const router = useRouter()

const { 
  loading, 
  detail, 
  users, 
  stats, 
  usersTotal, 
  usersPage, 
  fetchDetail, 
  fetchUsers, 
  fetchStats 
} = useSeckillDetail()

const stockChartRef = ref(null)
const conversionChartRef = ref(null)

let stockChart = null
let conversionChart = null

const getStatusType = (status) => {
  const typeMap = { 1: 'info', 2: 'success', 3: 'danger', 4: 'warning' }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = { 1: '未开始', 2: '进行中', 3: '已结束', 4: '已禁用' }
  return textMap[status] || '未知'
}

const getUserStatusType = (status) => {
  const typeMap = { 1: 'warning', 2: 'success', 3: 'danger' }
  return typeMap[status] || 'info'
}

const getUserStatusText = (status) => {
  const textMap = { 1: '待支付', 2: '已支付', 3: '已取消' }
  return textMap[status] || '未知'
}

const handleBack = () => {
  router.push('/marketing/seckill/list')
}

const handleUsersPageChange = (page) => {
  usersPage.value = page
  fetchUsers(route.query.id)
}

const initStockChart = () => {
  if (!stockChartRef.value) return
  stockChart = echarts.init(stockChartRef.value)
  
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
  const stockData = Array.from({ length: 24 }, () => Math.floor(Math.random() * 100) + 50)
  
  const option = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: hours },
    yAxis: { type: 'value', name: '库存消耗' },
    series: [{
      type: 'line',
      smooth: true,
      data: stockData,
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
        ])
      }
    }]
  }
  stockChart.setOption(option)
}

const initConversionChart = () => {
  if (!conversionChartRef.value) return
  conversionChart = echarts.init(conversionChartRef.value)
  
  const option = {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'funnel',
      left: '10%',
      top: 60,
      bottom: 60,
      width: '80%',
      min: 0,
      max: 100,
      minSize: '0%',
      maxSize: '100%',
      sort: 'descending',
      gap: 2,
      label: { show: true, position: 'inside' },
      data: [
        { value: 100, name: '浏览' },
        { value: 60, name: '参与' },
        { value: 40, name: '下单' },
        { value: 30, name: '支付' }
      ]
    }]
  }
  conversionChart.setOption(option)
}

const handleResize = () => {
  stockChart?.resize()
  conversionChart?.resize()
}

onMounted(async () => {
  const id = route.query.id
  if (id) {
    await Promise.all([
      fetchDetail(id),
      fetchUsers(id),
      fetchStats(id)
    ])
    
    nextTick(() => {
      initStockChart()
      initConversionChart()
    })
  }
  
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  stockChart?.dispose()
  conversionChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>
