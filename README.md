# hono-global-context

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![bundle][bundle-src]][bundle-href]
[![License][license-src]][license-href]

基于 [Hono](https://hono.dev/) 的中间件，实现类似 Java ThreadLocal 的全局上下文功能。用于在一次请求生命周期内安全地存储和获取数据，适用于日志追踪、用户信息、请求 ID 等场景。

## 主要场景

在实际开发中，常常需要在 service 层、工具函数等深层调用链中访问请求相关的数据（如用户信息、traceId、请求参数等）。传统做法需要将 `context` 或相关数据层层传递，导致代码冗余且不易维护。

**hono-global-context** 通过全局上下文机制，解决了这一痛点：

- **无需在 service 层显式传递 context**  
  只需在中间件或 controller 层设置数据，service 层可随时获取，无需参数传递。
- **简化代码结构**  
  让业务逻辑更聚焦，减少重复参数传递。
- **适用于异步和多层调用场景**  
  保证每个请求的数据隔离，异步场景下也能安全访问。

## 安装

```bash
npm install @seepine/hono-global-context
```

## 使用方法

### 1. 注册中间件

```ts
import { Hono } from 'hono'
import { globalContextMiddleware } from 'hono-global-context'

const app = new Hono()
app.use(globalContextMiddleware())
```

### 2. 设置数据

```ts
app.use(async (c, next) => {
  // 例如根据token设置用户信息
  c.set('user', findUser(c.req.header('token')))
  await next()
})
```

### 3. 获取数据

```ts
// service/userService.ts
import { getGlobalContext } from 'hono-global-context'

export function getCurrentUser() {
  // 通过 ctx.get() 可以获取到 hono 的 context 实例
  return findById(ctx.get().var.user.userId)
}
```

```ts
// route
import { getCurrentUserId } from './service/userService'

app.get('/userinfo', c => {
  return c.json(getCurrentUser())
})
```

## 注意事项

- 仅在请求生命周期内有效，跨请求不可用
- 建议不要滥用，更多是为了简化业务层的 context 传递
- 若公共方法，还是建议显式传递 context

<!-- Refs -->

[npm-version-src]: https://img.shields.io/npm/v/@seepine/hono-global-context
[npm-version-href]: https://www.npmjs.com/package/@seepine/hono-global-context
[npm-downloads-src]: https://img.shields.io/npm/dm/@seepine/hono-global-context
[npm-downloads-href]: https://npmjs.com/package/@seepine/hono-global-context
[bundle-src]: https://img.shields.io/bundlephobia/minzip/@seepine/hono-global-context
[bundle-href]: https://bundlephobia.com/result?p=@seepine/hono-global-context
[license-src]: https://img.shields.io/github/license/seepine/hono-global-context.svg
[license-href]: https://github.com/seepine/hono-global-context/blob/main/LICENSE
