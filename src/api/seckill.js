import axios from '~/axios'

// 获取秒杀活动列表
export function getSeckillList(params) {
    return axios.get("/seckill/list", { params })
}

// 获取秒杀活动详情
export function getSeckillDetail(id) {
    return axios.get(`/seckill/detail/${id}`)
}

// 创建秒杀活动
export function createSeckill(data) {
    return axios.post("/seckill/create", data)
}

// 更新秒杀活动
export function updateSeckill(data) {
    return axios.post("/seckill/update", data)
}

// 删除秒杀活动
export function deleteSeckill(id) {
    return axios.post("/seckill/delete", { id })
}

// 更新秒杀活动状态
export function updateSeckillStatus(id, status) {
    return axios.post("/seckill/status", { id, status })
}

// 获取秒杀活动参与用户
export function getSeckillUsers(id, params) {
    return axios.get(`/seckill/users/${id}`, { params })
}

// 获取秒杀活动转化数据
export function getSeckillConversion(id) {
    return axios.get(`/seckill/conversion/${id}`)
}
