import Mock from 'mockjs'

const seckillList = []
for (let i = 1; i <= 50; i++) {
  const startDate = Mock.Random.date('yyyy-MM-dd HH:mm:ss')
  const endDate = new Date(new Date(startDate).getTime() + 2 * 24 * 60 * 60 * 1000)
  seckillList.push({
    id: i,
    title: Mock.Random.ctitle(6, 12),
    goods_name: Mock.Random.ctitle(4, 8),
    goods_id: Mock.Random.integer(1, 100),
    original_price: Mock.Random.float(10, 1000, 2, 2),
    seckill_price: Mock.Random.float(5, 500, 2, 2),
    stock: Mock.Random.integer(10, 500),
    sold: Mock.Random.integer(0, 500),
    status: Mock.Random.integer(0, 3),
    start_time: startDate,
    end_time: endDate.toISOString().slice(0, 19).replace('T', ' '),
    created_at: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

const users = []
for (let i = 1; i <= 100; i++) {
  users.push({
    id: i,
    nickname: Mock.Random.cname(),
    avatar: Mock.Random.image('50x50', Mock.Random.color(), '用户'),
    phone: '13' + Mock.Random.string('number', 9),
    order_no: Mock.Random.string('upper', 12),
    amount: Mock.Random.float(5, 500, 2, 2),
    created_at: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

export default function() {
  Mock.mock(/\/api\/seckill\/list/, 'get', ({url}) => {
    const params = new URLSearchParams(url.split('?')[1])
    const page = parseInt(params.get('page')) || 1
    const status = params.get('status')
    const keyword = params.get('keyword')
    
    let list = seckillList
    if (status !== null && status !== '') {
      list = list.filter(item => item.status === parseInt(status))
    }
    if (keyword) {
      list = list.filter(item => item.title.includes(keyword) || item.goods_name.includes(keyword))
    }
    
    const pageSize = 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const result = list.slice(start, end)
    
    return {
      code: 200,
      msg: '获取成功',
      data: {
        list: result,
        total: list.length,
        page: page,
        page_size: pageSize
      }
    }
  })

  Mock.mock('/api/seckill/create', 'post', () => {
    return {
      code: 200,
      msg: '创建成功',
      data: null
    }
  })

  Mock.mock('/api/seckill/update', 'post', () => {
    return {
      code: 200,
      msg: '更新成功',
      data: null
    }
  })

  Mock.mock('/api/seckill/delete', 'post', () => {
    return {
      code: 200,
      msg: '删除成功',
      data: null
    }
  })

  Mock.mock(/\/api\/seckill\/detail\/\d+/, 'get', ({url}) => {
    const id = url.match(/\/(\d+)$/)[1]
    const item = seckillList.find(item => item.id === parseInt(id))
    return {
      code: 200,
      msg: '获取成功',
      data: {
        ...item,
        users: users.slice(0, 20),
        stock_consume: [
          { time: '00:00', count: Mock.Random.integer(0, 20) },
          { time: '04:00', count: Mock.Random.integer(0, 10) },
          { time: '08:00', count: Mock.Random.integer(10, 50) },
          { time: '12:00', count: Mock.Random.integer(20, 80) },
          { time: '16:00', count: Mock.Random.integer(10, 40) },
          { time: '20:00', count: Mock.Random.integer(5, 30) }
        ],
        conversion: {
          view: Mock.Random.integer(1000, 5000),
          cart: Mock.Random.integer(200, 1000),
          order: Mock.Random.integer(50, 200),
          pay: Mock.Random.integer(10, 100)
        }
      }
    }
  })

  Mock.mock('/api/seckill/status', 'post', () => {
    return {
      code: 200,
      msg: '状态更新成功',
      data: null
    }
  })
}
