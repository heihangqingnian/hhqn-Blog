<script setup lang="ts">
import { useLayoutState } from "../../basic-layout/context";
import SideMenu from "../sider-menu/index.vue";

const { mobileCollapsed, siderWidth } = useLayoutState();
</script>

<template>
  <v-navigation-drawer
    v-model="mobileCollapsed"
    temporary
    location="left"
    :width="siderWidth"
  >
    <SideMenu />
  </v-navigation-drawer>
</template>
