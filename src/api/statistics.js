import axios from '~/axios'

export function getDashboardData() {
    return axios.get("/statistics/dashboard")
}

export function getSalesTrend(params) {
    return axios.get("/statistics/sales-trend", { params })
}

export function getCategoryPercent() {
    return axios.get("/statistics/category-percent")
}

export function getOrderStatus() {
    return axios.get("/statistics/order-status")
}

export function getSalesChart(params) {
    return axios.get("/statistics/sales-chart", { params })
}

export function getTop10Goods(params) {
    return axios.get("/statistics/top10-goods", { params })
}

export function exportSalesData(params) {
    return axios.get("/statistics/export", { params, responseType: 'blob' })
}
