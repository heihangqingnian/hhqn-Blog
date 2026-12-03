<script setup lang="ts">
import { useLoading } from "@/composables/base-loading";

const loading = ref(false);
const full = ref(false);

const time = ref(1000);

const loadingList = ref([
  "pulse",
  "rect",
  "plane",
  "cube",
  "preloader",
  "chase",
  "dot",
]);

function startCustomLoading(val: number) {
  full.value = val === 2;
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
  }, 2000);
}

function startLoading(item: any) {
  const { open, close } = useLoading({ spin: item });
  open();
  setTimeout(() => {
    close();
  }, 2000);
}

function startTimeLoading() {
  const { open, close } = useLoading({ minTime: time.value });
  open();
  close();
}
</script>

<template>
  <div class="loading-wrapper">
    <v-card title="指令方式加载loading" variant="outlined" class="mb-3">
      <v-card-text>
        <div
          v-loading="loading"
          class="relative w-full h-[150px]"
          loading-text="自定义指令loading"
          loading-spin="pulse"
          :loading-full="full"
        >
          <div class="d-flex ga-3">
            <v-btn color="primary" @click="startCustomLoading(1)">
              v-loading指令全屏
            </v-btn>
            <v-btn color="primary" @click="startCustomLoading(2)">
              v-loading指令非全屏
            </v-btn>
          </div>
        </div>
      </v-card-text>
    </v-card>
    <v-card title="hook加载loading" variant="outlined" class="mb-3">
      <v-card-text>
        <div class="d-flex ga-3 flex-wrap">
          <v-btn
            v-for="(item, index) in loadingList"
            :key="item"
            color="primary"
            @click="startLoading(item)"
          >
            loading{{ index + 1 }}
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
    <v-card title="hook加载loading最小时长" variant="outlined">
      <v-card-text>
        <div class="d-flex ga-3 align-center">
          <v-text-field
            v-model="time"
            type="number"
            hide-details
            density="compact"
            style="max-width: 120px"
          />
          <v-btn color="primary" @click="startTimeLoading">
            点击触发loading
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<style scoped></style>
