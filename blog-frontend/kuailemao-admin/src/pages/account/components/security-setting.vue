<script setup lang="ts">
interface DataItem {
  title: string;
  desc: string;
}

const { t } = useI18n();

const data = computed<DataItem[]>(() => {
  return [
    {
      title: t("account.settings.security.account-password"),
      desc: t("account.settings.security.account-password-desc"),
    },
    {
      title: t("account.settings.security.phone"),
      desc: t("account.settings.security.phone-desc"),
    },
    {
      title: t("account.settings.security-problem"),
      desc: t("account.settings.security-problem-desc"),
    },
    {
      title: t("account.settings.security.email"),
      desc: t("account.settings.security.email-desc"),
    },
    {
      title: t("account.settings.security.MFA"),
      desc: t("account.settings.security.MFA-desc"),
    },
  ];
});
</script>

<template>
  <v-card :title="t('account.settings.security-setting')" variant="outlined">
    <v-list>
      <v-list-item v-for="(item, index) in data" :key="index">
        <template #title>
          <a href="https://www.antdv.com/">{{ item.title }}</a>
        </template>
        <template #subtitle>
          {{ item.desc }}
        </template>
        <template #append>
          <v-btn variant="text" color="primary">
            {{ t("account.settings.modify") }}
          </v-btn>
        </template>
      </v-list-item>
    </v-list>
  </v-card>
</template>
