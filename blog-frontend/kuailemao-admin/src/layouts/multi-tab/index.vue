<script lang="ts" setup>
import type { CSSProperties } from "vue";
import type { RouteLocationNormalized } from "vue-router";
import {
  listenerRouteChange,
  removeRouteListener,
} from "~@/utils/route-listener";

const multiTabStore = useMultiTab();
const { list, activeKey } = storeToRefs(multiTabStore);
const { layoutSetting } = storeToRefs(useAppStore());
const tabStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {};
  if (layoutSetting.value.multiTabFixed) {
    style.position = "fixed";
    style.top = `${layoutSetting.value.headerHeight}px`;
    style.zIndex = 1;
  }

  return style;
});
const tabsRef = shallowRef();
const { height } = useElementSize(tabsRef);

function handleSwitch(key: string, current: string) {
  if (key === "closeCurrent") multiTabStore.close(activeKey.value);
  else if (key === "closeLeft") multiTabStore.closeLeft(current);
  else if (key === "closeRight") multiTabStore.closeRight(current);
  else if (key === "closeOther") multiTabStore.closeOther(current);
  else if (key === "refresh") multiTabStore.refresh(activeKey.value);
}

const isCurrentDisabled = computed(() => {
  return (
    list.value.length === 1 || list.value.filter((v) => !v.affix).length <= 1
  );
});

function leftDisabled(key: string) {
  // 判断左侧是否还有可关闭的
  const index = list.value.findIndex((v) => v.fullPath === key);
  return index === 0 || list.value.filter((v) => !v.affix).length <= 1;
}

function rightDisabled(key: string) {
  // 判断右侧是否还有可关闭的
  const index = list.value.findIndex((v) => v.fullPath === key);
  return (
    index === list.value.length - 1 ||
    list.value.filter((v) => !v.affix).length <= 1
  );
}
const otherDisabled = computed(() => {
  return (
    list.value.length === 1 || list.value.filter((v) => !v.affix).length <= 1
  );
});
listenerRouteChange((route: RouteLocationNormalized) => {
  if (route.fullPath.startsWith("/redirect")) return;
  const item = list.value.find((item) => item.fullPath === route.fullPath);

  if (route.fullPath === activeKey.value && !item?.loading) return;
  activeKey.value = route.fullPath;
  multiTabStore.addItem(route);
}, true);
onUnmounted(() => {
  removeRouteListener();
});
</script>

<template>
  <div
    v-if="layoutSetting.multiTabFixed"
    :style="{ height: `${height + 10}px` }"
  />
  <div
    ref="tabsRef"
    :style="tabStyle"
    class="bg-white dark:bg-#242525 w-100% pro-ant-multi-tab"
    pt-10px
  >
    <v-tabs
      v-model="activeKey"
      density="compact"
      @update:model-value="multiTabStore.switchTab"
    >
      <v-tab v-for="item in list" :key="item.fullPath" :value="item.fullPath">
        <v-menu location="bottom">
          <template #activator="{ props: menuProps }">
            <span v-bind="menuProps" class="flex items-center gap-4px">
              {{ item.locale ? $t(item.locale) : item.title }}
              <v-icon
                v-if="activeKey === item.fullPath"
                size="14"
                class="mdi mdi-reload"
                :class="{ 'mdi-spin': item.loading }"
                @click.stop="multiTabStore.refresh(item.fullPath)"
              />
              <v-icon
                v-if="!item.affix && list.length > 1"
                size="14"
                class="mdi mdi-close"
                @click.stop="multiTabStore.close(item.fullPath)"
              />
            </span>
          </template>
          <v-list density="compact">
            <v-list-item
              :disabled="isCurrentDisabled || activeKey !== item.fullPath"
              @click="handleSwitch('closeCurrent', item.fullPath)"
            >
              <v-list-item-title>{{
                $t("app.multiTab.closeCurrent")
              }}</v-list-item-title>
            </v-list-item>
            <v-list-item
              :disabled="isCurrentDisabled || leftDisabled(item.fullPath)"
              @click="handleSwitch('closeLeft', item.fullPath)"
            >
              <v-list-item-title>{{
                $t("app.multiTab.closeLeft")
              }}</v-list-item-title>
            </v-list-item>
            <v-list-item
              :disabled="isCurrentDisabled || rightDisabled(item.fullPath)"
              @click="handleSwitch('closeRight', item.fullPath)"
            >
              <v-list-item-title>{{
                $t("app.multiTab.closeRight")
              }}</v-list-item-title>
            </v-list-item>
            <v-list-item
              :disabled="isCurrentDisabled || otherDisabled"
              @click="handleSwitch('closeOther', item.fullPath)"
            >
              <v-list-item-title>{{
                $t("app.multiTab.closeOther")
              }}</v-list-item-title>
            </v-list-item>
            <v-list-item
              :disabled="!isCurrentDisabled"
              @click="handleSwitch('refresh', item.fullPath)"
            >
              <v-list-item-title>{{
                $t("app.multiTab.refresh")
              }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-tab>
    </v-tabs>
  </div>
</template>

<style lang="less">
.pro-ant-multi-tab {
  .v-tabs {
    --v-tabs-height: 40px;
  }
}
</style>
