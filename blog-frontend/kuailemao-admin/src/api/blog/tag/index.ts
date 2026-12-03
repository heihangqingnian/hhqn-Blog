import { catchApiError } from '~/composables/feedback'
// 标签列表
export async function tagList() {
  return useGet('/tag/back/list').catch(catchApiError)
}

// 搜索标签
export async function searchTag(data: any) {
  return usePost('/tag/back/search', data).catch(catchApiError)
}

// 根据id搜索标签
export async function searchTagById(id: string) {
  return useGet(`/tag/back/get/${id}`).catch(catchApiError)
}

// 新增标签
export async function addTag(data: any) {
  return usePut('/tag/back/add', data).catch(catchApiError)
}

// 修改标签
export async function updateTag(data: any) {
  return usePost('/tag/back/update', data).catch(catchApiError)
}

// 删除标签
export async function deleteTagByIds(ids: string[]) {
  return useDelete('/tag/back/delete', JSON.stringify(ids)).catch(catchApiError)
}
