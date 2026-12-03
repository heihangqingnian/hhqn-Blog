// 查询所有登录日志
import { catchApiError } from '~/composables/feedback'
/**
 * 查询所有登录日志
 */
export async function loginLogList() {
  return useGet('/loginLog/list').catch(catchApiError)
}

/**
 * 搜索登录日志
 */
export async function searchLoginLog(data: any) {
  return usePost('/loginLog/search', data).catch(catchApiError)
}

/**
 * 删除登录日志
 */
export async function deleteLoginLogByIds(ids: string[]) {
  return useDelete('/loginLog/delete', { ids }).catch(catchApiError)
}
