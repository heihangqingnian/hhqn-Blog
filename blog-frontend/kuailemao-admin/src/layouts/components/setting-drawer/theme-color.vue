<script setup lang="ts">
defineProps<{
  colorList: { key: string; color: string }[];
  color?: string;
  onChange?: (color: string) => void;
  t?: (key: string, ...args: any[]) => string;
}>();

const prefixCls = shallowRef("ant-pro-drawer-setting-theme-color");
</script>

<template>
  <div :class="`${prefixCls}`">
    <div :class="`${prefixCls}-content`">
      <v-tooltip
        v-for="item in colorList"
        :key="item.color"
        :text="t?.(`app.setting.themecolor.${item.key}`)"
      >
        <template #activator="{ props: activatorProps }">
          <div
            v-bind="activatorProps"
            :class="`${prefixCls}-block`"
            :style="{ backgroundColor: item.color }"
            @click="onChange?.(item.color)"
          >
            <CheckOutlined v-show="color === item.color" />
          </div>
        </template>
      </v-tooltip>
    </div>
  </div>
</template>
