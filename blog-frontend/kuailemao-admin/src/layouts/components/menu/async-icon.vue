<script setup lang="ts">
import { resolveMdiIcon } from "~/plugins/antd-icons";
import { isFunction } from "@v-c/utils";
import type { VNodeChild } from "vue";

const props = defineProps<{
  icon: string | ((...args: any[]) => VNodeChild);
}>();

const iconClass = computed(() => {
  if (isFunction(props.icon)) return "";

  return resolveMdiIcon(props.icon as string);
});

const Comp = computed(() => {
  if (isFunction(props.icon)) {
    const node = props.icon();
    if (node) return node;
  }
  return null;
});
</script>

<template>
  <i v-if="iconClass && !Comp" :class="['mdi', iconClass]" aria-hidden="true" />
  <component :is="Comp" v-else-if="Comp" />
</template>
