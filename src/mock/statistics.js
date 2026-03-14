import Mock from 'mockjs'

// 仪表盘统计数据
const dashboardData = {
    totalSales: 1234567.89,
    totalOrders: 8765,
    totalUsers: 23456,
    totalGoods: 3456,
    todaySales: 12345.67,
    todayOrders: 123,
    todayUsers: 45,
    todayGoods: 12,
    salesGrowth: 12.5,
    ordersGrowth: 8.3,
    usersGrowth: 15.2,
    goodsGrowth: -2.1
}

// 生成销售趋势数据
function generateSalesTrend(days = 7) {
    const data = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        data.push({
            date: date.toISOString().split('T')[0],
            sales: Mock.Random.float(5000, 50000, 2, 2),
            orders: Mock.Random.integer(50, 500),
            users: Mock.Random.integer(100, 1000)
        })
    }
    return data
}

// 分类占比数据
const categoryRatio = [
    { name: '手机数码', value: 35 },
    { name: '家用电器', value: 25 },
    { name: '服装鞋帽', value: 20 },
    { name: '美妆护肤', value: 10 },
    { name: '食品饮料', value: 8 },
    { name: '其他', value: 2 }
]

// 订单状态分布
const orderStatus = [
    { name: '已完成', value: 5234 },
    { name: '待发货', value: 1234 },
    { name: '待付款', value: 876 },
    { name: '已取消', value: 654 },
    { name: '退款中', value: 432 },
    { name: '已退款', value: 335 }
]

// 生成销售额对比数据
function generateSalesComparison() {
    const categories = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    const currentYear = categories.map(() => Mock.Random.float(100000, 500000, 2, 2))
    const lastYear = categories.map(() => Mock.Random.float(80000, 450000, 2, 2))
    return {
        categories,
        currentYear,
        lastYear
    }
}

// 生成销售排行TOP10
function generateSalesTop10() {
    const goods = []
    for (let i = 1; i <= 10; i++) {
        goods.push({
            rank: i,
            id: i,
            name: Mock.Random.ctitle(5, 15),
            sales: Mock.Random.integer(1000, 10000),
            amount: Mock.Random.float(50000, 500000, 2, 2),
            growth: Mock.Random.float(-20, 50, 1, 1)
        })
    }
    return goods.sort((a, b) => b.sales - a.sales)
}

export default function() {
    // 获取仪表盘统计数据
    Mock.mock('/api/statistics/dashboard', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: dashboardData
        }
    })

    // 获取销售趋势数据
    Mock.mock(/\/api\/statistics\/sales\/trend/, 'get', ({ url }) => {
        const params = new URLSearchParams(url.split('?')[1] || '')
        const days = parseInt(params.get('days')) || 7
        return {
            code: 200,
            msg: '获取成功',
            data: generateSalesTrend(days)
        }
    })

    // 获取分类占比数据
    Mock.mock('/api/statistics/category/ratio', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: categoryRatio
        }
    })

    // 获取订单状态分布
    Mock.mock('/api/statistics/order/status', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: orderStatus
        }
    })

    // 获取销售额对比数据
    Mock.mock(/\/api\/statistics\/sales\/comparison/, 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: generateSalesComparison()
        }
    })

    // 获取销售排行TOP10
    Mock.mock(/\/api\/statistics\/sales\/top10/, 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: generateSalesTop10()
        }
    })

    // 导出销售数据
    Mock.mock('/api/statistics/sales/export', 'get', () => {
        return {
            code: 200,
            msg: '导出成功',
            data: null
        }
    })
}
