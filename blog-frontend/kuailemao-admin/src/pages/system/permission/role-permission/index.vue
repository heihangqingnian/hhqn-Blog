<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { Modal, message } from "~/composables/feedback";
import MyModal from "./my-modal.vue";
import { useMultiTab } from "~/stores/multi-tab.ts";
import {
  deleteRolePermission,
  queryPermissionRole,
} from "~/api/permission/role-permission";

const route = useRoute();
const multiTab = useMultiTab();

function close() {
  multiTab.close(route.fullPath);
}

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
  {
    title: "操作",
    key: "operation",
    align: "center",
  },
];

type Key = string | number;

const loading = ref(false);
const tabData = ref([]);

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

onMounted(() => {
  refreshFunc();
});

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any = [];
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await queryPermissionRole(route.query.id as string);
    if (data) newData = data;
  }
  tabData.value = newData;
  loading.value = false;
}

const formData = reactive({
  roleName: undefined,
  roleKey: undefined,
});

async function onFinish(values: { roleName: string; roleKey: string }) {
  loading.value = true;
  const { data } = await queryPermissionRole(
    route.query.id as string,
    values.roleName,
    values.roleKey
  );
  await refreshFunc(data);
}

const modalOpen = ref(false);

function openBtnFunc(value: boolean, keys?: number[]) {
  if (!value && keys && keys.length > 0) refreshFunc();

  modalOpen.value = value;
}

async function deleteFunc(roleId: string[]) {
  if (!roleId || roleId.length === 0) {
    message.error("请勾选要取消授权的角色");
    return;
  }

  const deleteData = {
    permissionId: [route.query.id] as string[],
    roleId,
  };
  Modal.confirm({
    title: "注意",
    content: `确定取消授权该编号为 【${roleId.join(",")}】 的角色吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: async () => {
      const data = await deleteRolePermission(deleteData);
      if (data.code === 200) {
        message.success("成功取消授权，请重新登录后生效");
        await refreshFunc();
      }
    },
  });
}
</script>

<template>
  <layout
    :form-state="formData"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
  >
    <template #form-items>
      <v-text-field
        v-model="formData.roleName"
        label="角色名称"
        placeholder="请输入角色名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formData.roleKey"
        label="角色字符"
        placeholder="请输入角色字符"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
    </template>
    <template #operate-btn>
      <v-btn color="primary" class="mr-2" @click="openBtnFunc(true)">
        <template #prepend>
          <PlusOutlined />
        </template>
        添加角色
      </v-btn>
      <v-btn
        variant="outlined"
        color="error"
        class="mr-2"
        @click="deleteFunc(state.selectedRowKeys as string[])"
      >
        <template #prepend>
          <CloseCircleOutlined />
        </template>
        批量取消授权
      </v-btn>
      <v-btn class="orange mr-2" @click="close">
        <template #prepend>
          <CloseOutlined />
        </template>
        关闭
      </v-btn>
    </template>
    <template #table-content>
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
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="deleteFunc([item.id])"
          >
            <template #prepend>
              <CloseCircleOutlined />
            </template>
            取消授权
          </v-btn>
        </template>
      </v-data-table>
      <MyModal :open="modalOpen" title="授权用户" @update:close="openBtnFunc" />
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
