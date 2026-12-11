import { api } from './client'
import type { MediaAsset } from './media'

export type Comment = {
  id: number
  author_id: number
  author_relation_label: string
  record_id: number | null
  media_id: number | null
  /** 所属根评论（两层楼中楼）；顶级评论为 null */
  parent_id: number | null
  /** 被回复的那条评论 */
  reply_to_id: number | null
  /** 被回复者的称谓，用于「A 回复 B」 */
  reply_to_author_label: string
  /** 软删除占位：内容已清空，但楼下还有别人的回复 */
  is_deleted: boolean
  deleted_at: string | null
  body: string
  audio: MediaAsset | null
  created_at: string
}

export type CommentWritePayload = {
  body?: string
  audio_id?: number
  /** 回复某条评论时传，服务端据此推导所在楼层 */
  reply_to_id?: number
}

export type PaginatedComments = {
  count: number
  next: string | null
  previous: string | null
  results: Comment[]
}

export async function fetchRecordComments(
  workspaceId: number,
  recordId: number,
  page = 1,
): Promise<PaginatedComments> {
  const { data } = await api.get<PaginatedComments>(
    `/api/workspaces/${workspaceId}/records/${recordId}/comments/`,
    { params: { page, page_size: 30 } },
  )
  return data
}

export async function postRecordComment(
  workspaceId: number,
  recordId: number,
  payload: CommentWritePayload,
): Promise<Comment> {
  const { data } = await api.post<Comment>(
    `/api/workspaces/${workspaceId}/records/${recordId}/comments/`,
    payload,
  )
  return data
}

export async function fetchMediaComments(
  workspaceId: number,
  mediaId: number,
  page = 1,
): Promise<PaginatedComments> {
  const { data } = await api.get<PaginatedComments>(
    `/api/workspaces/${workspaceId}/media/${mediaId}/comments/`,
    { params: { page, page_size: 30 } },
  )
  return data
}

export async function postMediaComment(
  workspaceId: number,
  mediaId: number,
  payload: CommentWritePayload,
): Promise<Comment> {
  const { data } = await api.post<Comment>(
    `/api/workspaces/${workspaceId}/media/${mediaId}/comments/`,
    payload,
  )
  return data
}

export async function deleteComment(
  workspaceId: number,
  commentId: number,
): Promise<{ id: number; deleted: 'soft' | 'hard' }> {
  const { data } = await api.delete<{ id: number; deleted: 'soft' | 'hard' }>(
    `/api/workspaces/${workspaceId}/comments/${commentId}/`,
  )
  return data
}
