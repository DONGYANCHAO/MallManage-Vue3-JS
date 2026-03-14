import { ref, reactive } from 'vue'
import { 
    getDashboardData, 
    getSalesTrend, 
    getCategoryPercent, 
    getOrderStatus,
    getSalesChart,
    getTop10Goods,
    exportSalesData 
} from '~/api/statistics'
import { toast } from '~/composables/util'

export function useDashboard() {
    const loading = ref(false)
    const dashboardData = ref({
        todaySales: 0,
        todayOrders: 0,
        todayUsers: 0,
        todayVisitors: 0,
        salesGrowth: 0,
        ordersGrowth: 0,
        usersGrowth: 0,
        visitorsGrowth: 0
    })

    const fetchDashboard = async () => {
        loading.value = true
        try {
            const res = await getDashboardData()
            dashboardData.value = res.data
        } catch (e) {
            toast('获取数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        dashboardData,
        fetchDashboard
    }
}

export function useSalesTrend() {
    const loading = ref(false)
    const trendData = ref([])

    const fetchTrend = async (days = 7) => {
        loading.value = true
        try {
            const res = await getSalesTrend({ days })
            trendData.value = res.data
        } catch (e) {
            toast('获取趋势数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        trendData,
        fetchTrend
    }
}

export function useCategoryChart() {
    const loading = ref(false)
    const categoryData = ref([])

    const fetchCategory = async () => {
        loading.value = true
        try {
            const res = await getCategoryPercent()
            categoryData.value = res.data
        } catch (e) {
            toast('获取分类数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        categoryData,
        fetchCategory
    }
}

export function useOrderStatusChart() {
    const loading = ref(false)
    const statusData = ref([])

    const fetchStatus = async () => {
        loading.value = true
        try {
            const res = await getOrderStatus()
            statusData.value = res.data
        } catch (e) {
            toast('获取订单状态数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        statusData,
        fetchStatus
    }
}

export function useSalesChart() {
    const loading = ref(false)
    const chartData = ref({
        trend: [],
        totalSales: 0,
        totalOrders: 0,
        avgSales: 0
    })
    const top10Data = ref([])

    const dateRange = reactive({
        start_date: '',
        end_date: ''
    })

    const fetchChart = async () => {
        loading.value = true
        try {
            const params = {}
            if (dateRange.start_date) params.start_date = dateRange.start_date
            if (dateRange.end_date) params.end_date = dateRange.end_date
            
            const res = await getSalesChart(params)
            chartData.value = res.data
        } catch (e) {
            toast('获取销售数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    const fetchTop10 = async () => {
        try {
            const res = await getTop10Goods()
            top10Data.value = res.data
        } catch (e) {
            toast('获取TOP10数据失败', 'error')
        }
    }

    const handleExport = async () => {
        try {
            const res = await exportSalesData(dateRange)
            toast('导出成功')
            return res
        } catch (e) {
            toast('导出失败', 'error')
        }
    }

    return {
        loading,
        chartData,
        top10Data,
        dateRange,
        fetchChart,
        fetchTop10,
        handleExport
    }
}
