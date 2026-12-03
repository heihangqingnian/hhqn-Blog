<script setup lang="ts">
import type { PropType } from "vue";
import { ref, watch } from "vue";
import { message } from "~/composables/feedback";
import { roleInsert, roleUpdate } from "~/api/role";

const props = defineProps({
  open: Boolean,
  title: String,
  treeData: Array as PropType<any[]>,
  formData: Object as PropType<any>,
});

const emit = defineEmits(["update:close"]);

const modalOpen = computed(() => props.open);

const treeDate = computed(() => convertDataStructure(props.treeData));

// 更改数据结构
function convertDataStructure(data: any) {
  return (data || []).map((item: any) => {
    const newItem = {
      key: item.id as number,
      title: item.title as string,
      children: [] as any[],
    };

    if (item.children && item.children.length > 0)
      newItem.children = convertDataStructure(item.children);

    return newItem;
  });
}

const formData = computed(() => props.formData);
// 展开指定节点
const expandedKeys = ref<number[]>([]);
// 选中的节点
const checkedKeys = ref<number[]>([]);
// 是否子父联动
const checkStrictly = ref(true);
const checked = ref({
  a1: undefined,
  a2: undefined,
  a3: undefined,
});

// 扁平化可见节点，用于渲染树形菜单
const flatTree = computed(() => {
  const result: any[] = [];
  const walk = (nodes: any[], depth: number) => {
    (nodes || []).forEach((node: any) => {
      result.push({ ...node, depth });
      if (node.children?.length && expandedKeys.value.includes(node.key))
        walk(node.children, depth + 1);
    });
  };
  walk(treeDate.value, 0);
  return result;
});

function isExpanded(node: any) {
  return expandedKeys.value.includes(node.key);
}

function toggleExpand(node: any) {
  const key = node.key;
  if (isExpanded(node))
    expandedKeys.value = expandedKeys.value.filter((k: number) => k !== key);
  else expandedKeys.value = [...expandedKeys.value, key];
}

// 收集节点自身及所有后代节点的 key
function collectKeys(node: any): number[] {
  const keys: number[] = [node.key];
  (node.children || []).forEach((child: any) => {
    keys.push(...collectKeys(child));
  });
  return keys;
}

function toggleCheck(node: any) {
  const isChecked = checkedKeys.value.includes(node.key);
  if (isChecked) {
    const removeSet = new Set<number>([node.key]);
    if (!checkStrictly.value)
      collectKeys(node).forEach((k: number) => removeSet.add(k));
    checkedKeys.value = checkedKeys.value.filter(
      (k: number) => !removeSet.has(k)
    );
  } else {
    const addSet = new Set<number>([node.key]);
    if (!checkStrictly.value)
      collectKeys(node).forEach((k: number) => addSet.add(k));
    checkedKeys.value = Array.from(new Set([...checkedKeys.value, ...addSet]));
  }
}

function handleClose() {
  checked.value = { a1: undefined, a2: undefined, a3: undefined };
  emit("update:close");
}

async function handleOpen() {
  const merged = Object.assign({}, formData.value, {
    menuIds: checkedKeys.value,
  });
  if (merged && merged.id) {
    const data = await roleUpdate(merged);
    if (data.code === 200) message.success("修改成功");
  } else {
    const data = await roleInsert(merged);
    if (data.code === 200) message.success("添加成功");
  }

  emit("update:close");
}

function checkedFunc(flag: string, val: boolean) {
  if (flag === "a1" && val)
    expandedKeys.value = treeDate.value.map((item: any) => item.key);
  else if (flag === "a1" && !val) expandedKeys.value = [];

  if (flag === "a2" && val) {
    checkedKeys.value = [];
    selectAllNodes(treeDate.value);
  } else if (flag === "a2" && !val) {
    checkedKeys.value = [];
  }

  if (flag === "a3" && val) checkStrictly.value = false;
  else if (flag === "a3" && !val) checkStrictly.value = true;
}

// 选中所有节点
function selectAllNodes(nodes: any) {
  nodes.forEach((node: any) => {
    checkedKeys.value.push(node.key);
    if (node.children) selectAllNodes(node.children);
  });
}

