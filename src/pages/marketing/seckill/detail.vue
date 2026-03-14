<template>
  <div class="p-4" v-loading="loading">
    <el-card shadow="hover" class="mb-6">
      <template #header>
        <div class="flex justify-between items-center">
          <span>活动详情</span>
          <el-tag :type="getStatusType(detailData.status)" size="large">
            {{ getStatusText(detailData.status) }}
          </el-tag>
        </div>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="活动名称">{{ detailData.title }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ detailData.goods_name }}</el-descriptions-item>
        <el-descriptions-item label="商品ID">{{ detailData.goods_id }}</el-descriptions-item>
        <el-descriptions-item label="原价">¥{{ detailData.original_price }}</el-descriptions-item>
        <el-descriptions-item label="秒杀价">¥{{ detailData.seckill_price }}</el-descriptions-item>
        <el-descriptions-item label="总库存">{{ detailData.stock }}</el-descriptions-item>
        <el-descriptions-item label="已售">{{ detailData.sold }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ detailData.start_time }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ detailData.end_time }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.created_at }}</el-descriptions-item>
        <el-descriptions-item label="剩余库存">{{ (detailData.stock - detailData.sold) > 0 ? (detailData.stock - detailData.sold) : 0 }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-row :gutter="16" class="mb-6">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>库存消耗趋势</template>
          <div ref="stockChartRef" class="h-72"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>转化漏斗</template>
          <div class="h-72">
            <el-steps direction="vertical" :active="4">
              <el-step title="浏览量" :description="`${detailData.conversion?.view || 0} 人`" />
              <el-step title="加购量" :description="`${detailData.conversion?.cart || 0} 人`" />
              <el-step title="下单量" :description="`${detailData.conversion?.order || 0} 人`" />
              <el-step title="支付量" :description="`${detailData.conversion?.pay || 0} 人`" />
            </el-steps>
            <div class="mt-4 grid grid-cols-3 gap-4">
              <div class="text-center p-2 bg-blue-50 rounded">
                <p class="text-gray-500 text-sm">加购转化率</p>
                <p class="text-lg font-bold text-blue-500">
                  {{ detailData.conversion ? ((detailData.conversion.cart / detailData.conversion.view) * 100).toFixed(1) : 0 }}%
                </p>
              </div>
              <div class="text-center p-2 bg-green-50 rounded">
                <p class="text-gray-500 text-sm">下单转化率</p>
                <p class="text-lg font-bold text-green-500">
                  {{ detailData.conversion ? ((detailData.conversion.order / detailData.conversion.cart) * 100).toFixed(1) : 0 }}%
                </p>
              </div>
              <div class="text-center p-2 bg-purple-50 rounded">
                <p class="text-gray-500 text-sm">支付转化率</p>
                <p class="text-lg font-bold text-purple-500">
                  {{ detailData.conversion ? ((detailData.conversion.pay / detailData.conversion.order) * 100).toFixed(1) : 0 }}%
                </p>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover">
      <template #header>参与用户</template>
      <el-table :data="detailData.users || []" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="nickname" label="昵称" min-width="100">
          <template #default="scope">
            <div class="flex items-center">
              <el-image :src="scope.row.avatar" style="width: 30px; height: 30px; margin-right: 8px;" fit="cover" />
              {{ scope.row.nickname }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="order_no" label="订单号" min-width="150" />
        <el-table-column prop="amount" label="支付金额" width="120">
          <template #default="scope">¥{{ scope.row.amount }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="支付时间" min-width="150" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useSeckillDetail } from '~/composables/useSeckill'
import * as echarts from 'echarts'

const route = useRoute()
const { detailData, loading, fetchDetail } = useSeckillDetail()
const stockChartRef = ref(null)

const getStatusType = (status) => {
  const types = ['info', 'success', 'warning', 'danger']
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = ['未开始', '进行中', '已结束', '已下架']
  return texts[status] || '未知'
}

let stockChart = null

const initStockChart = () => {
  if (stockChartRef.value && detailData.value?.stock_trend) {
    const data = detailData.value.stock_trend
    stockChart = echarts.init(stockChartRef.value)
    stockChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: data.map(item => item.time) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '剩余库存',
          type: 'line',
          stack: 'Total',
          data: data.map(item => item.stock),
          areaStyle: {}
        }
      ]
    })
  } else if (stockChartRef.value) {
    const mockData = Array(10).fill(0).map((_, i) => ({
      time: `${i}:00`,
      stock: Math.max(0, 100 - i * 10)
    }))
    stockChart = echarts.init(stockChartRef.value)
    stockChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: mockData.map(item => item.time) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '剩余库存',
          type: 'line',
          stack: 'Total',
          data: mockData.map(item => item.stock),
          areaStyle: {}
        }
      ]
    })
  }
}

const disposeChart = () => {
  if (stockChart) { stockChart.dispose(); stockChart = null }
}

onMounted(() => {
  const id = route.params.id || route.query.id
  if (id) {
    fetchDetail(id).then(() => {
      nextTick(() => {
        disposeChart()
        initStockChart()
      })
    })
  }
})

onUnmounted(() => {
  disposeChart()
})
</script>
