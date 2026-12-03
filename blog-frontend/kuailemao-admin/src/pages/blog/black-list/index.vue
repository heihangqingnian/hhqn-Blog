<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { message, Modal } from "~/composables/feedback";
import {
  addBlackList,
  blackList,
  deleteBlackList,
  updateBlackList,
} from "~/api/blog/black-list";
import dayjs, { Dayjs } from "dayjs";
import { debounce } from "lodash-es";
import { userSearch } from "~/api/user";

interface FormState {
  userName: string;
  time: [string, string] | [Dayjs, Dayjs];
  reason: string;
  type: number | undefined;
}

const formState = reactive<FormState>({
  userName: "",
  time: ["", ""],
  reason: "",
  type: undefined,
});

const columns: any[] = [
  {
    title: "名单编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户名称",
    key: "userName",
    align: "center",
  },
  {
    title: "封禁时间",
    key: "bannedTime",
    align: "center",
  },
  {
    title: "解封时间",
    key: "expiresTime",
    align: "center",
  },
  {
    title: "封禁类型",
    key: "type",
    align: "center",
  },
  {
    title: "封禁理由",
    key: "reason",
    align: "center",
  },
  {
    title: "更新时间",
    key: "updateTime",
    align: "center",
  },
  {
    title: "操作",
    key: "operation",
    align: "center",
  },
];

const loading = ref(false);
const tabData: Ref<UnwrapRef<any[]>> = ref([]);

onMounted(() => {
  refreshFunc();
});

async function refreshFunc(searchData?: object) {
  loading.value = true;
  const { data } = await blackList(searchData);
  tabData.value = data;
  loading.value = false;
}

async function onFinish(values: any) {
  // 转换时间
  const submitData = {
    ...values,
  };
  if (values.time && values.time[0] && values.time[1]) {
    Object.assign(submitData, {
      startTime: values.time[0].format("YYYY-MM-DD HH:mm:ss"),
      endTime: values.time[1].format("YYYY-MM-DD HH:mm:ss"),
    });
  }

  loading.value = true;
  await refreshFunc(submitData);
}

type Key = string | number;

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
  loading: false,
});

