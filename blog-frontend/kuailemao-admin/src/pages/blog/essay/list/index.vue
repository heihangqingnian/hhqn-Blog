<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { Modal, message } from "~/composables/feedback";
import type { CategoryType, TagType } from "~/pages/blog/essay/publish/type.ts";
import {
  articleCategory,
  articleList,
  articleSearch,
  articleTag,
  deleteArticle,
  updateArticleStatus,
  updateArticleTop,
} from "~/api/blog/article";

const formData = reactive({
  categoryId: undefined,
  tagId: undefined,
  articleTitle: undefined,
  articleType: undefined,
  isTop: undefined,
  status: undefined,
});

// 分类
const categoryList: Ref<UnwrapRef<CategoryType[]>> = ref([]);
// 标签
const tagList: Ref<TagType[]> = ref([]);

onMounted(async () => {
  await refreshFunc();
  await getCategory();
  await getTag();
});

async function getCategory() {
  const { data } = await articleCategory();
  categoryList.value = data;
}
async function getTag() {
  const { data } = await articleTag();
  tagList.value = data;
}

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
  title: string;
  key: string;
  orderNum: number;
  status: boolean;
  createTime: string;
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
    title: "封面",
    key: "articleCover",
    align: "center",
  },
  {
    title: "标题",
    key: "articleTitle",
    align: "center",
  },
  {
    title: "类型",
    key: "articleType",
    align: "center",
  },
  {
    title: "分类",
    key: "categoryName",
    align: "center",
  },
  {
    title: "标签",
    key: "tagsName",
    align: "center",
  },
  {
    title: "状态",
    key: "status",
    align: "center",
  },
  {
    title: "是否顶置",
    key: "isTop",
    align: "center",
  },
  {
    title: "访问量",
    key: "visitCount",
    align: "center",
  },
  {
    title: "作者",
    key: "userName",
    align: "center",
  },
  {
    title: "发布时间",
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
  const { data } = await articleList();
  if (data && data.length > 0) {
    tabData.value = data.map((item: any) => {
      item.isTop = item.isTop === 1;
      return item;
    });
  }
  loading.value = false;
}

async function onFinish(values: any) {
  loading.value = true;
  const { data } = await articleSearch(values);
  if (data && data.length > 0) {
    tabData.value = data.map((item: any) => {
      item.isTop = item.isTop === 1;
      return item;
    });
  } else {
    message.warn("没有查询到相关文章");
    tabData.value = [];
  }

  loading.value = false;
}

// 修改状态
function updateArticleStatusFunc(id: string, status: number, record: any) {
  record.statusLoading = true;
  updateArticleStatus({ id, status }).then((res) => {
    if (res.code === 200) {
      message.success("状态修改成功");
      record.statusLoading = false;
    }
  });
}

// 是否顶置
function updateIsTopFunc(id: string, isTop: boolean, record: any) {
  record.isToploading = true;
  updateArticleTop({ id, isTop: isTop ? 1 : 0 }).then((res) => {
    if (res.code === 200) {
      message.success("操作成功");
      record.isToploading = false;
    }
  });
}

// 删除文章
function onDelete(ids?: string[]) {
  if (ids) {
    deleteArticle(ids).then((res) => {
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
      content: `确定删除编号为 【${targetIds.join(",")}】 的文章吗？`,
      okText: "确认",
      cancelText: "取消",
      onOk: () => {
        deleteArticle(targetIds as string[]).then((res) => {
          if (res.code === 200) {
            message.success("删除成功");
            refreshFunc();
          }
        });
      },
    });
  }
}

// 前台域名
const domain = import.meta.env.VITE_APP_DOMAIN_NAME_FRONT;
</script>

