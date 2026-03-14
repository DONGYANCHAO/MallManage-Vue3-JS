<template>
  <div class="p-4">
    <!-- 实时数据卡片 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card shadow="hover" class="h-32">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm mb-1">今日销售额</p>
              <p class="text-2xl font-bold text-blue-600">¥{{ formatNumber(dashboardData.todaySales) }}</p>
              <p class="text-xs mt-1">
                <span :class="dashboardData.salesGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
                  {{ dashboardData.salesGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(dashboardData.salesGrowth) }}%
                </span>
                <span class="text-gray-400 ml-1">较昨日</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <el-icon class="text-blue-500 text-2xl"><Money /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="h-32">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm mb-1">今日订单数</p>
              <p class="text-2xl font-bold text-green-600">{{ formatNumber(dashboardData.todayOrders) }}</p>
              <p class="text-xs mt-1">
                <span :class="dashboardData.ordersGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
                  {{ dashboardData.ordersGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(dashboardData.ordersGrowth) }}%
                </span>
                <span class="text-gray-400 ml-1">较昨日</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <el-icon class="text-green-500 text-2xl"><ShoppingCart /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="h-32">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm mb-1">今日新增用户</p>
              <p class="text-2xl font-bold text-orange-600">{{ formatNumber(dashboardData.todayUsers) }}</p>
              <p class="text-xs mt-1">
                <span :class="dashboardData.usersGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
                  {{ dashboardData.usersGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(dashboardData.usersGrowth) }}%
                </span>
                <span class="text-gray-400 ml-1">较昨日</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <el-icon class="text-orange-500 text-2xl"><User /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="h-32">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-500 text-sm mb-1">今日新增商品</p>
              <p class="text-2xl font-bold text-purple-600">{{ formatNumber(dashboardData.todayGoods) }}</p>
              <p class="text-xs mt-1">
                <span :class="dashboardData.goodsGrowth >= 0 ? 'text-green-500' : 'text-red-500'">
                  {{ dashboardData.goodsGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(dashboardData.goodsGrowth) }}%
                </span>
                <span class="text-gray-400 ml-1">较昨日</span>
              </p>
            </div>
            <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <el-icon class="text-purple-500 text-2xl"><Goods /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 销售趋势图 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="24">
        <el-card shadow="never" class="border-0">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-bold">销售趋势</span>
              <el-radio-group v-model="trendDays" size="small" @change="handleTrendDaysChange">
                <el-radio-button :label="7">近7天</el-radio-button>
                <el-radio-button :label="30">近30天</el-radio-button>
                <el-radio-button :label="90">近90天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="w-full h-80"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 分类占比和订单状态 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">商品分类占比</span>
          </template>
          <div ref="categoryChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">订单状态分布</span>
          </template>
          <div ref="orderChartRef" class="w-full h-64"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watchEffect } from 'vue'
import * as echarts from 'echarts'
import { Money, ShoppingCart, User, Goods } from '@element-plus/icons-vue'
import { useDashboard, useSalesTrend, useCategoryRatio, useOrderStatus } from '~/composables/useStatistics'

// 引入composables
const { dashboardData, getData: getDashboardData } = useDashboard()
const { trendData, days, setDays, getData: getTrendData } = useSalesTrend()
const { ratioData, getData: getRatioData } = useCategoryRatio()
const { statusData, getData: getStatusData } = useOrderStatus()

// 图表DOM引用
const trendChartRef = ref(null)
const categoryChartRef = ref(null)
const orderChartRef = ref(null)

// 图表实例
let trendChart = null
let categoryChart = null
let orderChart = null

// 趋势图时间选择
const trendDays = ref(7)

// 格式化数字
const formatNumber = (num) => {
  if (num === undefined || num === null) return '0'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}

// 初始化销售趋势图
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['销售额', '订单数', '用户数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: []
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        position: 'left',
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
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
          ])
        },
        data: []
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: []
      },
      {
        name: '用户数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: []
      }
    ]
  }
  trendChart.setOption(option)
}

// 更新销售趋势图
const updateTrendChart = () => {
  if (!trendChart || !trendData.value.length) return
  
  const dates = trendData.value.map(item => item.date)
  const sales = trendData.value.map(item => item.sales)
  const orders = trendData.value.map(item => item.orders)
  const users = trendData.value.map(item => item.users)
  
  trendChart.setOption({
    xAxis: { data: dates },
    series: [
      { data: sales },
      { data: orders },
      { data: users }
    ]
  })
}

// 初始化分类占比饼图
const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  
  categoryChart = echarts.init(categoryChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        name: '分类占比',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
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
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: { show: false },
        data: []
      }
    ]
  }
  categoryChart.setOption(option)
}

// 更新分类占比图
const updateCategoryChart = () => {
  if (!categoryChart || !ratioData.value.length) return
  
  categoryChart.setOption({
    series: [{ data: ratioData.value }]
  })
}

// 初始化订单状态环形图
const initOrderChart = () => {
  if (!orderChartRef.value) return
  
  orderChart = echarts.init(orderChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [
      {
        name: '订单状态',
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
  orderChart.setOption(option)
}

// 更新订单状态图
const updateOrderChart = () => {
  if (!orderChart || !statusData.value.length) return
  
  orderChart.setOption({
    series: [{ data: statusData.value }]
  })
}

// 处理趋势图时间切换
const handleTrendDaysChange = (val) => {
  setDays(val)
}

// 监听数据变化
watchEffect(() => {
  updateTrendChart()
  updateCategoryChart()
  updateOrderChart()
})

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  trendChart?.resize()
  categoryChart?.resize()
  orderChart?.resize()
}

// 初始化
onMounted(async () => {
  await nextTick()
  
  // 初始化图表
  initTrendChart()
  initCategoryChart()
  initOrderChart()
  
  // 获取数据
  await Promise.all([
    getDashboardData(),
    getTrendData(),
    getRatioData(),
    getStatusData()
  ])
  
  // 更新图表
  updateTrendChart()
  updateCategoryChart()
  updateOrderChart()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

// 清理
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  categoryChart?.dispose()
  orderChart?.dispose()
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}
</style>
