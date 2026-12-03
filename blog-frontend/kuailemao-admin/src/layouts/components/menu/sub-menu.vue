<script setup lang="ts">
import { isFunction, isUrl } from "@v-c/utils";
import type { VNodeChild } from "vue";
import AsyncIcon from "./async-icon.vue";
import type { MenuDataItem } from "~@/layouts/basic-layout/typing";

withDefaults(defineProps<{ item: MenuDataItem; link?: boolean }>(), {
  link: true,
});
function renderTitle(title: VNodeChild | (() => VNodeChild)) {
  if (isFunction(title)) return title();

  return title;
}
</script>

<template>
  <template v-if="item.children && !item.hideChildrenInMenu">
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
          <v-list-item v-else :value="menu.path">
            <template v-if="menu.icon" #prepend>
              <AsyncIcon :icon="menu.icon" />
            </template>
            <template #title>
              <template v-if="!isUrl(menu.path)">
                <RouterLink v-if="link" :to="menu.path">
                  {{ renderTitle(menu.title) }}
                </RouterLink>
                <template v-else>
                  {{ renderTitle(menu.title) }}
                </template>
              </template>
              <template v-else>
                <a :href="menu.path" :target="menu.target ?? '_blank'">
                  {{ renderTitle(menu.title) }}
                </a>
              </template>
            </template>
          </v-list-item>
        </template>
      </template>
    </v-list-group>
  </template>
  <template v-else>
    <v-list-item :value="item.path">
      <template v-if="item.icon" #prepend>
        <AsyncIcon :icon="item.icon" />
      </template>
      <template #title>
        <template v-if="!isUrl(item.path)">
          <RouterLink v-if="link" :to="item.path">
            {{ renderTitle(item.title) }}
          </RouterLink>
          <template v-else>
            {{ renderTitle(item.title) }}
          </template>
        </template>
        <template v-else>
          <a :href="item.path" :target="item.target ?? '_blank'">
            {{ renderTitle(item.title) }}
          </a>
        </template>
      </template>
    </v-list-item>
  </template>
</template>
