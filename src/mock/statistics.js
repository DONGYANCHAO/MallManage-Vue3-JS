import Mock from 'mockjs'

const generateSalesTrend = (days = 7) => {
    const data = []
    const now = new Date()
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        data.push({
            date: `${date.getMonth() + 1}/${date.getDate()}`,
            sales: Mock.Random.float(10000, 100000, 2, 2),
            orders: Mock.Random.integer(100, 1000),
            visitors: Mock.Random.integer(500, 5000)
        })
    }
    return data
}

const categoryData = [
    { name: '手机数码', value: Mock.Random.integer(1000, 5000) },
    { name: '家用电器', value: Mock.Random.integer(800, 4000) },
    { name: '服装鞋帽', value: Mock.Random.integer(600, 3000) },
    { name: '食品饮料', value: Mock.Random.integer(400, 2000) },
    { name: '美妆护肤', value: Mock.Random.integer(300, 1500) },
    { name: '家居家装', value: Mock.Random.integer(200, 1000) }
]

const orderStatusData = [
    { name: '待付款', value: Mock.Random.integer(50, 200), color: '#909399' },
    { name: '待发货', value: Mock.Random.integer(30, 150), color: '#E6A23C' },
    { name: '待收货', value: Mock.Random.integer(20, 100), color: '#409EFF' },
    { name: '已完成', value: Mock.Random.integer(100, 500), color: '#67C23A' },
    { name: '已取消', value: Mock.Random.integer(10, 50), color: '#F56C6C' }
]

const top10Goods = Mock.mock({
    'list|10': [{
        'id|+1': 1,
        'name': '@ctitle(5,15)',
        'sales|100-5000': 1,
        'amount|1000-50000.2': 1,
        'category': '@pick(["手机数码", "家用电器", "服装鞋帽", "食品饮料"])'
    }]
})

export default function() {
    Mock.mock('/api/statistics/dashboard', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: {
                todaySales: Mock.Random.float(10000, 100000, 2, 2),
                todayOrders: Mock.Random.integer(100, 1000),
                todayUsers: Mock.Random.integer(50, 500),
                todayVisitors: Mock.Random.integer(500, 5000),
                salesGrowth: Mock.Random.float(-20, 50, 2, 2),
                ordersGrowth: Mock.Random.float(-20, 50, 2, 2),
                usersGrowth: Mock.Random.float(-20, 50, 2, 2),
                visitorsGrowth: Mock.Random.float(-20, 50, 2, 2)
            }
        }
    })

    Mock.mock('/api/statistics/sales-trend', 'get', ({ url }) => {
        const params = new URLSearchParams(url.split('?')[1])
        const days = parseInt(params.get('days')) || 7
        return {
            code: 200,
            msg: '获取成功',
            data: generateSalesTrend(days)
        }
    })

    Mock.mock('/api/statistics/category-percent', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: categoryData
        }
    })

    Mock.mock('/api/statistics/order-status', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: orderStatusData
        }
    })

    Mock.mock('/api/statistics/sales-chart', 'get', ({ url }) => {
        const params = new URLSearchParams(url.split('?')[1])
        const startDate = params.get('start_date')
        const endDate = params.get('end_date')
        
        const start = startDate ? new Date(startDate) : new Date()
        const end = endDate ? new Date(endDate) : new Date()
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                trend: generateSalesTrend(Math.min(days, 30)),
                totalSales: Mock.Random.float(100000, 1000000, 2, 2),
                totalOrders: Mock.Random.integer(1000, 10000),
                avgSales: Mock.Random.float(10000, 50000, 2, 2)
            }
        }
    })

    Mock.mock('/api/statistics/top10-goods', 'get', () => {
        return {
            code: 200,
            msg: '获取成功',
            data: top10Goods.list.sort((a, b) => b.sales - a.sales)
        }
    })

    Mock.mock('/api/statistics/export', 'get', () => {
        return {
            code: 200,
            msg: '导出成功',
            data: null
        }
    })
}
