<script setup lang="ts">
import { ref } from "vue";

defineProps({
  formState: Object,
  isList: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits([
  "update:refreshFunc",
  "update:onFinish",
  "update:onFinishFailed",
]);

// 是否显示搜索
const isShowForm = ref<boolean>(true);

const formRef = ref();

/**
 * 重置表单
 */
function resetForm() {
  formRef.value?.reset();
}

/**
 * 刷新方法
 */
function refreshFunc() {
  emit("update:refreshFunc");
}

/**
 * 完成回调
 */
function onFinish(values: any) {
  emit("update:onFinish", values);
}

/**
 * 完成失败回调
 */
function onFinishFailed(errorInfo: any) {
  emit("update:onFinishFailed", errorInfo);
}
</script>

<template>
  <page-container>
    <template #content>
      <template v-if="isShowForm">
        <v-form
          ref="formRef"
          :model="formState"
          autocomplete="off"
          @submit.prevent="onFinish(formState)"
        >
          <div class="search-form">
            <slot name="form-items" />

            <div v-if="isList" class="search-form-actions">
              <v-btn type="submit" color="primary">
                <template #prepend>
                  <SearchOutlined />
                </template>
                搜索
              </v-btn>
              <v-btn class="ml-10px" @click="resetForm">
                <template #prepend>
                  <ReloadOutlined />
                </template>
                重置
              </v-btn>
            </div>
          </div>
        </v-form>
      </template>
      <div class="middle_btn">
        <div>
          <slot name="operate-btn" />
        </div>
        <div>
          <template v-if="isList">
            <span>
              <v-tooltip text="隐藏搜索">
                <template #activator="{ props }">
                  <v-btn v-bind="props" icon @click="isShowForm = !isShowForm">
                    <SearchOutlined />
                  </v-btn>
                </template>
              </v-tooltip>
            </span>
            <span style="margin-left: 10px">
              <v-tooltip text="刷新">
                <template #activator="{ props }">
                  <v-btn v-bind="props" icon @click="refreshFunc">
                    <ReloadOutlined />
                  </v-btn>
                </template>
              </v-tooltip>
            </span>
          </template>
        </div>
      </div>
      <div style="margin-top: 10px">
        <slot name="table-content" />
      </div>
    </template>
  </page-container>
</template>

<style scoped lang="css">
.middle_btn {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.search-form-actions {
  display: flex;
  align-items: center;
}
</style>
