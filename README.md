# Skills Manager - Web版

🚀 **纯前端、跨平台、绿色便携的 Skills 管理工具**

## ✨ 特性

- ✅ **纯前端实现** - 无需后端服务器
- ✅ **跨平台支持** - Windows、macOS、Linux 通用
- ✅ **绿色便携** - 直接用浏览器打开，无需安装
- ✅ **本地数据** - 所有数据存储在浏览器本地
- ✅ **文件系统访问** - 使用现代 Web API 直接访问本地文件
- ✅ **配置持久化** - 自动保存配置到 IndexedDB
- ✅ **多 AI 工具支持** - CodeBuddy、Cursor、GitHub Copilot、Anthropic 等

## 📋 系统要求

### 浏览器支持

| 浏览器 | 版本要求 | 支持状态 |
|--------|----------|----------|
| Chrome/Edge | 86+ | ✅ 完全支持 |
| Firefox | 103+ | ✅ 完全支持 |
| Safari | 15.2+ | ⚠️ 部分支持 |
| 其他 | - | ❌ 不支持 |

**推荐浏览器：** Chrome、Edge、Firefox

## 🚀 快速开始

### 方法 1：直接打开（推荐）

1. 下载 `skills-manager-web` 文件夹
2. 用现代浏览器打开 `index.html` 文件
3. 点击"选择项目目录"按钮
4. 选择包含 `.codebuddy/skills` 的项目根目录
5. 开始使用！

### 方法 2：本地服务器（推荐用于开发）

```bash
# 使用 Python 启动简单 HTTP 服务器
python -m http.server 8000

# 或使用 Node.js
npx http-server -p 8000
```

然后访问 `http://localhost:8000`

## 📖 使用说明

### 1. 选择项目目录

首次使用时，点击"选择项目目录"按钮，选择你的项目根目录。

**支持的目录结构：**
```
你的项目/
├── .codebuddy/
│   └── skills/
│       ├── skill-1/
│       │   └── SKILL.md
│       └── skill-2/
│           └── SKILL.md
├── .cursor/
│   └── skills/
├── .github/
│   └── copilot/
│       └── skills/
└── skills/
```

### 2. 浏览和管理 Skills

- **查看所有 Skills** - 自动扫描并显示所有 Skills
- **搜索** - 使用搜索框快速查找 Skills
- **筛选** - 按作用域或状态筛选
- **启用/禁用** - 控制 Skill 的启用状态
- **收藏** - 标记常用 Skills
- **查看详情** - 查看 Skill 的完整内容

### 3. 管理自定义源

点击"管理源"按钮，可以添加自定义的 Skills 源路径。

### 4. 配置持久化

所有配置（启用/禁用/收藏状态）自动保存在浏览器的 IndexedDB 中，下次访问时自动加载。

## 🎯 功能对比

| 功能 | Python 版 | Web 版 |
|------|-----------|--------|
| 跨平台 | Windows only | ✅ Windows/Mac/Linux |
| 绿色便携 | ✅ 31 MB exe | ✅ <1 MB 文件 |
| 无需安装 | ✅ | ✅ |
| 文件系统访问 | 原生 | Web API |
| 配置存储 | JSON 文件 | IndexedDB |
| 启动速度 | 快（3-5秒） | 中等（5-10秒） |
| 离线使用 | ✅ | ✅ |
| 自动更新 | ❌ | ✅（简单替换文件） |

## 🔧 技术栈

- **前端框架** - 纯 JavaScript（ES6+）
- **文件访问** - File System Access API
- **数据存储** - IndexedDB
- **样式** - CSS3（响应式设计）
- **YAML 解析** - 自定义轻量级解析器

## 📁 项目结构

```
skills-manager-web/
├── index.html          # 主页面
├── app.js              # 应用逻辑
├── styles.css          # 样式文件
└── README.md           # 本文件
```

## ⚠️ 注意事项

### 浏览器安全限制

由于浏览器安全限制：

1. **首次访问需要授权** - 浏览器会请求目录访问权限
2. **刷新页面需要重新授权** - 浏览器不会记住之前的授权
3. **HTTPS 要求** - 部署到网络时需要 HTTPS（本地 `file://` 协议不受限）

### Safari 限制

Safari 对 File System Access API 支持有限，建议使用 Chrome 或 Firefox。

### 数据隐私

- 所有数据存储在您的浏览器本地
- 不会上传任何数据到服务器
- 清除浏览器数据会丢失配置

## 🐛 故障排除

### Q: 提示"浏览器不支持文件系统访问 API"

**A:** 请使用最新版本的 Chrome、Edge 或 Firefox。

### Q: 选择目录后没有显示 Skills

**A:**
1. 确认目录下有 `.codebuddy/skills` 或其他 skills 目录
2. 确认每个 skill 目录下有 `SKILL.md` 文件
3. 点击"刷新"按钮重试

### Q: 配置丢失

**A:** 清除浏览器数据会删除 IndexedDB 中的配置。请定期导出配置（未来版本支持）。

### Q: 无法在 Safari 上使用

**A:** Safari 对 File System Access API 支持有限，建议使用 Chrome 或 Firefox。

## 🔄 版本历史

### v1.0.0 (2026-01-16) - 初始版本
- ✅ 基础功能实现
- ✅ 文件系统访问
- ✅ IndexedDB 存储
- ✅ 多 AI 工具支持
- ✅ 响应式设计

## 📝 未来计划

- [ ] 导出/导入配置
- [ ] 批量操作
- [ ] 技能内容编辑
- [ ] PWA 支持（安装为桌面应用）
- [ ] 技能搜索增强
- [ ] 技能分类管理

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- 基于 Python 版本的 Skills Manager 移植
- 使用现代 Web API 实现
- 参考了多个开源项目的最佳实践

---

**享受使用 Skills Manager Web版！🎉**
