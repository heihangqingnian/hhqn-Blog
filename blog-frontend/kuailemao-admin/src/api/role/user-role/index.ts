import { catchApiError } from '~/composables/feedback'
// 对应角色的用户
export async function queryRoleUser(roleId: string, username?: string, email?: string) {
  return useGet('/user/role/user/list', null, {
    params: {
      roleId,
      username,
      email,
    },
  }).catch(catchApiError)
}

// 没有对应角色的用户
export async function queryNotRoleUser(roleId: string, username?: string, email?: string) {
  return useGet('/user/role/not/user/list', null, {
    params: {
      roleId,
      username,
      email,
    },
  }).catch(catchApiError)
}

// 给用户添加角色权限
export async function addUserRole(data: any) {
  return usePost('/user/role/add', data).catch(catchApiError)
}

// 取消用户授权
export async function deleteUserRole(data: any) {
  return useDelete('/user/role/delete', data).catch(catchApiError)
}
