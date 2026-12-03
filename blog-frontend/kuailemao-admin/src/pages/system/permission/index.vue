<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { Modal, message } from "~/composables/feedback";
import MyModal from "./my-modal.vue";
import batchAuthModal from "./role-permission/my-modal.vue";
import {
  deletePermission,
  getPermission,
  permissionList,
  permissionMenuList,
  searchPermissionList,
} from "~/api/permission";

const headers: any = [
  {
    title: "权限编号",
    key: "id",
    align: "center",
  },
  {
    title: "权限字符",
    key: "permissionKey",
    align: "center",
  },
  {
    title: "权限菜单",
    key: "menuName",
    align: "center",
  },
  {
    title: "权限说明",
    key: "permissionDesc",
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
  getMenuList();
});

const menuList = ref();

async function getMenuList() {
  const { data } = await permissionMenuList();
  if (data && data.length > 0) {
    menuList.value = data.map((item: any) => {
      return {
        value: item.menuId as number,
        label: item.menuName as string,
      };
    });
  }
}

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any = [];
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await permissionList();
    if (data) newData = data;
  }
  tabData.value = newData;
  loading.value = false;
}

interface formDataType {
  permissionDesc: string | undefined;
  permissionKey: string | undefined;
  permissionMenuId: string | undefined;
}
const formData = reactive({
  permissionDesc: undefined,
  permissionKey: undefined,
  permissionMenuId: undefined,
});

const modalData = ref({
  id: undefined,
  permissionDesc: undefined,
  permissionKey: undefined,
  permissionMenuId: undefined,
});

async function onFinish(values: formDataType) {
  loading.value = true;
  const { data } = await searchPermissionList(
    values.permissionDesc,
    values.permissionKey,
    values.permissionMenuId
  );
  await refreshFunc(data);
}
// 是否修改
const updateDisabled = computed(() => {
  return state.selectedRowKeys.length > 0 && state.selectedRowKeys.length < 2;
});
//  是否批量授权
const batchDisabled = computed(() => {
  return state.selectedRowKeys.length > 0;
});

const modalInfo = reactive({
  open: false,
  title: "",
});

async function openBtnFunc(value: boolean, flag?: number, id?: number) {
  if (flag === 0) {
    modalData.value = {} as any;
    modalInfo.title = "新增权限";
  }
  if (id || (state.selectedRowKeys && flag === 1)) {
    if (id) modalData.value.id = id as any;
    else modalData.value.id = state.selectedRowKeys[0] as any;

    const { data } = await getPermission(modalData.value.id as any);
    modalData.value = data;
    modalInfo.title = "修改权限";
  }

  modalInfo.open = value;
}

function closeModal() {
  modalInfo.open = false;
}

const isBatchAuth = ref(false);

function openBatchAuth(flag: boolean) {
  isBatchAuth.value = flag;
}

async function deletePermissionBtn(pId: string) {
  const data = await deletePermission(pId);
  if (data.code === 200) {
    message.success("删除成功");
    await refreshFunc();
  }
}

function confirmDeletePermission(pId: string) {
  Modal.confirm({
    title: "是否确定删除",
    okText: "Yes",
    cancelText: "No",
    onOk: () => {
      deletePermissionBtn(pId);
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
        v-model="formData.permissionKey"
        label="权限字符"
        placeholder="请输入权限字符"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formData.permissionDesc"
        label="权限说明"
        placeholder="请输入权限说明"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formData.permissionMenuId"
        :items="menuList"
        item-title="label"
        item-value="value"
        label="权限菜单"
        placeholder="请选择权限菜单"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 200px"
      />
    </template>
    <template #operate-btn>
      <v-btn color="primary" class="mr-2" @click="openBtnFunc(true, 0)">
        <template #prepend>
          <PlusOutlined />
        </template>
        新增
      </v-btn>
      <v-btn
        color="success"
        class="mr-2"
        :disabled="!updateDisabled"
        @click="openBtnFunc(true, 1)"
      >
        <template #prepend>
          <FileSyncOutlined />
        </template>
        修改
      </v-btn>
      <v-btn
        variant="outlined"
        color="primary"
        class="mr-2"
        :disabled="!batchDisabled"
        @click="isBatchAuth = true"
      >
        <template #prepend>
          <SecurityScanOutlined />
        </template>
        批量授权
      </v-btn>
    </template>
    <template #table-content>
      <batchAuthModal
        :open="isBatchAuth"
        title="批量授权"
        :permissions="state.selectedRowKeys"
        @update:close="openBatchAuth"
      />
      <v-data-table
        v-model="state.selectedRowKeys"
        :headers="headers"
        :items="tabData"
        :loading="loading"
        item-value="id"
        show-select
        density="compact"
      >
        <template #item.menuName="{ item }">
          <v-chip color="primary" size="small" variant="tonal">
            <template #prepend>
              <AlignLeftOutlined />
            </template>
            {{ item.menuName }}
          </v-chip>
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="openBtnFunc(true, 1, item.id)"
          >
            <template #prepend>
              <FileSyncOutlined />
            </template>
            修改
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1 ml-1"
            @click="confirmDeletePermission(item.id)"
          >
            <template #prepend>
              <DeleteOutlined />
            </template>
            删除
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1 ml-1"
            @click="
              $router.push({
                path: '/permission/authorization',
                query: { id: item.id },
              })
            "
          >
            <template #prepend>
              <SmileOutlined />
            </template>
            授权角色
          </v-btn>
        </template>
      </v-data-table>
      <MyModal
        :open="modalInfo.open"
        :title="modalInfo.title"
        :form-data="modalData"
        @update:close="closeModal"
        @update:refresh-func="refreshFunc"
      />
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
