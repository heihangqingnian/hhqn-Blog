<script setup lang="ts">
interface DataItem {
  title: string;
  desc: string;
  checked: boolean;
}

const { t } = useI18n();

const data = reactive<DataItem[]>([
  {
    title: t("account.settings.message.title1"),
    desc: t("account.settings.message.desc1"),
    checked: true,
  },
  {
    title: t("account.settings.message.title2"),
    desc: t("account.settings.message.desc2"),
    checked: true,
  },
  {
    title: t("account.settings.message.title3"),
    desc: t("account.settings.message.desc3"),
    checked: true,
  },
]);
</script>

<template>
  <v-card :title="t('account.settings.message-setting')" variant="outlined">
    <v-list>
      <v-list-item v-for="(item, index) in data" :key="index">
        <template #title>
          <a href="https://www.antdv.com/">{{ item.title }}</a>
        </template>
        <template #subtitle>
          {{ item.desc }}
        </template>
        <template #append>
          <v-switch v-model="item.checked" color="primary" hide-details inset />
        </template>
      </v-list-item>
    </v-list>
  </v-card>
</template>
