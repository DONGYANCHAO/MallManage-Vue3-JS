<template>
  <div class="p-4">
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card shadow="hover" class="text-center cursor-pointer hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-center mb-2">
            <el-icon class="text-3xl text-blue-500"><Money /></el-icon>
          </div>
          <div class="text-gray-500 text-sm">今日销售额</div>
          <div class="text-2xl font-bold text-blue-600">¥{{ formatNumber(dashboardData.todaySales) }}</div>
          <div class="text-xs mt-1" :class="dashboardData.salesGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ dashboardData.salesGrowth >= 0 ? '↑' : '↓' }}{{ Math.abs(dashboardData.salesGrowth) }}%
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center cursor-pointer hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-center mb-2">
            <el-icon class="text-3xl text-green-500"><Document /></el-icon>
          </div>
          <div class="text-gray-500 text-sm">今日订单</div>
          <div class="text-2xl font-bold text-green-600">{{ dashboardData.todayOrders }}</div>
          <div class="text-xs mt-1" :class="dashboardData.ordersGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ dashboardData.ordersGrowth >= 0 ? '↑' : '↓' }}{{ Math.abs(dashboardData.ordersGrowth) }}%
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center cursor-pointer hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-center mb-2">
            <el-icon class="text-3xl text-orange-500"><User /></el-icon>
          </div>
          <div class="text-gray-500 text-sm">新增用户</div>
          <div class="text-2xl font-bold text-orange-600">{{ dashboardData.todayUsers }}</div>
          <div class="text-xs mt-1" :class="dashboardData.usersGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ dashboardData.usersGrowth >= 0 ? '↑' : '↓' }}{{ Math.abs(dashboardData.usersGrowth) }}%
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="text-center cursor-pointer hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-center mb-2">
            <el-icon class="text-3xl text-purple-500"><View /></el-icon>
          </div>
          <div class="text-gray-500 text-sm">今日访客</div>
          <div class="text-2xl font-bold text-purple-600">{{ dashboardData.todayVisitors }}</div>
          <div class="text-xs mt-1" :class="dashboardData.visitorsGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ dashboardData.visitorsGrowth >= 0 ? '↑' : '↓' }}{{ Math.abs(dashboardData.visitorsGrowth) }}%
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="16">
        <el-card shadow="never" class="border-0">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-bold">销售趋势</span>
              <el-radio-group v-model="trendDays" size="small" @change="handleTrendChange">
                <el-radio-button :value="7">近7天</el-radio-button>
                <el-radio-button :value="14">近14天</el-radio-button>
                <el-radio-button :value="30">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="salesChartRef" class="w-full h-80"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="border-0 h-full">
          <template #header>
            <span class="font-bold">分类销售占比</span>
          </template>
          <div ref="categoryChartRef" class="w-full h-80"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">订单状态分布</span>
          </template>
          <div ref="orderStatusChartRef" class="w-full h-72"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">实时数据监控</span>
          </template>
          <div class="p-4">
            <div class="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded">
              <span class="text-gray-600">在线用户</span>
              <span class="text-xl font-bold text-blue-500">{{ onlineUsers }}</span>
            </div>
            <div class="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded">
              <span class="text-gray-600">待处理订单</span>
              <span class="text-xl font-bold text-orange-500">{{ pendingOrders }}</span>
            </div>
            <div class="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded">
              <span class="text-gray-600">库存预警商品</span>
              <span class="text-xl font-bold text-red-500">{{ stockWarning }}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span class="text-gray-600">今日退款申请</span>
              <span class="text-xl font-bold text-purple-500">{{ refundRequests }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { Money, Document, User, View } from '@element-plus/icons-vue'
import { useDashboard, useSalesTrend, useCategoryChart, useOrderStatusChart } from '~/composables/useStatistics'

const { dashboardData, fetchDashboard } = useDashboard()
const { trendData, fetchTrend } = useSalesTrend()
const { categoryData, fetchCategory } = useCategoryChart()
const { statusData, fetchStatus } = useOrderStatusChart()

const salesChartRef = ref(null)
const categoryChartRef = ref(null)
const orderStatusChartRef = ref(null)
const trendDays = ref(7)

let salesChart = null
let categoryChart = null
let orderStatusChart = null

const onlineUsers = ref(128)
const pendingOrders = ref(23)
const stockWarning = ref(5)
const refundRequests = ref(8)

const formatNumber = (num) => {
  return num ? num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'
}

const initSalesChart = () => {
  if (!salesChartRef.value) return
  salesChart = echarts.init(salesChartRef.value)
  updateSalesChart()
}

const updateSalesChart = () => {
  if (!salesChart || !trendData.value.length) return
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['销售额', '订单数', '访客数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        axisLabel: { formatter: '¥{value}' }
      },
      {
        type: 'value',
        name: '数量',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.sales),
        itemStyle: { color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      },
      {
        name: '订单数',
        type: 'bar',
        yAxisIndex: 1,
        data: trendData.value.map(item => item.orders),
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '访客数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: trendData.value.map(item => item.visitors),
        itemStyle: { color: '#E6A23C' }
      }
    ]
  }
  salesChart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  categoryChart = echarts.init(categoryChartRef.value)
  updateCategoryChart()
}

const updateCategoryChart = () => {
  if (!categoryChart || !categoryData.value.length) return
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: { show: false },
        data: categoryData.value.map(item => ({
          name: item.name,
          value: item.value
        }))
      }
    ]
  }
  categoryChart.setOption(option)
}

const initOrderStatusChart = () => {
  if (!orderStatusChartRef.value) return
  orderStatusChart = echarts.init(orderStatusChartRef.value)
  updateOrderStatusChart()
}

const updateOrderStatusChart = () => {
  if (!orderStatusChart || !statusData.value.length) return
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '5%',
      left: 'center'
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          position: 'outside',
          formatter: '{b}: {c}'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: statusData.value.map(item => ({
          name: item.name,
          value: item.value,
          itemStyle: { color: item.color }
        }))
      }
    ]
  }
  orderStatusChart.setOption(option)
}

const handleTrendChange = async () => {
  await fetchTrend(trendDays.value)
  nextTick(() => updateSalesChart())
}

const handleResize = () => {
  salesChart?.resize()
  categoryChart?.resize()
  orderStatusChart?.resize()
}

onMounted(async () => {
  await Promise.all([
    fetchDashboard(),
    fetchTrend(7),
    fetchCategory(),
    fetchStatus()
  ])
  
  nextTick(() => {
    initSalesChart()
    initCategoryChart()
    initOrderStatusChart()
  })
  
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  salesChart?.dispose()
  categoryChart?.dispose()
  orderStatusChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>