<template>
  <layout
    :form-state="formData"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
  >
    <template #form-items>
      <v-text-field
        v-model="formData.articleTitle"
        label="标题"
        placeholder="输入文章标题"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-select
        v-model="formData.categoryId"
        label="分类"
        placeholder="选择分类"
        :items="
          categoryList.map((item) => ({
            title: item.categoryName,
            value: item.id,
          }))
        "
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 13em"
      />
      <v-select
        v-model="formData.status"
        label="状态"
        placeholder="选择状态"
        :items="[
          { title: '公开', value: 1 },
          { title: '私密', value: 2 },
          { title: '草稿', value: 3 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="width: 10em"
      />
      <v-select
        v-model="formData.isTop"
        label="是否顶置"
        placeholder="是否顶置"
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
    </template>
    <template #operate-btn>
      <v-btn
        class="mr-2"
        color="primary"
        @click="$router.push({ path: '/blog/essay/publish' })"
      >
        <template #prepend>
          <PlusOutlined />
        </template>
        添加
      </v-btn>
      <v-btn
        class="mr-2"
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
      <v-btn
        color="green"
        :disabled="
          state.selectedRowKeys.length === 0 || state.selectedRowKeys.length > 1
        "
        @click="
          $router.push({
            path: '/blog/essay/publish',
            query: { id: state.selectedRowKeys[0] },
          })
        "
      >
        <template #prepend>
          <FileSyncOutlined />
        </template>
        修改
      </v-btn>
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
        <template #item.articleCover="{ item }">
          <v-img :src="item.articleCover" width="70" height="50" />
        </template>
        <template #item.categoryName="{ item }">
          <v-chip>{{ item.categoryName }}</v-chip>
        </template>
        <template #item.tagsName="{ item }">
          <template v-if="item.tagsName.length <= 2">
            <v-chip
              v-for="tag in item.tagsName"
              :key="tag"
              color="blue"
              size="small"
              class="mr-1"
            >
              {{ tag }}
            </v-chip>
          </template>
          <template v-else>
            <v-tooltip location="top">
              <template #activator="{ props }">
                <span v-bind="props">
                  <v-chip
                    v-for="tag in item.tagsName.slice(0, 1)"
                    :key="tag"
                    color="blue"
                    size="small"
                    class="mr-1"
                  >
                    {{ tag }}
                  </v-chip>
                  <v-chip size="small">
                    +{{ item.tagsName.length - 1 }}
                  </v-chip>
                </span>
              </template>
              <span>
                <v-chip
                  v-for="tag in item.tagsName"
                  :key="tag"
                  color="blue"
                  size="small"
                  class="mr-1"
                >
                  {{ tag }}
                </v-chip>
              </span>
            </v-tooltip>
          </template>
        </template>
        <template #item.status="{ item }">
          <v-select
            v-model="item.status"
            :items="[
              { title: '公开', value: 1 },
              { title: '私密', value: 2 },
              { title: '草稿', value: 3 },
            ]"
            density="compact"
            variant="outlined"
            hide-details
            :loading="item.statusLoading"
            style="width: 6em"
            @update:model-value="(val: number) => updateArticleStatusFunc(item.id, val, item)"
          />
        </template>
        <template #item.isTop="{ item }">
          <v-switch
            v-model="item.isTop"
            color="primary"
            hide-details
            inset
            density="compact"
            :loading="item.isToploading"
            @update:model-value="(val: boolean) => updateIsTopFunc(item.id, val, item)"
          />
        </template>
        <template #item.visitCount="{ item }">
          <span style="color: darkred"><FireFilled /></span>
          {{ item.visitCount }}
        </template>
        <template #item.operation="{ item }">
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            :href="`${domain}article/${item.id}`"
            target="_blank"
          >
            <template #prepend>
              <LinkOutlined />
            </template>
            跳转
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1 ml-1"
            @click="
              $router.push({
                path: '/blog/essay/publish',
                query: { id: item.id },
              })
            "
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
        <template #item.articleType="{ item }">
          <v-chip color="#108ee9">
            {{
              item.articleType === 1
                ? "原创"
                : item.articleType === 2
                ? "转载"
                : "翻译"
            }}
          </v-chip>
        </template>
      </v-data-table>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
