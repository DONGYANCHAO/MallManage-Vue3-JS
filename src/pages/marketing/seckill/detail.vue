<template>
  <div class="p-4">
    <!-- 返回按钮 -->
    <div class="mb-4">
      <el-button size="small" @click="$router.back()">
        <el-icon class="mr-1"><ArrowLeft /></el-icon>返回
      </el-button>
    </div>

    <!-- 活动基本信息 -->
    <el-card shadow="never" class="border-0 mb-4" v-loading="loading">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-bold">活动基本信息</span>
          <el-tag :type="getStatusType(detail.status)" size="small">{{ detail.statusText }}</el-tag>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="活动ID">{{ detail.id }}</el-descriptions-item>
            <el-descriptions-item label="活动标题">{{ detail.title }}</el-descriptions-item>
            <el-descriptions-item label="商品名称">{{ detail.goodsName }}</el-descriptions-item>
            <el-descriptions-item label="商品ID">{{ detail.goodsId }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="原价">¥{{ detail.originalPrice }}</el-descriptions-item>
            <el-descriptions-item label="秒杀价">
              <span class="text-red-500 font-bold">¥{{ detail.seckillPrice }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="折扣">
              <span class="text-orange-500">{{ ((detail.seckillPrice / detail.originalPrice) * 10).toFixed(1) }}折</span>
            </el-descriptions-item>
            <el-descriptions-item label="每人限购">{{ detail.limitPerUser }}件</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="mt-4">
        <el-col :span="12">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="开始时间">{{ formatDateTime(detail.startTime) }}</el-descriptions-item>
            <el-descriptions-item label="结束时间">{{ formatDateTime(detail.endTime) }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="总库存">{{ detail.stock }}</el-descriptions-item>
            <el-descriptions-item label="已售出">{{ detail.sold }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
    </el-card>

    <!-- 转化数据 -->
    <el-card shadow="never" class="border-0 mb-4" v-loading="conversionLoading">
      <template #header>
        <span class="font-bold">转化数据</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">页面浏览(PV)</p>
            <p class="text-xl font-bold text-blue-600">{{ conversionData.pv.toLocaleString() }}</p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">独立访客(UV)</p>
            <p class="text-xl font-bold text-green-600">{{ conversionData.uv.toLocaleString() }}</p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">下单数</p>
            <p class="text-xl font-bold text-orange-600">{{ conversionData.orderCount.toLocaleString() }}</p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">支付数</p>
            <p class="text-xl font-bold text-purple-600">{{ conversionData.payCount.toLocaleString() }}</p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">转化率</p>
            <p class="text-xl font-bold text-red-600">{{ conversionData.conversionRate }}%</p>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="text-center p-4 bg-gray-50 rounded">
            <p class="text-gray-500 text-sm mb-1">支付率</p>
            <p class="text-xl font-bold text-teal-600">{{ conversionData.payRate }}%</p>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="mt-4">
        <el-col :span="8">
          <div class="text-center p-4 bg-blue-50 rounded">
            <p class="text-gray-500 text-sm mb-1">总销售额</p>
            <p class="text-2xl font-bold text-blue-600">¥{{ parseFloat(conversionData.totalAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="text-center p-4 bg-green-50 rounded">
            <p class="text-gray-500 text-sm mb-1">库存消耗率</p>
            <p class="text-2xl font-bold text-green-600">{{ conversionData.stockConsumptionRate }}%</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="text-center p-4 bg-orange-50 rounded">
            <p class="text-gray-500 text-sm mb-1">客单价</p>
            <p class="text-2xl font-bold text-orange-600">
              ¥{{ conversionData.payCount > 0 ? (parseFloat(conversionData.totalAmount) / conversionData.payCount).toFixed(2) : '0.00' }}
            </p>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 转化漏斗图 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">转化漏斗</span>
          </template>
          <div ref="funnelChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">库存消耗</span>
          </template>
          <div ref="stockChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 参与用户列表 -->
    <el-card shadow="never" class="border-0">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-bold">参与用户</span>
          <span class="text-gray-400 text-sm">共 {{ userTotal }} 人</span>
        </div>
      </template>
      <el-table :data="userList" border stripe v-loading="userLoading" style="width: 100%">
        <el-table-column type="index" label="序号" width="80" align="center" />
        <el-table-column label="用户信息" min-width="150">
          <template #default="scope">
            <div class="flex items-center gap-2">
              <el-avatar :src="scope.row.avatar" :size="40" />
              <div class="flex flex-col">
                <span class="text-sm">{{ scope.row.nickname }}</span>
                <span class="text-xs text-gray-400">ID: {{ scope.row.userId }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="seckillPrice" label="秒杀价" width="100" align="center">
          <template #default="scope">
            ¥{{ scope.row.seckillPrice }}
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="购买数量" width="100" align="center" />
        <el-table-column prop="totalAmount" label="总金额" width="120" align="center">
          <template #default="scope">
            ¥{{ scope.row.totalAmount }}
          </template>
        </el-table-column>
        <el-table-column prop="orderStatus" label="订单状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getOrderStatusType(scope.row.orderStatus)" size="small">
              {{ scope.row.orderStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="参与时间" min-width="150" />
        <el-table-column prop="payTime" label="支付时间" min-width="150" />
      </el-table>
      
      <!-- 分页 -->
      <div class="flex items-center justify-center mt-4">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="userTotal"
          :current-page="userQueryParams.page"
          :page-size="userQueryParams.pageSize"
          @current-change="handleUserPageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useSeckillDetail, useSeckillUsers, useSeckillConversion } from '~/composables/useSeckill'

const route = useRoute()
const seckillId = route.params.id

// 引入composables
const { loading, detail, getDetail } = useSeckillDetail()
const { 
  loading: userLoading, 
  userList, 
  total: userTotal, 
  queryParams: userQueryParams, 
  getUsers, 
  handlePageChange: handleUserPageChange 
} = useSeckillUsers()
const { 
  loading: conversionLoading, 
  conversionData, 
  getConversion 
} = useSeckillConversion()

// 图表DOM引用
const funnelChartRef = ref(null)
const stockChartRef = ref(null)
let funnelChart = null
let stockChart = null

// 获取状态标签类型
const getStatusType = (status) => {
  const types = ['info', 'success', 'warning', 'danger']
  return types[status] || 'info'
}

// 获取订单状态标签类型
const getOrderStatusType = (status) => {
  const types = {
    '待支付': 'warning',
    '已支付': 'success',
    '已取消': 'info',
    '已退款': 'danger'
  }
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

// 初始化转化漏斗图
const initFunnelChart = () => {
  if (!funnelChartRef.value) return
  
  funnelChart = echarts.init(funnelChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    series: [
      {
        name: '转化漏斗',
        type: 'funnel',
        left: '10%',
        top: 20,
        bottom: 20,
        width: '80%',
        min: 0,
        max: 100,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside'
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: 'solid'
          }
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 20
          }
        },
        data: []
      }
    ]
  }
  funnelChart.setOption(option)
}

// 更新转化漏斗图
const updateFunnelChart = () => {
  if (!funnelChart) return
  
  const data = [
    { value: conversionData.pv, name: '页面浏览' },
    { value: conversionData.uv, name: '独立访客' },
    { value: conversionData.orderCount, name: '下单数' },
    { value: conversionData.payCount, name: '支付数' }
  ]
  
  funnelChart.setOption({
    series: [{ data }]
  })
}

// 初始化库存消耗图
const initStockChart = () => {
  if (!stockChartRef.value) return
  
  stockChart = echarts.init(stockChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        name: '库存情况',
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n{c}'
        },
        data: []
      }
    ]
  }
  stockChart.setOption(option)
}

// 更新库存消耗图
const updateStockChart = () => {
  if (!stockChart || !detail.stock) return
  
  const sold = detail.sold || 0
  const remaining = detail.stock - sold
  
  stockChart.setOption({
    series: [{
      data: [
        { value: sold, name: '已售出', itemStyle: { color: '#10b981' } },
        { value: remaining, name: '剩余库存', itemStyle: { color: '#e5e7eb' } }
      ]
    }]
  })
}

// 监听数据变化
watch(conversionData, () => {
  updateFunnelChart()
}, { deep: true })

watch(detail, () => {
  updateStockChart()
}, { deep: true })

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  funnelChart?.resize()
  stockChart?.resize()
}

// 初始化
onMounted(async () => {
  await nextTick()
  
  // 初始化图表
  initFunnelChart()
  initStockChart()
  
  // 获取数据
  await Promise.all([
    getDetail(seckillId),
    getUsers(seckillId),
    getConversion(seckillId)
  ])
  
  // 更新图表
  updateFunnelChart()
  updateStockChart()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

// 清理
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  funnelChart?.dispose()
  stockChart?.dispose()
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-descriptions__label) {
  width: 100px;
}
</style>
