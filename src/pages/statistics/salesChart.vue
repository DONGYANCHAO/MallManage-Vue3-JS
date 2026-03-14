<template>
  <div class="p-4">
    <el-card shadow="never" class="border-0 mb-4">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-bold">销售数据分析</span>
          <div class="flex items-center gap-4">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              @change="handleDateChange"
            />
            <el-button type="primary" @click="handleExport">
              <el-icon class="mr-1"><Download /></el-icon>
              导出Excel
            </el-button>
          </div>
        </div>
      </template>

      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <div class="bg-blue-50 p-4 rounded-lg">
            <div class="text-gray-500 text-sm">总销售额</div>
            <div class="text-2xl font-bold text-blue-600">¥{{ formatNumber(chartData.totalSales) }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="bg-green-50 p-4 rounded-lg">
            <div class="text-gray-500 text-sm">总订单数</div>
            <div class="text-2xl font-bold text-green-600">{{ chartData.totalOrders }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="bg-orange-50 p-4 rounded-lg">
            <div class="text-gray-500 text-sm">平均日销售额</div>
            <div class="text-2xl font-bold text-orange-600">¥{{ formatNumber(chartData.avgSales) }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="bg-purple-50 p-4 rounded-lg">
            <div class="text-gray-500 text-sm">日均订单数</div>
            <div class="text-2xl font-bold text-purple-600">{{ Math.round(chartData.totalOrders / (chartData.trend.length || 1)) }}</div>
          </div>
        </el-col>
      </el-row>

      <div ref="salesChartRef" class="w-full h-96"></div>
    </el-card>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">销售额对比</span>
          </template>
          <div ref="compareChartRef" class="w-full h-80"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">TOP10 商品排行</span>
          </template>
          <el-table :data="top10Data" border stripe max-height="320">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="name" label="商品名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="sales" label="销量" width="80" />
            <el-table-column prop="amount" label="销售额" width="100">
              <template #default="scope">
                ¥{{ formatNumber(scope.row.amount) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { Download } from '@element-plus/icons-vue'
import { useSalesChart } from '~/composables/useStatistics'
import { toast } from '~/composables/util'

const { chartData, top10Data, fetchChart, fetchTop10, handleExport: exportData } = useSalesChart()

const salesChartRef = ref(null)
const compareChartRef = ref(null)
const dateRange = ref([])

let salesChart = null
let compareChart = null

const formatNumber = (num) => {
  return num ? num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'
}

const initSalesChart = () => {
  if (!salesChartRef.value) return
  salesChart = echarts.init(salesChartRef.value)
  updateSalesChart()
}

const updateSalesChart = () => {
  if (!salesChart || !chartData.value.trend.length) return
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['销售额', '订单数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: chartData.value.trend.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        axisLabel: { formatter: '¥{value}' }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'bar',
        data: chartData.value.trend.map(item => item.sales),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#79bbff' }
          ])
        }
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: chartData.value.trend.map(item => item.orders),
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  salesChart.setOption(option)
}

const initCompareChart = () => {
  if (!compareChartRef.value) return
  compareChart = echarts.init(compareChartRef.value)
  updateCompareChart()
}

const updateCompareChart = () => {
  if (!compareChart || !chartData.value.trend.length) return
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '访客数']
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
      data: chartData.value.trend.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        axisLabel: { formatter: '¥{value}' }
      },
      {
        type: 'value',
        name: '访客数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: chartData.value.trend.map(item => item.sales),
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      },
      {
        name: '访客数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: chartData.value.trend.map(item => item.visitors),
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.05)' }
          ])
        }
      }
    ]
  }
  compareChart.setOption(option)
}

const handleDateChange = async () => {
  if (dateRange.value && dateRange.value.length === 2) {
    await fetchChart()
    nextTick(() => {
      updateSalesChart()
      updateCompareChart()
    })
  }
}

const handleExport = async () => {
  await exportData()
  toast('导出成功')
}

const handleResize = () => {
  salesChart?.resize()
  compareChart?.resize()
}

onMounted(async () => {
  await Promise.all([fetchChart(), fetchTop10()])
  nextTick(() => {
    initSalesChart()
    initCompareChart()
  })
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  salesChart?.dispose()
  compareChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>
