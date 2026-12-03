<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { message, Modal } from "~/composables/feedback";
import type { MenuData } from "~/layouts/basic-layout/typing.ts";
import type { MenuDataItem } from "~/pages/system/menu/type.ts";
import {
  commentList,
  deleteComment,
  isCheckComment,
  searchComment,
} from "~/api/blog/comment";

// 是否加载中
const isLoading = ref<boolean>(true);

const formState = reactive({
  commentUserName: "",
  commentContent: "",
  type: undefined,
  isCheck: undefined,
});

// 元数据
const menuData = ref();
// 构建好的树形数据
const commnetDataList: Ref<UnwrapRef<MenuData>> = ref([]);

async function onFinish(values: any) {
  isLoading.value = true;
  const { data } = await searchComment(values);
  isLoading.value = false;
  commnetDataList.value = buildTree(data);
}

function onFinishFailed(errorInfo: any) {
  console.log("出现错误:", errorInfo);
}

const columns: any = [
  {
    title: "编号",
    key: "id",
    align: "center",
  },
  {
    title: "评论类型",
    key: "type",
    align: "center",
  },
  {
    title: "类型编号",
    key: "typeId",
    align: "center",
  },
  {
    title: "评论内容",
    key: "commentContent",
    align: "center",
  },
  {
    title: "评论用户",
    key: "commentUserName",
    align: "center",
  },
  {
    title: "是否通过",
    key: "isCheck",
    align: "center",
  },
  {
    title: "评论时间",
    key: "createTime",
    align: "center",
  },
  {
    title: "操作",
    key: "operation",
    align: "center",
  },
];

onMounted(() => {
  getMenuList();
});

/**
 * 获取菜单列表
 */
async function getMenuList() {
  const { data } = await commentList();
  menuData.value = data;
  commnetDataList.value = buildTree(data);
  isLoading.value = false;
}

/**
 * 构建树形数据
 * @param data 原始数据
 */
function buildTree(data: any[]) {
  const tree = data.filter((item) => item.parentId === null);
  tree.forEach((root) => {
    root.key = root.id;
    root.isCheck = root.isCheck === 1;
    const children = buildChildren(root, data);
    if (children.length > 0) root.children = children;
  });
  return tree;
}

/**
 * 构建子节点
 * @param parent 父节点
 * @param data 原始数据
 */
function buildChildren(parent: MenuDataItem, data: any[]) {
  const children = data.filter((item) => item.parentId === parent.id);
  children.forEach((child) => {
    child.key = child.id;
    child.isCheck = child.isCheck === 1;
    const grandChildren = buildChildren(child, data);
    if (grandChildren.length > 0) child.children = grandChildren;
  });
  return children;
}

// 已展开的节点 key 集合
const expandedKeys = reactive<Set<string>>(new Set());
const isAllExpanded = ref(false);

function onExpandAll() {
  if (isAllExpanded.value) {
    expandedKeys.clear();
    isAllExpanded.value = false;
  } else {
    menuData.value.forEach((item: any) => expandedKeys.add(item.id));
    isAllExpanded.value = true;
  }
}

function toggleExpand(key: string) {
  if (expandedKeys.has(key)) expandedKeys.delete(key);
  else expandedKeys.add(key);
}

/**
 * 根据展开状态将树拍平成表格行
 */
function flattenTree(nodes: any[], depth = 0): any[] {
  const result: any[] = [];
  for (const node of nodes) {
    result.push({ ...node, __depth: depth });
    if (node.children && node.children.length > 0 && expandedKeys.has(node.key))
      result.push(...flattenTree(node.children, depth + 1));
  }
  return result;
}

const tableRows = computed(() => flattenTree(commnetDataList.value));

/**
 * 刷新
 */
function refreshFunc() {
  isLoading.value = true;
  getMenuList();
}

