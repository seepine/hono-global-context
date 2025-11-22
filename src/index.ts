import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { AsyncLocalStorage } from 'async_hooks'

export type Ctx = {
  /**
   * Get current Context
   *
   * @returns Context
   * @throws Error when context is not found, eg not in request lifecycle
   */
  get: () => Context
  /**
   * Run callback with given Context
   * @param store Context to be set
   * @param callback Callback function to be executed
   * @returns Return value of the callback
   */
  run: {
    <R>(store: Context, callback: () => R): R
    <R, TArgs extends any[]>(store: Context, callback: (...args: TArgs) => R, ...args: TArgs): R
  }
}

/**
 * @example
 * ```ts
 * import { Hono } from 'hono'
 * import { createGlobalContextMiddleware } from '@seepine/hono-global-context'
 *
 * const { ctx, globalContextMiddleware } = createGlobalContextMiddleware()
 *
 * const app = new Hono()
 * globalThis.ctx = ctx
 * app.use(globalContextMiddleware())
 * ```
 * @returns { ctx: Ctx, globalContextMiddleware: hono.MiddlewareHandler }
 */
export const createGlobalContextMiddleware = () => {
  const storage = new AsyncLocalStorage<Context>()
  const ctx: Ctx = {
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
  const globalContextMiddleware = () => {
    return createMiddleware(async (c, next) => {
      await storage.run(c, async () => {
        await next()
      })
    })
  }

  return {
    ctx,
    globalContextMiddleware,
  }
}
