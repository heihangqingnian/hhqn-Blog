<script setup lang="ts">
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { login } from "@/apis/user";
import router from "@/router";
import { SET_TOKEN } from "@/utils/auth";
import useUserStore from "@/store/modules/user.ts";

const formRef = ref();
const loading = ref(false);
const showPassword = ref(false);
const env = import.meta.env;
const userStore = useUserStore();

const form = reactive({ username: "", password: "", remember: false });
const required = (label: string) => (value: string) =>
  Boolean(value) || `请输入${label}`;

async function userLogin() {
  const { valid } = await formRef.value.validate();
  if (!valid || loading.value) return;

  loading.value = true;
  try {
    const res = await login(form);
    if (res.code === 200) {
      SET_TOKEN(res.data.token, res.data.expire, form.remember);
      ElMessage.success("登录成功");
      await router.push("/");
      userStore.getInfo();
    } else {
      ElMessage.error(res.msg);
    }
  } finally {
    loading.value = false;
  }
}

const oauthUrl = (provider: "gitee" | "github") =>
  env.MODE === "development"
    ? `${env.VITE_SERVE}/oauth/${provider}/render`
    : `${env.VITE_SERVE}/api/oauth/${provider}/render`;
</script>

<template>
  <v-card class="auth-card" elevation="0">
    <div class="auth-eyebrow">Welcome back</div>
    <h2 class="auth-title">登录博客</h2>
    <p class="auth-subtitle">使用你的账号继续阅读、收藏和参与讨论。</p>

    <v-form ref="formRef" class="auth-form" @submit.prevent="userLogin">
      <v-text-field
        v-model="form.username"
        :rules="[required('用户名或邮箱')]"
        maxlength="20"
        label="用户名或邮箱"
        prepend-inner-icon="mdi-account-outline"
        autocomplete="username"
      />
      <v-text-field
        v-model="form.password"
        :rules="[required('密码')]"
        :type="showPassword ? 'text' : 'password'"
        :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        maxlength="20"
        label="密码"
        prepend-inner-icon="mdi-lock-outline"
        autocomplete="current-password"
        @click:append-inner="showPassword = !showPassword"
      />

      <div class="auth-options">
        <v-checkbox
          v-model="form.remember"
          label="记住我"
          color="primary"
          density="compact"
          hide-details
        />
        <v-btn variant="text" color="primary" size="small" to="/reset">
          忘记密码？
        </v-btn>
      </div>

      <v-btn
        class="mt-3"
        type="submit"
        color="primary"
        size="large"
        block
        :loading="loading"
      >
        立即登录
      </v-btn>
    </v-form>

    <div class="auth-footer">
      <span>还没有账号？</span>
      <v-btn variant="text" color="primary" size="small" to="/register">
        创建账号
      </v-btn>
    </div>

    <v-divider class="auth-divider">其他登录方式</v-divider>
    <div class="auth-social">
      <v-btn
        :href="oauthUrl('gitee')"
        icon
        variant="outlined"
        aria-label="使用 Gitee 登录"
      >
        <svg-icon name="gitee" width="21px" height="21px" color="#c71d23" />
      </v-btn>
      <v-btn
        :href="oauthUrl('github')"
        icon
        variant="outlined"
        aria-label="使用 GitHub 登录"
      >
        <svg-icon name="github" width="21px" height="21px" color="currentColor" />
      </v-btn>
    </div>
  </v-card>
</template>
