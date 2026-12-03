<script setup lang="ts">
import { Modal, message } from "~/composables/feedback";
import { deleteLogByIds, logList, searchLog } from "~/api/log/operate";

const formState = reactive({
  ip: undefined,
  module: undefined,
  userName: undefined,
  operation: undefined,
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
    title: "系统模块",
    key: "module",
    align: "center",
  },
  {
    title: "操作类型",
    key: "operation",
    align: "center",
  },
  {
    title: "操作人员",
    key: "userName",
    align: "center",
  },
  {
    title: "操作地址",
    key: "ip",
    align: "center",
  },
  {
    title: "操作地点",
    key: "address",
    align: "center",
  },
  {
    title: "操作状态",
    key: "state",
    align: "center",
  },
  {
    title: "操作日期",
    key: "loginTime",
    align: "center",
  },
  {
    title: "消耗时间",
    key: "time",
    align: "center",
  },
  {
    title: "操作",
    key: "operate",
    align: "center",
  },
];

type Key = string | number;

const loading = ref(false);
const tabData = ref([]) as any;
// 类型
const operations = ref();

onMounted(() => {
  refreshFunc();
});

function deleteLog(ids: string[]) {
  Modal.confirm({
    title: "注意",
    content: `确定删除编号为 【${ids.join(",")}】 的登录日志吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteLogByIds(ids).then((res) => {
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
    content: "是否要清空所有操作日志？",
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteLogByIds(ids).then((res) => {
        if (res.code === 200) {
          message.success("清空成功");
          refreshFunc();
        }
      });
    },
  });
}

const modalOpen = ref(false);

function handleClose() {
  modalOpen.value = false;
}

// 日志详细
const logDetail = ref({
  module: undefined,
  operation: undefined,
  method: undefined,
  userName: undefined,
  exception: undefined,
  ip: undefined,
  reqParameter: undefined,
  address: undefined,
  reqAddress: undefined,
  reqMapping: undefined,
  state: 0,
  loginTime: undefined,
  time: undefined,
  returnParameter: undefined,
  description: undefined,
});

function getLog(id: string) {
  tabData.value.map((item: any) => {
    if (item.id === id) logDetail.value = item;
    return null;
  });
  modalOpen.value = true;
}

const page = reactive({
  // 总日志数量
  total: 0,
  // 当前页
  current: 1,
  pageSize: 10,
});

// 分页配置
function pageChange() {
  // 字段全部为空就走刷新，不然就搜索
  if (Object.values(formState).every((value) => value === undefined))
    refreshFunc();
  else onFinish(formState);
}

async function refreshFunc(searchData?: object) {
  loading.value = true;
  let newData: any;
  if (searchData) {
    newData = searchData;
  } else {
    const { data } = await logList(page.current, page.pageSize);
    if (data && data.page.length > 0)
      operations.value = Array.from(
        new Set(data.page.map((item: any) => item.operation))
      );

    newData = data.page;
    page.total = data.total;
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
    current: page.current,
    pageSize: page.pageSize,
  };
  if (values.time && values.time[0]) {
    Object.assign(submitData, {
      logTimeStart: values.time[0].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  if (values.time && values.time[1]) {
    Object.assign(submitData, {
      logTimeEnd: values.time[1].format("YYYY-MM-DD HH:mm:ss"),
    });
  }
  loading.value = true;
  const { data } = await searchLog(submitData);
  page.total = data.total;
  await refreshFunc(data.page);
}

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});
</script>

<template>
  <layout
    :form-state="formState"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
  >
    <template #form-items>
      <v-text-field
        v-model="formState.ip"
        label="操作地址"
        placeholder="请输入操作地址"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formState.module"
        label="系统模块"
        placeholder="请输入系统模块"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-text-field
        v-model="formState.userName"
        label="操作人员"
        placeholder="请输入操作人员"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formState.operation"
        label="类型"
        placeholder="操作类型"
        :items="operations"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 250px"
      />
      <v-select
        v-model="formState.state"
        label="状态"
        placeholder="操作状态"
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
        @click="deleteLog(state.selectedRowKeys as string[])"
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
        v-model:page="page.current"
        v-model:items-per-page="page.pageSize"
        :headers="headers"
        :items="tabData"
        :items-length="page.total"
        :loading="loading"
        item-value="id"
        show-select
        density="compact"
        @update:page="pageChange"
        @update:items-per-page="pageChange"
      >
        <template #item.userName="{ item }">
          <v-chip
            v-if="item.userName === 'unknown-1702606997'"
            color="pink"
            size="small"
            variant="tonal"
          >
            未知
          </v-chip>
        </template>
        <template #item.operation="{ item }">
          <v-chip
            :color="item.operation !== '删除' ? 'warning' : 'error'"
            size="small"
            variant="tonal"
          >
            {{ item.operation }}
          </v-chip>
        </template>
        <template #item.time="{ item }">
          <v-chip color="primary" size="small" variant="tonal">
            {{ item.time }}毫秒
          </v-chip>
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
          <v-chip
            v-if="item.state === 1"
            color="error"
            size="small"
            variant="tonal"
          >
            失败
          </v-chip>
          <v-chip
            v-if="item.state === 2"
            color="brown"
            size="small"
            variant="tonal"
          >
            异常
          </v-chip>
        </template>
        <template #item.operate="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="getLog(item.id)"
          >
            <template #prepend>
              <EyeOutlined />
            </template>
            详细
          </v-btn>
        </template>
      </v-data-table>
      <v-dialog
        :model-value="modalOpen"
        width="900px"
        @update:model-value="(val: boolean) => { if (!val) handleClose() }"
      >
        <v-card>
          <v-card-title class="text-h6"> 操作日志详细 </v-card-title>
          <v-card-text>
            <div class="log-detail">
              <div>
                <div>
                  <label>操作模块：</label>
                  <div>{{ logDetail.module }}</div>
                </div>
                <div>
                  <label>请求地址：</label>
                  <div>{{ logDetail.reqAddress }}</div>
                </div>
              </div>
              <div>
                <div>
                  <label>登录信息：</label>
                  <div>
                    {{ logDetail.userName }} / {{ logDetail.ip }} /
                    {{ logDetail.address }}
                  </div>
                </div>
                <div>
                  <label>请求方式：</label>
                  <div>{{ logDetail.reqMapping }}</div>
                </div>
              </div>
              <div>
                <div>
                  <label>操作方法：</label>
                  <div>{{ logDetail.method }}</div>
                </div>
              </div>
              <div>
                <div>
                  <label> 请求参数： </label>
                  <div>{{ logDetail.reqParameter }}</div>
                </div>
              </div>
              <div>
                <div>
                  <label>返回参数：</label>
                  <div>{{ logDetail.returnParameter }}</div>
                </div>
              </div>
              <div>
                <div>
                  <label>操作类型：</label>
                  <div>
                    <v-chip color="warning" size="small" variant="tonal">
                      {{ logDetail.operation }}
                    </v-chip>
                  </div>
                </div>
                <div>
                  <label>操作描述：</label>
                  <div>
                    {{ logDetail.description }}
                  </div>
                </div>
              </div>
              <div>
                <div v-if="logDetail.state === 2">
                  <label>异常信息：</label>
                  <div>
                    {{ logDetail.exception }}
                  </div>
                </div>
              </div>
              <div>
                <div>
                  <label>操作状态：</label>
                  <div v-if="logDetail.state === 0">
                    <v-chip color="success" size="small" variant="tonal">
                      成功
                    </v-chip>
                  </div>
                  <div v-if="logDetail.state === 1">
                    <v-chip color="error" size="small" variant="tonal">
                      失败
                    </v-chip>
                  </div>
                  <div v-if="logDetail.state === 2">
                    <v-chip color="brown" size="small" variant="tonal">
                      异常
                    </v-chip>
                  </div>
                </div>
                <div>
                  <label>消耗时间：</label>
                  <div>
                    <v-chip color="primary" size="small" variant="tonal">
                      {{ logDetail.time }}毫秒
                    </v-chip>
                  </div>
                </div>
                <div>
                  <label>操作时间：</label>
                  <div>{{ logDetail.loginTime }}</div>
                </div>
              </div>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn @click="handleClose"> 关闭 </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>
  </layout>
</template>

<style scoped lang="scss">
.log-detail {
  display: flex;
  flex-direction: column;
  // 文本自动换行
  word-break: break-all;
  div {
    display: flex;
    margin-top: 1rem;
    @media (max-width: 768px) {
      display: block;
    }
    div {
      display: flex;
      width: 100%;
      label {
        font-weight: bold;
        width: 7em;
        font-size: 1rem;
      }
      div {
        margin-top: 0;
      }
    }
  }
}
</style>
