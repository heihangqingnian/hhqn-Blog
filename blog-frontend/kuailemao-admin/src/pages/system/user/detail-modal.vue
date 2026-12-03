<script setup lang="ts">
import type { ComputedRef } from "vue";
import { computed } from "vue";
import type { UserData } from "~/pages/system/user/type.ts";

const props = defineProps({
  modalOpen: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
    default: () => {},
  },
});

const emit = defineEmits(["update:close:modal"]);

const modalData: ComputedRef<UserData> = computed(
  () => props.data
) as ComputedRef<UserData>;

const modalOpen = computed(() => props.modalOpen);

function handleClose() {
  emit("update:close:modal");
}
</script>

<template>
  <v-dialog
    :model-value="modalOpen"
    width="900px"
    @update:model-value="handleClose"
  >
    <v-card>
      <v-card-title class="text-h6"> 用户详细 </v-card-title>
      <v-card-text>
        <template v-if="modalData">
          <div class="user-detail">
            <div>
              <div>
                <label>用户头像：</label>
                <div style="transform: translateY(-20%)">
                  <v-avatar :image="modalData.avatar" size="large" />
                </div>
              </div>
              <div>
                <label>用户性别：</label>
                <template v-if="modalData.gender === 0">
                  <div>未知</div>
                </template>
                <template v-if="modalData.gender === 1">
                  <div>男</div>
                </template>
                <template v-if="modalData.gender === 2">
                  <div>女</div>
                </template>
              </div>
              <div>
                <label>用户状态：</label>
                <div>
                  <template v-if="modalData.isDisable === 0">
                    <v-chip color="#87d068" style="width: 40px; height: 24px">
                      正常
                    </v-chip>
                  </template>
                  <template v-else>
                    <v-chip color="orange" style="width: 40px; height: 24px">
                      停用
                    </v-chip>
                  </template>
                </div>
              </div>
            </div>
            <div>
              <div>
                <label>用户名称：</label>
                <div>{{ modalData.username }}</div>
              </div>
              <div>
                <label>用户昵称：</label>
                <div>{{ modalData.nickname }}</div>
              </div>
              <div>
                <label>用户邮箱：</label>
                <div>{{ modalData.email }}</div>
              </div>
            </div>
            <div>
              <div>
                <label>注册ip：</label>
                <div>{{ modalData.registerIp }}</div>
              </div>
              <div>
                <label>注册地址：</label>
                <div>{{ modalData.registerAddress }}</div>
              </div>
              <div>
                <label>注册方式：</label>
                <template v-if="modalData.registerType === 0">
                  <div>
                    <v-chip color="blue"> 账号/邮箱 </v-chip>
                  </div>
                </template>
                <template v-if="modalData.registerType === 1">
                  <div>
                    <v-chip color="blue"> QQ </v-chip>
                  </div>
                </template>
                <template v-if="modalData.registerType === 2">
                  <div>
                    <v-chip color="blue"> 微信 </v-chip>
                  </div>
                </template>
              </div>
            </div>
            <div>
              <div>
                <label>登录ip：</label>
                <div>{{ modalData.loginIp }}</div>
              </div>
              <div>
                <label>登录地址：</label>
                <div>{{ modalData.loginAddress }}</div>
              </div>
              <div>
                <label>登录方式：</label>
                <template v-if="modalData.loginType === 0">
                  <div>
                    <v-chip color="blue"> 账号/邮箱 </v-chip>
                  </div>
                </template>
                <template v-if="modalData.loginType === 1">
                  <div>
                    <v-chip color="blue"> QQ </v-chip>
                  </div>
                </template>
                <template v-if="modalData.loginType === 2">
                  <div>
                    <v-chip color="blue"> 微信 </v-chip>
                  </div>
                </template>
              </div>
            </div>
            <div>
              <div>
                <label>登录时间：</label>
                <div>{{ modalData.loginTime }}</div>
              </div>
              <div>
                <label>注册时间：</label>
                <div>{{ modalData.createTime }}</div>
              </div>
              <div>
                <label>更新时间：</label>
                <div>{{ modalData.updateTime }}</div>
              </div>
            </div>
            <div>
              <div>
                <label>用户角色：</label>
                <template v-if="modalData.roles">
                  <div>{{ modalData.roles }}</div>
                </template>
              </div>
            </div>
            <div>
              <div>
                <label>个人简介：</label>
                <div>{{ modalData.intro }}</div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <v-skeleton-loader type="article" />
        </template>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="handleClose"> 关闭 </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped lang="scss">
.user-detail {
  display: flex;
  flex-direction: column;
  // 文本自动换行
  word-break: break-all;
  div {
    display: flex;
    margin-top: 1rem;
    @media (max-width: 768px) {
      display: block;
    }
    div {
      //border: 1px red solid;
      width: 100%;
      // 靠左对齐
      label {
        font-weight: bold;
        width: 7em;
        font-size: 1rem;
      }
      div {
        margin-top: 0;
      }
    }
  }
}
</style>
