<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { Modal, message } from "~/composables/feedback";
import { getMenusApi } from "~/api/common/menu.ts";
import { buildTree } from "~/utils/tree.ts";
import {
  categoryList,
  deleteCategoryByIds,
  searchCategory,
  searchCategoryById,
  updateCategory,
} from "~/api/blog/category";
import { addCategory } from "~/api/blog/article";

const formState = reactive({
  categoryName: undefined,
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
    title: "分类编号",
    key: "id",
    align: "center",
  },
  {
    title: "分类名称",
    key: "categoryName",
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
    const { data } = await categoryList();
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
  const { data } = await searchCategory(submitData);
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

function deleteCategory(ids: string[], type?: number) {
  if (type === 0) {
    Modal.confirm({
      title: "注意",
      content: `确定删除编号为 【${ids.join(",")}】 的分类吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        deleteCategoryByIds(ids).then((res) => {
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
  deleteCategoryByIds(ids).then((res) => {
    if (res.code === 200) {
      message.success("删除成功");
      state.selectedRowKeys = [];
      refreshFunc();
    }
  });
}

async function updateOrInsertCategory(id?: string) {
  const { data } = (await getMenusApi(1)) as any;
  treeData.value = buildTree(data);
  if (id) {
    const { data: categoryInfo } = await searchCategoryById(id);
    formData.value = categoryInfo;
    modalInfo.open = true;
    modalInfo.title = "修改分类";
  } else {
    formData.value = {};
    modalInfo.open = true;
    modalInfo.title = "添加分类";
  }
}

// 确定
async function modelOk() {
  modalInfo.loading = true;
  if (formData.value.id) {
    await updateCategory(formData.value).then((res) => {
      if (res.code === 200) {
        modalInfo.loading = false;
        message.success("修改成功");
      }
    });
  } else {
    await addCategory(formData.value).then((res) => {
      if (res.code === 200) {
        modalInfo.loading = false;
        message.success("添加成功");
      }
    });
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
        v-model="formState.categoryName"
        label="分类名称"
        placeholder="请输入分类名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <date-range-picker v-model="formState.time" />
    </template>
    <template #operate-btn>
      <v-btn color="primary" @click="updateOrInsertCategory()">
        <template #prepend>
          <PlusOutlined />
        </template>
        新增
      </v-btn>
      <v-btn
        class="green"
        :disabled="!hasSelected"
        @click="updateOrInsertCategory(state.selectedRowKeys[0] as string)"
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
        @click="deleteCategory(state.selectedRowKeys as string[], 0)"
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
              v-model="formData.categoryName"
              label="分类名称"
              placeholder="请输入分类名称"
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
        <template #item.categoryName="{ item }">
          <v-chip color="#2db7f5" size="small" variant="tonal">
            {{ item.categoryName }}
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
            @click="updateOrInsertCategory(item.id)"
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
            @click="deleteCategory([item.id], 0)"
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
