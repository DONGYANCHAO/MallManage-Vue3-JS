import { ref, reactive } from 'vue'
import { 
    getSeckillList, 
    getSeckillDetail, 
    createSeckill, 
    updateSeckill, 
    deleteSeckill,
    updateSeckillStatus,
    getSeckillUsers,
    getSeckillConversion
} from '~/api/seckill'
import { toast, showModal } from '~/composables/util'

// 秒杀活动列表
export function useSeckillList() {
    const loading = ref(false)
    const tableData = ref([])
    const total = ref(0)
    
    const queryParams = reactive({
        page: 1,
        pageSize: 10,
        status: '',
        keyword: ''
    })

    const getData = async () => {
        loading.value = true
        try {
            const res = await getSeckillList(queryParams)
            if (res.code === 200) {
                tableData.value = res.data.list
                total.value = res.data.total
            }
        } finally {
            loading.value = false
        }
    }

    const handlePageChange = (page) => {
        queryParams.page = page
        getData()
    }

    const handleStatusChange = (status) => {
        queryParams.status = status
        queryParams.page = 1
        getData()
    }

    const handleSearch = (keyword) => {
        queryParams.keyword = keyword
        queryParams.page = 1
        getData()
    }

    const handleDelete = async (id) => {
        try {
            await showModal('确认删除该秒杀活动？')
            const res = await deleteSeckill(id)
            if (res.code === 200) {
                toast('删除成功')
                getData()
            }
        } catch (error) {
            // 用户取消
        }
    }

    const handleStatusUpdate = async (id, status) => {
        const statusText = status === 1 ? '上架' : '下架'
        try {
            await showModal(`确认${statusText}该秒杀活动？`)
            const res = await updateSeckillStatus(id, status)
            if (res.code === 200) {
                toast(`${statusText}成功`)
                getData()
            }
        } catch (error) {
            // 用户取消
        }
    }

    return {
        loading,
        tableData,
        total,
        queryParams,
        getData,
        handlePageChange,
        handleStatusChange,
        handleSearch,
        handleDelete,
        handleStatusUpdate
    }
}

// 秒杀活动表单
export function useSeckillForm() {
    const formDrawerRef = ref(null)
    const form = reactive({
        id: null,
        title: '',
        goodsId: null,
        goodsName: '',
        originalPrice: 0,
        seckillPrice: 0,
        stock: 100,
        limitPerUser: 1,
        startTime: '',
        endTime: '',
        status: 0
    })

    const rules = {
        title: [
            { required: true, message: '请输入活动标题', trigger: 'blur' }
        ],
        goodsName: [
            { required: true, message: '请选择商品', trigger: 'change' }
        ],
        seckillPrice: [
            { required: true, message: '请输入秒杀价格', trigger: 'blur' }
        ],
        stock: [
            { required: true, message: '请输入库存', trigger: 'blur' }
        ],
        startTime: [
            { required: true, message: '请选择开始时间', trigger: 'change' }
        ],
        endTime: [
            { required: true, message: '请选择结束时间', trigger: 'change' }
        ]
    }

    const formRef = ref(null)
    const isEdit = ref(false)

    const open = (row = null) => {
        if (row) {
            isEdit.value = true
            Object.assign(form, row)
        } else {
            isEdit.value = false
            Object.assign(form, {
                id: null,
                title: '',
                goodsId: null,
                goodsName: '',
                originalPrice: 0,
                seckillPrice: 0,
                stock: 100,
                limitPerUser: 1,
                startTime: '',
                endTime: '',
                status: 0
            })
        }
        formDrawerRef.value.open()
    }

    const submit = async (callback) => {
        formRef.value.validate(async (valid) => {
            if (!valid) return
            
            formDrawerRef.value.showLoading()
            try {
                const api = isEdit.value ? updateSeckill : createSeckill
                const res = await api(form)
                if (res.code === 200) {
                    toast(isEdit.value ? '更新成功' : '创建成功')
                    formDrawerRef.value.close()
                    if (callback) callback()
                }
            } finally {
                formDrawerRef.value.hideLoading()
            }
        })
    }

    return {
        formDrawerRef,
        form,
        rules,
        formRef,
        isEdit,
        open,
        submit
    }
}

// 秒杀活动详情
export function useSeckillDetail() {
    const loading = ref(false)
    const detail = reactive({
        id: null,
        title: '',
        goodsName: '',
        goodsImage: '',
        originalPrice: 0,
        seckillPrice: 0,
        stock: 0,
        sold: 0,
        limitPerUser: 1,
        startTime: '',
        endTime: '',
        status: 0,
        statusText: ''
    })

    const getDetail = async (id) => {
        loading.value = true
        try {
            const res = await getSeckillDetail(id)
            if (res.code === 200) {
                Object.assign(detail, res.data)
            }
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        detail,
        getDetail
    }
}

// 秒杀活动用户列表
export function useSeckillUsers() {
    const loading = ref(false)
    const userList = ref([])
    const total = ref(0)
    
    const queryParams = reactive({
        page: 1,
        pageSize: 10
    })

    const getUsers = async (seckillId) => {
        loading.value = true
        try {
            const res = await getSeckillUsers(seckillId, queryParams)
            if (res.code === 200) {
                userList.value = res.data.list
                total.value = res.data.total
            }
        } finally {
            loading.value = false
        }
    }

    const handlePageChange = (page) => {
        queryParams.page = page
    }

    return {
        loading,
        userList,
        total,
        queryParams,
        getUsers,
        handlePageChange
    }
}

// 秒杀活动转化数据
export function useSeckillConversion() {
    const loading = ref(false)
    const conversionData = reactive({
        pv: 0,
        uv: 0,
        orderCount: 0,
        payCount: 0,
        conversionRate: '0.00',
        payRate: '0.00',
        totalAmount: '0.00',
        stockConsumptionRate: '0.00'
    })

    const getConversion = async (seckillId) => {
        loading.value = true
        try {
            const res = await getSeckillConversion(seckillId)
            if (res.code === 200) {
                Object.assign(conversionData, res.data)
            }
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        conversionData,
        getConversion
    }
}
