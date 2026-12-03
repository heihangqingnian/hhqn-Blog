<script setup lang="ts">
import { Modal, message } from "~/composables/feedback";
import {
  deleteLoginLogByIds,
  loginLogList,
  searchLoginLog,
} from "~/api/log/login";

const formState = reactive({
  userName: undefined,
  address: undefined,
  state: undefined,
  time: undefined,
});

const headers: any = [
  {
    title: "日志编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户名称",
    key: "userName",
    align: "center",
  },
  {
    title: "登录地址",
    key: "ip",
    align: "center",
  },
  {
    title: "登录地点",
    key: "address",
    align: "center",
  },
  {
    title: "浏览器",
    key: "browser",
    align: "center",
  },
  {
    title: "操作系统",
    key: "os",
    align: "center",
  },
  {
    title: "类型",
    key: "type",
    align: "center",
  },
  {
    title: "登录状态",
    key: "state",
    align: "center",
  },
  {
    title: "操作信息",
    key: "message",
    align: "center",
  },
  {
    title: "登录日期",
    key: "loginTime",
    align: "center",
  },
];

type Key = string | number;

const loading = ref(false);
const tabData = ref([]) as any;

onMounted(() => {
  refreshFunc();
});

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any;
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await loginLogList();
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
      loginTimeStart: values.time[0].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  if (values.time && values.time[1]) {
    Object.assign(submitData, {
      loginTimeEnd: values.time[1].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  loading.value = true;
  const { data } = await searchLoginLog(submitData);
  await refreshFunc(data);
}

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

function deleteLoginLog(ids: string[]) {
  Modal.confirm({
    title: "注意",
    content: `确定删除编号为 【${ids.join(",")}】 的登录日志吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteLoginLogByIds(ids).then((res) => {
        if (res.code === 200) {
          message.success("删除成功");
          state.selectedRowKeys = [];
          refreshFunc();
        }
      });
    },
  });
}

function deleteAll() {
  if (!tabData || tabData.value.length === 0) {
    message.warn("没有能清空的登录日志");
    return;
  }
  const ids = tabData.value.map((tab: any) => tab.id);
  Modal.confirm({
    title: "注意",
    content: "是否要清空所有登录日志？",
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteLoginLogByIds(ids).then((res) => {
        if (res.code === 200) {
          message.success("清空成功");
          refreshFunc();
        }
      });
    },
  });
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
        v-model="formState.address"
        label="登录地址"
        placeholder="请输入登录地址"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formState.userName"
        label="用户名称"
        placeholder="请输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formState.state"
        label="状态"
        placeholder="登录状态"
        :items="[
          { title: '成功', value: 0 },
          { title: '失败', value: 1 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <date-range-picker v-model="formState.time" />
    </template>
    <template #operate-btn>
      <v-btn
        color="error"
        variant="outlined"
        :disabled="!(state.selectedRowKeys.length > 0)"
        @click="deleteLoginLog(state.selectedRowKeys as string[])"
      >
        <template #prepend>
          <DeleteOutlined />
        </template>
        删除
      </v-btn>
      <v-btn color="error" class="ml-2" @click="deleteAll()">
        <template #prepend>
          <DeleteOutlined />
        </template>
        清空
      </v-btn>
      <v-btn class="orange ml-2" @click="message.warn('别点了，有空再写')">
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
        <template #item.userName="{ item }">
          <v-tooltip
            v-if="item.userName && item.userName.length > 10"
            location="top"
          >
            <template #activator="{ props }">
              <span
                v-bind="props"
                style="
                  width: 100px;
                  display: inline-block;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
              >
                {{ item.userName }}
              </span>
            </template>
            <span>{{ item.userName }}</span>
          </v-tooltip>
        </template>
        <template #item.message="{ item }">
          <v-tooltip
            v-if="item.message && item.message.length > 10"
            location="top"
          >
            <template #activator="{ props }">
              <span
                v-bind="props"
                style="
                  width: 100px;
                  display: inline-block;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
              >
                {{ item.message }}
              </span>
            </template>
            <span>{{ item.message }}</span>
          </v-tooltip>
        </template>
        <template #item.state="{ item }">
          <v-chip
            v-if="item.state === 0"
            color="success"
            size="small"
            variant="tonal"
          >
            成功
          </v-chip>
          <v-chip v-else color="error" size="small" variant="tonal">
            失败
          </v-chip>
        </template>
        <template #item.type="{ item }">
          <v-chip
            v-if="item.type === 0"
            color="success"
            size="small"
            variant="tonal"
          >
            前台
          </v-chip>
          <v-chip
            v-if="item.type === 1"
            color="info"
            size="small"
            variant="tonal"
          >
            后台
          </v-chip>
          <v-chip
            v-if="item.type === 2"
            color="error"
            size="small"
            variant="tonal"
          >
            违规
          </v-chip>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
