# dsh-workflow-assistant

development-workflow 工作单助手 —— DeepSeek Harness 插件（组合包 bundle）。

- **入口**：点击右下角胶囊。也可从 DSH 右侧栏新标签引导页选择「工作单」，即使隐藏胶囊仍可进入。
- **配置**：在「设置 → 工作单助手」或助手标题栏齿轮中调整，所有项目和会话共用，保存后无需重启，下次打开按新选择展示。可一键恢复默认。
  - 助手：悬浮面板（默认）或原生侧边栏。
  - 胶囊：始终显示（默认）、仅有待办时显示或不显示。没有工作单目录时不显示。
  - 详情：原生侧边栏（默认）或悬浮窗口，可独立选择。
- **待办面板**：聚合三个需要用户出手的工作流门 —— 中/高复杂度「待评审」（勾选数 4）、中/高复杂度「待验收」（勾选数 6，人工确认最终验收）、「待交付确认」（勾选数 7，不分档位）
- **工作单列表**：按会话显示当前项目的待办、全部工作单、状态和进度，无待办时默认显示全部。
- **查看详情**：从待办或工作单列表打开，支持章节折叠、宽表滚动和刷新。侧栏复用标签，悬浮窗口可切换全宽。升级后若提示设置未加载或服务端未同步，请完全退出并重启 DSH。
- **对话框联动**：「✓ 通过」一键发送确认文案并唤醒 AI；「✗ 打回 / ✗ 验收未通过」预填输入框供补充原因；「✓ 确认交付」仅勾选工作单即完成，不发消息

**设计原则**：状态与待办由 `workorders/T-YYYYMMDD-xxx.md` 的进度清单推导。仅点击通过或确认交付时写入对应项；如已勾选但发送失败，请回原会话手动确认。支持 30 秒轮询、首次失败 3 秒重试、页面恢复可见及手动刷新。

## 目录结构

```
dsh-workflow-assistant/
├── package.json        # dsh.bundle + dsh.client manifest（npm 包）
├── dsh.plugin.json     # 插件清单
├── cordis.patch.yml    # 组合包插入层
├── lib/index.js        # Host 半：查看器路由 + 数据 API + AI 行为监听（含内联 marked）
├── lib/client.js       # 客户端 Web 模块（__ModuleLoader__ 格式）
├── lib/vendor/         # marked.min.js（MIT）源文件，构建时 base64 内联进 lib/index.js
├── CHANGELOG.md        # 版本演进
└── INSTALL.md          # 安装手册
```

## 版本管理

- 遵循 semver：功能新增 → minor，修复 → patch，破坏性重构 → major
- 每次变更在 `CHANGELOG.md` 记录（时间/改动/动机）
- 建议将本目录作为独立 git 仓库（或并入你的项目仓库），用 tag 对齐版本号
- 发布形态三选一（见官方文档）：本地路径 / git 仓库（需 `prepare` 脚本自构建）/ npm 或 tarball

## 开发

```sh
# 语法校验
npm ci --ignore-scripts
node --check lib/index.js
node --check lib/client.js
node tests/session.mjs
# 需要 Chrome，且 Node 能解析 playwright-core、react@18、react-dom@18
node tests/viewer.cjs

# 本地安装（见 INSTALL.md）
dsh plugin --profile desktop add ./dsh-workflow-assistant
```
