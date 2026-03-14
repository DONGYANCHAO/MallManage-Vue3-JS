import axios from '~/axios'

export function getSeckillList(page = 1, params = {}) {
    return axios.get(`/seckill/list?page=${page}`, { params })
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

export function getSeckillUsers(id, page = 1) {
    return axios.get(`/seckill/users/${id}?page=${page}`)
}

export function getSeckillStats(id) {
    return axios.get(`/seckill/stats/${id}`)
}
