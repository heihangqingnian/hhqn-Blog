<script setup lang="ts">
const { locale, setLocale } = useI18nLocale();
</script>

<template>
  <v-menu location="bottom end">
    <template #activator="{ props }">
      <span
        v-bind="props"
        hover="bg-[var(--hover-color)]"
        flex
        items-center
        h-48px
        px-12px
        text-16px
        cursor-pointer
        class="transition-all-300"
      >
        <CarbonLanguage class="anticon" />
      </span>
    </template>
    <v-list :selected="[locale]" density="compact">
      <v-list-item value="zh-CN" @click="setLocale('zh-CN')">
        <template #prepend>
          <span>🇨🇳</span>
        </template>
        <v-list-item-title>简体中文</v-list-item-title>
      </v-list-item>
      <v-list-item value="en-US" @click="setLocale('en-US')">
        <template #prepend>
          <span>🇺🇸</span>
        </template>
        <v-list-item-title>English</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>
