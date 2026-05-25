# 🚀 分子振动可视化应用 - 工程化部署指南

## 📋 项目概述

| 技术栈 | 工具 | 版本 |
|--------|------|------|
| 前端构建 | Vite 5 | ES2020 |
| 后端 | Node.js + Express | Node 20 |
| 容器化 | Docker + Docker Compose | 3.8 |
| Tree Shaking | Terser | 内置 |

---

## 🏗️ 项目结构

```
AI_solo_coder_task_Y_006/
├── public/                  # 前端源码
│   ├── index.html          # 入口HTML
│   ├── app.js              # 主控制器
│   ├── physics-engine.js   # 物理引擎（可Tree Shaking）
│   └── renderer.js         # 渲染层（可Tree Shaking）
├── dist/                    # 构建输出（Git忽略）
│   └── assets/             # Tree Shaking后的代码块
├── server.js                # 后端API服务
├── package.json             # 依赖管理
├── vite.config.js           # Vite构建配置
├── Dockerfile               # Docker镜像
├── docker-compose.yml       # 容器编排
├── .dockerignore           # Docker忽略文件
└── molecules.json          # 数据持久化
```

---

## 📦 Tree Shaking 优化配置

### Vite 构建特性

```javascript
// vite.config.js
export default defineConfig({
  build: {
    minify: 'terser',           // Terser压缩
    target: 'es2020',          // 现代浏览器目标
    rollupOptions: {
      output: {
        manualChunks: {         // 代码分割
          physics: ['./physics-engine.js'],
          renderer: ['./renderer.js']
        }
      }
    },
    terserOptions: {
      compress: {
        drop_console: true,     // 移除console
        drop_debugger: true,    // 移除debugger
        pure_funcs: ['console.log']
      }
    }
  }
});
```

### 优化效果

| 优化项 | 效果 |
|--------|------|
| 代码分割 | 物理引擎 / 渲染层 独立chunk |
| 死代码移除 | 未使用函数自动移除 |
| 变量混淆 | 生产环境变量名混淆 |
| console移除 | 生产环境无调试输出 |
| 压缩率 | 整体 ~70%+ 体积减少 |

---

## 🐳 Docker 部署

### 快速启动

```bash
# 1. 构建并启动服务
npm run docker:up

# 2. 停止服务
npm run docker:down
```

### 手动Docker命令

```bash
# 构建镜像
docker-compose build

# 启动服务（后台运行）
docker-compose up -d

# 查看日志
docker-compose logs -f

# 查看服务状态
docker-compose ps

# 停止并删除容器
docker-compose down
```

### 多阶段构建优化

```dockerfile
# 阶段1：构建（包含完整依赖）
FROM node:20-alpine AS builder
RUN npm ci && npm run build

# 阶段2：生产（仅运行时依赖）
FROM node:20-alpine AS production
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
```

镜像分层优势：
- ✅ 构建层缓存，加速重复构建
- ✅ 生产镜像更小（无开发依赖）
- ✅ 安全（源码不包含在生产镜像）

---

## 🔧 本地开发

```bash
# 安装依赖
npm install

# 开发模式（Vite开发服务器 + 热更新）
npm run dev

# 生产构建（Tree Shaking优化）
npm run build

# 预览构建结果
npm run preview

# 启动后端服务（生产模式）
npm start
```

---

## 🌐 访问地址

| 环境 | URL | 说明 |
|------|-----|------|
| 开发前端 | http://localhost:5173 | Vite Dev Server |
| 生产前端 | http://localhost:3000 | Express静态服务 |
| API接口 | http://localhost:3000/api | Backend API |

---

## 📊 API 接口文档

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/molecules | 获取所有保存的分子 |
| POST | /api/molecules | 保存分子配置 |
| GET | /api/molecules/:id | 获取单个分子 |
| DELETE | /api/molecules/:id | 删除分子 |
| GET | /api/valid-formulas | 获取支持的分子式列表 |

### POST 请求示例

```json
POST /api/molecules
{
  "formula": "H2O",
  "temperature": 500,
  "amplitude": 1.5,
  "frequency": 2.0
}
```

---

## 🏥 健康检查

Docker内置健康检查：
- 检查间隔：30秒
- 超时时间：10秒
- 重试次数：3次
- 启动延迟：10秒

```bash
# 手动检查健康状态
docker inspect molecule-backend --format='{{.State.Health.Status}}'
```

---

## 💾 数据持久化

分子配置数据通过Docker Volume持久化：

```yaml
volumes:
  - ./molecules.json:/app/molecules.json
```

备份数据：
```bash
cp molecules.json molecules-backup-$(date +%Y%m%d).json
```

---

## 🔒 安全最佳实践

1. **生产模式**：`NODE_ENV=production` 禁用开发特性
2. **镜像最小化**：Alpine基础镜像 + 仅生产依赖
3. **健康检查**：自动探测服务异常并重启
4. **非Root用户**：可配置运行用户（见Dockerfile注释）
5. **网络隔离**：独立Docker网络

---

## 📈 性能监控

```bash
# 查看容器资源使用
docker stats

# 查看Vite构建分析
npm run build -- --report

# 查看API响应时间
curl -w "%{time_total}s\n" http://localhost:3000/api/molecules
```

---

## 🎯 命令速查

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发模式（热更新） |
| `npm run build` | 生产构建（Tree Shaking） |
| `npm start` | 启动Node服务 |
| `npm run docker:up` | Docker启动服务 |
| `npm run docker:down` | Docker停止服务 |
| `docker-compose logs -f` | 查看实时日志 |
| `docker-compose ps` | 查看服务状态 |
