import { ref, reactive } from 'vue'
import { getDashboardData, getSalesChartData, getSalesTop10 } from '~/api/statistics'
import { toast } from '~/composables/util'

export function useStatistics() {
    const dashboardData = reactive({
        today_sales: 0,
        today_orders: 0,
        today_users: 0,
        today_views: 0,
        sales_growth: 0,
        order_growth: 0,
        user_growth: 0,
        view_growth: 0
    })

    const salesChartData = reactive({
        dates: [],
        current: [],
        previous: []
    })

    const top10Data = ref([])
    const loading = ref(false)

    const fetchDashboard = async () => {
        try {
            const res = await getDashboardData()
            Object.assign(dashboardData, res.data)
        } catch (e) {
            toast('获取数据失败')
        }
    }

    const fetchSalesChart = async (params) => {
        loading.value = true
        try {
            const res = await getSalesChartData(params)
            Object.assign(salesChartData, res.data)
        } catch (e) {
            toast('获取数据失败')
        } finally {
            loading.value = false
        }
    }

    const fetchTop10 = async () => {
        try {
            const res = await getSalesTop10()
            top10Data.value = res.data
        } catch (e) {
            toast('获取数据失败')
        }
    }

    return {
        dashboardData,
        salesChartData,
        top10Data,
        loading,
        fetchDashboard,
        fetchSalesChart,
        fetchTop10
    }
}
