import Mock from 'mockjs'

const generateDateRange = (days = 30) => {
  const dates = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
    dates.push(d.toISOString().slice(5, 10))
  }
  return dates
}

export default function() {
  Mock.mock('/api/statistics/dashboard', 'get', () => {
    return {
      code: 200,
      msg: '获取成功',
      data: {
        today_sales: Mock.Random.float(10000, 50000, 2, 2),
        today_orders: Mock.Random.integer(100, 500),
        today_users: Mock.Random.integer(50, 200),
        today_views: Mock.Random.integer(1000, 5000),
        sales_growth: Mock.Random.float(-10, 20, 1, 1),
        order_growth: Mock.Random.float(-5, 15, 1, 1),
        user_growth: Mock.Random.float(0, 25, 1, 1),
        view_growth: Mock.Random.float(-8, 18, 1, 1)
      }
    }
  })

  Mock.mock('/api/statistics/sales/trend', 'get', () => {
    const dates = generateDateRange(15)
    const sales = dates.map(() => Mock.Random.integer(5000, 20000))
    const orders = dates.map(() => Mock.Random.integer(50, 300))
    return {
      code: 200,
      msg: '获取成功',
      data: {
        dates,
        sales,
        orders
      }
    }
  })

  Mock.mock('/api/statistics/category/ratio', 'get', () => {
    return {
      code: 200,
      msg: '获取成功',
      data: [
        { name: '手机数码', value: Mock.Random.integer(30, 45) },
        { name: '家用电器', value: Mock.Random.integer(15, 25) },
        { name: '服装鞋帽', value: Mock.Random.integer(10, 20) },
        { name: '食品饮料', value: Mock.Random.integer(5, 15) },
        { name: '其他', value: Mock.Random.integer(3, 10) }
      ]
    }
  })

  Mock.mock('/api/statistics/order/status', 'get', () => {
    return {
      code: 200,
      msg: '获取成功',
      data: [
        { name: '待付款', value: Mock.Random.integer(5, 15) },
        { name: '待发货', value: Mock.Random.integer(10, 20) },
        { name: '待收货', value: Mock.Random.integer(20, 30) },
        { name: '已完成', value: Mock.Random.integer(35, 50) },
        { name: '已取消', value: Mock.Random.integer(5, 10) }
      ]
    }
  })

  Mock.mock('/api/statistics/realtime', 'get', () => {
    return {
      code: 200,
      msg: '获取成功',
      data: {
        current_online: Mock.Random.integer(100, 500),
        today_payment: Mock.Random.float(5000, 20000, 2, 2),
        today_refund: Mock.Random.float(100, 1000, 2, 2),
        conversion_rate: Mock.Random.float(1, 5, 1, 1)
      }
    }
  })

  Mock.mock(/\/api\/statistics\/sales\/chart/, 'get', () => {
    const dates = generateDateRange(30)
    const current = dates.map(() => Mock.Random.integer(5000, 20000))
    const previous = dates.map(() => Mock.Random.integer(4000, 18000))
    return {
      code: 200,
      msg: '获取成功',
      data: {
        dates,
        current,
        previous
      }
    }
  })

  Mock.mock('/api/statistics/sales/top10', 'get', () => {
    const goods = []
    for (let i = 1; i <= 10; i++) {
      goods.push({
        id: i,
        name: Mock.Random.ctitle(4, 8),
        sales: Mock.Random.integer(100, 1000),
        amount: Mock.Random.float(10000, 100000, 2, 2)
      })
    }
    return {
      code: 200,
      msg: '获取成功',
      data: goods.sort((a, b) => b.sales - a.sales)
    }
  })

  Mock.mock(/\/api\/statistics\/sales\/export/, 'get', () => {
    return {
      code: 200,
      msg: '导出成功',
      data: 'http://example.com/export.xlsx'
    }
  })
}
