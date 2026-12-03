import { catchApiError } from '~/composables/feedback'
// 留言列表
export async function leaveMessageList() {
  return useGet('/leaveWord/back/list').catch(catchApiError)
}

// 搜索留言
export async function searchLeaveMessage(data: any) {
  return usePost('/leaveWord/back/search', data).catch(catchApiError)
}

// 是否通过留言
export async function isCheckLeaveMessage(data: any) {
  return usePost('/leaveWord/back/isCheck', data).catch(catchApiError)
}

// 删除留言
export async function deleteLeaveMessage(data: any) {
  return useDelete('/leaveWord/back/delete', JSON.stringify(data)).catch(catchApiError)
}
