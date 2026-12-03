<script setup lang="ts">
import { ref } from "vue";
import articleTab from "./article-tab.vue";
import applicationTab from "./application-tab.vue";
import proTab from "./pro-tab.vue";

const { t } = useI18n();

const activeKey = ref();

interface IDataItem {
  title: string;
  tags: string[];
  content: string;
}

const data = ref<IDataItem[]>([
  {
    title: "Antdv Pro",
    tags: ["Ant Design Vue", "中后台", "自动化"],
    content:
      "AntdvPro是一个基于Vue3、Vite4、ant-design-vue4、Pinia、UnoCSS和Typescript的一整套企业级中后台前端/设计解决方案，它参考了阿里react版本antd-pro的设计模式，使用了最新最流行的前端技术栈，内置了动态路由、多主题、多布局等功能，可以帮助你快速搭建企业级中后台产品原型。",
  },
]);

const dataSource = computed(() => {
  const arr = [];
  for (let i = 0; i < 10; i++) arr.push(...data.value);

  return arr;
});
</script>

<template>
  <v-card>
    <v-tabs v-model="activeKey">
      <v-tab value="1">{{ t("account.center.article") }}</v-tab>
      <v-tab value="2">{{ t("account.center.application") }}</v-tab>
      <v-tab value="3">{{ t("account.center.project") }}</v-tab>
    </v-tabs>
    <v-tabs-window v-model="activeKey">
      <v-tabs-window-item value="1">
        <article-tab :data-source="dataSource" />
      </v-tabs-window-item>
      <v-tabs-window-item value="2">
        <application-tab />
      </v-tabs-window-item>
      <v-tabs-window-item value="3">
        <pro-tab />
      </v-tabs-window-item>
    </v-tabs-window>
  </v-card>
</template>
