<script setup lang="ts">
interface IDataItem {
  title: string;
  tags: string[];
  content: string;
}

defineProps<{
  dataSource: IDataItem[];
}>();

const { t } = useI18n();
</script>

<template>
  <v-list>
    <v-list-item v-for="(item, index) in dataSource" :key="index">
      <div class="w-100">
        <div>
          <a href="https://www.antdv.com/">{{ item.title }}</a>
          <div class="my-3">
            <v-chip
              v-for="(tag, tagIndex) in item.tags"
              :key="tagIndex"
              size="small"
              class="mr-1"
            >
              {{ tag }}
            </v-chip>
          </div>
        </div>
        <div>
          <div>
            {{ item.content }}
          </div>
          <div class="d-flex align-center mt-2">
            <span class="d-flex align-center">
              <v-avatar size="20" class="mr-2">
                <img src="/logo.svg" alt="" />
              </v-avatar>
              <span style="color: rgb(22, 119, 255)"> 张三 </span>
            </span>
            <span class="mx-1">
              {{ t("account.center.posted") }}
            </span>
            <span>
              <a href="https://www.antdv-pro.com/">
                https://www.antdv-pro.com/
              </a>
            </span>
          </div>
        </div>
      </div>
    </v-list-item>
  </v-list>
</template>
