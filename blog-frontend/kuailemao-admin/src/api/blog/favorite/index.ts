import { catchApiError } from '~/composables/feedback'
// 收藏列表
export async function favoriteList() {
  return useGet('/favorite/back/list').catch(catchApiError)
}

// 搜索收藏
export async function searchFavorite(data: any) {
  return usePost('/favorite/back/search', data).catch(catchApiError)
}

// 是否通过收藏
export async function isCheckFavorite(data: any) {
  return usePost('/favorite/back/isCheck', data).catch(catchApiError)
}

// 删除收藏
export async function deleteFavorite(data: any) {
  return useDelete('/favorite/back/delete', JSON.stringify(data)).catch(catchApiError)
}
