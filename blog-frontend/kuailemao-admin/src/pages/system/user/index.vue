<script setup lang="ts">
import { Modal, message } from "~/composables/feedback";
import { type Ref, type UnwrapRef } from "vue";
import DetailModal from "./detail-modal.vue";
import {
  userDelete,
  userDetail,
  userList,
  userSearch,
  userUpdateStatus,
} from "~/api/user";

const formState = reactive({
  username: undefined,
  email: undefined,
  isDisable: undefined,
  time: undefined,
});

const headers: any = [
  {
    title: "用户编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户头像",
    key: "avatar",
    align: "center",
  },
  {
    title: "用户名称",
    key: "username",
    align: "center",
  },
  {
    title: "用户邮箱",
    key: "email",
    align: "center",
  },
  {
    title: "状态",
    key: "isDisable",
    align: "center",
  },
  {
    title: "注册方式",
    key: "registerType",
    align: "center",
  },
  {
    title: "登录地址",
    key: "loginAddress",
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
const tabData: Ref<UnwrapRef<any[]>> = ref([]);

onMounted(() => {
  refreshFunc();
});

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any;
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await userList();
    newData = data;
  }
  if (newData && newData.length > 0) {
    newData = newData.map((item: any) => {
      item.isDisable = item.isDisable === 0;
      switch (item.registerType) {
        case 0:
          item.registerType = "邮箱/用户名";
          break;
        case 1:
          item.registerType = "Gitee";
          break;
        case 2:
          item.registerType = "Github";
          break;
        default:
          item.registerType = "未知";
          break;
      }
      return item;
    });
  }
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
  const { data } = await userSearch(submitData);
  await refreshFunc(data);
}

/**
 * 修改状态
 */
async function statusBtn(id: string, isDisable: number) {
  const data: any = await userUpdateStatus(id, isDisable ? 0 : 1).catch(
    (msg) => {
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
    }
  );
  if (data.code === 200) {
    if (isDisable) message.success("已启用");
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

function deleteUser(ids: string[]) {
  Modal.confirm({
    title: "注意",
    content: `确定删除编号为 【${ids.join(",")}】 的角色吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      userDelete(ids).then((res) => {
        if (res.code === 200) {
          message.success("删除成功");
          state.selectedRowKeys = [];
          refreshFunc();
        }
      });
    },
  });
}
// 详情窗口
const detailModal = ref(false);
const userDetailData = ref();
// 新增窗口
const insertModal = ref(false);

async function userDetailFunc(id?: string) {
  if (!id) id = state.selectedRowKeys[0] as string;
  detailModal.value = true;
  const { data } = await userDetail(id);
  userDetailData.value = data;
}

function closeModalFunc() {
  detailModal.value = false;
  userDetailData.value = undefined;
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
        v-model="formState.username"
        label="用户名称"
        placeholder="请输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formState.email"
        label="用户邮箱"
        placeholder="请输入用户邮箱"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formState.isDisable"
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
      <v-btn
        class="light-blue"
        :disabled="!hasSelected"
        @click="userDetailFunc()"
      >
        <template #prepend>
          <SolutionOutlined />
        </template>
        详细
      </v-btn>
      <v-btn
        color="error"
        variant="outlined"
        :disabled="!(state.selectedRowKeys.length > 0)"
        @click="deleteUser(state.selectedRowKeys as string[])"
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
      <DetailModal
        :modal-open="detailModal"
        :data="userDetailData"
        @update:close:modal="closeModalFunc"
      />
      <InsertModal
        :modal-open="insertModal"
        @update:close:modal="insertModal = false"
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
        <template #item.avatar="{ item }">
          <!-- 头像 -->
          <v-avatar :image="item.avatar" size="large" />
        </template>
        <template #item.isDisable="{ item }">
          <v-switch
            v-model="item.isDisable"
            color="primary"
            hide-details
            inset
            density="compact"
            @update:model-value="(val: boolean) => statusBtn(item.id, !val)"
          />
        </template>
        <template #item.registerType="{ item }">
          <v-chip color="primary" size="small">
            {{ item.registerType }}
          </v-chip>
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="userDetailFunc(item.id)"
          >
            <template #prepend>
              <SolutionOutlined />
            </template>
            详情
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1 ml-1"
            @click="deleteUser([item.id])"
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
                path: '/user/role',
                query: { id: item.id, name: item.roleName },
              })
            "
          >
            <template #prepend>
              <KeyOutlined />
            </template>
            分配角色
          </v-btn>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
