<script setup lang="ts">
import type { PropType } from "vue";
import { computed, reactive, ref, watch } from "vue";
import { message } from "~/composables/feedback";
import { useRoute } from "vue-router";
import {
  addRolePermission,
  queryPermissionNotRole,
} from "~/api/permission/role-permission";

const props = defineProps({
  open: Boolean,
  title: String,
  formData: Object as PropType<any>,
  permissions: Array as PropType<any>,
});
const emit = defineEmits(["update:close"]);
const route = useRoute();

const headers: any = [
  {
    title: "角色编号",
    key: "id",
    align: "center",
  },
  {
    title: "角色名称",
    key: "roleName",
    align: "center",
  },
  {
    title: "角色字符",
    key: "roleKey",
    align: "center",
  },
  {
    title: "角色顺序",
    key: "orderNum",
    align: "center",
  },
  {
    title: "状态",
    key: "status",
    align: "center",
  },
  {
    title: "创建时间",
    key: "createTime",
    align: "center",
  },
];
const loading = ref(false);
const tabData = ref([]);

async function refreshFunc(searchData?: {
  roleName: string | undefined;
  roleKey: string | undefined;
}) {
  loading.value = true;
  let newData: any = [];
  if (searchData) {
    const { data } = await queryPermissionNotRole(
      route.query.id as string,
      searchData.roleName,
      searchData.roleKey
    );
    newData = data;
  } else {
    const { data } = await queryPermissionNotRole(route.query.id as string);
    if (data) newData = data;
  }
  tabData.value = newData;
  loading.value = false;
}

/**
 * 重置表单
 */
function resetForm() {
  searchData.roleName = undefined;
  searchData.roleKey = undefined;
}

const modalOpen = computed(() => props.open);

watch(modalOpen, (value) => {
  if (value) refreshFunc();
});

function openBtnFunc() {
  emit("update:close", false);
}

type Key = string | number;
const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

/**
 * 确定
 */
async function handleOk() {
  // 当个授权
  if (state.selectedRowKeys.length > 0 && route.query.id) {
    const addData = {
      roleId: state.selectedRowKeys,
      permissionId: [route.query.id],
    };
    const data = await addRolePermission(addData);
    if (data.code === 200) message.success("授权成功，请重新登录后生效");
  }
  // 批量授权给多个/当个角色
  if (
    state.selectedRowKeys.length > 0 &&
    props.permissions &&
    props.permissions.length > 0
  ) {
    const addData = {
      roleId: state.selectedRowKeys,
      permissionId: props.permissions,
    };
    const data = await addRolePermission(addData);
    if (data.code === 200) message.success("批量授权成功，请重新登录后生效");
  }

  emit("update:close", false, state.selectedRowKeys);
  state.selectedRowKeys = [];
}

const searchData = reactive({
  roleKey: undefined,
  roleName: undefined,
});

/**
 * 提交
 */
function onFinish() {
  refreshFunc(searchData);
}
</script>

<template>
  <v-dialog
    :model-value="modalOpen"
    width="50%"
    @update:model-value="(val: boolean) => { if (!val) openBtnFunc() }"
  >
    <v-card>
      <v-card-title class="text-h6">
        {{ title }}
      </v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onFinish">
          <div class="d-flex align-center flex-wrap" style="gap: 1rem">
            <v-text-field
              v-model="searchData.roleKey"
              label="角色名称"
              placeholder="请输入角色名称"
              density="compact"
              variant="outlined"
              hide-details
            />
            <v-text-field
              v-model="searchData.roleName"
              label="角色字符"
              placeholder="请输入角色字符"
              density="compact"
              variant="outlined"
              hide-details
              style="width: 220px"
            />
            <v-btn color="primary" type="submit">
              <template #prepend>
                <SearchOutlined />
              </template>
              搜索
            </v-btn>
            <v-btn @click="resetForm">
              <template #prepend>
                <ReloadOutlined />
              </template>
              重置
            </v-btn>
          </div>
        </v-form>
        <v-data-table
          v-model="state.selectedRowKeys"
          :headers="headers"
          :items="tabData"
          :loading="loading"
          item-value="id"
          show-select
          density="compact"
        >
          <template #item.status="{ item }">
            <v-chip
              v-if="item.status === 0"
              color="success"
              size="small"
              variant="tonal"
            >
              正常
            </v-chip>
            <v-chip v-else color="error" size="small" variant="tonal">
              停用
            </v-chip>
          </template>
        </v-data-table>
        <div
          v-if="props.permissions && props.permissions.length > 0"
          class="mt-2"
        >
          <span>选中的权限编号：【{{ props.permissions.join(" , ") }}】</span>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="openBtnFunc"> 取消 </v-btn>
        <v-btn color="primary" @click="handleOk"> 确定 </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped lang="scss"></style>
