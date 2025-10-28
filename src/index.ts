import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { AsyncLocalStorage } from 'async_hooks'

const storage = new AsyncLocalStorage<Context>()

const globalCtx = {
  /**
   *
   * @returns Context
   */
  get: () => {
    var val = storage.getStore()
    if (val === undefined) {
      throw new Error(
        'not found context, please use ctx.run(context,()=>{ /* xxx */ }) to wrap your code',
      )
    }
    return storage.getStore()!
  },
  run: storage.run,
}

global.ctx = globalCtx
globalThis.ctx = globalCtx

export const globalContextMiddleware = () => {
  return createMiddleware(async (c, next) => {
    await storage.run(c, async () => {
      await next()
    })
  })
}

declare global {
  var ctx: typeof globalCtx
}
