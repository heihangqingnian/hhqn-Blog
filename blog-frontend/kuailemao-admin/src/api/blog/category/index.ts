import { catchApiError } from '~/composables/feedback'
// 分类列表
export async function categoryList() {
  return useGet('/category/back/list').catch(catchApiError)
}

// 搜索分类
export async function searchCategory(data: any) {
  return usePost('/category/back/search', data).catch(catchApiError)
}

// 根据id搜索分类
export async function searchCategoryById(id: string) {
  return useGet(`/category/back/get/${id}`).catch(catchApiError)
}

// 新增分类
export async function addCategory(data: any) {
  return usePut('/category/back/add', data).catch(catchApiError)
}

// 修改分类
export async function updateCategory(data: any) {
  return usePost('/category/back/update', data).catch(catchApiError)
}

// 删除分类
export async function deleteCategoryByIds(ids: string[]) {
  return useDelete('/category/back/delete', JSON.stringify(ids)).catch(catchApiError)
}
