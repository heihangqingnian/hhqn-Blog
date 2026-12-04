<script setup lang="ts">
import { isFunction, isUrl } from "@v-c/utils";
import type { VNodeChild } from "vue";
import AsyncIcon from "./async-icon.vue";
import type { MenuDataItem } from "~@/layouts/basic-layout/typing";
import { useLayoutState } from "../../basic-layout/context";

withDefaults(
  defineProps<{ item: MenuDataItem; link?: boolean; horizontal?: boolean }>(),
  {
    link: true,
    horizontal: false,
  }
);
const { selectedKeys, handleSelectedKeys } = useLayoutState();

function renderTitle(title: VNodeChild | (() => VNodeChild)) {
  if (isFunction(title)) return title();

  return title;
}

// 让整个菜单项可点击：内部路由使用 to，外链使用 href
function linkProps(menu: MenuDataItem, link: boolean) {
  if (isUrl(menu.path))
    return { href: menu.path, target: menu.target ?? "_blank" };
  if (link) return { to: menu.path };
  return {};
}
</script>

<template>
  <!-- 顶部水平菜单：子菜单使用下拉弹出，而不是在 header 内原地展开 -->
  <v-menu
    v-if="horizontal && item.children && !item.hideChildrenInMenu"
    location="bottom start"
    open-on-hover
  >
    <template #activator="{ props: menuProps }">
      <v-list-item v-bind="menuProps" append-icon="mdi-chevron-down">
        <template v-if="item.icon" #prepend>
          <AsyncIcon :icon="item.icon" />
        </template>
        <template #title>
          {{ renderTitle(item.title) }}
        </template>
      </v-list-item>
    </template>
    <v-list
      nav
      density="comfortable"
      color="primary"
      class="ant-pro-sider-menu"
      :selected="selectedKeys"
      @update:selected="handleSelectedKeys"
    >
      <template v-for="menu in item.children" :key="menu.path">
        <sub-menu v-if="!menu.hideInMenu" :item="menu" :link="link" />
      </template>
    </v-list>
  </v-menu>
  <template v-else-if="item.children && !item.hideChildrenInMenu">
    <v-list-group :value="item.path">
      <template #activator="{ props: activatorProps }">
        <v-list-item v-bind="activatorProps">
          <template v-if="item.icon" #prepend>
            <AsyncIcon :icon="item.icon" />
          </template>
          <template #title>
            {{ renderTitle(item.title) }}
          </template>
        </v-list-item>
      </template>
      <template v-for="menu in item.children" :key="menu.path">
        <template v-if="!menu.hideInMenu">
          <sub-menu v-if="menu.children" :item="menu" />
          <v-list-item
            v-else
            :value="menu.path"
            v-bind="linkProps(menu, link)"
          >
            <template v-if="menu.icon" #prepend>
              <AsyncIcon :icon="menu.icon" />
            </template>
            <template #title>
              {{ renderTitle(menu.title) }}
            </template>
          </v-list-item>
        </template>
      </template>
    </v-list-group>
  </template>
  <template v-else>
    <v-list-item :value="item.path" v-bind="linkProps(item, link)">
      <template v-if="item.icon" #prepend>
        <AsyncIcon :icon="item.icon" />
      </template>
      <template #title>
        {{ renderTitle(item.title) }}
      </template>
    </v-list-item>
  </template>
</template>
