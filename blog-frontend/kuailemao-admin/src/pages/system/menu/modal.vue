<script setup lang="ts">
import type { PropType, Ref, UnwrapRef } from "vue";
import { ref } from "vue";
import { message } from "~/composables/feedback";
import { resolveMdiIcon } from "~/plugins/antd-icons";
import type { MenuDataItem, formType } from "~/pages/system/menu/type.ts";
import {
  addRouteMenusApi,
  queryRoleList,
  updateRouteMenusApi,
} from "~/api/common/menu.ts";
import type { roleListType } from "~/api/common/type.ts";
import { iconsArr1, iconsArr2, iconsArr3 } from "~/pages/system/menu/icons.ts";

const props = defineProps({
  modalOpen: Boolean,
  modalTitle: String,
  menuData: Array as PropType<MenuDataItem[]>,
  formData: Object as PropType<formType> | null,
  modalType: Number,
});

const emit = defineEmits(["update:modalOpen", "add:success"]);

// 类型是否为目录
const isDir = ref(false);

const roles: Ref<UnwrapRef<roleListType[] | undefined>> = ref([]);

onMounted(async () => {
  const { data } = (await queryRoleList()) as any;
  roles.value = convertDataStructure(data, "role");
});

let viewForm = reactive<formType>({} as formType);

// 监听props.formData变化
watch(
  () => props.formData,
  (val) => {
    if (val) {
      viewForm = val as any;
      isDir.value = val.routerType === 3;
    }
  }
);

const treeData = computed(() => {
  return convertDataStructure(props.menuData as MenuDataItem[]);
});

// 更改数据结构
function convertDataStructure(data: any, type: string = "menu") {
  return data.map((item: any) => {
    let newItem;
    if (type === "role") {
      newItem = {
        value: item.id as number,
        label: item.roleName as string,
        children: [] as any[],
      };
    } else {
      newItem = {
        value: item.id as number,
        label: item.title as string,
        children: [] as any[],
      };
    }

    if (item.children && item.children.length > 0)
      newItem.children = convertDataStructure(item.children);

    return newItem;
  });
}

// 上级菜单扁平化选项（带缩进）
const parentMenuOptions = computed(() => {
  const result: any[] = [];
  function walk(nodes: any[], depth: number) {
    nodes.forEach((node) => {
      result.push({
        value: node.value,
        title: `${"　".repeat(depth)}${node.label}`,
      });
      if (node.children && node.children.length > 0)
        walk(node.children, depth + 1);
    });
  }
  walk(treeData.value, 0);
  return result;
});

const open = computed(() => {
  return props.modalOpen;
});

const activeKey = ref("3");
// 图标选择器是否打开
const iconMenuOpen = ref(false);

// 图标
const icons1 = computed(() => {
  return iconsArr1;
});
const icons2 = computed(() => {
  return iconsArr2;
});
const icons3 = computed(() => {
  return iconsArr3;
});

function addIcon(text: string) {
  viewForm.icon = text;
  iconMenuOpen.value = false;
}

// 路由类型切换
function onRouterTypeChange(val: number) {
  isDir.value = val === 3;
}

function handleClose() {
  emit("update:modalOpen", false);
}

async function handleOpen() {
  if (props.modalType === 0) {
    const data = await addRouteMenusApi(viewForm);
    if (data && data.code === 200) message.success("菜单添加成功");
    // eslint-disable-next-line vue/custom-event-name-casing
    emit("add:success");
  } else if (props.modalType === 1) {
    const data = await updateRouteMenusApi(viewForm);
    if (data && data.code === 200) message.success("菜单修改成功");
    isDir.value = false;
  }
  emit("update:modalOpen", false);
}
</script>

