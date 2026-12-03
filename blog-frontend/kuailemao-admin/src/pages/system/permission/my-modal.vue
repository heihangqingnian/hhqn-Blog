<script setup lang="ts">
import type { PropType } from "vue";
import { watch } from "vue";
import { message } from "~/composables/feedback";
import { getMenusApi } from "~/api/common/menu.ts";
import { addPermission, updatePermission } from "~/api/permission";

const props = defineProps({
  open: Boolean,
  title: String,
  formData: Object as PropType<any>,
});

const emit = defineEmits(["update:close", "update:refresh-func"]);

const modalOpen = computed(() => props.open);

const options = ref<any[]>([]);

watch(modalOpen, async () => {
  const { data } = await getMenusApi(1);
  if (data && data.length > 0) {
    options.value = data.map((item: any) => {
      return {
        value: item.id as number,
        label: item.title as string,
      };
    });
  }
});

const formData = computed(() => props.formData);

function handleClose() {
  emit("update:close");
}

async function handleOpen() {
  if (formData.value.id && formData.value.id > 0) {
    const data = await updatePermission(formData.value);
    if (data.code === 200) {
      message.success("修改成功");
      emit("update:refresh-func");
    }
  } else {
    const data = await addPermission(formData.value);
    if (data.code === 200) {
      message.success("新增成功");
      emit("update:refresh-func");
    }
  }
  emit("update:close");
}

function filterOption(value: string, query: string) {
  return Array.from(query).some((char) => Array.from(value).includes(char));
}
</script>

<template>
  <v-dialog
    :model-value="modalOpen"
    max-width="560px"
    @update:model-value="(val: boolean) => { if (!val) handleClose() }"
  >
    <v-card>
      <v-card-title class="text-h6">
        {{ props.title }}
      </v-card-title>
      <v-card-text>
        <v-form @submit.prevent="handleOpen">
          <v-text-field
            v-model="formData.permissionKey"
            label="权限字符"
            placeholder="请输入权限字符"
            variant="outlined"
            density="compact"
            class="mt-2"
          />
          <v-select
            v-model="formData.permissionMenuId"
            :items="options"
            item-title="label"
            item-value="value"
            label="权限菜单"
            placeholder="选择所在的菜单"
            variant="outlined"
            density="compact"
            :custom-filter="filterOption"
          />
          <v-textarea
            v-model="formData.permissionDesc"
            label="权限描述"
            placeholder="权限字符该权限的描述"
            variant="outlined"
            counter="100"
            :maxlength="100"
            rows="3"
          />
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

<style scoped lang="scss"></style>
