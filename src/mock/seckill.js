import Mock from 'mockjs'

const seckillList = Mock.mock({
    'list|50': [{
        'id|+1': 1,
        'name': '@ctitle(5,15)',
        'goods_id|1-100': 1,
        'goods_name': '@ctitle(5,10)',
        'goods_cover': '@image("200x200")',
        'original_price|50-5000.2': 1,
        'seckill_price|10-1000.2': 1,
        'stock|10-500': 1,
        'sold|0-500': 1,
        'limit_num|1-5': 1,
        'start_time': '@datetime',
        'end_time': '@datetime',
        'status|1-4': 1,
        'created_at': '@datetime'
    }]
})

const seckillUsers = Mock.mock({
    'list|100': [{
        'id|+1': 1,
        'user_id|1-1000': 1,
        'user_nickname': '@cname',
        'user_avatar': '@image("100x100")',
        'order_no': '@guid',
        'quantity|1-5': 1,
        'total_price|10-500.2': 1,
        'status|1-3': 1,
        'created_at': '@datetime'
    }]
})

export default function() {
    Mock.mock(/\/api\/seckill\/list/, 'get', ({ url }) => {
        const params = new URLSearchParams(url.split('?')[1])
        const page = parseInt(params.get('page')) || 1
        const status = params.get('status')
        const keyword = params.get('keyword') || ''
        
        let filteredList = seckillList.list
        
        if (status !== null && status !== '') {
            filteredList = filteredList.filter(item => item.status == status)
        }
        
        if (keyword) {
            filteredList = filteredList.filter(item => 
                item.name.includes(keyword) || item.goods_name.includes(keyword)
            )
        }
        
        const pageSize = 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                list: filteredList.slice(start, end),
                total: filteredList.length,
                page,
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

    Mock.mock(/\/api\/seckill\/detail/, 'get', ({ url }) => {
        const id = url.match(/\/api\/seckill\/detail\/(\d+)/)[1]
        const item = seckillList.list.find(i => i.id == id)
        
        if (item) {
            return {
                code: 200,
                msg: '获取成功',
                data: {
                    ...item,
                    description: Mock.Random.cparagraph(3),
                    rules: ['每人限购' + item.limit_num + '件', '秒杀商品不退不换', '虚拟商品不参与活动']
                }
            }
        }
        return {
            code: 404,
            msg: '活动不存在',
            data: null
        }
    })

    Mock.mock(/\/api\/seckill\/users/, 'get', ({ url }) => {
        const match = url.match(/\/api\/seckill\/users\/(\d+)/)
        const id = match ? match[1] : 1
        const params = new URLSearchParams(url.split('?')[1])
        const page = parseInt(params.get('page')) || 1
        
        const pageSize = 10
        const start = (page - 1) * pageSize
        const end = start + pageSize
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                list: seckillUsers.list.slice(start, end),
                total: seckillUsers.list.length,
                page,
                page_size: pageSize
            }
        }
    })

    Mock.mock(/\/api\/seckill\/stats/, 'get', ({ url }) => {
        const id = url.match(/\/api\/seckill\/stats\/(\d+)/)[1]
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                totalViews: Mock.Random.integer(1000, 50000),
                totalParticipants: Mock.Random.integer(100, 5000),
                totalOrders: Mock.Random.integer(50, 2000),
                successRate: Mock.Random.float(50, 95, 2, 2),
                conversionRate: Mock.Random.float(10, 50, 2, 2),
                avgOrderAmount: Mock.Random.float(50, 500, 2, 2)
            }
        }
    })
}
