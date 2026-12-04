<script setup lang="ts">
import type { LayoutType } from "../../basic-layout/typing";

const props = defineProps<{
  layout?: LayoutType;
  header?: boolean;
  footer?: boolean;
  menu?: boolean;
  watermark?: boolean;
  menuHeader?: boolean;
  multiTab?: boolean;
  multiTabFixed?: boolean;
  animationName?: string;
  animationNameList?: any[];
  t?: (key: string, ...args: any[]) => string;
}>();

const emit = defineEmits(["changeSetting"]);
const list = computed(() => [
  {
    title: "动画",
    key: "animationName",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "水印aa",
    key: "watermark",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "顶栏",
    key: "header",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "页脚",
    key: "footer",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "菜单",
    key: "menu",
    disabled: props.layout === "top",
    disabledReason: "",
  },
  {
    title: "菜单头",
    key: "menuHeader",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "多页签",
    key: "multiTab",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "固定多页签",
    key: "multiTabFixed",
    disabled: false,
    disabledReason: "多页签开启后功能正常使用",
  },
]);

function handleChangeSetting(key: string, value: any) {
  emit("changeSetting", key, value);
}
</script>

<template>
  <v-list density="compact" nav class="ant-pro-drawer-setting-list">
    <v-tooltip
      v-for="item in list"
      :key="item.key"
      :text="item.disabled ? item.disabledReason : ''"
      :disabled="!item.disabled || !item.disabledReason"
      location="left"
    >
      <template #activator="{ props: activatorProps }">
        <v-list-item v-bind="activatorProps">
          <template #append>
            <v-switch
              v-if="item.key !== 'animationName'"
              :model-value="(props as any)[item.key]"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting(item.key, e)"
            />
            <v-select
              v-else
              style="width: 120px"
              :model-value="animationName"
              :items="animationNameList"
              item-title="label"
              item-value="value"
              density="compact"
              variant="outlined"
              hide-details
              @update:model-value="(e: any) => handleChangeSetting(item.key, e)"
            />
          </template>
          <v-list-item-title>
            <span :style="{ opacity: item.disabled ? '0.5' : '1' }">
              {{
                t?.(`app.setting.content-area.${item.key}`, item.title) ??
                item.title
              }}
            </span>
          </v-list-item-title>
        </v-list-item>
      </template>
    </v-tooltip>
  </v-list>
</template>
