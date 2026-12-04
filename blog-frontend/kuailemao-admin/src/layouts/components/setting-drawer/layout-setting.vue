<script setup lang="ts">
import type { ContentWidth, LayoutType } from "../../basic-layout/typing";

const props = defineProps<{
  contentWidth?: ContentWidth;
  layout?: LayoutType;
  fixedHeader?: boolean;
  fixedSider?: boolean;
  splitMenus?: boolean;
  keepAlive?: boolean;
  accordionMode?: boolean;
  leftCollapsed?: boolean;
  t?: (key: string, ...args: any[]) => string;
}>();

const emit = defineEmits(["changeSetting"]);
const list = computed(() => [
  {
    title: "内容区域宽度",
    key: "contentWidth",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "固定 Header",
    key: "fixedHeader",
    disabled: props.layout === "mix",
    disabledReason: "",
  },
  {
    title: "固定侧边菜单",
    key: "fixSiderbar",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "自动分割菜单",
    key: "splitMenus",
    disabled: props.layout !== "mix",
    disabledReason: "",
  },
  {
    title: "缓存功能",
    key: "keepAlive",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "菜单手风琴模式",
    key: "accordionMode",
    disabled: false,
    disabledReason: "",
  },
  {
    title: "侧边菜单折叠 左侧",
    key: "leftCollapsed",
    disabled: props.layout !== "side",
    disabledReason: "",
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
          <template v-if="item.key === 'contentWidth'" #append>
            <v-select
              :disabled="item.disabled"
              :model-value="contentWidth || 'Fluid'"
              density="compact"
              variant="outlined"
              hide-details
              item-title="label"
              item-value="value"
              style="width: 120px"
              :items="[
                ...(layout === 'top'
                  ? [
                      {
                        label:
                          t?.('app.setting.content-width.fixed') ?? 'Fixed',
                        value: 'Fixed',
                      },
                    ]
                  : []),
                {
                  label: t?.('app.setting.content-width.fluid') ?? 'Fluid',
                  value: 'Fluid',
                },
              ]"
              @update:model-value="(e: any) => handleChangeSetting('contentWidth', e)"
            />
          </template>
          <template v-else-if="item.key === 'fixedHeader'" #append>
            <v-switch
              :model-value="fixedHeader"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('fixedHeader', e)"
            />
          </template>
          <template v-else-if="item.key === 'fixSiderbar'" #append>
            <v-switch
              :model-value="fixedSider"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('fixedSider', e)"
            />
          </template>
          <template v-else-if="item.key === 'splitMenus'" #append>
            <v-switch
              :model-value="splitMenus"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('splitMenus', e)"
            />
          </template>
          <template v-else-if="item.key === 'keepAlive'" #append>
            <v-switch
              :model-value="keepAlive"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('keepAlive', e)"
            />
          </template>
          <template v-else-if="item.key === 'accordionMode'" #append>
            <v-switch
              :model-value="accordionMode"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('accordionMode', e)"
            />
          </template>
          <template v-else-if="item.key === 'leftCollapsed'" #append>
            <v-switch
              :model-value="leftCollapsed"
              :disabled="item.disabled"
              color="primary"
              hide-details
              density="compact"
              @update:model-value="(e: any) => handleChangeSetting('leftCollapsed', e)"
            />
          </template>
          <v-list-item-title>
            <span :style="{ opacity: item.disabled ? '0.5' : '1' }">
              {{
                t?.(`app.setting.content-width.${item.key}`, item.title) ??
                item.title
              }}
            </span>
          </v-list-item-title>
        </v-list-item>
      </template>
    </v-tooltip>
  </v-list>
</template>
