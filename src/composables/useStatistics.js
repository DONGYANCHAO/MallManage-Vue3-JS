import { ref, reactive } from 'vue'
import { 
    getDashboardData, 
    getSalesTrend, 
    getCategoryRatio, 
    getOrderStatus,
    getSalesComparison,
    getSalesTop10,
    exportSalesData
} from '~/api/statistics'
import { toast } from '~/composables/util'

// 仪表盘数据
export function useDashboard() {
    const loading = ref(false)
    const dashboardData = reactive({
        totalSales: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalGoods: 0,
        todaySales: 0,
        todayOrders: 0,
        todayUsers: 0,
        todayGoods: 0,
        salesGrowth: 0,
        ordersGrowth: 0,
        usersGrowth: 0,
        goodsGrowth: 0
    })

    const getData = async () => {
        loading.value = true
        try {
            const res = await getDashboardData()
            if (res.code === 200) {
                Object.assign(dashboardData, res.data)
            }
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        dashboardData,
        getData
    }
}

// 销售趋势
export function useSalesTrend() {
    const loading = ref(false)
    const trendData = ref([])
    const days = ref(7)

    const getData = async () => {
        loading.value = true
        try {
            const res = await getSalesTrend({ days: days.value })
            if (res.code === 200) {
                trendData.value = res.data
            }
        } finally {
            loading.value = false
        }
    }

    const setDays = (d) => {
        days.value = d
        getData()
    }

    return {
        loading,
        trendData,
        days,
        getData,
        setDays
    }
}

// 分类占比
export function useCategoryRatio() {
    const loading = ref(false)
    const ratioData = ref([])

    const getData = async () => {
        loading.value = true
        try {
            const res = await getCategoryRatio()
            if (res.code === 200) {
                ratioData.value = res.data
            }
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        ratioData,
        getData
    }
}

// 订单状态
export function useOrderStatus() {
    const loading = ref(false)
    const statusData = ref([])

    const getData = async () => {
        loading.value = true
        try {
            const res = await getOrderStatus()
            if (res.code === 200) {
                statusData.value = res.data
            }
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        statusData,
        getData
    }
}

// 销售图表页面
export function useSalesChart() {
    const loading = ref(false)
    const timeRange = ref('month')
    const comparisonData = reactive({
        categories: [],
        currentYear: [],
        lastYear: []
    })
    const top10Data = ref([])

    const queryParams = reactive({
        startDate: '',
        endDate: ''
    })

    // 获取销售额对比数据
    const getComparisonData = async () => {
        loading.value = true
        try {
            const res = await getSalesComparison(queryParams)
            if (res.code === 200) {
                Object.assign(comparisonData, res.data)
            }
        } finally {
            loading.value = false
        }
    }

    // 获取TOP10数据
    const getTop10Data = async () => {
        loading.value = true
        try {
            const res = await getSalesTop10(queryParams)
            if (res.code === 200) {
                top10Data.value = res.data
            }
        } finally {
            loading.value = false
        }
    }

    // 导出Excel
    const exportExcel = async () => {
        try {
            const res = await exportSalesData(queryParams)
            const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
            const link = document.createElement('a')
            link.href = URL.createObjectURL(blob)
            link.download = `销售数据_${new Date().toISOString().split('T')[0]}.xlsx`
            link.click()
            toast('导出成功')
        } catch (error) {
            toast('导出失败', 'error')
        }
    }

    // 设置时间范围
    const setTimeRange = (range) => {
        timeRange.value = range
        const now = new Date()
        const endDate = now.toISOString().split('T')[0]
        let startDate = ''
        
        switch (range) {
            case 'week':
                startDate = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                break
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
                break
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0]
                break
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
        }
        
        queryParams.startDate = startDate
        queryParams.endDate = endDate
        getComparisonData()
        getTop10Data()
    }

    return {
        loading,
        timeRange,
        comparisonData,
        top10Data,
        queryParams,
        getComparisonData,
        getTop10Data,
        exportExcel,
        setTimeRange
    }
}
