import { ref, reactive } from 'vue'
import { 
    getSeckillList, 
    createSeckill, 
    updateSeckill, 
    deleteSeckill,
    getSeckillDetail,
    getSeckillUsers,
    getSeckillStats 
} from '~/api/seckill'
import { toast } from '~/composables/util'

export function useSeckillList() {
    const loading = ref(false)
    const tableData = ref([])
    const total = ref(0)
    const currentPage = ref(1)
    const pageSize = ref(10)

    const searchForm = reactive({
        status: '',
        keyword: ''
    })

    const fetchData = async () => {
        loading.value = true
        try {
            const res = await getSeckillList(currentPage.value, searchForm)
            tableData.value = res.data.list
            total.value = res.data.total
        } catch (e) {
            toast('获取数据失败', 'error')
        } finally {
            loading.value = false
        }
    }

    const handlePageChange = (page) => {
        currentPage.value = page
        fetchData()
    }

    const handleSearch = () => {
        currentPage.value = 1
        fetchData()
    }

    const handleReset = () => {
        searchForm.status = ''
        searchForm.keyword = ''
        currentPage.value = 1
        fetchData()
    }

    return {
        loading,
        tableData,
        total,
        currentPage,
        pageSize,
        searchForm,
        fetchData,
        handlePageChange,
        handleSearch,
        handleReset
    }
}

export function useSeckillForm() {
    const formDrawerRef = ref(null)
    const formRef = ref(null)
    const isEdit = ref(false)
    
    const form = reactive({
        id: null,
        name: '',
        goods_id: null,
        goods_name: '',
        original_price: 0,
        seckill_price: 0,
        stock: 0,
        limit_num: 1,
        start_time: '',
        end_time: '',
        status: 1
    })

    const rules = {
        name: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
        goods_id: [{ required: true, message: '请选择商品', trigger: 'change' }],
        seckill_price: [{ required: true, message: '请输入秒杀价格', trigger: 'blur' }],
        stock: [{ required: true, message: '请输入库存', trigger: 'blur' }],
        start_time: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
        end_time: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
    }

    const openForm = (row = null) => {
        isEdit.value = !!row
        if (row) {
            Object.assign(form, row)
        } else {
            Object.assign(form, {
                id: null,
                name: '',
                goods_id: null,
                goods_name: '',
                original_price: 0,
                seckill_price: 0,
                stock: 0,
                limit_num: 1,
                start_time: '',
                end_time: '',
                status: 1
            })
        }
        formDrawerRef.value?.open()
    }

    const submitForm = async () => {
        try {
            if (isEdit.value) {
                await updateSeckill(form)
                toast('更新成功')
            } else {
                await createSeckill(form)
                toast('创建成功')
            }
            formDrawerRef.value?.close()
            return true
        } catch (e) {
            toast('操作失败', 'error')
            return false
        }
    }

    const handleDelete = async (id) => {
        try {
            await deleteSeckill(id)
            toast('删除成功')
            return true
        } catch (e) {
            toast('删除失败', 'error')
            return false
        }
    }

    return {
        formDrawerRef,
        formRef,
        isEdit,
        form,
        rules,
        openForm,
        submitForm,
        handleDelete
    }
}

export function useSeckillDetail() {
    const loading = ref(false)
    const detail = ref(null)
    const users = ref([])
    const stats = ref(null)
    const usersTotal = ref(0)
    const usersPage = ref(1)

    const fetchDetail = async (id) => {
        loading.value = true
        try {
            const res = await getSeckillDetail(id)
            detail.value = res.data
        } catch (e) {
            toast('获取详情失败', 'error')
        } finally {
            loading.value = false
        }
    }

    const fetchUsers = async (id) => {
        try {
            const res = await getSeckillUsers(id, usersPage.value)
            users.value = res.data.list
            usersTotal.value = res.data.total
        } catch (e) {
            toast('获取参与用户失败', 'error')
        }
    }

    const fetchStats = async (id) => {
        try {
            const res = await getSeckillStats(id)
            stats.value = res.data
        } catch (e) {
            toast('获取统计数据失败', 'error')
        }
    }

    return {
        loading,
        detail,
        users,
        stats,
        usersTotal,
        usersPage,
        fetchDetail,
        fetchUsers,
        fetchStats
    }
}
