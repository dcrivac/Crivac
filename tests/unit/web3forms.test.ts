import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendForm } from '../../lib/web3forms'

const reply = (body: string, status = 200) =>
  vi.fn().mockResolvedValue(new Response(body, { status }))

const send = (fetch: ReturnType<typeof vi.fn>) => {
  vi.stubGlobal('fetch', fetch)
  return sendForm('fake-key', { email: 'me@example.com', subject: 'Hello' })
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// AbortSignal.timeout runs on a native timer that fake timers cannot move, so stand in for it.
function fakeTimeout() {
  const controller = new AbortController()
  const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal)
  return { timeout, expire: () => controller.abort(new DOMException('', 'TimeoutError')) }
}

const untilAborted = (signal?: AbortSignal | null) =>
  new Promise<never>((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))

describe('sendForm', () => {
  it('posts JSON to Web3Forms with the access key and the fields', async () => {
    const fetch = reply('{"success":true}')
    await send(fetch)
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe('https://api.web3forms.com/submit')
    expect(init.method).toBe('POST')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.headers.Accept).toBe('application/json')
    expect(JSON.parse(init.body)).toEqual({
      access_key: 'fake-key',
      email: 'me@example.com',
      subject: 'Hello',
    })
  })

  it('is ok when Web3Forms says success', async () => {
    expect(await send(reply('{"success":true}'))).toEqual({ ok: true })
  })

  it('is not ok when Web3Forms says it failed', async () => {
    expect(await send(reply('{"success":false}', 400))).toEqual({ ok: false })
  })

  it('is not ok for a server error with no success field', async () => {
    expect(await send(reply('{"statusCode":500,"error":"Something"}', 500))).toEqual({ ok: false })
  })

  it('is not ok when the network drops', async () => {
    expect(await send(vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))).toEqual({
      ok: false,
    })
  })

  it('gives up when no reply comes within 15 seconds', async () => {
    const { timeout, expire } = fakeTimeout()
    const result = send(vi.fn((_url, init: RequestInit) => untilAborted(init.signal)))
    expect(timeout).toHaveBeenCalledWith(15_000)
    expire()
    expect(await result).toEqual({ ok: false })
  })

  it('gives up when the reply starts but never finishes', async () => {
    const { timeout, expire } = fakeTimeout()
    const result = send(
      vi.fn(async (_url, init: RequestInit) => ({ json: () => untilAborted(init.signal) }))
    )
    expect(timeout).toHaveBeenCalledWith(15_000)
    await Promise.resolve()
    expire()
    expect(await result).toEqual({ ok: false })
  })

  it('is not ok when the reply is not JSON', async () => {
    expect(await send(reply('<html>Bad gateway</html>', 502))).toEqual({ ok: false })
  })
})
