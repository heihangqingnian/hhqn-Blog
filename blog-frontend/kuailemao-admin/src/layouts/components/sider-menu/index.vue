<script setup lang="ts">
import type { CSSProperties } from "vue";
import { useLayoutState } from "../../basic-layout/context";
import Menu from "../menu/index.vue";

const {
  collapsed,
  leftCollapsed,
  handleCollapsed,
  selectedMenus,
  splitMenus,
  layout,
  logo,
  theme,
  title,
  collapsedWidth,
  siderWidth,
  headerHeight,
  fixedSider,
  isMobile,
} = useLayoutState();

const prefixCls = shallowRef("ant-pro-sider");

const siderStyle = computed<CSSProperties>(() => {
  return {
    paddingTop: `${
      layout.value !== "side" && !isMobile.value ? headerHeight.value : 0
    }px`,
    transition:
      "background-color 0.3s ease 0s, min-width 0.3s ease 0s, max-width 0.3s cubic-bezier(0.645, 0.045, 0.355, 1) 0s",
    overflow: "hidden",
    // Vuetify 会给 permanent 抽屉设置 1000+ 的层级，会盖住混合布局下的顶部导航（含 logo），
    // 这里降回原 antd 布局的层级，保证顶部 header 在侧边栏之上，临时抽屉/弹窗仍在最上层
    zIndex: 99,
  };
});

const cls = computed(() => ({
  [prefixCls.value]: true,
  [`${prefixCls.value}-fixed`]: fixedSider.value,
  [`${prefixCls.value}-layout-${layout.value}`]: !!layout.value,
}));

const showLogo = computed(() => {
  return (layout.value === "side" || isMobile.value) && layout.value !== "mix";
});

const showDrawer = computed(() => {
  return splitMenus.value ? (selectedMenus.value ?? []).length > 0 : true;
});
</script>

<template>
  <div
    v-if="fixedSider && showDrawer"
    :style="{
      width: collapsed ? `${collapsedWidth}px` : `${siderWidth}px`,
      maxWidth: collapsed ? `${collapsedWidth}px` : `${siderWidth}px`,
      minWidth: collapsed ? `${collapsedWidth}px` : `${siderWidth}px`,
      ...siderStyle,
    }"
  />
  <v-navigation-drawer
    v-if="showDrawer"
    :theme="theme === 'light' ? 'light' : 'dark'"
    :rail="collapsed && !isMobile"
    :width="siderWidth"
    :rail-width="collapsedWidth"
    :class="cls"
    :style="siderStyle"
    permanent
    color="surface"
  >
    <div
      v-if="showLogo"
      class="ant-pro-sider-logo"
      :class="collapsed && !isMobile ? 'ant-pro-sider-collapsed' : ''"
    >
      <a>
        <img :src="logo" alt="logo" />
        <h1 v-if="!collapsed || isMobile">{{ title }}</h1>
      </a>
    </div>
    <div class="flex-1 of-x-hidden of-y-auto scrollbar">
      <Menu />
    </div>
    <div
      v-if="!isMobile && leftCollapsed"
      class="w-100% flex-shrink-0 ant-pro-sider-collapsed-button"
      :class="
        theme === 'inverted' ? 'ant-pro-sider-collapsed-button-inverted' : ''
      "
    >
      <v-btn
        block
        variant="text"
        class="ant-pro-sider-menu"
        @click="handleCollapsed?.(!collapsed)"
      >
        <MenuUnfoldOutlined v-if="collapsed" />
        <MenuFoldOutlined v-else />
      </v-btn>
    </div>
  </v-navigation-drawer>
</template>

<style lang="less">
@import "./index.less";
</style>
