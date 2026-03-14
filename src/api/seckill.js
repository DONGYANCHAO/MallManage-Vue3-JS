import axios from '~/axios'

export function getSeckillList(params) {
    return axios.get("/seckill/list", { params })
}

export function createSeckill(data) {
    return axios.post("/seckill/create", data)
}

export function updateSeckill(data) {
    return axios.post("/seckill/update", data)
}

export function deleteSeckill(id) {
    return axios.post("/seckill/delete", { id })
}

export function getSeckillDetail(id) {
    return axios.get(`/seckill/detail/${id}`)
}

export function updateSeckillStatus(id, status) {
    return axios.post("/seckill/status", { id, status })
}
