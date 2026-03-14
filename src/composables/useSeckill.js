import { ref, reactive } from 'vue'
import { getSeckillList, createSeckill, updateSeckill, deleteSeckill, getSeckillDetail, updateSeckillStatus } from '~/api/seckill'
import { toast } from '~/composables/util'

export function useSeckill() {
    const tableData = ref([])
    const total = ref(0)
    const currentPage = ref(1)
    const pageSize = ref(10)
    const loading = ref(false)
    const formDrawerRef = ref(null)
    const detailRef = ref(null)

    const form = reactive({
        id: null,
        title: '',
        goods_id: '',
        goods_name: '',
        original_price: 0,
        seckill_price: 0,
        stock: 0,
        status: 0,
        start_time: '',
        end_time: ''
    })

    const resetForm = () => {
        Object.assign(form, {
            id: null,
            title: '',
            goods_id: '',
            goods_name: '',
            original_price: 0,
            seckill_price: 0,
            stock: 0,
            status: 0,
            start_time: '',
            end_time: ''
        })
    }

    const fetchList = async (params = {}) => {
        loading.value = true
        try {
            const res = await getSeckillList({
                page: currentPage.value,
                ...params
            })
            tableData.value = res.data.list
            total.value = res.data.total
        } catch (e) {
            toast('获取列表失败')
        } finally {
            loading.value = false
        }
    }

    const handleCreate = () => {
        resetForm()
        formDrawerRef.value.open()
    }

    const handleEdit = (row) => {
        Object.assign(form, row)
        formDrawerRef.value.open()
    }

    const handleDelete = async (id) => {
        try {
            await deleteSeckill(id)
            toast('删除成功')
            fetchList()
        } catch (e) {
            toast('删除失败')
        }
    }

    const handleSubmit = async () => {
        formDrawerRef.value.showLoading()
        try {
            if (form.id) {
                await updateSeckill(form)
                toast('更新成功')
            } else {
                await createSeckill(form)
                toast('创建成功')
            }
            formDrawerRef.value.close()
            fetchList()
        } catch (e) {
            toast(form.id ? '更新失败' : '创建失败')
        } finally {
            formDrawerRef.value.hideLoading()
        }
    }

    const handleStatusChange = async (id, status) => {
        try {
            await updateSeckillStatus(id, status)
            toast('状态更新成功')
            fetchList()
        } catch (e) {
            toast('状态更新失败')
        }
    }

    return {
        tableData,
        total,
        currentPage,
        pageSize,
        loading,
        formDrawerRef,
        detailRef,
        form,
        fetchList,
        handleCreate,
        handleEdit,
        handleDelete,
        handleSubmit,
        handleStatusChange
    }
}

export function useSeckillDetail() {
    const detailData = ref({})
    const loading = ref(false)

    const fetchDetail = async (id) => {
        loading.value = true
        try {
            const res = await getSeckillDetail(id)
            detailData.value = res.data
        } catch (e) {
            toast('获取详情失败')
        } finally {
            loading.value = false
        }
    }

    return {
        detailData,
        loading,
        fetchDetail
    }
}