watch(formData, () => {
  if (formData.value.menuIds) checkedKeys.value = formData.value.menuIds;
  else checkedKeys.value = [];
});
</script>

<template>
  <v-dialog
    :model-value="modalOpen"
    max-width="600px"
    @update:model-value="(val: boolean) => { if (!val) handleClose() }"
  >
    <v-card>
      <v-card-title class="text-h6">
        {{ props.title }}
      </v-card-title>
      <v-card-text>
        <v-form>
          <div class="form-item">
            <div class="form-label">角色名称</div>
            <v-text-field
              v-model="formData.roleName"
              placeholder="请输入角色名称"
              density="compact"
              variant="outlined"
              hide-details
            />
          </div>
          <div class="form-item">
            <div class="form-label">权限字符</div>
            <v-text-field
              v-model="formData.roleKey"
              placeholder="请输入权限字符"
              density="compact"
              variant="outlined"
              hide-details
            />
          </div>
          <div class="form-item">
            <div class="form-label">
              <v-tooltip location="top">
                <template #activator="{ props }">
                  <span v-bind="props">显示排序</span>
                </template>
                <span>菜单的顺序，由小到大</span>
              </v-tooltip>
            </div>
            <v-text-field
              v-model="formData.orderNum"
              type="number"
              min="0"
              max="10"
              density="compact"
              variant="outlined"
              hide-details
              style="width: 120px"
            />
          </div>
          <div class="form-item">
            <div class="form-label">状态</div>
            <v-radio-group
              v-model="formData.status"
              inline
              density="compact"
              hide-details
            >
              <v-radio :value="0" label="启用" />
              <v-radio :value="1" label="禁用" />
            </v-radio-group>
          </div>
          <div class="form-item">
            <div class="form-label">菜单权限</div>
            <div class="d-flex align-center flex-wrap">
              <v-checkbox
                v-model="checked.a1"
                label="展开/折叠"
                density="compact"
                hide-details
                class="mr-4"
                @update:model-value="(val: boolean) => checkedFunc('a1', val)"
              />
              <v-checkbox
                v-model="checked.a2"
                label="全选/全不选"
                density="compact"
                hide-details
                class="mr-4"
                @update:model-value="(val: boolean) => checkedFunc('a2', val)"
              />
              <v-checkbox
                v-model="checked.a3"
                label="父子联动"
                density="compact"
                hide-details
                @update:model-value="(val: boolean) => checkedFunc('a3', val)"
              />
            </div>
          </div>
          <div class="menu-tree">
            <div
              v-for="node in flatTree"
              :key="node.key"
              class="tree-node"
              :style="{ paddingLeft: `${node.depth * 20}px` }"
            >
              <v-btn
                v-if="node.children?.length"
                icon
                size="x-small"
                variant="text"
                density="compact"
                @click="toggleExpand(node)"
              >
                <v-icon>
                  {{
                    isExpanded(node) ? "mdi-chevron-down" : "mdi-chevron-right"
                  }}
                </v-icon>
              </v-btn>
              <span v-else class="tree-spacer" />
              <v-checkbox
                :model-value="checkedKeys.includes(node.key)"
                :label="node.title"
                density="compact"
                hide-details
                @update:model-value="() => toggleCheck(node)"
              />
            </div>
          </div>
          <div class="form-item" style="margin-top: 12px">
            <div class="form-label">备注</div>
            <v-textarea
              v-model="formData.remark"
              counter="100"
              maxlength="100"
              density="compact"
              variant="outlined"
              hide-details
            />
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

<style scoped lang="scss">
.form-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;

  .form-label {
    width: 70px;
    flex-shrink: 0;
    margin-right: 12px;
    color: rgba(0, 0, 0, 0.65);
  }
}

.menu-tree {
  border: 1px solid #e5e6e7;
  margin-left: 70px;
  max-height: 260px;
  overflow: auto;
  padding: 4px 8px;

  .tree-node {
    display: flex;
    align-items: center;

    .tree-spacer {
      width: 28px;
      display: inline-block;
      flex-shrink: 0;
    }
  }
}
</style>
