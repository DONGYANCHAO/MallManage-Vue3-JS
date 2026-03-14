<template>
  <div class="p-4">
    <!-- 时间筛选 -->
    <el-card shadow="never" class="border-0 mb-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <span class="text-gray-600">时间范围：</span>
          <el-radio-group v-model="timeRange" size="small" @change="handleTimeRangeChange">
            <el-radio-button label="week">本周</el-radio-button>
            <el-radio-button label="month">本月</el-radio-button>
            <el-radio-button label="year">本年</el-radio-button>
          </el-radio-group>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            size="small"
            @change="handleDateChange"
          />
        </div>
        <el-button type="success" size="small" @click="handleExport">
          <el-icon class="mr-1"><Download /></el-icon>导出Excel
        </el-button>
      </div>
    </el-card>

    <!-- 销售额对比柱状图 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="24">
        <el-card shadow="never" class="border-0">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-bold">销售额对比</span>
              <span class="text-gray-400 text-sm">今年 vs 去年</span>
            </div>
          </template>
          <div ref="comparisonChartRef" class="w-full h-80"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- TOP10排行 -->
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card shadow="never" class="border-0">
          <template #header>
            <span class="font-bold">销售排行 TOP10</span>
          </template>
          <el-table :data="top10Data" border stripe v-loading="loading">
            <el-table-column type="index" label="排名" width="80" align="center">
              <template #default="scope">
                <div class="flex items-center justify-center">
                  <el-tag 
                    :type="scope.$index < 3 ? 'danger' : 'info'" 
                    effect="dark"
                    class="w-8 text-center"
                  >
                    {{ scope.$index + 1 }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" min-width="200" show-overflow-tooltip />
            <el-table-column prop="sales" label="销量" width="120" align="right">
              <template #default="scope">
                {{ scope.row.sales.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="amount" label="销售额" width="150" align="right">
              <template #default="scope">
                ¥{{ scope.row.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
              </template>
            </el-table-column>
            <el-table-column prop="growth" label="增长率" width="120" align="center">
              <template #default="scope">
                <span :class="scope.row.growth >= 0 ? 'text-green-500' : 'text-red-500'">
                  {{ scope.row.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(scope.row.growth) }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column label="趋势" width="150" align="center">
              <template #default="scope">
                <div class="flex items-center justify-center gap-1">
                  <div 
                    v-for="n in 5" 
                    :key="n"
                    class="w-2 rounded-sm"
                    :class="n <= getTrendLevel(scope.row.growth) ? 'bg-blue-500' : 'bg-gray-200'"
                    :style="{ height: (n * 4 + 4) + 'px' }"
                  ></div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import { Download } from '@element-plus/icons-vue'
import { useSalesChart } from '~/composables/useStatistics'
import { toast } from '~/composables/util'

// 引入composable
const { 
  loading, 
  timeRange, 
  comparisonData, 
  top10Data,
  getComparisonData, 
  getTop10Data, 
  exportExcel,
  setTimeRange 
} = useSalesChart()

// 图表DOM引用
const comparisonChartRef = ref(null)
let comparisonChart = null

// 日期范围
const dateRange = ref([])

// 初始化销售额对比柱状图
const initComparisonChart = () => {
  if (!comparisonChartRef.value) return
  
  comparisonChart = echarts.init(comparisonChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['今年', '去年'],
      top: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: []
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: '¥{value}' }
    },
    series: [
      {
        name: '今年',
        type: 'bar',
        data: [],
        itemStyle: { color: '#3b82f6' },
        barWidth: '30%'
      },
      {
        name: '去年',
        type: 'bar',
        data: [],
        itemStyle: { color: '#9ca3af' },
        barWidth: '30%'
      }
    ]
  }
  comparisonChart.setOption(option)
}

// 更新销售额对比图
const updateComparisonChart = () => {
  if (!comparisonChart) return
  
  comparisonChart.setOption({
    xAxis: { data: comparisonData.categories },
    series: [
      { data: comparisonData.currentYear },
      { data: comparisonData.lastYear }
    ]
  })
}

// 获取趋势等级（用于显示趋势条）
const getTrendLevel = (growth) => {
  if (growth >= 30) return 5
  if (growth >= 20) return 4
  if (growth >= 10) return 3
  if (growth >= 0) return 2
  return 1
}

// 处理时间范围切换
const handleTimeRangeChange = (val) => {
  dateRange.value = []
  setTimeRange(val)
}

// 处理日期选择
const handleDateChange = (val) => {
  if (val && val.length === 2) {
    timeRange.value = ''
    // 这里可以添加自定义日期范围的数据获取逻辑
    getComparisonData()
    getTop10Data()
  }
}

// 处理导出
const handleExport = () => {
  exportExcel()
}

// 监听数据变化
watch(comparisonData, () => {
  updateComparisonChart()
}, { deep: true })

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  comparisonChart?.resize()
}

// 初始化
onMounted(async () => {
  await nextTick()
  
  // 初始化图表
  initComparisonChart()
  
  // 获取数据
  await Promise.all([
    getComparisonData(),
    getTop10Data()
  ])
  
  // 更新图表
  updateComparisonChart()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

// 清理
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  comparisonChart?.dispose()
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}
</style>