// 是否通过
function updateIsCheckFunc(id: string, isCheck: any, record: any) {
  record.isCheckloading = true;
  isCheck = isCheck ? 1 : 0;
  isCheckComment({ id, isCheck }).then((res) => {
    if (res.code === 200) {
      message.success("操作成功，相关子评论将变成同一状态");
      record.isCheckloading = false;
      refreshFunc();
    }
  });
}

/**
 * 删除
 */
function onDelete(id: string) {
  Modal.confirm({
    title: "注意",
    content: `确定删除编号为 【${id}】 的评论吗？`,
    okText: "确认",
    cancelText: "取消",
    onOk: () => {
      deleteComment(id).then((res) => {
        if (res.code === 200) {
          message.success("删除成功");
          refreshFunc();
        }
      });
    },
  });
}
// 前台域名
const domain = import.meta.env.VITE_APP_DOMAIN_NAME_FRONT;
</script>

<template>
  <layout
    :form-state="formState"
    @update:refresh-func="refreshFunc"
    @update:on-finish="onFinish"
    @update:on-finish-failed="onFinishFailed"
  >
    <template #form-items>
      <v-text-field
        v-model="formState.commentUserName"
        label="评论用户"
        placeholder="请输入评论用户"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-text-field
        v-model="formState.commentContent"
        label="评论内容"
        placeholder="请输入评论内容"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-select
        v-model="formState.type"
        label="评论类型"
        placeholder="评论类型"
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
        v-model="formState.isCheck"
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
    </template>

    <template #operate-btn>
      <div class="d-flex align-center">
        <v-btn
          class="mr-2"
          color="orange"
          @click="message.warn('别点了，有空再写')"
        >
          <template #prepend>
            <VerticalAlignBottomOutlined />
          </template>
          导出
        </v-btn>
        <v-btn variant="outlined" @click="onExpandAll">
          <template #prepend>
            <ArrowsAltOutlined />
          </template>
          展开/折叠
        </v-btn>
      </div>
    </template>
    <template #table-content>
      <div>
        <v-data-table
          :headers="columns"
          :items="tableRows"
          :loading="isLoading"
          item-value="id"
          density="compact"
          hide-default-footer
        >
          <template #item.id="{ item }">
            <div class="d-flex align-center">
              <v-btn
                v-if="item.children && item.children.length > 0"
                :icon="
                  expandedKeys.has(item.key)
                    ? 'mdi-chevron-down'
                    : 'mdi-chevron-right'
                "
                size="x-small"
                variant="text"
                @click="toggleExpand(item.key)"
              />
              <span :style="{ marginLeft: `${item.__depth * 16}px` }">{{
                item.id
              }}</span>
            </div>
          </template>
          <template #item.operation="{ item }">
            <v-btn
              variant="text"
              size="small"
              class="px-1"
              :href="
                item.type === 1
                  ? `${domain}article/${item.typeId}`
                  : `${domain}message/detail/${item.typeId}`
              "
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
              @click="onDelete(item.id)"
            >
              <template #prepend>
                <DeleteOutlined />
              </template>
              删除
            </v-btn>
          </template>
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
          <template #item.typeId="{ item }">
            <v-chip>
              {{ item.typeId }}
            </v-chip>
          </template>
          <template #item.commentContent="{ item }">
            <v-tooltip location="top">
              <template #activator="{ props }">
                <span v-bind="props">{{
                  item.commentContent.length > 10
                    ? `${item.commentContent.substring(0, 10)}...`
                    : item.commentContent
                }}</span>
              </template>
              <span>{{ item.commentContent }}</span>
            </v-tooltip>
          </template>
          <template #item.createTime="{ item }">
            <v-tooltip location="top">
              <template #activator="{ props }">
                <span v-bind="props"
                  >{{ item.createTime.split(" ")[0] }}...</span
                >
              </template>
              <span>{{ item.createTime }}</span>
            </v-tooltip>
          </template>
        </v-data-table>
      </div>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
