<script setup lang="ts">
import { omit } from "@v-c/utils";
import { useLayoutState } from "../../basic-layout/context";
import SubMenu from "./sub-menu.vue";

const { splitState, menuData, handleSplitSelectedKeys } = useLayoutState();

const menuDataList = computed(() =>
  menuData.value?.map((v) => ({
    ...omit(v, ["children"]),
    childrenCount: (v.children ?? []).length,
  }))
);
</script>

<template>
  <v-list
    :selected="splitState.selectedKeys"
    color="primary"
    class="ant-pro-sider-menu-header"
    density="comfortable"
    nav
    @update:selected="handleSplitSelectedKeys"
  >
    <template v-for="item in menuDataList" :key="item.path">
      <template v-if="!item.hideInMenu">
        <SubMenu :item="item" :link="item.childrenCount <= 0" />
      </template>
    </template>
  </v-list>
</template>

<style lang="less">
.ant-pro-sider-menu-header {
  display: flex !important;
  flex-direction: row;
  align-items: center;
  height: 100%;
  margin-left: 14px;
  padding: 0 8px !important;
  overflow: hidden;
  background: transparent !important;

  > .v-list-item {
    flex: 0 0 auto;
    min-height: 40px;
    margin: 0 2px;
  }
}
</style>
