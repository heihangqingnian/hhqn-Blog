<script setup lang="ts">
import { useLayoutState } from "../../basic-layout/context";
import Menu from "../menu/index.vue";

const { mobileCollapsed, siderWidth, logo, title, theme } = useLayoutState();
</script>

<template>
  <v-navigation-drawer
    v-model="mobileCollapsed"
    temporary
    location="left"
    :width="siderWidth"
    :theme="theme === 'light' ? 'light' : 'dark'"
    class="ant-pro-mobile-drawer"
  >
    <div class="ant-pro-sider-logo">
      <a>
        <img :src="logo" alt="logo" />
        <h1>{{ title }}</h1>
      </a>
    </div>
    <div class="flex-1 of-x-hidden of-y-auto scrollbar">
      <Menu />
    </div>
  </v-navigation-drawer>
</template>

<style lang="less">
@import "../sider-menu/index.less";

.ant-pro-mobile-drawer .v-navigation-drawer__content {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
