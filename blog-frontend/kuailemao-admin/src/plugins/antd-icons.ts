import type { App } from "vue";
import { defineComponent, h, mergeProps } from "vue";

/**
 * Ant Design 图标名称 -> MDI 图标类名映射。
 * 用于在迁移到 Vuetify 后，让模板中的 <XxxOutlined /> 等旧图标用法继续可用。
 */
const iconMap: Record<string, string> = {
  SearchOutlined: "mdi-magnify",
  ReloadOutlined: "mdi-reload",
  PlusOutlined: "mdi-plus",
  CloseCircleOutlined: "mdi-close-circle-outline",
  CloseOutlined: "mdi-close",
  SolutionOutlined: "mdi-file-document-outline",
  DeleteOutlined: "mdi-delete-outline",
  VerticalAlignBottomOutlined: "mdi-tray-arrow-down",
  KeyOutlined: "mdi-key-outline",
  DashboardOutlined: "mdi-view-dashboard-outline",
  ProfileOutlined: "mdi-file-account-outline",
  DesktopOutlined: "mdi-monitor",
  CoffeeOutlined: "mdi-coffee-outline",
  InboxOutlined: "mdi-inbox-outline",
  FileSyncOutlined: "mdi-file-sync-outline",
  SecurityScanOutlined: "mdi-shield-search-outline",
  AlignLeftOutlined: "mdi-format-align-left",
  SmileOutlined: "mdi-emoticon-outline",
  ArrowsAltOutlined: "mdi-arrow-expand-all",
  TagOutlined: "mdi-tag-outline",
  MessageOutlined: "mdi-message-outline",
  ExclamationCircleOutlined: "mdi-alert-circle-outline",
  LoadingOutlined: "mdi-loading mdi-spin",
  UploadOutlined: "mdi-upload-outline",
  GithubOutlined: "mdi-github",
  ReadOutlined: "mdi-book-open-variant",
  LogoutOutlined: "mdi-logout",
  MenuFoldOutlined: "mdi-menu-open",
  MenuUnfoldOutlined: "mdi-menu",
  CheckOutlined: "mdi-check",
  SettingOutlined: "mdi-cog-outline",
  CopyrightCircleOutlined: "mdi-copyright",
  AlipayCircleFilled: "mdi-alpha-a-circle",
  LockOutlined: "mdi-lock-outline",
  MobileOutlined: "mdi-cellphone",
  TaobaoCircleFilled: "mdi-cart",
  UserOutlined: "mdi-account-outline",
  WeiboCircleFilled: "mdi-web",
  DownloadOutlined: "mdi-download-outline",
  EditOutlined: "mdi-pencil-outline",
  EllipsisOutlined: "mdi-dots-horizontal",
  ShareAltOutlined: "mdi-share-variant-outline",
  AlipayOutlined: "mdi-alpha-a-circle-outline",
  DingdingOutlined: "mdi-message-processing-outline",
  TaobaoOutlined: "mdi-cart-outline",
  ApartmentOutlined: "mdi-office-building-outline",
  AuditOutlined: "mdi-clipboard-check-outline",
  HomeOutlined: "mdi-home-outline",
  EyeOutlined: "mdi-eye-outline",
  PictureOutlined: "mdi-image-outline",
  LinkOutlined: "mdi-link",
  FireFilled: "mdi-fire",
  ZoomInOutlined: "mdi-magnify-plus-outline",
  MoreOutlined: "mdi-dots-horizontal",
  NotificationOutlined: "mdi-bell-outline",
  CopyOutlined: "mdi-content-copy",
  // 后端菜单表（sys_menu.icon）及页面配置中使用到的图标
  HomeTwoTone: "mdi-home",
  SettingTwoTone: "mdi-cog",
  AppstoreTwoTone: "mdi-apps",
  PieChartTwoTone: "mdi-chart-pie",
  FileTextTwoTone: "mdi-file-document",
  TabletTwoTone: "mdi-tablet",
  FileProtectOutlined: "mdi-file-lock-outline",
  FormOutlined: "mdi-form-select",
  SendOutlined: "mdi-send-outline",
  OrderedListOutlined: "mdi-format-list-numbered",
  MenuOutlined: "mdi-menu",
  ScheduleOutlined: "mdi-calendar-clock-outline",
  TagsOutlined: "mdi-tag-multiple-outline",
  TeamOutlined: "mdi-account-group-outline",
  ContainerOutlined: "mdi-archive-outline",
  UnlockOutlined: "mdi-lock-open-outline",
  CommentOutlined: "mdi-comment-outline",
  HighlightOutlined: "mdi-marker",
  BulbOutlined: "mdi-lightbulb-outline",
  RobotOutlined: "mdi-robot-outline",
  NodeIndexOutlined: "mdi-sitemap-outline",
  AlertOutlined: "mdi-alarm-light-outline",
  BarsOutlined: "mdi-menu",
  CheckCircleOutlined: "mdi-check-circle-outline",
  ClusterOutlined: "mdi-lan",
  TableOutlined: "mdi-table",
  WarningOutlined: "mdi-alert-outline",
};

/** 常见词根修正，避免部分 antd 名称直接转 kebab 后与 MDI 命名不一致 */
const stemCorrections: Record<string, string> = {
  setting: "cog",
  mail: "email",
  edit: "pencil",
  user: "account",
  team: "account-multiple",
  phone: "cellphone",
  picture: "image",
  save: "content-save",
  folderadd: "folder-plus",
  folderopen: "folder-open",
  fileadd: "file-plus",
  fileexcel: "file-excel",
  fileword: "file-word",
  fileppt: "file-powerpoint",
  filepdf: "file-pdf",
  fileimage: "file-image",
  filetext: "file-document",
  filezip: "file-archive",
  filemarkdown: "language-markdown",
};

/**
 * 将 antd 图标名称解析为 MDI 图标类名。
 * 优先使用显式映射，其次通过词根转换做近似映射，找不到时回退到通用圆形图标。
 */
export function resolveMdiIcon(name?: string): string {
  if (!name) return "";

  if (iconMap[name]) return iconMap[name];

  const base = name.replace(/(Outlined|Filled|TwoTone)$/, "");
  const kebab = base.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  const corrected = stemCorrections[kebab.replace(/-/g, "")];
  const icon = corrected ?? kebab;
  // 单个单词的名称（如 Home、Bell）同样能直接对应 mdi 图标
  if (icon) return `mdi-${icon}`;

  return "mdi-circle-outline";
}

function createMdiIconComponent(name: string, icon: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: {
      spin: { type: Boolean, default: false },
    },
    setup(props, { attrs }) {
      return () =>
        h(
          "i",
          mergeProps(attrs, {
            class: ["mdi", icon, { "mdi-spin": props.spin }],
            "aria-hidden": "true",
          })
        );
    },
  });
}

/**
 * 将常用 antd 图标名称注册为全局组件，保证模板中旧图标用法仍可渲染。
 */
export function registerAntdIcons(app: App) {
  for (const [name, icon] of Object.entries(iconMap))
    app.component(name, createMdiIconComponent(name, icon));
}
