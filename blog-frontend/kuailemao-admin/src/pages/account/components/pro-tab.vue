<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <v-row>
    <v-col v-for="(_, index) in 10" :key="index" cols="12" md="6" class="mb-6">
      <v-card variant="outlined" class="mx-auto" max-width="400">
        <v-img
          src="https://gw.alipayobjects.com/zos/rmsportal/iZBVOIhGJiAnhplqjvZW.png"
          height="200"
          cover
        />
        <v-card-title>Antdv Pro</v-card-title>
        <v-card-text>
          <div class="d-flex">好好学习, 天天向上</div>
          <div class="text-12px mt-2">
            {{ t("account.center.updated") }}
          </div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
