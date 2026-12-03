<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import "md-editor-v3/lib/style.css";
import { MdPreview } from "md-editor-v3";
import { Modal, message } from "~/composables/feedback";
import dayjs from "dayjs";
import {
  deleteFavorite,
  favoriteList,
  isCheckFavorite,
  searchFavorite,
} from "~/api/blog/favorite";

const formData = reactive({
  userName: undefined,
  isCheck: undefined,
  type: undefined,
  time: undefined,
});

onMounted(async () => {
  await refreshFunc();
});

type Key = string | number;

const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

interface DataType {
  id: string;
  content: string;
}

const loading = ref(false);
const tabData: Ref<UnwrapRef<DataType[]>> = ref([]);

const columns: any = [
  {
    title: "编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户名称",
    key: "userName",
    align: "center",
  },
  {
    title: "收藏类型",
    key: "type",
    align: "center",
  },
  {
    title: "收藏内容",
    key: "content",
    align: "center",
  },
  {
    title: "是否有效",
    key: "isCheck",
    align: "center",
  },
  {
    title: "收藏时间",
    key: "createTime",
    align: "center",
  },
  {
    title: "操作",
    key: "operation",
    align: "center",
  },
];

async function refreshFunc() {
  loading.value = true;
  const { data } = await favoriteList();
  if (data && data.length > 0) {
    tabData.value = data.map((item: any) => {
      item.isCheck = item.isCheck === 1;
      return item;
    });
  }
  loading.value = false;
}

async function onFinish(values: any) {
  loading.value = true;
  const submitData = {
    ...values,
    startTime:
      values.time && values.time.length > 0
        ? dayjs(values.time[0]).format("YYYY-MM-DD HH:mm:ss")
        : undefined,
    endTime:
      values.time && values.time.length > 0
        ? dayjs(values.time[1]).format("YYYY-MM-DD HH:mm:ss")
        : undefined,
  };
  const { data } = await searchFavorite(submitData);
  if (data && data.length > 0) {
    tabData.value = data.map((item: any) => {
      item.isCheck = item.isCheck === 1;
      return item;
    });
  } else {
    message.warn("没有查询到相关收藏内容");
    tabData.value = [];
  }

  loading.value = false;
}

// 是否通过
function updateIsCheckFunc(id: string, isCheck: any, record: any) {
  record.isCheckloading = true;
  isCheck = isCheck ? 1 : 0;
  isCheckFavorite({ id, isCheck }).then((res) => {
    if (res.code === 200) {
      message.success("操作成功");
      record.isCheckloading = false;
    }
  });
}

// 删除文章
function onDelete(ids?: string[]) {
  if (ids) {
    deleteFavorite(ids).then((res) => {
      if (res.code === 200) {
        message.success("删除成功");
        refreshFunc();
      }
    });
  } else {
    // 批量删除
    const targetIds = state.selectedRowKeys;
    Modal.confirm({
      title: "注意",
      content: `确定删除编号为 【${targetIds.join(",")}】 的收藏吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        deleteFavorite(targetIds as string[]).then((res) => {
          if (res.code === 200) {
            message.success("删除成功");
            refreshFunc();
          }
        });
      },
    });
  }
}

const contentModel = reactive({
  show: false,
  content: "",
});

// 查看
function viewFunc(id?: string) {
  if (!id) id = state.selectedRowKeys[0] as string;

  contentModel.show = true;
  contentModel.content = tabData.value.find((item: any) => item.id === id)
    ?.content as string;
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
        v-model="formData.userName"
        label="用户名称"
        placeholder="输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-select
        v-model="formData.type"
        label="收藏类型"
        placeholder="收藏类型"
        :items="[
          { title: '文章', value: 1 },
          { title: '留言', value: 2 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 13em"
      />
      <v-select
        v-model="formData.isCheck"
        label="是否通过"
        placeholder="是否通过"
        :items="[
          { title: '是', value: 1 },
          { title: '否', value: 0 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 13em"
      />
      <date-range-picker v-model="formData.time" />
    </template>
    <template #operate-btn>
      <v-btn
        class="mr-2"
        :disabled="state.selectedRowKeys.length !== 1"
        @click="viewFunc()"
      >
        <template #prepend>
          <MessageOutlined />
        </template>
        查看
      </v-btn>
      <v-btn
        color="error"
        variant="outlined"
        :disabled="state.selectedRowKeys.length === 0"
        @click="onDelete()"
      >
        <template #prepend>
          <DeleteOutlined />
        </template>
        删除
      </v-btn>
      <!-- 查看框 -->
      <v-dialog v-model="contentModel.show" width="800px">
        <v-card>
          <v-card-title>
            <span style="color: #1677ff"><MessageOutlined /></span>
            <span style="margin-left: 0.2rem">查看内容</span>
          </v-card-title>
          <v-card-text>
            <MdPreview v-model="contentModel.content" />
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn @click="contentModel.show = false">关闭</v-btn>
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
        <template #item.isCheck="{ item }">
          <v-switch
            v-model="item.isCheck"
            color="primary"
            hide-details
            inset
            density="compact"
            :loading="item.isCheckloading"
            @update:model-value="(val: boolean) => updateIsCheckFunc(item.id, val, item)"
          />
        </template>
        <template #item.type="{ item }">
          <v-chip color="blue">
            {{ item.type === 1 ? "文章" : "留言" }}
          </v-chip>
        </template>
        <template #item.content="{ item }">
          {{
            item.content.length > 7
              ? `${item.content.slice(0, 7)}...`
              : item.content
          }}
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="viewFunc(item.id)"
          >
            <template #prepend>
              <MessageOutlined />
            </template>
            查看
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1 ml-1"
            @click="onDelete([item.id])"
          >
            <template #prepend>
              <DeleteOutlined />
            </template>
            删除
          </v-btn>
        </template>
        <template #item.createTime="{ item }">
          <v-tooltip location="top">
            <template #activator="{ props }">
              <span v-bind="props">{{ item.createTime.split(" ")[0] }}...</span>
            </template>
            <span>{{ item.createTime }}</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
