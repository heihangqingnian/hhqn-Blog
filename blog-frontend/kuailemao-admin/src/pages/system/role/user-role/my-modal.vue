<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { message } from "~/composables/feedback";
import { useRoute } from "vue-router";
import { addUserRole, queryNotRoleUser } from "~/api/role/user-role";

const props = defineProps({
  open: Boolean,
  title: String,
  formData: Object as PropType<any>,
});
const emit = defineEmits(["update:close"]);
const route = useRoute();

const headers: any = [
  {
    title: "角色编号",
    key: "id",
    align: "center",
  },
  {
    title: "用户名称",
    key: "username",
    align: "center",
  },
  {
    title: "用户昵称",
    key: "nickname",
    align: "center",
  },
  {
    title: "邮箱",
    key: "email",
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
];
const loading = ref(false);
const tabData = ref([]);

async function refreshFunc(searchData?: {
  username: string | undefined;
  email: string | undefined;
}) {
  loading.value = true;
  let newData: any = [];
  if (searchData) {
    const { data } = await queryNotRoleUser(
      route.query.id as string,
      searchData.username,
      searchData.email
    );
    newData = data;
  } else {
    const { data } = await queryNotRoleUser(route.query.id as string);
    if (data) newData = data;
  }
  tabData.value = newData;
  loading.value = false;
}

/**
 * 重置表单
 */
function resetForm() {
  searchData.username = undefined;
  searchData.email = undefined;
}

const modalOpen = computed(() => props.open);

watch(modalOpen, (value) => {
  if (value) refreshFunc();
});

function openBtnFunc() {
  emit("update:close", false);
}

type Key = string | number;
const state = reactive<{
  selectedRowKeys: Key[];
  loading: boolean;
}>({
  selectedRowKeys: [], // Check here to configure the default column
  loading: false,
});

/**
 * 确定
 */
async function handleOk() {
  if (state.selectedRowKeys.length > 0 && route.query.id) {
    const addData = {
      userId: state.selectedRowKeys,
      roleId: route.query.id,
    };
    const data = await addUserRole(addData);
    if (data.code === 200) message.success("授权成功，请重新登录后生效");
  }
  emit("update:close", false, state.selectedRowKeys);
  state.selectedRowKeys = [];
}

const searchData = reactive({
  username: undefined,
  email: undefined,
});

/**
 * 提交
 */
function onFinish() {
  refreshFunc(searchData);
}
</script>

<template>
  <v-dialog
    :model-value="modalOpen"
    width="50%"
    @update:model-value="(val: boolean) => { if (!val) openBtnFunc() }"
  >
    <v-card>
      <v-card-title class="text-h6">
        {{ title }}
      </v-card-title>
      <v-card-text>
        <v-form @submit.prevent="onFinish">
          <div class="d-flex align-center flex-wrap" style="gap: 1rem">
            <v-text-field
              v-model="searchData.username"
              label="用户名称"
              placeholder="请输入用户名称"
              density="compact"
              variant="outlined"
              hide-details
            />
            <v-text-field
              v-model="searchData.email"
              label="电子邮箱"
              placeholder="请输入电子邮箱"
              density="compact"
              variant="outlined"
              hide-details
              style="width: 220px"
            />
            <v-btn color="primary" type="submit">
              <template #prepend>
                <SearchOutlined />
              </template>
              搜索
            </v-btn>
            <v-btn @click="resetForm">
              <template #prepend>
                <ReloadOutlined />
              </template>
              重置
            </v-btn>
          </div>
        </v-form>
        <v-data-table
          v-model="state.selectedRowKeys"
          :headers="headers"
          :items="tabData"
          :loading="loading"
          item-value="id"
          show-select
          density="compact"
        >
          <template #item.isDisable="{ item }">
            <v-chip
              v-if="item.isDisable === 0"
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
        </v-data-table>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="openBtnFunc"> 取消 </v-btn>
        <v-btn color="primary" @click="handleOk"> 确定 </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped lang="scss"></style>
