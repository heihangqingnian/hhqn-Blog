<script setup lang="ts">
import type { Ref, UnwrapRef } from "vue";
import { Modal, message } from "~/composables/feedback";
import { resolveMdiIcon } from "~/plugins/antd-icons";
import {
  deleteRouteMenusApi,
  getRouteMenuByIdApi,
  getMenusApi,
  searchMenusApi,
} from "~/api/common/menu.ts";
import type { MenuData } from "~/layouts/basic-layout/typing.ts";
import type { MenuDataItem } from "~/pages/system/menu/type.ts";
import modal from "./modal.vue";

// 是否加载中
const isLoading = ref<boolean>(true);
// 打开对话框
const modalOpen = ref<boolean>(false);
// 对话框标题
const modalTitle = ref<string>();

const formState = reactive({
  username: "",
  status: undefined,
});

async function onFinish(values: any) {
  if (values.username === "" && values.status === undefined) {
    refreshFunc();
    return;
  }
  isLoading.value = true;
  const { data } = await searchMenusApi(1, values.username, values.status);
  isLoading.value = false;
  menuDataList.value = data as any;
}

function onFinishFailed(errorInfo: any) {
  console.log("出现错误:", errorInfo);
}

const headers: any = [
  {
    title: "菜单名称",
    key: "title",
    align: "center",
  },
  {
    title: "图标",
    key: "icon",
    align: "center",
  },
  {
    title: "排序",
    key: "orderNum",
    align: "center",
  },
  {
    title: "组件路径",
    key: "component",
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

onMounted(() => {
  getMenuList();
});
// 元数据
const menuData = ref();
// 构建好的树形数据
const menuDataList: Ref<UnwrapRef<MenuData>> = ref([]);
// 上级菜单数据
const newMenuData = ref();

/**
 * 获取菜单列表
 */
async function getMenuList() {
  const { data } = (await getMenusApi(1)) as any;
  menuData.value = data;
  menuDataList.value = buildTree(data);
  newMenuData.value = buildTree(data);
  isLoading.value = false;
}

/**
 * 构建树形数据
 * @param data 原始数据
 */
function buildTree(data: MenuDataItem[]) {
  const tree = data.filter((item) => item.parentId === null);
  tree.forEach((root) => {
    root.key = root.id;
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
function buildChildren(parent: MenuDataItem, data: MenuDataItem[]) {
  const children = data.filter((item) => item.parentId === parent.id);
  children.forEach((child) => {
    child.key = child.id;
    const grandChildren = buildChildren(child, data);
    if (grandChildren.length > 0) child.children = grandChildren;
  });
  return children;
}

// 展开的行
const expandedKeys = ref<any[]>([]);
const expandAllFlag = ref(false);

/**
 * 当前可见的扁平化菜单列表（根据展开状态动态计算）
 */
const flatMenus = computed(() => {
  const result: any[] = [];
  function walk(nodes: any[], depth: number) {
    nodes.forEach((node) => {
      result.push({ ...node, __depth: depth });
      if (
        expandedKeys.value.includes(node.key) &&
        node.children &&
        node.children.length > 0
      )
        walk(node.children, depth + 1);
    });
  }
  walk(menuDataList.value as any[], 0);
  return result;
});

function onExpandAll() {
  if (expandAllFlag.value) {
    expandedKeys.value = [];
    expandAllFlag.value = false;
  } else {
    expandedKeys.value = (menuData.value || []).map((item: any) => item.id);
    expandAllFlag.value = true;
  }
}

/**
 * 展开/折叠节点
 * @param record 当前行数据
 */
function toggleExpand(record: any) {
  const index = expandedKeys.value.indexOf(record.key);
  if (index > -1) expandedKeys.value.splice(index, 1);
  else expandedKeys.value.push(record.key);
}

/**
 * 刷新
 */
function refreshFunc() {
  isLoading.value = true;
  getMenuList();
}

const showModal = (flag: string) => {
  if (flag === "add") {
    modalType.value = 0;
    modalTitle.value = "添加菜单";
  } else if (flag === "update") {
    modalType.value = 1;
    modalTitle.value = "修改菜单";
  }

  modalOpen.value = true;
};

/**
 * 取消或确定回调
 * @param e
 */
function handleModalOpenUpdate(e: boolean) {
  modalOpen.value = e;
}

/**
 * 添加成功回调
 */
function handleAddSuccess() {
  refreshFunc();
}

const formData = ref();
// 弹窗标识：0：新增 1：修改 2：删除
const modalType: Ref<UnwrapRef<number | null>> = ref(null);

/**
 * 修改
 */
async function updateMenu(id: string) {
  const { data } = (await getRouteMenuByIdApi(id)) as any;
  if (!data.roleId) data.roleId = undefined;
  formData.value = data;
  showModal("update");
}

/**
 * 添加
 */
function addMenu(flag: string, parentId?: string) {
  const form = {
    // id
    id: "",
    // 上级菜单
    parentId: "",
    // 菜单标题
    title: "",
    // 显示顺序
    orderNum: 0,
    // 角色id
    roleId: undefined,
    // 菜单图标
    icon: "",
    // 路由类型
    routerType: 0,
    // 组件路径
    component: "",
    // 重定向地址
    redirect: "",
    // 内嵌网页地址
    url: "",
    // 访问地址
    path: "",
    // 跳转模式
    target: "",
    // 固定标签
    affix: 0,
    // 是否保活
    keepAlive: 1,
    // 显示状态
    hideInMenu: 0,
    // 菜单状态
    isDisable: 0,
  };
  if (parentId !== undefined) form.parentId = parentId;
  formData.value = form;
  showModal(flag);
}

/**
 * 删除确认
 */
function confirmDeleteMenu(id: string) {
  Modal.confirm({
    title: "注意",
    content: "是否确定删除该菜单？",
    okText: "Yes",
    cancelText: "No",
    onOk: () => {
      deleteMenu(id);
    },
  });
}

/**
 * 删除
 */
async function deleteMenu(id: string) {
  const data = await deleteRouteMenusApi(id).catch((res) => {
    message.warn(res);
  });
  if (data && data.code === 200) {
    message.success("菜单删除成功");
    refreshFunc();
  }
}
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
        v-model="formState.username"
        label="菜单名称"
        placeholder="请输入菜单名称"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 250px"
      />
      <v-select
        v-model="formState.status"
        label="状态"
        placeholder="菜单状态"
        :items="[
          { title: '正常', value: 0 },
          { title: '停用', value: 1 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 240px"
      />
    </template>

    <template #operate-btn>
      <div class="d-flex align-center" style="gap: 10px">
        <v-btn color="primary" @click="addMenu('add')">
          <template #prepend>
            <PlusOutlined />
          </template>
          新增
        </v-btn>
        <v-btn variant="outlined" color="grey" @click="onExpandAll">
          <template #prepend>
            <ArrowsAltOutlined />
          </template>
          展开/折叠
        </v-btn>
      </div>
    </template>

    <template #table-content>
      <v-data-table
        :headers="headers"
        :items="flatMenus"
        :loading="isLoading"
        density="compact"
        item-value="id"
        hide-default-footer
      >
        <template #item.title="{ item }">
          <div
            class="d-flex align-center"
            :style="{ paddingLeft: `${item.__depth * 24}px` }"
          >
            <v-btn
              v-if="item.children && item.children.length > 0"
              icon
              size="x-small"
              variant="text"
              @click="toggleExpand(item)"
            >
              <v-icon size="18">
                {{
                  expandedKeys.includes(item.key)
                    ? "mdi-chevron-down"
                    : "mdi-chevron-right"
                }}
              </v-icon>
            </v-btn>
            <span v-else style="width: 22px" />
            {{ item.title }}
          </div>
        </template>
        <template #item.icon="{ item }">
          <i
            v-if="item.icon"
            :class="['mdi', resolveMdiIcon(item.icon)]"
            style="font-size: 1.3rem"
          />
        </template>
        <template #item.isDisable="{ item }">
          <v-chip
            v-if="item.isDisable"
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
            @click="updateMenu(item.id)"
          >
            <template #prepend>
              <FileSyncOutlined />
            </template>
            修改
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            @click="addMenu('add', item.parentId)"
          >
            <template #prepend>
              <PlusOutlined />
            </template>
            新增
          </v-btn>
          <v-btn
            variant="text"
            size="small"
            class="px-1"
            color="error"
            @click="confirmDeleteMenu(item.id)"
          >
            <template #prepend>
              <DeleteOutlined />
            </template>
            删除
          </v-btn>
        </template>
      </v-data-table>
      <modal
        v-if="menuDataList.length > 0"
        :modal-open="modalOpen"
        :modal-title="modalTitle"
        :menu-data="newMenuData"
        :form-data="formData"
        :modal-type="modalType"
        @update:modal-open="handleModalOpenUpdate"
        @add:success="handleAddSuccess"
      />
    </template>
  </layout>
</template>

<style scoped lang="less"></style>
