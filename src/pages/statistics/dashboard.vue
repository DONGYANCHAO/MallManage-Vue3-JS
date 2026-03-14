<template>
  <div class="p-4">
    <el-row :gutter="16" class="mb-6">
      <el-col :xs="24" :sm="12" :lg="6" v-for="(item, index) in cards" :key="index">
        <el-card shadow="hover" class="overflow-hidden">
          <div class="flex items-center">
            <div class="h-12 w-12 rounded-full flex items-center justify-center" :class="item.color">
              <el-icon :size="24" class="text-white">
                <component :is="item.icon" />
              </el-icon>
            </div>
            <div class="ml-4">
              <p class="text-gray-500 text-sm">{{ item.label }}</p>
              <p class="text-2xl font-bold">{{ item.value }}</p>
              <p class="text-xs flex items-center" :class="item.growth >= 0 ? 'text-green-500' : 'text-red-500'">
                <el-icon>
                  <component :is="item.growth >= 0 ? 'ArrowUp' : 'ArrowDown'" />
                </el-icon>
                {{ Math.abs(item.growth) }}% 较昨日
              </p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mb-6">
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover">
          <template #header>
            <div class="flex justify-between items-center">
              <span>销售趋势</span>
              <el-button-group size="small">
                <el-button type="primary">日</el-button>
                <el-button>周</el-button>
                <el-button>月</el-button>
              </el-button-group>
            </div>
          </template>
          <div ref="salesTrendRef" class="h-80"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>分类占比</template>
          <div ref="categoryRatioRef" class="h-80"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover">
          <template #header>订单状态</template>
          <div ref="orderStatusRef" class="h-80"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover">
          <template #header>实时数据</template>
          <div class="h-80 overflow-auto">
            <el-table :data="realtimeData" border>
              <el-table-column prop="name" label="指标" width="120" />
              <el-table-column prop="value" label="数值" />
              <el-table-column prop="unit" label="单位" width="80" />
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { ArrowUp, ArrowDown, Goods, ShoppingCart, User, View } from '@element-plus/icons-vue'
import { useStatistics } from '~/composables/useStatistics'
import { getSalesTrend, getCategoryRatio, getOrderStatus, getRealtimeData } from '~/api/statistics'
import * as echarts from 'echarts'

const { dashboardData, fetchDashboard } = useStatistics()

const salesTrendRef = ref(null)
const categoryRatioRef = ref(null)
const orderStatusRef = ref(null)

const realtimeData = ref([])

const cards = ref([
  { label: '今日销售额', value: 0, growth: 0, color: 'bg-blue-500', icon: 'Goods' },
  { label: '今日订单量', value: 0, growth: 0, color: 'bg-green-500', icon: 'ShoppingCart' },
  { label: '今日新增用户', value: 0, growth: 0, color: 'bg-orange-500', icon: 'User' },
  { label: '今日访问量', value: 0, growth: 0, color: 'bg-purple-500', icon: 'View' }
])

const initCards = () => {
  cards.value[0].value = `¥${dashboardData.today_sales}`
  cards.value[0].growth = dashboardData.sales_growth
  cards.value[1].value = dashboardData.today_orders
  cards.value[1].growth = dashboardData.order_growth
  cards.value[2].value = dashboardData.today_users
  cards.value[2].growth = dashboardData.user_growth
  cards.value[3].value = dashboardData.today_views
  cards.value[3].growth = dashboardData.view_growth
}

let salesTrendChart = null
let categoryRatioChart = null
let orderStatusChart = null

const initCharts = (trendData, ratioData, statusData) => {
  if (salesTrendRef.value && trendData) {
    salesTrendChart = echarts.init(salesTrendRef.value)
    salesTrendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['销售额', '订单量'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: trendData.dates },
      yAxis: { type: 'value' },
      series: [
        { name: '销售额', type: 'line', stack: 'Total', data: trendData.sales },
        { name: '订单量', type: 'line', stack: 'Total', data: trendData.orders }
      ]
    })
  }

  if (categoryRatioRef.value && ratioData) {
    categoryRatioChart = echarts.init(categoryRatioRef.value)
    categoryRatioChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left' },
      series: [
        {
          name: '分类占比',
          type: 'pie',
          radius: '50%',
          data: ratioData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    })
  }

  if (orderStatusRef.value && statusData) {
    orderStatusChart = echarts.init(orderStatusRef.value)
    orderStatusChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left' },
      series: [
        {
          name: '订单状态',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: true, fontSize: 40, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: statusData
        }
      ]
    })
  }
}

const disposeCharts = () => {
  if (salesTrendChart) { salesTrendChart.dispose(); salesTrendChart = null }
  if (categoryRatioChart) { categoryRatioChart.dispose(); categoryRatioChart = null }
  if (orderStatusChart) { orderStatusChart.dispose(); orderStatusChart = null }
}

const loadData = async () => {
  await fetchDashboard()
  initCards()

  const trendRes = await getSalesTrend()
  const ratioRes = await getCategoryRatio()
  const statusRes = await getOrderStatus()
  const realtimeRes = await getRealtimeData()

  realtimeData.value = [
    { name: '当前在线', value: realtimeRes.data.current_online, unit: '人' },
    { name: '今日支付', value: `¥${realtimeRes.data.today_payment}`, unit: '元' },
    { name: '今日退款', value: `¥${realtimeRes.data.today_refund}`, unit: '元' },
    { name: '转化率', value: `${realtimeRes.data.conversion_rate}%`, unit: '%' }
  ]

  nextTick(() => {
    disposeCharts()
    initCharts(trendRes.data, ratioRes.data, statusRes.data)
  })
}

onMounted(() => {
  loadData()
  setInterval(loadData, 30000)
})

onUnmounted(() => {
  disposeCharts()
})
</script>