function deleteBlackListFunc(ids: string[], type?: number) {
  if (type === 0) {
    Modal.confirm({
      title: "注意",
      content: `确定删除编号为 【${ids.join(",")}】 的分类吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        deleteBlackList(ids).then((res) => {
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
  deleteBlackList(ids).then((res) => {
    if (res.code === 200) {
      message.success("删除成功");
      state.selectedRowKeys = [];
      refreshFunc();
    }
  });
}

const updateOrInsertModal = ref<{
  id: string | undefined;
  reason: string | undefined;
  expiresTime: Dayjs | string | undefined;
}>({
  id: undefined,
  reason: undefined,
  expiresTime: undefined,
});

// 解封时间输入框（datetime-local 字符串 <-> Dayjs）
const expiresTimeInput = computed({
  get: () => {
    const value = updateOrInsertModal.value.expiresTime;
    if (!value) return undefined;

    return dayjs(value).format("YYYY-MM-DDTHH:mm");
  },
  set: (value: string | undefined) => {
    updateOrInsertModal.value.expiresTime = value ? dayjs(value) : undefined;
  },
});

const userState = reactive({
  data: [],
  value: [],
  fetching: false,
  isInsert: false,
});

async function updateOrInsertBlackList(id?: string) {
  if (id) {
    tabData.value.map((item: any) => {
      if (id === item.id) {
        updateOrInsertModal.value.id = item.id;
        updateOrInsertModal.value.reason = item.reason;
        updateOrInsertModal.value.expiresTime = dayjs(item.expiresTime);
      }
      return null;
    });
    userState.isInsert = false;
  } else {
    // 新增
    updateOrInsertModal.value = {
      id: undefined,
      reason: undefined,
      expiresTime: undefined,
    };
    userState.isInsert = true;
  }
  modalInfo.title = "修改黑名单";
  modalInfo.open = true;
}

// 确定
async function modelOk() {
  modalInfo.loading = true;
  if (updateOrInsertModal.value.id) {
    const updateData = {
      ...updateOrInsertModal.value,
    };
    updateData.expiresTime = dayjs(
      updateOrInsertModal.value.expiresTime
    ).format("YYYY-MM-DD HH:mm:ss");
    await updateBlackList(updateData)
      .then((res) => {
        if (res.code === 200) {
          modalInfo.loading = false;
          message.success("修改成功");
        }
      })
      .catch((msg) => {
        message.warn(msg);
        modalInfo.loading = false;
      });
  } else {
    // TODO 新增黑名单
    const insertData = {
      userIds: [],
      ...updateOrInsertModal.value,
    };
    insertData.expiresTime = dayjs(
      updateOrInsertModal.value.expiresTime
    ).format("YYYY-MM-DD HH:mm:ss");
    userState.value.map((data: any) => {
      insertData.userIds.push(data.value);
    });
    await addBlackList(insertData)
      .then((res) => {
        if (res.code === 200) {
          modalInfo.loading = false;
          message.success("添加成功");
        }
      })
      .catch((msg) => {
        message.warn(msg);
        modalInfo.loading = false;
      });
  }
  await refreshFunc();
}

let lastFetchId = 0;

const fetchUser = debounce((value) => {
  lastFetchId += 1;
  const fetchId = lastFetchId;
  userState.data = [];
  userState.fetching = true;
  userSearch({ username: value }).then((res) => {
    if (fetchId !== lastFetchId) {
      // for fetch callback order
      return;
    }
    userState.data = res.data.map((user: any) => ({
      label: user.username,
      value: user.id,
    }));
    userState.fetching = false;
  });
}, 300);

watch(userState.value, () => {
  userState.data = [];
  userState.fetching = false;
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
        v-model="formState.userName"
        label="用户名称"
        placeholder="请输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 150px"
      />
      <date-range-picker v-model="formState.time" />
      <v-text-field
        v-model="formState.reason"
        label="封禁理由"
        placeholder="请输入封禁理由"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 200px"
      />
      <v-select
        v-model="formState.type"
        label="封禁类型"
        placeholder="封禁类型"
        :items="[
          { title: '手动封禁', value: 1 },
          { title: '自动封禁', value: 2 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 10em"
      />
    </template>
    <template #operate-btn>
      <v-btn color="primary" @click="updateOrInsertBlackList()">
        <template #prepend>
          <PlusOutlined />
        </template>
        新增
      </v-btn>
      <v-btn
        class="ml-2"
        color="green"
        :disabled="!hasSelected"
        @click="updateOrInsertBlackList(state.selectedRowKeys[0] as string)"
      >
        <template #prepend>
          <FileSyncOutlined />
        </template>
        修改
      </v-btn>
      <v-btn
        class="ml-2"
        color="error"
        variant="outlined"
        :disabled="!(state.selectedRowKeys.length > 0)"
        @click="deleteBlackListFunc(state.selectedRowKeys as string[], 0)"
      >
        <template #prepend>
          <DeleteOutlined />
        </template>
        删除
      </v-btn>
      <v-btn
        class="ml-2"
        color="orange"
        @click="message.warn('别点了，有空再写')"
      >
        <template #prepend>
          <VerticalAlignBottomOutlined />
        </template>
        导出
      </v-btn>

      <v-dialog v-model="modalInfo.open" width="400px">
        <v-card>
          <v-card-title>{{ modalInfo.title }}</v-card-title>
          <v-card-text>
            <v-autocomplete
              v-if="userState.isInsert"
              v-model="userState.value"
              :items="userState.data"
              item-title="label"
              label="用户名称"
              placeholder="搜索用户"
              multiple
              return-object
              chips
              density="compact"
              variant="outlined"
              hide-details
              :loading="userState.fetching"
              @update:search="fetchUser"
            />
            <v-text-field
              v-model="expiresTimeInput"
              label="解封时间"
              placeholder="解封时间"
              type="datetime-local"
              density="compact"
              variant="outlined"
              hide-details
              class="mt-3"
            />
            <v-textarea
              v-model="updateOrInsertModal.reason"
              label="封禁理由"
              placeholder="请输入封禁理由"
              density="compact"
              variant="outlined"
              hide-details
              counter
              maxlength="100"
              class="mt-3"
            />
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn @click="modalInfo.open = false">取消</v-btn>
            <v-btn color="primary" :loading="modalInfo.loading" @click="modelOk"
              >确定</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>
    <template #table-content>
      <v-data-table
        v-model="state.selectedRowKeys"
        :headers="columns"
        :items="tabData"
        :loading="loading"
        item-value="id"
        show-select
        density="compact"
      >
        <template #item.type="{ item }">
          <v-chip :color="item.type == 1 ? '#87d068' : '#f50'">
            {{ item.type == 1 ? "手动封禁" : "自动封禁" }}
          </v-chip>
        </template>
        <template #item.userName="{ item }">
          <template v-if="item.type == 2">
            <v-tooltip location="top">
              <template #activator="{ props }">
                <v-btn v-bind="props" variant="text" size="small"
                  >查看IP信息</v-btn
                >
              </template>
              <div :style="{ maxWidth: '300px', wordBreak: 'break-all' }">
                {{ item.ipInfo }}
              </div>
            </v-tooltip>
          </template>
          <template v-else>
            {{ item.userName }}
          </template>
        </template>
        <template #item.reason="{ item }">
          <template v-if="item.reason.length > 10">
            <v-tooltip location="top">
              <template #activator="{ props }">
                <span v-bind="props">{{ item.reason.slice(0, 10) }}...</span>
              </template>
              <span>{{ item.reason }}</span>
            </v-tooltip>
          </template>
          <template v-else>
            {{ item.reason }}
          </template>
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="updateOrInsertBlackList(item.id)"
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
            @click="deleteBlackListFunc([item.id])"
          >
            <template #prepend>
              <DeleteOutlined />
            </template>
            删除
          </v-btn>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
