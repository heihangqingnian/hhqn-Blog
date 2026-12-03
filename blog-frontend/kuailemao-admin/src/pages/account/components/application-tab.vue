<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <v-row>
    <v-col v-for="(_, index) in 10" :key="index" cols="12" md="6" class="mb-6">
      <v-card variant="outlined" class="mx-auto" max-width="400">
        <v-card-item>
          <template #prepend>
            <v-avatar>
              <img src="/logo.svg" alt="" />
            </v-avatar>
          </template>
          <v-card-title>Antdv Pro</v-card-title>
        </v-card-item>
        <v-card-text>
          <div class="d-flex">
            <div>
              <p>{{ t("account.center.activity-user") }}</p>
              <p class="text-20px font-weight-bold text-black">20k</p>
            </div>
            <div class="ml-20">
              <p>{{ t("account.center.new-user") }}</p>
              <p class="text-20px font-weight-bold text-black">2,000</p>
            </div>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn icon="mdi-download" variant="text" />
          <v-btn icon="mdi-pencil-outline" variant="text" />
          <v-btn icon="mdi-share-variant-outline" variant="text" />
          <v-btn icon="mdi-dots-horizontal" variant="text" />
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>
