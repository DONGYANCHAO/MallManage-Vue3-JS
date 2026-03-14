<template>
  <div class="p-4">
    <el-card shadow="hover" class="mb-6">
      <template #header>时间筛选</template>
      <div class="flex flex-wrap gap-4 items-center">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="w-80"
        />
        <el-select v-model="compareType" class="w-40">
          <el-option label="按日对比" value="day" />
          <el-option label="按周对比" value="week" />
          <el-option label="按月对比" value="month" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button type="success" @click="handleExport">导出Excel</el-button>
      </div>
    </el-card>

    <el-card shadow="hover" class="mb-6">
      <template #header>销售额对比</template>
      <div ref="salesChartRef" class="h-96"></div>
    </el-card>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>销量TOP10</template>
          <div class="h-96 overflow-auto">
            <el-table :data="top10Data" border>
              <el-table-column prop="id" label="排名" width="80">
                <template #default="scope">
                  <span :class="scope.$index < 3 ? 'text-red-500 font-bold' : ''">
                    {{ scope.$index + 1 }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="商品名称" />
              <el-table-column prop="sales" label="销量" width="100" />
              <el-table-column prop="amount" label="销售额" width="120">
                <template #default="scope">¥{{ scope.row.amount }}</template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>销售额TOP10</template>
          <div ref="top10ChartRef" class="h-96"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { useStatistics } from '~/composables/useStatistics'
import { exportSalesData } from '~/api/statistics'
import { toast } from '~/composables/util'
import * as echarts from 'echarts'

const { salesChartData, top10Data, fetchSalesChart, fetchTop10 } = useStatistics()

const salesChartRef = ref(null)
const top10ChartRef = ref(null)
const dateRange = ref([])
const compareType = ref('day')

let salesChart = null
let top10Chart = null

const initCharts = () => {
  if (salesChartRef.value && salesChartData.dates.length > 0) {
    salesChart = echarts.init(salesChartRef.value)
    salesChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['本期', '同期'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: salesChartData.dates },
      yAxis: { type: 'value' },
      series: [
        { name: '本期', type: 'bar', barWidth: '40%', data: salesChartData.current },
        { name: '同期', type: 'bar', barWidth: '40%', data: salesChartData.previous }
      ]
    })
  }

  if (top10ChartRef.value && top10Data.value.length > 0) {
    const names = top10Data.value.map(item => item.name).reverse()
    const sales = top10Data.value.map(item => item.sales).reverse()
    top10Chart = echarts.init(top10ChartRef.value)
    top10Chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: names },
      series: [
        {
          name: '销量',
          type: 'bar',
          data: sales,
          itemStyle: {
            color: function(params) {
              const colors = ['#c23531', '#2f4554', '#61a0a8', '#d48265', '#91c7ae', '#749f83', '#ca8622', '#bda29a', '#6e7074', '#546570']
              return colors[params.dataIndex % 10]
            }
          }
        }
      ]
    })
  }
}

const disposeCharts = () => {
  if (salesChart) { salesChart.dispose(); salesChart = null }
  if (top10Chart) { top10Chart.dispose(); top10Chart = null }
}

const handleSearch = async () => {
  const params = {
    start_date: dateRange.value?.[0] || '',
    end_date: dateRange.value?.[1] || '',
    compare_type: compareType.value
  }
  await fetchSalesChart(params)
  await fetchTop10()
  nextTick(() => {
    disposeCharts()
    initCharts()
  })
}

const handleExport = async () => {
  try {
    await exportSalesData({
      start_date: dateRange.value?.[0] || '',
      end_date: dateRange.value?.[1] || ''
    })
    toast('导出成功')
  } catch (e) {
    toast('导出失败')
  }
}

onMounted(() => {
  handleSearch()
})

onUnmounted(() => {
  disposeCharts()
})
</script>
