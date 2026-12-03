<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { Modal, message } from "~/composables/feedback";
import MyModal from "./my-modal.vue";
import { useMultiTab } from "~/stores/multi-tab.ts";
import { deleteUserRole, queryRoleUser } from "~/api/role/user-role";

const route = useRoute();
const multiTab = useMultiTab();

function close() {
  multiTab.close(route.fullPath);
}

const headers: any = [
  {
    title: "用户编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户名称",
    key: "username",
    align: "center",
  },
  {
    title: "用户昵称",
    key: "nickname",
    align: "center",
  },
  {
    title: "邮箱",
    key: "email",
    align: "center",
  },
  {
    title: "状态",
    key: "isDisable",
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
    const { data } = await queryRoleUser(route.query.id as string);
    if (data) newData = data;
  }
  tabData.value = newData;
  loading.value = false;
}

const formData = reactive({
  username: undefined,
  email: undefined,
});

async function onFinish(values: { username: string; email: string }) {
  loading.value = true;
  const { data } = await queryRoleUser(
    route.query.id as string,
    values.username,
    values.email
  );
  await refreshFunc(data);
}

const modalOpen = ref(false);

function openBtnFunc(value: boolean, keys?: number[]) {
  if (!value && keys && keys.length > 0) refreshFunc();

  modalOpen.value = value;
}

async function deleteFunc(userId: string[]) {
  if (!userId || userId.length === 0) {
    message.error("请勾选要取消授权的用户");
    return;
  }

  const deleteData = {
    roleId: route.query.id as string,
    userId,
  };
  Modal.confirm({
    title: "注意",
    content: `确定取消授权该编号为 【${userId.join(",")}】 的用户吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: async () => {
      const data = await deleteUserRole(deleteData);
      if (data.code === 200) {
        message.success("成功取消授权，请重新登录后生效");
        await refreshFunc();
      }
    },
  });
}

const title = computed(() => {
  return `授权 “${route.query.name}” 角色`;
});
</script>

<template>
  <layout
    :form-state="formData"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
  >
    <template #form-items>
      <v-text-field
        v-model="formData.username"
        label="用户名称"
        placeholder="请输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formData.email"
        label="用户邮箱"
        placeholder="请输入用户邮箱"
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
        添加用户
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
        <template #item.isDisable="{ item }">
          <v-chip
            v-if="item.isDisable === 0"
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
      <MyModal :open="modalOpen" :title="title" @update:close="openBtnFunc" />
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
