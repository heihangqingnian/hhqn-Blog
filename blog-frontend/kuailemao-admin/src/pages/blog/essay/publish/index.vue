<script setup lang="ts">
import "md-editor-v3/lib/style.css";
import { MdEditor } from "md-editor-v3";
import { message } from "~/composables/feedback";
import type { Ref, UnwrapRef } from "vue";
import type { BasicColorMode, UseColorModeReturn } from "@vueuse/core";
import {
  addCategory,
  addTag,
  articleCategory,
  articleTag,
  deleteCover,
  getArticle,
  publishArticle,
  uploadArticleImage,
  uploadCover,
} from "~/api/blog/article";
import type { CategoryType, TagType } from "~/pages/blog/essay/publish/type.ts";
import { useMultiTab } from "~/stores/multi-tab.ts";
import { compressImage } from "~/utils/CompressedImage.ts";

const route = useRoute();
const multiTab = useMultiTab();
// 日夜切换
const mode: UseColorModeReturn<BasicColorMode> = useColorMode();

const fileList = ref<File[]>([]);
// 预览Base64
const previewBase64 = ref<string>();
const formData = ref({
  categoryId: undefined,
  tagId: undefined,
  articleCover: undefined,
  articleTitle: undefined,
  articleContent: undefined,
  articleType: 1,
  isTop: 0,
  status: 1,
});

function getBase64(img: Blob, callback: (base64Url: string) => void) {
  const reader = new FileReader();
  reader.addEventListener("load", () => callback(reader.result as string));
  reader.readAsDataURL(img);
}

const inputRef = ref();
const categoryName = ref();
const tagName = ref();

// 分类
const categoryList: Ref<UnwrapRef<CategoryType[]>> = ref([]);
// 标签
const tagList: Ref<TagType[]> = ref([]);

onMounted(async () => {
  getFormData();
  await getCategory();
  await getTag();
});

async function getCategory() {
  const { data } = await articleCategory();
  categoryList.value = data;
}
async function getTag() {
  const { data } = await articleTag();
  tagList.value = data;
}

const categoryLoading = ref(false);

function addCategoryFunc(e: MouseEvent) {
  console.log(categoryName.value);
  if (!categoryName.value) {
    message.warn("请检查分类内容是否填写完整");
    return;
  }
  categoryLoading.value = true;
  e.preventDefault();
  const data = {
    categoryName: categoryName.value,
    id: categoryList.value[categoryList.value.length - 1].id + 1,
  };
  addCategory(data).then((res) => {
    if (res.code === 200) categoryLoading.value = false;
    categoryList.value.push(data);
  });
  categoryName.value = "";
  setTimeout(() => {
    inputRef.value?.focus();
  }, 0);
}

const tagLoading = ref(false);

function addTagFunc(e: MouseEvent) {
  if (!tagName.value) {
    message.warn("请检查标签内容是否填写完整");
    return;
  }
  tagLoading.value = true;
  e.preventDefault();
  const data = {
    tagName: tagName.value,
    id: tagList.value[tagList.value.length - 1].id + 1,
  };
  addTag(data).then((res) => {
    if (res.code === 200) tagLoading.value = false;
    tagList.value.push(data);
  });
  tagName.value = "";
  setTimeout(() => {
    inputRef.value?.focus();
  }, 0);
}

async function beforeUpload(file: File) {
  const isJpgOrPng =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp";
  if (!isJpgOrPng) {
    message.error("文件格式必须是jpg或png或webp");
    return false;
  }

  // 压缩图片
  const compressedFile = await compressImage(file);
  const isLt03M = compressedFile.size / 1024 / 1024 < 0.3;
  if (!isLt03M) {
    message.error("图片压缩后大于 0.3MB");
    return false;
  }

  fileList.value = [compressedFile];
  getBase64(file, (base64Url: string) => {
    previewBase64.value = base64Url;
  });

  return false;
}

function onCoverSelect(files: File | File[]) {
  const file = Array.isArray(files) ? files[0] : files;
  if (file) beforeUpload(file);
}

function onFinish() {
  if (
    !formData.value.articleTitle ||
    !formData.value.categoryId ||
    !formData.value.tagId ||
    !formData.value.articleContent
  ) {
    message.warn("请检查是否填写完整");
    return;
  }

  if (!formData.value.articleCover && !fileList.value[0]) {
    message.warn("请上传文章封面");
    return;
  }

  if (!fileList.value[0] && formData.value.articleCover) {
    publishArticle(formData.value).then((res) => {
      if (res.code === 200) message.success("发布成功");
      else message.error(`发布失败`);
    });
  } else {
    const articleCover = new FormData();
    articleCover.append(
      "articleCover",
      fileList.value[0],
      fileList.value[0].name
    );
    uploadCover(articleCover).then((res) => {
      if (res.code === 200) {
        const coverUrl = res.data;
        formData.value.articleCover = res.data;
        publishArticle(formData.value)
          .then((res) => {
            if (res.code === 200) {
              message.success("发布成功");
              formData.value.categoryId = undefined;
              formData.value.tagId = undefined;
              formData.value.articleCover = undefined;
              formData.value.articleTitle = undefined;
              formData.value.articleContent = undefined;
              formData.value.articleType = 1;
              formData.value.isTop = 0;
              formData.value.status = 1;
              fileList.value = [];
              previewBase64.value = "";
            } else {
              message.error(`发布失败`);
              deleteCover(coverUrl);
            }
          })
          .catch(() => {
            deleteCover(coverUrl);
          });
      } else {
        message.error(`上传文章封面失败`);
      }
    });
  }
}

