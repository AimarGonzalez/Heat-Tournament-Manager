import { fail, type ApiResponse, type PostBody } from '@shared/api/contract'
import { handleRequest } from './router'

type GetEvent = { readonly parameter?: Readonly<Record<string, string>> }
type PostEvent = { readonly postData?: { readonly contents: string } }

const toJson = (response: ApiResponse<unknown>): GoogleAppsScript.Content.TextOutput =>
  ContentService.createTextOutput(JSON.stringify(response)).setMimeType(
    ContentService.MimeType.JSON,
  )

const parseBody = (e: PostEvent): PostBody | null => {
  try {
    const body: unknown = JSON.parse(e.postData?.contents ?? '')
    return typeof body === 'object' && body !== null && 'action' in body
      ? (body as PostBody)
      : null
  } catch {
    return null
  }
}

const doGet = (e: GetEvent) => toJson(handleRequest(e.parameter?.action ?? '', undefined))

const doPost = (e: PostEvent) => {
  const body = parseBody(e)
  return toJson(
    body === null
      ? fail('INVALID_INPUT', 'Malformed request body')
      : handleRequest(body.action, body.payload),
  )
}

Object.assign(globalThis, { doGet, doPost })