<template>
  <v-dialog
    :model-value="open"
    max-width="760px"
    @update:model-value="(val: boolean) => { if (!val) handleClose() }"
  >
    <v-card>
      <v-card-title class="text-h6">
        {{ modalTitle }}
      </v-card-title>
      <v-card-text>
        <v-form>
          <v-select
            v-model="viewForm.parentId"
            :items="parentMenuOptions"
            label="上级菜单"
            placeholder="请选择上级菜单"
            clearable
            variant="outlined"
            density="compact"
            class="mt-2"
          >
            <template #label>
              <v-tooltip location="top">
                <template #activator="{ props: tooltipProps }">
                  <span v-bind="tooltipProps">上级菜单</span>
                </template>
                <span>不选择即表示父级菜单</span>
              </v-tooltip>
            </template>
          </v-select>

          <div class="d-flex" style="gap: 1em">
            <v-text-field
              v-model="viewForm.title"
              variant="outlined"
              density="compact"
              class="flex-grow-1"
            >
              <template #label>
                <span>菜单标题</span>
              </template>
            </v-text-field>
            <v-text-field
              v-model="viewForm.orderNum"
              type="number"
              min="0"
              max="10"
              variant="outlined"
              density="compact"
              style="width: 120px"
            >
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">显示排序</span>
                  </template>
                  <span>菜单的顺序，由小到大</span>
                </v-tooltip>
              </template>
            </v-text-field>
          </div>

          <div class="d-flex" style="gap: 1em">
            <v-menu
              v-model="iconMenuOpen"
              :close-on-content-click="false"
              max-width="420px"
            >
              <template #activator="{ props: menuProps }">
                <v-text-field
                  v-model="viewForm.icon"
                  v-bind="menuProps"
                  label="菜单图标"
                  variant="outlined"
                  density="compact"
                  class="flex-grow-1"
                  readonly
                >
                  <template #prepend-inner>
                    <i
                      v-if="viewForm.icon"
                      :class="['mdi', resolveMdiIcon(viewForm.icon)]"
                      style="font-size: 1.3rem"
                    />
                  </template>
                </v-text-field>
              </template>
              <v-card>
                <v-card-title class="text-subtitle-1 py-2">
                  选择图标
                </v-card-title>
                <v-tabs v-model="activeKey" density="compact">
                  <v-tab value="1"> 线性风格 </v-tab>
                  <v-tab value="2"> 实低风格 </v-tab>
                  <v-tab value="3"> 双色风格 </v-tab>
                </v-tabs>
                <v-tabs-window v-model="activeKey">
                  <v-tabs-window-item value="1">
                    <div class="icon">
                      <div v-for="icon of icons1" :key="icon">
                        <span @click="addIcon(icon)">
                          <i
                            :class="['mdi', resolveMdiIcon(icon)]"
                            style="font-size: 1.3rem"
                          />
                        </span>
                      </div>
                    </div>
                  </v-tabs-window-item>
                  <v-tabs-window-item value="2">
                    <div class="icon">
                      <div v-for="icon of icons2" :key="icon">
                        <span @click="addIcon(icon)">
                          <i
                            :class="['mdi', resolveMdiIcon(icon)]"
                            style="font-size: 1.3rem"
                          />
                        </span>
                      </div>
                    </div>
                  </v-tabs-window-item>
                  <v-tabs-window-item value="3">
                    <div class="icon">
                      <div v-for="icon of icons3" :key="icon">
                        <span @click="addIcon(icon)">
                          <i
                            :class="['mdi', resolveMdiIcon(icon)]"
                            style="font-size: 1.3rem"
                          />
                        </span>
                      </div>
                    </div>
                  </v-tabs-window-item>
                </v-tabs-window>
              </v-card>
            </v-menu>

            <v-select
              v-model="viewForm.roleId"
              :items="roles"
              item-title="label"
              item-value="value"
              multiple
              chips
              placeholder="访问角色"
              variant="outlined"
              density="compact"
              style="width: 160px"
            >
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">权限控制</span>
                  </template>
                  <span>角色控制（不填写即表示所有用户可访问）</span>
                </v-tooltip>
              </template>
            </v-select>
          </div>

          <v-radio-group
            v-model="viewForm.routerType"
            inline
            @update:model-value="onRouterTypeChange"
          >
            <template #label>
              <v-tooltip location="top">
                <template #activator="{ props: tooltipProps }">
                  <span v-bind="tooltipProps">路由类型</span>
                </template>
                <span
                  >内嵌：路由页面中嵌入网页，外链：点击路由跳转（假如百度）</span
                >
              </v-tooltip>
            </template>
            <v-radio :value="0" label="普通" />
            <v-radio :value="3" label="目录" />
            <v-radio :value="1" label="内嵌" />
            <v-radio :value="2" label="外链" />
          </v-radio-group>

          <template
            v-if="
              viewForm.routerType === 0 ||
              viewForm.routerType === 3 ||
              !viewForm.routerType
            "
          >
            <div class="d-flex" style="gap: 1em">
              <v-text-field
                v-model="viewForm.path"
                variant="outlined"
                density="compact"
                class="flex-grow-1"
              >
                <template #label>
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">访问地址</span>
                    </template>
                    <span>导航栏的地址(不包括ip与port)</span>
                  </v-tooltip>
                </template>
              </v-text-field>
              <template v-if="!isDir">
                <v-text-field
                  v-model="viewForm.component"
                  variant="outlined"
                  density="compact"
                  class="flex-grow-1"
                >
                  <template #label>
                    <v-tooltip location="top">
                      <template #activator="{ props: tooltipProps }">
                        <span v-bind="tooltipProps">组件地址</span>
                      </template>
                      <span
                        >绑定的哪个组件，默认自带的组件类型分别是：Iframe(内嵌)、RouteView(父菜单)</span
                      >
                    </v-tooltip>
                  </template>
                </v-text-field>
              </template>
              <template v-if="isDir">
                <v-text-field
                  v-model="viewForm.redirect"
                  variant="outlined"
                  density="compact"
                  class="flex-grow-1"
                >
                  <template #label>
                    <v-tooltip location="top">
                      <template #activator="{ props: tooltipProps }">
                        <span v-bind="tooltipProps">重定向地址</span>
                      </template>
                      <span>访问父级菜单后重定向的地址</span>
                    </v-tooltip>
                  </template>
                </v-text-field>
              </template>
            </div>
          </template>

          <template v-if="viewForm.routerType === 1">
            <div class="d-flex" style="gap: 1em">
              <v-text-field
                v-model="viewForm.path"
                variant="outlined"
                density="compact"
                class="flex-grow-1"
              >
                <template #label>
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">访问地址</span>
                    </template>
                    <span>导航栏的地址(不包括ip与port)</span>
                  </v-tooltip>
                </template>
              </v-text-field>
              <v-text-field
                v-model="viewForm.url"
                variant="outlined"
                density="compact"
                class="flex-grow-1"
              >
                <template #label>
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">内嵌网页地址</span>
                    </template>
                    <span>填写完整访问地址</span>
                  </v-tooltip>
                </template>
              </v-text-field>
            </div>
          </template>

          <template v-if="viewForm.routerType === 2">
            <div class="d-flex" style="gap: 1em">
              <v-text-field
                v-model="viewForm.path"
                variant="outlined"
                density="compact"
                class="flex-grow-1"
              >
                <template #label>
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">跳转的url</span>
                    </template>
                    <span>填写完整跳转地址</span>
                  </v-tooltip>
                </template>
              </v-text-field>
              <v-select
                v-model="viewForm.target"
                :items="['_blank', '_self', '_parent']"
                placeholder="请选择跳转模式"
                variant="outlined"
                density="compact"
                style="width: 200px"
              >
                <template #label>
                  <v-tooltip location="top">
                    <template #activator="{ props: tooltipProps }">
                      <span v-bind="tooltipProps">跳转模式</span>
                    </template>
                    <span
                      >_blank:新窗口打开, _self:当前窗口打开,
                      _parent:父级窗口打开</span
                    >
                  </v-tooltip>
                </template>
              </v-select>
            </div>
          </template>

          <div class="d-flex" style="gap: 3.6em">
            <v-radio-group v-model="viewForm.affix" inline>
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">固定标签</span>
                  </template>
                  <span>是否固定标签页</span>
                </v-tooltip>
              </template>
              <v-radio :value="0" label="否" />
              <v-radio :value="1" label="是" />
            </v-radio-group>
            <v-radio-group v-model="viewForm.hideInMenu" inline>
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">显示状态</span>
                  </template>
                  <span
                    >是否显示菜单(隐藏依然可以访问只是不出现在菜单栏中)</span
                  >
                </v-tooltip>
              </template>
              <v-radio :value="0" label="显示" />
              <v-radio :value="1" label="隐藏" />
            </v-radio-group>
          </div>

          <div class="d-flex" style="gap: 3.6em">
            <v-radio-group v-model="viewForm.keepAlive" inline>
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">是否保活</span>
                  </template>
                  <span>给路由添加缓存</span>
                </v-tooltip>
              </template>
              <v-radio :value="0" label="否" />
              <v-radio :value="1" label="是" />
            </v-radio-group>
            <v-radio-group v-model="viewForm.isDisable" inline>
              <template #label>
                <v-tooltip location="top">
                  <template #activator="{ props: tooltipProps }">
                    <span v-bind="tooltipProps">菜单状态</span>
                  </template>
                  <span>停用表示不可使用,也不会出现在菜单栏中</span>
                </v-tooltip>
              </template>
              <v-radio :value="0" label="正常" />
              <v-radio :value="1" label="停用" />
            </v-radio-group>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="handleClose"> 取消 </v-btn>
        <v-btn color="primary" @click="handleOpen"> 确定 </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped lang="less">
.icon {
  width: 25em;
  height: 10em;
  overflow-y: scroll;
  display: flex;
  flex-wrap: wrap;

  div {
    margin: 0.1rem;
    padding: 0.1rem;
    cursor: pointer;

    &:hover {
      background: #bdbdbd;
    }
  }
}
</style>
