<template>
  <div class="welcome-page">
    <v-card class="welcome-card" rounded="xl" elevation="0">
      <div class="welcome-hero">
        <v-avatar class="welcome-icon" size="52" rounded="lg">
          <v-icon icon="mdi-view-dashboard-outline" size="28" />
        </v-avatar>
        <div>
          <div class="welcome-eyebrow">HHQN BLOG CONSOLE</div>
          <h1>欢迎进入博客后台</h1>
          <p>在这里管理文章、评论、相册与站点设置。</p>
        </div>
      </div>

      <v-divider />

      <v-card-text class="welcome-content">
        <section>
          <h2>关于项目</h2>
          <p>
            这是一个从零搭建的前后端博客项目，包含博客前台、内容管理后台及系统管理能力。
            项目仍在持续完善中，欢迎参与优化、反馈问题并交流实践经验。
          </p>
          <p>
            后台基于 Antdv Pro 的布局能力，并结合 Vuetify 组件完成界面迁移，
            以保持管理端清晰、稳定且便于扩展。
          </p>
        </section>

        <div class="welcome-links">
          <div class="welcome-link-item">
            <v-icon icon="mdi-source-repository" />
            <div>
              <strong>开源地址</strong>
              <div class="link-row">
                <a
                  href="https://gitee.com/kuailemao/hhqn-blog"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Gitee
                </a>
                <a
                  href="https://github.com/kuailemao/hhqn-Blog"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </div>
            </div>
          </div>

          <div class="welcome-link-item">
            <v-icon icon="mdi-account-group-outline" />
            <div>
              <strong>技术交流</strong>
              <span>QQ 群：635887836</span>
            </div>
          </div>
        </div>

        <v-alert
          class="welcome-alert"
          type="success"
          variant="tonal"
          icon="mdi-sprout-outline"
          title="欢迎回来"
          text="希望这个项目能为你的创作与管理工作带来帮助。"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<style scoped lang="less">
.welcome-page {
  display: flex;
  justify-content: center;
  width: 100%;
  min-width: 0;
  padding: 4px;
}

.welcome-card {
  width: min(100%, 1120px);
  overflow: hidden;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background: rgb(var(--v-theme-surface));
}

.welcome-hero {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 28px 32px 24px;
  background:
    radial-gradient(
      circle at top right,
      rgba(var(--v-theme-primary), 0.16),
      transparent 42%
    ),
    rgb(var(--v-theme-surface));

  h1 {
    margin: 2px 0 6px;
    color: rgb(var(--v-theme-on-surface));
    font-size: clamp(24px, 3vw, 34px);
    font-weight: 700;
    line-height: 1.25;
  }

  p {
    margin: 0;
    color: rgba(var(--v-theme-on-surface), 0.68);
    font-size: 15px;
    line-height: 1.7;
  }
}

.welcome-icon {
  flex: 0 0 auto;
  color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.12);
}

.welcome-eyebrow {
  color: rgb(var(--v-theme-primary));
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.welcome-content {
  padding: 28px 32px 32px !important;

  section {
    max-width: 900px;
  }

  h2 {
    margin: 0 0 12px;
    color: rgb(var(--v-theme-on-surface));
    font-size: 18px;
    font-weight: 700;
  }

  p {
    margin: 0 0 12px;
    color: rgba(var(--v-theme-on-surface), 0.76);
    font-size: 15px;
    line-height: 1.9;
  }
}

.welcome-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin: 24px 0;
}

.welcome-link-item {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 16px 18px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgba(var(--v-theme-primary), 0.04);

  > .v-icon {
    flex: 0 0 auto;
    color: rgb(var(--v-theme-primary));
  }

  > div {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  strong {
    color: rgb(var(--v-theme-on-surface));
    font-size: 14px;
  }

  span,
  a {
    color: rgba(var(--v-theme-on-surface), 0.7);
    font-size: 14px;
  }

  a {
    color: rgb(var(--v-theme-primary));
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.link-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.welcome-alert {
  margin-top: 4px;
}

@media (max-width: 720px) {
  .welcome-page {
    padding: 0;
  }

  .welcome-hero {
    align-items: flex-start;
    padding: 22px 20px 20px;
  }

  .welcome-content {
    padding: 22px 20px 24px !important;
  }

  .welcome-links {
    grid-template-columns: 1fr;
  }
}
</style>
