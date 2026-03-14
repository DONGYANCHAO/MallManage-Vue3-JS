import axios from '~/axios'

// 获取仪表盘统计数据
export function getDashboardData() {
    return axios.get("/statistics/dashboard")
}

// 获取销售趋势数据
export function getSalesTrend(params) {
    return axios.get("/statistics/sales/trend", { params })
}

// 获取分类占比数据
export function getCategoryRatio() {
    return axios.get("/statistics/category/ratio")
}

// 获取订单状态分布
export function getOrderStatus() {
    return axios.get("/statistics/order/status")
}

// 获取销售额对比数据
export function getSalesComparison(params) {
    return axios.get("/statistics/sales/comparison", { params })
}

// 获取销售排行TOP10
export function getSalesTop10(params) {
    return axios.get("/statistics/sales/top10", { params })
}

// 导出销售数据
export function exportSalesData(params) {
    return axios.get("/statistics/sales/export", { 
        params,
        responseType: 'blob'
    })
}
