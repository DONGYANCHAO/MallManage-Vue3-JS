import Mock from 'mockjs'

// 秒杀活动数据
const seckillActivities = []
const statuses = ['未开始', '进行中', '已结束', '已取消']
const statusValues = [0, 1, 2, 3]

for (let i = 1; i <= 25; i++) {
    const startTime = new Date(Date.now() + Mock.Random.integer(-7, 7) * 24 * 60 * 60 * 1000)
    const endTime = new Date(startTime.getTime() + Mock.Random.integer(1, 3) * 60 * 60 * 1000)
    const status = Mock.Random.pick(statusValues)
    
    seckillActivities.push({
        id: i,
        title: Mock.Random.ctitle(8, 20) + '秒杀活动',
        goodsId: Mock.Random.integer(1, 100),
        goodsName: Mock.Random.ctitle(5, 15),
        goodsImage: Mock.Random.image('200x200', Mock.Random.color(), '商品'),
        originalPrice: Mock.Random.float(100, 1000, 2, 2),
        seckillPrice: Mock.Random.float(10, 500, 2, 2),
        stock: Mock.Random.integer(50, 500),
        sold: Mock.Random.integer(0, 50),
        limitPerUser: Mock.Random.integer(1, 5),
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        status: status,
        statusText: statuses[status],
        createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
        updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
    })
}

// 生成参与用户数据
function generateSeckillUsers(seckillId, count = 20) {
    const users = []
    for (let i = 1; i <= count; i++) {
        users.push({
            id: i,
            userId: Mock.Random.integer(1000, 9999),
            nickname: Mock.Random.cname(),
            avatar: Mock.Random.image('100x100', Mock.Random.color(), '头像'),
            seckillPrice: seckillActivities.find(s => s.id === seckillId)?.seckillPrice || 99.99,
            quantity: Mock.Random.integer(1, 3),
            totalAmount: 0,
            orderStatus: Mock.Random.pick(['待支付', '已支付', '已取消', '已退款']),
            createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
            payTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
        })
        users[i-1].totalAmount = (users[i-1].seckillPrice * users[i-1].quantity).toFixed(2)
    }
    return users
}

// 生成转化数据
function generateConversionData(seckillId) {
    const activity = seckillActivities.find(s => s.id === seckillId)
    if (!activity) return null
    
    const pv = Mock.Random.integer(1000, 10000)
    const uv = Math.floor(pv * Mock.Random.float(0.3, 0.6))
    const orderCount = activity.sold
    const payCount = Math.floor(orderCount * Mock.Random.float(0.8, 0.95))
    
    return {
        seckillId,
        pv,
        uv,
        orderCount,
        payCount,
        conversionRate: ((orderCount / uv) * 100).toFixed(2),
        payRate: ((payCount / orderCount) * 100).toFixed(2),
        totalAmount: (payCount * activity.seckillPrice).toFixed(2),
        stockConsumptionRate: ((activity.sold / activity.stock) * 100).toFixed(2)
    }
}

export default function() {
    // 获取秒杀活动列表
    Mock.mock(/\/api\/seckill\/list/, 'get', ({ url }) => {
        const params = new URLSearchParams(url.split('?')[1] || '')
        const page = parseInt(params.get('page')) || 1
        const pageSize = parseInt(params.get('pageSize')) || 10
        const status = params.get('status')
        const keyword = params.get('keyword')
        
        let list = [...seckillActivities]
        
        // 状态筛选
        if (status !== null && status !== '' && status !== undefined) {
            list = list.filter(item => item.status === parseInt(status))
        }
        
        // 关键词搜索
        if (keyword) {
            list = list.filter(item => 
                item.title.includes(keyword) || 
                item.goodsName.includes(keyword)
            )
        }
        
        // 分页
        const start = (page - 1) * pageSize
        const end = start + pageSize
        const pageList = list.slice(start, end)
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                list: pageList,
                total: list.length,
                page,
                pageSize
            }
        }
    })

    // 获取秒杀活动详情
    Mock.mock(/\/api\/seckill\/detail\/\d+/, 'get', ({ url }) => {
        const id = parseInt(url.match(/\/api\/seckill\/detail\/(\d+)/)[1])
        const activity = seckillActivities.find(item => item.id === id)
        
        if (!activity) {
            return {
                code: 404,
                msg: '活动不存在',
                data: null
            }
        }
        
        return {
            code: 200,
            msg: '获取成功',
            data: activity
        }
    })

    // 创建秒杀活动
    Mock.mock('/api/seckill/create', 'post', ({ body }) => {
        const data = JSON.parse(body)
        const newId = seckillActivities.length + 1
        const newActivity = {
            id: newId,
            ...data,
            sold: 0,
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        }
        seckillActivities.unshift(newActivity)
        
        return {
            code: 200,
            msg: '创建成功',
            data: newActivity
        }
    })

    // 更新秒杀活动
    Mock.mock('/api/seckill/update', 'post', ({ body }) => {
        const data = JSON.parse(body)
        const index = seckillActivities.findIndex(item => item.id === data.id)
        
        if (index === -1) {
            return {
                code: 404,
                msg: '活动不存在',
                data: null
            }
        }
        
        seckillActivities[index] = {
            ...seckillActivities[index],
            ...data,
            updateTime: new Date().toISOString()
        }
        
        return {
            code: 200,
            msg: '更新成功',
            data: seckillActivities[index]
        }
    })

    // 删除秒杀活动
    Mock.mock('/api/seckill/delete', 'post', ({ body }) => {
        const { id } = JSON.parse(body)
        const index = seckillActivities.findIndex(item => item.id === id)
        
        if (index === -1) {
            return {
                code: 404,
                msg: '活动不存在',
                data: null
            }
        }
        
        seckillActivities.splice(index, 1)
        
        return {
            code: 200,
            msg: '删除成功',
            data: null
        }
    })

    // 更新秒杀活动状态
    Mock.mock('/api/seckill/status', 'post', ({ body }) => {
        const { id, status } = JSON.parse(body)
        const index = seckillActivities.findIndex(item => item.id === id)
        
        if (index === -1) {
            return {
                code: 404,
                msg: '活动不存在',
                data: null
            }
        }
        
        seckillActivities[index].status = status
        seckillActivities[index].statusText = statuses[status]
        seckillActivities[index].updateTime = new Date().toISOString()
        
        return {
            code: 200,
            msg: '状态更新成功',
            data: seckillActivities[index]
        }
    })

    // 获取秒杀活动参与用户
    Mock.mock(/\/api\/seckill\/users\/\d+/, 'get', ({ url }) => {
        const id = parseInt(url.match(/\/api\/seckill\/users\/(\d+)/)[1])
        const params = new URLSearchParams(url.split('?')[1] || '')
        const page = parseInt(params.get('page')) || 1
        const pageSize = parseInt(params.get('pageSize')) || 10
        
        const users = generateSeckillUsers(id, 50)
        const start = (page - 1) * pageSize
        const end = start + pageSize
        
        return {
            code: 200,
            msg: '获取成功',
            data: {
                list: users.slice(start, end),
                total: users.length,
                page,
                pageSize
            }
        }
    })

    // 获取秒杀活动转化数据
    Mock.mock(/\/api\/seckill\/conversion\/\d+/, 'get', ({ url }) => {
        const id = parseInt(url.match(/\/api\/seckill\/conversion\/(\d+)/)[1])
        const data = generateConversionData(id)
        
        if (!data) {
            return {
                code: 404,
                msg: '活动不存在',
                data: null
            }
        }
        
        return {
            code: 200,
            msg: '获取成功',
            data
        }
    })
}
