import { catchApiError } from '~/composables/feedback'
import type { roleListType } from '~/api/role/type.ts'

/**
 * 查询所有角色信息
 */
export async function roleList() {
  return useGet<roleListType[]>('/role/list', null).catch(catchApiError)
}

/**
 * 更新角色状态
 */
export async function roleUpdateStatus(id: string, status: number) {
  return usePost('/role/update/status', { id, status })
}

/**
 * 获取角色信息
 */
export async function roleInfoById(id: string) {
  return useGet(`/role/get/${id}`, null).catch(catchApiError)
}

/**
 * 修改角色信息
 */
export async function roleUpdate(data: any) {
  return usePut('/role/update', data).catch(catchApiError)
}

/**
 * 添加角色信息
 */
export async function roleInsert(data: any) {
  return usePut('/role/add', data).catch(catchApiError)
}

/**
 * 删除角色
 */
export async function roleDelete(ids: string[]) {
  return useDelete('/role/delete', { ids }).catch(catchApiError)
}

/**
 * 搜索角色
 */
export async function roleSearch(data: any) {
  return usePost('/role/search', data).catch(catchApiError)
}
