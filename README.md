# hhqn-Blog

基于 SpringBoot3 + Vue3 开发的前后端分离个人博客系统。

## 项目说明

本项目改动自开源仓库 [Ruyu-Blog](https://github.com/kuailemao/Ruyu-Blog)，在原项目基础上进行二次开发与界面美化。

主要改动：

- 对前台博客和后台管理界面进行了美化，并引入 [Vuetify](https://vuetifyjs.com/) 组件库进行 UI 美化与交互优化。
- 统一暗黑/明亮主题配色，优化响应式布局与页面细节。
- 修复本地运行相关问题，补充本地开发配置。

> 原项目版权归 Ruyu-Blog 原作者所有，本项目仅用于学习交流与个人使用。

## 项目地址

**GitHub：** https://github.com/heihangqingnian/hhqn-Blog

项目当前以本地开发和功能验证为主，暂未提供在线体验地址。

## 项目结构

```text
hhqn-Blog
├── blog-backend                 # 后端服务（SpringBoot）
├── blog-frontend
│   ├── kuailemao-blog           # 前台博客（Vue3 + Vite）
│   └── kuailemao-admin          # 后台管理（Vue3 + Antdv Pro）
└── sql                          # 数据库初始化脚本
```

## 运行环境

### 后端

|   名称   | 环境  |
| :------: | :---: |
|   JDK    |  17   |
|  Maven   | 3.8+  |
|  MySQL   |  8.0  |
|  Redis   | 7.2.3 |
| RabbitMQ | 最新  |
|  MinIO   | 最新  |

### 前端

| 名称 |  环境   |
| :--: | :-----: |
| pnpm | 8.12.0  |
| node | 16.17.0 |

## 依赖安装与启动

### 一、准备基础服务

1. 安装并启动 MySQL、Redis、RabbitMQ、MinIO。
2. 创建数据库 `blog`，并按顺序导入 SQL 脚本：
   - `sql/v1.5.0/hhqn-Blog_v1.5.0.sql`
   - `sql/v1.6.0/t_photo.sql`
3. 在 MinIO 中创建存储桶 `blog`，并按需设置公开读权限。
4. 默认后台管理员账号：`ADMIN`，密码：`123456`。
5. 根据本地环境修改 `blog-backend/src/main/resources/application-dev.yml` 中的连接信息。默认配置为：
   - MySQL：`127.0.0.1:3307`，数据库 `blog`
   - Redis：`127.0.0.1:6379`
   - RabbitMQ：`127.0.0.1:5672`
   - MinIO：`http://127.0.0.1:9000`，存储桶 `blog`

### 二、安装并启动后端

环境要求：JDK 17、Maven 3.8+。

```bash
cd blog-backend
mvn clean install
mvn spring-boot:run
```

- Maven 的 `dev` profile 默认激活，后端会使用 `application-dev.yml` 配置。
- 后端默认端口：`8088`。
- 接口文档：http://localhost:8088/doc.html

### 三、安装并启动前台博客

环境要求：Node 16.17.0、pnpm 8.12.0。如未安装 pnpm，可先执行：

```bash
npm install -g pnpm@8.12.0
```

安装依赖并启动：

```bash
cd blog-frontend/kuailemao-blog
pnpm install
pnpm dev
```

- 前台开发服务端口在 `vite.config.ts` 中配置为 `99`，启动后访问 http://localhost:99。
- 接口代理配置在 `.env.development` 中，默认代理到 http://127.0.0.1:8088。
- 生产构建：`pnpm build`。

### 四、安装并启动后台管理

```bash
cd blog-frontend/kuailemao-admin
pnpm install
pnpm dev
```

- 后台开发服务使用 Vite 默认端口 `5173`，启动后访问 http://localhost:5173。
- 使用管理员账号 `ADMIN` / `123456` 登录。
- 后端地址在 `.env.development` 中配置，默认 `VITE_APP_BASE_URL=http://127.0.0.1:8088`，代理前缀为 `/api`。
- 如果启动后接口请求异常，可将 `.env.development` 中的 `VITE_APP_BASE_API` 改为完整后端地址 `http://127.0.0.1:8088`。
- 生产构建：`pnpm build`。

### 五、启动顺序建议

1. 启动 MySQL、Redis、RabbitMQ、MinIO。
2. 启动后端服务（`8088`）。
3. 启动前台博客（`99`）和后台管理（`5173`）。

前台和后台是两个独立的前端项目，需要分别执行 `pnpm install`。开发配置中 RabbitMQ 监听默认关闭，如需邮件提醒、操作日志队列等功能，请自行开启并配置邮箱与 RabbitMQ。

## 项目特点

- 前端参考了众多优秀博客大佬设计，页面美观，响应式布局
- 在原有界面的基础上引入 Vuetify 进行美化，前台博客与后台管理均完成 UI 升级
- 后台管理基于 Antdv Pro 后台通用框架二次开发
- 前后端分离，采用 RABC 权限模型，使用 SpringSecurity 进行权限管理
- 支持动态权限修改、动态菜单和路由
- 文章、分类、标签、时间轴、树洞、留言板、聊天、友链等模块
- 站长介绍、公告、电子时钟、随机文章、每日鸡汤、网站资讯
- 支持代码高亮、图片预览、黑夜模式、点赞、收藏、评论等功能
- 评论支持在线预览、Markdown、表情包
- 发送友链申请、通过等自动发送邮件提醒
- 接入第三方 Gitee、GitHub 登录，减少注册成本
- 文章编辑使用 Markdown 编辑器
- 实现日志管理（操作、登录）、服务监控、用户、菜单、角色、权限管理
- 使用自己搭建的 MinIO 进行图片存储（避免使用第三方对象存储被刷流量问题）
- 使用拦截器 + Redis 对接口进行限流处理（每分钟），后端使用 JSR 303 对参数校验，使用 Spring AOP + RabbitMQ 对后台操作日志处理
- 采用 Restful 风格的 API，注释完善，后端代码使用了大量 Stream 流编程方式，代码非常美观
- ……

## 技术介绍

**前台前端（博客）：** Vue3 + Pinia + Vue Router + TypeScript + Axios + Element Plus + Vuetify + Echarts……

**后台管理（Admin）：** Vue3 + Pinia + Vue Router + TypeScript + Axios + Antdv Pro + Ant Design Vue + Vuetify……

**后端：** JDK17 + SpringBoot3 + SpringSecurity + MySQL + Redis + Quartz + RabbitMQ + MinIO + MyBatis-Plus + Nginx + Docker……

**其他：** Gitee、GitHub 第三方登录

## 项目总结

本项目改动自 [Ruyu-Blog](https://github.com/kuailemao/Ruyu-Blog)。原项目由 kuailemao 开发，后台页面基于 Antdv Pro 后台框架模板，其余模块基本为手写实现。本项目在原项目基础上重点进行了界面美化，引入 Vuetify 对前台博客和后台管理进行了 UI 升级，并完成了一些本地化适配与问题修复。感谢原作者的开源与付出，也感谢开发过程中参考的众多优秀开源项目。

### 鸣谢项目

- [Ruyu-Blog](https://github.com/kuailemao/Ruyu-Blog)
- [mrzym-blog](https://gitee.com/mrzym/stable-version-of-blog)
- [掐指 yi 算’逢考必过-Blog](https://gitee.com/wu_shengdong/blog)
- [hexo-theme-butterfly](https://github.com/jerryc127/hexo-theme-butterfly)
- [Antdv Pro](https://docs.antdv-pro.com/)
- [Vuetify](https://vuetifyjs.com/)
- [md-editor-v3](https://imzbf.github.io/md-editor-v3/zh-CN/index)
- [vue-danmaku](https://github.com/hellodigua/vue-danmaku)
- ……

## 最后

**该文档初次编写可能存在一些问题，如果发现，后面会进行修改提交**

### <u>如果对你有益，麻烦点个 star 支持项目，能让项目得到更多关注，谢谢！！！</u>

**联系 QQ：** 201493316
