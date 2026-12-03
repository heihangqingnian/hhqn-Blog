<script setup lang="ts">
import { useLayoutState } from "../../basic-layout/context";
import SubMenu from "./sub-menu.vue";

const {
  theme,
  collapsed,
  layout,
  isMobile,
  selectedMenus,
  selectedKeys,
  openKeys,
  handleOpenKeys,
  handleSelectedKeys,
} = useLayoutState();
const menuTheme = computed(() => {
  if (theme.value === "inverted") return "dark";
  return theme.value;
});
const isTop = computed(() => layout.value === "top" && !isMobile.value);
</script>

<template>
  <v-list
    :opened="collapsed ? [] : openKeys"
    :selected="selectedKeys"
    :color="menuTheme === 'dark' ? 'surface' : 'primary'"
    :bg-color="menuTheme === 'dark' ? 'surface' : 'transparent'"
    nav
    :class="[
      'ant-pro-sider-menu',
      isTop ? 'ant-pro-sider-menu-horizontal' : '',
    ]"
    density="comfortable"
    @update:opened="handleOpenKeys"
    @update:selected="handleSelectedKeys"
  >
    <template v-for="item in selectedMenus" :key="item.path">
      <template v-if="!item.hideInMenu">
        <SubMenu :item="item" />
      </template>
    </template>
  </v-list>
</template>

<style scoped>
.ant-pro-sider-menu-horizontal {
  display: flex;
  flex-direction: row;
  background: transparent;
}
</style>
