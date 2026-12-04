<script setup lang="ts">
import { useLayoutState } from "../../basic-layout/context";
import GlobalHeaderLogo from "./global-header-logo.vue";

const {
  layout,
  isMobile,
  handleMobileCollapsed,
  theme,
  menuHeader,
  collapsed,
  handleCollapsed,
  leftCollapsed,
} = useLayoutState();
const prefixCls = shallowRef("ant-pro-global-header");
const cls = computed(() => ({
  [prefixCls.value]: true,
  [`${prefixCls.value}-layout-${layout.value}`]: !!layout.value,
  [`${prefixCls.value}-inverted`]:
    theme.value === "inverted" && layout.value === "top",
}));
</script>

<template>
  <div :class="[cls]">
    <span
      v-if="layout === 'side' && !isMobile && !leftCollapsed"
      class="ml-0 text-18px cursor-pointer"
      @click="handleCollapsed?.(!collapsed)"
    >
      <MenuUnfoldOutlined v-if="collapsed" />
      <MenuFoldOutlined v-else />
    </span>
    <template v-if="menuHeader">
      <GlobalHeaderLogo v-if="layout !== 'side' || isMobile" />
    </template>
    <span
      v-if="isMobile"
      class="ant-pro-global-header-collapsed-button"
      @click="handleMobileCollapsed"
    >
      <MenuFoldOutlined />
    </span>
    <div
      class="ant-pro-global-header-content flex-1"
      :class="layout === 'top' ? `${prefixCls}-top` : ''"
    >
      <slot name="headerContent" />
    </div>
    <div class="flex items-center flex-shrink-0 gap-8px">
      <slot name="headerActions" />
    </div>
  </div>
</template>

<style lang="less">
@import "./index.less";
</style>
