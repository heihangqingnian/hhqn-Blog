<script setup lang="ts">
import basicSetting from "./components/basic-setting.vue";
import securitySetting from "./components/security-setting.vue";
import accountSetting from "./components/account-setting.vue";
import messageSetting from "./components/message-setting.vue";

const { t } = useI18n();
const selectedKeys = ref(["1"]);

const items = computed(() => {
  return [
    {
      key: "1",
      label: seti18n("1"),
      title: "Navigation One",
    },
    {
      key: "2",
      label: seti18n("2"),
      title: "Navigation Two",
    },
    {
      key: "3",
      label: seti18n("3"),
      title: "Navigation Two",
    },
    {
      key: "4",
      label: seti18n("4"),
      title: "Navigation Two",
    },
  ];
});

function seti18n(key: string) {
  switch (key) {
    case "1":
      return t("account.settings.basic-setting");
    case "2":
      return t("account.settings.security-setting");
    case "3":
      return t("account.settings.account-setting");
    case "4":
      return t("account.settings.message-setting");
  }
}
</script>

<template>
  <v-card>
    <v-row>
      <v-col cols="12" md="4" lg="3" style="padding-left: 0">
        <v-list v-model:selected="selectedKeys" nav>
          <v-list-item
            v-for="item in items"
            :key="item.key"
            :value="item.key"
            color="primary"
            rounded
          >
            {{ item.label }}
          </v-list-item>
        </v-list>
      </v-col>
      <v-col cols="12" md="8" lg="9">
        <basic-setting v-if="selectedKeys[0] === '1'" />
        <security-setting v-if="selectedKeys[0] === '2'" />
        <account-setting v-if="selectedKeys[0] === '3'" />
        <message-setting v-if="selectedKeys[0] === '4'" />
      </v-col>
    </v-row>
  </v-card>
</template>

<style scoped lang="less"></style>
