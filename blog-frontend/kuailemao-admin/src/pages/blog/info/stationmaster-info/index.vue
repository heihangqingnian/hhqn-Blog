<script setup lang="ts">
import { ref } from "vue";
import { message } from "~/composables/feedback";
import {
  updateStationmaster,
  uploadAckgroundImage,
  uploadAvatar,
} from "~/api/blog/webInfo";
import { compressImage } from "~/utils/CompressedImage.ts";

const emit = defineEmits(["reset:stationmaster:info"]);

const props = defineProps({
  info: {
    type: Object,
  },
});

interface FormDataType {
  webmasterAvatar: string;
  webmasterName: string;
  webmasterCopy: string;
  webmasterProfileBackground: string;
  giteeLink: string;
  githubLink: string;
}

const formData: Partial<FormDataType> = reactive(props.info as object);

/**
 * 将文件转换为 Base64 字符串
 * @param {File} file - 用户上传的文件
 * @returns {Promise<string>} 返回一个 Promise，成功时返回 Base64 字符串
 */
function fileToBase64(file: any) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    // 将文件读取为 Data URL 格式（即 Base64）
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

const loading = ref<boolean>(false);
const imageAvatarUrl = ref<string>();
// 背景上传
const backFileList = ref<any[]>([]);

if (formData.webmasterAvatar && formData.webmasterProfileBackground) {
  imageAvatarUrl.value = formData.webmasterAvatar as string;
  const myUrl = new URL(formData.webmasterProfileBackground as string);
  const fileName = myUrl.pathname.split("/").pop();
  backFileList.value = [
    {
      thumbUrl: formData.webmasterProfileBackground,
      name: fileName,
    },
  ];
}

async function beforeUploadAvatar(file: File) {
  loading.value = true;
  const isJpgOrPng =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp";
  if (!isJpgOrPng) {
    message.error("文件格式必须是jpg或png或webp");
    return;
  }

  const compressedFile = await compressImage(file);
  const isLt03M = compressedFile.size / 1024 / 1024 < 0.3;
  if (!isLt03M) {
    message.error("图片压缩后大小必须小于 0.3MB");
    return;
  }

  await fileToBase64(file).then((base64Url) => {
    imageAvatarUrl.value = base64Url;
    loading.value = false;
  });

  const webmasterAvatar = new FormData();
  webmasterAvatar.append("avatar", compressedFile, compressedFile.name);

  uploadAvatar(webmasterAvatar).then((res) => {
    if (res.code === 200) {
      message.success("头像上传成功");
    } else {
      message.error(`头像上传失败：${res.msg}`);
    }
  });

  return false;
}

async function beforeUploadAckgroundImag(file: File) {
  const isJpgOrPng =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp";
  if (!isJpgOrPng) {
    message.error("文件格式必须是jpg或png或webp");
    return;
  }

  const compressedFile = await compressImage(file);
  const isLt03M = compressedFile.size / 1024 / 1024 < 0.3;
  if (!isLt03M) {
    message.error("图片压缩后大小必须小于 0.3MB");
    return;
  }

  const webmasterAvatar = new FormData();
  webmasterAvatar.append("background", compressedFile, compressedFile.name);
  uploadAckgroundImage(webmasterAvatar).then((res) => {
    if (res.code === 200) {
      backFileList.value = [
        {
          thumbUrl: res.data,
          name: new URL(res.data).pathname.split("/").pop(),
        },
      ];
      message.success("资料卡背景图上传成功");
    } else {
      message.error(`资料卡背景图上传失败：${res.msg}`);
    }
  });

  return false;
}

function onSelectAvatar(files: File | File[]) {
  const file = Array.isArray(files) ? files[0] : files;
  if (file) beforeUploadAvatar(file);
}

function onSelectBackground(files: File | File[]) {
  const file = Array.isArray(files) ? files[0] : files;
  if (file) beforeUploadAckgroundImag(file);
}

// 修改
function updateStationmasterInfo() {
  updateStationmaster(formData).then((res) => {
    if (res.code === 200) message.success("保存成功");
  });
}

// 重置
function resetStationmasterInfo() {
  emit("reset:stationmaster:info");
}
</script>

<template>
  <div class="info">
    <v-form>
      <div class="avatar">
        <v-avatar size="100" class="d-block mx-auto">
          <v-img
            v-if="imageAvatarUrl"
            :src="imageAvatarUrl"
            alt="avatar"
            cover
          />
          <div
            v-else
            class="d-flex flex-column align-center justify-center w-100 h-100"
            style="border: 1px dashed #d9d9d9"
          >
            <LoadingOutlined v-if="loading" />
            <PlusOutlined v-else />
            <div style="font-size: 12px">头像上传</div>
          </div>
        </v-avatar>
        <v-file-input
          accept="image/jpeg,image/png,image/webp"
          density="compact"
          variant="outlined"
          hide-details
          class="mt-2"
          label="头像上传"
          @update:model-value="onSelectAvatar"
        />
      </div>
      <v-text-field
        v-model="formData.webmasterName"
        label="名称"
        variant="outlined"
        density="compact"
      />
      <v-text-field
        v-model="formData.webmasterCopy"
        label="文案"
        variant="outlined"
        density="compact"
      />
      <div>
        <v-file-input
          accept="image/jpeg,image/png,image/webp"
          density="compact"
          variant="outlined"
          hide-details
          label="背景上传"
          @update:model-value="onSelectBackground"
        />
        <div style="font-size: 12px; color: grey">
          图片资源上传与保存按钮无关
        </div>
      </div>
      <v-divider class="my-3"> 相关链接 </v-divider>
      <v-text-field
        v-model="formData.githubLink"
        label="Github"
        variant="outlined"
        density="compact"
      />
      <v-text-field
        v-model="formData.giteeLink"
        label="Gitee"
        variant="outlined"
        density="compact"
      />
      <div style="display: flex; justify-content: center">
        <v-btn color="primary" class="mr-4" @click="updateStationmasterInfo">
          保存
        </v-btn>
        <v-btn @click="resetStationmasterInfo"> 重置 </v-btn>
      </div>
    </v-form>
  </div>
</template>

<style scoped lang="scss">
.info {
  width: 50%;

  .avatar {
    width: 100%;
    margin: 1rem auto;
  }
}
</style>
