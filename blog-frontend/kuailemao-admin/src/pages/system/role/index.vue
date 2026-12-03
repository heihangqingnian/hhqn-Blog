<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { Modal, message } from "~/composables/feedback";
import MyModal from "./my-modal.vue";
import {
  roleDelete,
  roleInfoById,
  roleList,
  roleSearch,
  roleUpdateStatus,
} from "~/api/role";
import { getMenusApi } from "~/api/common/menu.ts";
import { buildTree } from "~/utils/tree.ts";

const formState = reactive({
  roleName: undefined,
  roleKey: undefined,
  status: undefined,
  time: undefined,
  orderNum: undefined,
});

interface DataType {
  id: string;
  title: string;
  key: string;
  orderNum: number;
  status: boolean;
  createTime: string;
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
    title: "显示顺序",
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
const tabData: Ref<UnwrapRef<DataType[]>> = ref([]);

onMounted(() => {
  refreshFunc();
});

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any = [];
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await roleList();
    newData = data;
  }
  newData.map((item: any) => {
    return (item.status = item.status === 0);
  });
  tabData.value = newData;
  loading.value = false;
}

async function onFinish(values: any) {
  // 转换时间
  const submitData = {
    ...values,
  };
  if (values.time && values.time[0]) {
    Object.assign(submitData, {
      createTimeStart: values.time[0].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  if (values.time && values.time[1]) {
    Object.assign(submitData, {
      createTimeEnd: values.time[1].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  loading.value = true;
  const { data } = await roleSearch(submitData);
  await refreshFunc(data);
}

/**
 * 修改状态
 */
async function statusBtn(id: string, status: number) {
  const data = await roleUpdateStatus(id, status ? 0 : 1).catch((msg) => {
    message.warn(msg);
    tabData.value = tabData.value.map((item: any) => {
      if (id === item.id) {
        // 等待 0.5s
        setTimeout(() => {
          item.isDisable = !item.isDisable;
        }, 500);
      }
      return item;
    });
  });
  if (data.code === 200) {
    if (status) message.success("已启用");
    else message.info("已停用");
  }
}

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

const hasSelected = computed(
  () => state.selectedRowKeys.length > 0 && state.selectedRowKeys.length === 1
);

const modalInfo = reactive({
  open: false,
  title: "",
});

/**
 * 关闭窗口
 */
function closeModal() {
  modalInfo.open = false;
}

const treeData = ref();
const formData = ref();

function deleteRole(ids: string[], type?: number) {
  if (type === 0) {
    Modal.confirm({
      title: "注意",
      content: `确定删除编号为 【${ids.join(",")}】 的角色吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        roleDelete(ids).then((res) => {
          if (res.code === 200) {
            message.success("删除成功");
            state.selectedRowKeys = [];
            refreshFunc();
          }
        });
      },
    });
    return;
  }
  roleDelete(ids).then((res) => {
    if (res.code === 200) {
      message.success("删除成功");
      state.selectedRowKeys = [];
      refreshFunc();
    }
  });
}

async function updateOrInsertRole(id?: string) {
  const { data } = (await getMenusApi(1)) as any;
  treeData.value = buildTree(data);
  if (id) {
    const { data: roleInfo } = await roleInfoById(id);
    formData.value = roleInfo;
    modalInfo.open = true;
    modalInfo.title = "修改角色";
  } else {
    formData.value = {};
    modalInfo.open = true;
    modalInfo.title = "添加角色";
  }
}
</script>

<template>
  <layout
    :form-state="formState"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
  >
    <template #form-items>
      <v-text-field
        v-model="formState.roleName"
        label="角色名称"
        placeholder="请输入角色名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formState.roleKey"
        label="角色字符"
        placeholder="请输入角色字符"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formState.status"
        label="状态"
        placeholder="用户状态"
        :items="[
          { title: '正常', value: 0 },
          { title: '停用', value: 1 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 240px"
      />
      <date-range-picker v-model="formState.time" />
    </template>
    <template #operate-btn>
      <v-btn color="primary" @click="updateOrInsertRole()">
        <template #prepend>
          <PlusOutlined />
        </template>
        新增
      </v-btn>
      <v-btn
        class="green"
        :disabled="!hasSelected"
        @click="updateOrInsertRole(state.selectedRowKeys[0] as string)"
      >
        <template #prepend>
          <FileSyncOutlined />
        </template>
        修改
      </v-btn>
      <v-btn
        color="error"
        variant="outlined"
        :disabled="!(state.selectedRowKeys.length > 0)"
        @click="deleteRole(state.selectedRowKeys as string[], 0)"
      >
        <template #prepend>
          <DeleteOutlined />
        </template>
        删除
      </v-btn>
      <v-btn class="orange" @click="message.warn('别点了，有空再写')">
        <template #prepend>
          <VerticalAlignBottomOutlined />
        </template>
        导出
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
          <v-switch
            v-model="item.status"
            color="primary"
            hide-details
            inset
            density="compact"
            @update:model-value="(val: boolean) => statusBtn(item.id, val)"
          />
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="updateOrInsertRole(item.id)"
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
            @click="deleteRole([item.id], 0)"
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
                path: '/role/authorization',
                query: { id: item.id, name: item.roleName },
              })
            "
          >
            <template #prepend>
              <KeyOutlined />
            </template>
            授权用户
          </v-btn>
        </template>
      </v-data-table>
      <MyModal
        :open="modalInfo.open"
        :title="modalInfo.title"
        :tree-data="treeData"
        :form-data="formData"
        @update:close="closeModal"
      />
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
