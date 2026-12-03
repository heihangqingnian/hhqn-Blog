<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import "md-editor-v3/lib/style.css";
import { MdPreview } from "md-editor-v3";
import { Modal, message } from "~/composables/feedback";
import dayjs from "dayjs";
import { deleteLink, isCheckLink, linkList, searchLink } from "~/api/blog/link";

const formData = reactive({
  userName: undefined,
  name: undefined,
  isCheck: undefined,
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

const headers: any = [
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
    title: "网站名称",
    key: "name",
    align: "center",
  },
  {
    title: "描述",
    key: "description",
    align: "center",
  },
  {
    title: "背景",
    key: "background",
    align: "center",
  },
  {
    title: "邮箱",
    key: "email",
    align: "center",
  },
  {
    title: "地址",
    key: "url",
    align: "center",
  },
  {
    title: "是否通过",
    key: "isCheck",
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

async function refreshFunc() {
  loading.value = true;
  const { data } = await linkList();
  console.log(data);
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
  const { data } = await searchLink(submitData);
  if (data && data.length > 0) {
    tabData.value = data.map((item: any) => {
      item.isCheck = item.isCheck === 1;
      return item;
    });
  } else {
    message.warn("没有查询到相关友链内容");
    tabData.value = [];
  }

  loading.value = false;
}

// 是否通过
function updateIsCheckFunc(id: string, isCheck: any, record: any) {
  record.isCheckloading = true;
  isCheck = isCheck ? 1 : 0;
  isCheckLink({ id, isCheck }).then((res) => {
    if (res.code === 200) {
      message.success(res.msg);
      record.isCheckloading = false;
    }
  });
}

// 删除文章
function onDelete(ids?: string[]) {
  const targetIds = ids ?? state.selectedRowKeys;
  Modal.confirm({
    title: "注意",
    content: `确定删除编号为 【${targetIds.join(",")}】 的友链吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteLink(targetIds as string[]).then((res) => {
        if (res.code === 200) {
          message.success("删除成功");
          refreshFunc();
        }
      });
    },
  });
}

const contentModel = reactive({
  show: false,
  content: "",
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
        v-model="formData.userName"
        label="用户名称"
        placeholder="输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-text-field
        v-model="formData.name"
        label="网站名称"
        placeholder="输入用户名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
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
      <v-dialog v-model="contentModel.show" width="700px">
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
        :headers="headers"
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
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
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
        <template #item.description="{ item }">
          <v-tooltip location="top">
            <template #activator="{ props }">
              <span v-bind="props">{{
                item.description.length > 10
                  ? `${item.description.substring(0, 10)}...`
                  : item.description
              }}</span>
            </template>
            <span>{{ item.description }}</span>
          </v-tooltip>
        </template>
        <template #item.name="{ item }">
          <v-tooltip location="top">
            <template #activator="{ props }">
              <span v-bind="props">{{
                item.name.length > 4
                  ? `${item.name.substring(0, 4)}...`
                  : item.name
              }}</span>
            </template>
            <span>{{ item.name }}</span>
          </v-tooltip>
        </template>
        <template #item.url="{ item }">
          <v-tooltip location="top">
            <template #activator="{ props }">
              <span v-bind="props">{{
                item.url.length > 10
                  ? `${item.url.substring(0, 10)}...`
                  : item.url
              }}</span>
            </template>
            <a :href="item.url" target="_blank">{{ item.url }}</a>
          </v-tooltip>
        </template>
        <template #item.background="{ item }">
          <v-img :src="item.background" width="70" height="50" />
        </template>
        <template #item.email="{ item }">
          <v-chip size="small" variant="tonal">
            {{ item.email }}
          </v-chip>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