async function onUploadArticleImg(files: any, callback: any) {
  const res = await Promise.all(
    files.map(async (file) => {
      const compressedFile = await compressImage(file);
      return new Promise((rev, rej) => {
        const form = new FormData();
        form.append("articleImage", compressedFile, compressedFile.name);
        uploadArticleImage(form)
          .then((res) => {
            if (res.code === 200) rev(res.data);
          })
          .catch((error) => rej(error));
      });
    })
  );
  callback(res);
}

const toolbars = [
  "bold",
  "underline",
  "italic",
  "-",
  "title",
  "strikeThrough",
  "sub",
  "sup",
  "quote",
  "unorderedList",
  "orderedList",
  "task",
  "-",
  "codeRow",
  "code",
  "link",
  "image",
  "table",
  "mermaid",
  "katex",
  "-",
  "revoke",
  "next",
  "save",
  "=",
  "pageFullscreen",
  "fullscreen",
  "preview",
  "htmlPreview",
  "catalog",
];

// 数据回显
function getFormData() {
  if (route.query.id) {
    getArticle(route.query.id as string).then((res) => {
      if (res.data) formData.value = res.data;
    });
  }
}

function close() {
  multiTab.close(route.fullPath);
}
</script>

<template>
  <layout :is-list="false">
    <template #form-items>
      <v-text-field
        v-model="formData.articleTitle"
        label="标题"
        placeholder="输入文章标题"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-select
        v-model="formData.categoryId"
        :items="
          categoryList.map((item) => ({
            title: item.categoryName,
            value: item.id,
          }))
        "
        :loading="categoryLoading"
        label="分类"
        placeholder="选择分类"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      >
        <template #append-item>
          <v-divider />
          <div class="pa-2 d-flex align-center" @click.stop>
            <v-text-field
              ref="inputRef"
              v-model="categoryName"
              placeholder="添加分类"
              density="compact"
              variant="outlined"
              hide-details
            />
            <v-btn variant="text" class="ml-2" @click="addCategoryFunc">
              <template #prepend>
                <PlusOutlined />
              </template>
              添加
            </v-btn>
          </div>
        </template>
      </v-select>
      <v-select
        v-model="formData.tagId"
        :items="
          tagList.map((item) => ({ title: item.tagName, value: item.id }))
        "
        :loading="tagLoading"
        label="标签"
        placeholder="选择标签"
        multiple
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      >
        <template #append-item>
          <v-divider />
          <div class="pa-2 d-flex align-center" @click.stop>
            <v-text-field
              ref="inputRef"
              v-model="tagName"
              placeholder="添加标签"
              density="compact"
              variant="outlined"
              hide-details
            />
            <v-btn variant="text" class="ml-2" @click="addTagFunc">
              <template #prepend>
                <PlusOutlined />
              </template>
              添加
            </v-btn>
          </div>
        </template>
      </v-select>
      <v-select
        v-model="formData.articleType"
        label="类型"
        :items="[
          { title: '原创', value: 1 },
          { title: '转载', value: 2 },
          { title: '翻译', value: 3 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 15em"
      />
      <v-select
        v-model="formData.status"
        label="状态"
        :items="[
          { title: '公开', value: 1 },
          { title: '私密', value: 2 },
          { title: '草稿', value: 3 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 120px"
      />
      <v-select
        v-model="formData.isTop"
        label="是否顶置"
        :items="[
          { title: '是', value: 1 },
          { title: '否', value: 0 },
        ]"
        density="compact"
        variant="outlined"
        hide-details
        style="width: 13em"
      />
      <div class="d-flex align-center">
        <v-file-input
          accept="image/jpeg,image/png,image/webp"
          label="上传封面"
          density="compact"
          variant="outlined"
          hide-details
          style="max-width: 15em"
          @update:model-value="onCoverSelect"
        />
        <v-tooltip v-if="previewBase64 || formData.articleCover" text="预览">
          <template #activator="{ props }">
            <v-img
              v-bind="props"
              :width="50"
              :height="50"
              class="mx-2 rounded"
              :src="previewBase64 || formData.articleCover"
            />
          </template>
          <v-img :width="200" :src="previewBase64 || formData.articleCover" />
        </v-tooltip>
        <v-btn class="ml-2" color="primary" @click="onFinish"> 发布 </v-btn>
        <v-btn class="ml-2" color="orange" @click="close">
          <template #prepend>
            <CloseOutlined />
          </template>
          关闭
        </v-btn>
      </div>
    </template>
    <template #table-content>
      <div style="height: 80vh; width: 100%">
        <MdEditor
          v-model="formData.articleContent"
          :theme="mode"
          style="height: 80vh"
          :toolbars="toolbars as []"
          @onUploadImg="onUploadArticleImg"
        />
      </div>
    </template>
  </layout>
</template>

<style scoped lang="scss"></style>
