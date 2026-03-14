import axios from '~/axios'

export function getDashboardData() {
    return axios.get("/statistics/dashboard")
}

export function getSalesTrend() {
    return axios.get("/statistics/sales/trend")
}

export function getCategoryRatio() {
    return axios.get("/statistics/category/ratio")
}

export function getOrderStatus() {
    return axios.get("/statistics/order/status")
}

export function getRealtimeData() {
    return axios.get("/statistics/realtime")
}

export function getSalesChartData(params) {
    return axios.get("/statistics/sales/chart", { params })
}

export function getSalesTop10() {
    return axios.get("/statistics/sales/top10")
}

export function exportSalesData(params) {
    return axios.get("/statistics/sales/export", { params })
}
