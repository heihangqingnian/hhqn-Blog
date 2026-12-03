// 获取服务监控数据
import { catchApiError } from '~/composables/feedback'
import type SystemInfo from '~/pages/system/server-monitoring/type.ts'

export async function getServiceMonitorData() {
  return useGet<SystemInfo>('/monitor/server', null).catch(catchApiError)
}
