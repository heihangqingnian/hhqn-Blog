import { catchApiError } from '~/composables/feedback'
// 友链列表
export async function linkList() {
  return useGet('/link/back/list').catch(catchApiError)
}

// 搜索友链
export async function searchLink(data: any) {
  return usePost('/link/back/search', data).catch(catchApiError)
}

// 是否通过友链
export async function isCheckLink(data: any) {
  return usePost('/link/back/isCheck', data).catch(catchApiError)
}

// 删除友链
export async function deleteLink(data: any) {
  return useDelete('/link/back/delete', JSON.stringify(data)).catch(catchApiError)
}
