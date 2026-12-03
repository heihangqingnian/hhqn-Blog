import { catchApiError } from '~/composables/feedback'
/**
 * 查询所有操作日志
 */
export async function logList(current: number, pageSize: number) {
  return useGet(`/log/list/${current}/${pageSize}`).catch(catchApiError)
}

/**
 * 搜索登录日志
 */
export async function searchLog(data: any) {
  return usePost(`/log/search`, data).catch(catchApiError)
}

/**
 * 删除操作日志
 */
export async function deleteLogByIds(ids: string[]) {
  return useDelete('/log/delete', { ids }).catch(catchApiError)
}
