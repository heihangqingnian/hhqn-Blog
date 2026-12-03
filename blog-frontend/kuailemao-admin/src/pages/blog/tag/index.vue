<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { Modal, message } from "~/composables/feedback";
import { getMenusApi } from "~/api/common/menu.ts";
import { buildTree } from "~/utils/tree.ts";
import {
  addTag,
  deleteTagByIds,
  searchTag,
  searchTagById,
  tagList,
  updateTag,
} from "~/api/blog/tag";

const formState = reactive({
  tagName: undefined,
  time: undefined,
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
    title: "标签编号",
    key: "id",
    align: "center",
  },
  {
    title: "标签名称",
    key: "tagName",
    align: "center",
  },
  {
    title: "文章数量",
    key: "articleCount",
    align: "center",
  },
  {
    title: "创建时间",
    key: "createTime",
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
    const { data } = await tagList();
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
  if (values.time && values.time[0] && values.time && values.time[1]) {
    Object.assign(submitData, {
      startTime: values.time[0].format("YYYY-MM-DD HH:mm:ss"),
      endTime: values.time[1].format("YYYY-MM-DD HH:mm:ss"),
    });
  }

  loading.value = true;
  const { data } = await searchTag(submitData);
  await refreshFunc(data);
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
  loading: false,
});

const treeData = ref();
const formData = ref();

function deleteTag(ids: string[], type?: number) {
  if (type === 0) {
    Modal.confirm({
      title: "注意",
      content: `确定删除编号为 【${ids.join(",")}】 的标签吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        deleteTagByIds(ids).then((res) => {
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
  deleteTagByIds(ids).then((res) => {
    if (res.code === 200) {
      message.success("删除成功");
      state.selectedRowKeys = [];
      refreshFunc();
    }
  });
}

async function updateOrInsertTag(id?: string) {
  const { data } = (await getMenusApi(1)) as any;
  treeData.value = buildTree(data);
  if (id) {
    const { data: tagInfo } = await searchTagById(id);
    formData.value = tagInfo;
    modalInfo.open = true;
    modalInfo.title = "修改标签";
  } else {
    formData.value = {};
    modalInfo.open = true;
    modalInfo.title = "添加标签";
  }
}

// 确定
async function modelOk() {
  modalInfo.loading = true;
  if (formData.value.id) {
    await updateTag(formData.value)
      .then((res) => {
        modalInfo.loading = false;
        if (res.code === 200) message.success("修改成功");
      })
      .catch();
  } else {
    await addTag(formData.value)
      .then((res) => {
        modalInfo.loading = false;
        if (res.code === 200) message.success("添加成功");
      })
      .catch(() => (modalInfo.loading = false));
  }
  modalInfo.open = false;
  await refreshFunc();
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
        v-model="formState.tagName"
        label="标签名称"
        placeholder="请输入标签名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <date-range-picker v-model="formState.time" />
    </template>
    <template #operate-btn>
      <v-btn color="primary" @click="updateOrInsertTag()">
        <template #prepend>
          <PlusOutlined />
        </template>
        新增
      </v-btn>
      <v-btn
        class="green"
        :disabled="!hasSelected"
        @click="updateOrInsertTag(state.selectedRowKeys[0] as string)"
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
        @click="deleteTag(state.selectedRowKeys as string[], 0)"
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
      <v-dialog v-model="modalInfo.open" max-width="400px">
        <v-card>
          <v-card-title class="text-h6">
            {{ modalInfo.title }}
          </v-card-title>
          <v-card-text>
            <v-text-field
              v-model="formData.tagName"
              label="标签名称"
              placeholder="请输入标签名称"
              variant="outlined"
              density="compact"
              :counter="20"
              :maxlength="20"
            />
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" @click="modalInfo.open = false">取消</v-btn>
            <v-btn color="primary" :loading="modalInfo.loading" @click="modelOk"
              >确定</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
      <v-data-table
        v-model="state.selectedRowKeys"
        :headers="headers"
        :items="tabData"
        :loading="loading"
        item-value="id"
        show-select
        density="compact"
      >
        <template #item.tagName="{ item }">
          <v-chip color="blue" size="small" variant="tonal">
            <template #prepend>
              <TagOutlined />
            </template>
            {{ item.tagName }}
          </v-chip>
        </template>
        <template #item.articleCount="{ item }">
          <v-chip size="small" variant="tonal">
            {{ item.articleCount }}
          </v-chip>
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="updateOrInsertTag(item.id)"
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
            @click="deleteTag([item.id], 0)"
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
