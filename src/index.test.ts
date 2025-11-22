import { Hono } from 'hono'
import { describe, expect, it } from 'vitest'
import { createGlobalContextMiddleware, type Ctx } from './index'

declare module 'hono' {
  interface ContextVariableMap {
    a: number
    b: number
  }
}

declare global {
  var ctx: Ctx
}

const calc = () => {
  return ctx.get().var.a + ctx.get().var.b
}

describe('Base', () => {
  const app = new Hono()
  const { ctx, globalContextMiddleware } = createGlobalContextMiddleware()
  app.use(globalContextMiddleware())
  globalThis.ctx = ctx

  app.use((c, next) => {
    c.set('a', 1)
    return next()
  })

  app.get('/calc', c => {
    c.set('b', 2)
    return c.text(`${calc()}`)
  })

  it('Test', async () => {
    const req = new Request('http://localhost/calc')
    const res = await app.request(req)
    expect(res).not.toBeNull()
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('3')
  })

  it('Exception', () => {
    try {
      ctx.get()
    } catch (e) {
      expect(e).toBeInstanceOf(Error)
    }
  })
})
