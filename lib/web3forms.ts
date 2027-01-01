export const web3formsUrl = 'https://api.web3forms.com/submit'

export type SendResult = { ok: true } | { ok: false }

export async function sendForm(
  accessKey: string,
  fields: Record<string, string>
): Promise<SendResult> {
  try {
    const response = await fetch(web3formsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, ...fields }),
    })
    const result = await response.json()
    return { ok: result?.success === true }
  } catch {
    return { ok: false }
  }
}
