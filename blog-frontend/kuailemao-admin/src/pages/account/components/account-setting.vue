<script setup lang="ts">
interface DataItem {
  title: string;
  avatar: string;
}

const { t } = useI18n();

const data = computed<DataItem[]>(() => {
  return [
    {
      title: t("account.settings.account.taobao"),
      avatar: "TaobaoOutlined",
    },
    {
      title: t("account.settings.account.alipay"),
      avatar: "AlipayOutlined",
    },
    {
      title: t("account.settings.account.dingding"),
      avatar: "DingdingOutlined",
    },
  ];
});
</script>

<template>
  <v-card :title="t('account.settings.account-setting')" variant="outlined">
    <v-list>
      <v-list-item v-for="(item, index) in data" :key="index">
        <template #prepend>
          <v-icon
            v-if="item.avatar === 'TaobaoOutlined'"
            size="32"
            color="#ff4000"
          >
            mdi-taobao
          </v-icon>
          <v-icon
            v-else-if="item.avatar === 'AlipayOutlined'"
            size="32"
            color="#2eabff"
          >
            mdi-alipay
          </v-icon>
          <v-icon v-else size="32" color="#2eabff">
            mdi-message-text-outline
          </v-icon>
        </template>
        <template #title>
          <a href="https://www.antdv.com/">{{ item.title }}</a>
        </template>
        <template #subtitle>
          {{ t("account.settings.account.not.bind") }}
        </template>
        <template #append>
          <v-btn variant="text" color="primary">
            {{ t("account.settings.account.bind") }}
          </v-btn>
        </template>
      </v-list-item>
    </v-list>
  </v-card>
</template>
