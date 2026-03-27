'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type PostRow = {
  id: string
  author_id: string
  content: string
  created_at: string
}

type CommentRow = {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
}

type ProfileRow = {
  id: string
  name: string
}

export default function CommunityBoard() {
  const supabase = createClient()

  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [posts, setPosts] = useState<PostRow[]>([])
  const [comments, setComments] = useState<CommentRow[]>([])
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [newPost, setNewPost] = useState('')
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [savingPost, setSavingPost] = useState(false)
  const [savingCommentPostId, setSavingCommentPostId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  const profileNameMap = useMemo(() => {
    return new Map(profiles.map((profile) => [profile.id, profile.name]))
  }, [profiles])

  const commentsByPostId = useMemo(() => {
    const map = new Map<string, CommentRow[]>()

    for (const comment of comments) {
      const prev = map.get(comment.post_id) ?? []
      prev.push(comment)
      map.set(comment.post_id, prev)
    }

    return map
  }, [comments])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [
        {
          data: { user },
          error: userError,
        },
        { data: postRows, error: postsError },
        { data: commentRows, error: commentsError },
        { data: profileRows, error: profilesError },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from('posts')
          .select('id, author_id, content, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('comments')
          .select('id, post_id, author_id, content, created_at')
          .order('created_at', { ascending: true }),
        supabase.from('profiles').select('id, name').order('name', { ascending: true }),
      ])

      if (userError || !user) {
        setErrorMessage('로그인 정보를 확인할 수 없습니다.')
        setLoading(false)
        return
      }

      if (postsError) {
        setErrorMessage(`게시글을 불러오지 못했습니다: ${postsError.message}`)
        setLoading(false)
        return
      }

      if (commentsError) {
        setErrorMessage(`댓글을 불러오지 못했습니다: ${commentsError.message}`)
        setLoading(false)
        return
      }

      if (profilesError) {
        setErrorMessage(`사용자 정보를 불러오지 못했습니다: ${profilesError.message}`)
        setLoading(false)
        return
      }

      setCurrentUserId(user.id)
      setPosts((postRows ?? []) as PostRow[])
      setComments((commentRows ?? []) as CommentRow[])
      setProfiles((profileRows ?? []) as ProfileRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

  const handleCreatePost = async () => {
    setErrorMessage('')
    setSaveMessage('')

    if (!currentUserId) {
      setErrorMessage('로그인 정보를 확인할 수 없습니다.')
      return
    }

    if (!newPost.trim()) {
      setErrorMessage('게시글 내용을 입력해주세요.')
      return
    }

    setSavingPost(true)

    const payload = {
      author_id: currentUserId,
      content: newPost.trim(),
    }

    const { data, error } = await supabase
      .from('posts')
      .insert(payload)
      .select('id, author_id, content, created_at')
      .single()

    if (error) {
      setErrorMessage(`게시글 작성에 실패했습니다: ${error.message}`)
      setSavingPost(false)
      return
    }

    setPosts((prev) => [data as PostRow, ...prev])
    setNewPost('')
    setSaveMessage('게시글이 등록되었습니다.')
    setSavingPost(false)
  }

  const handleDeletePost = async (postId: string) => {
    const ok = window.confirm('이 게시글을 삭제하시겠습니까?')
    if (!ok) return

    setErrorMessage('')
    setSaveMessage('')

    const { error } = await supabase.from('posts').delete().eq('id', postId)

    if (error) {
      setErrorMessage(`게시글 삭제에 실패했습니다: ${error.message}`)
      return
    }

    setPosts((prev) => prev.filter((post) => post.id !== postId))
    setComments((prev) => prev.filter((comment) => comment.post_id !== postId))
    setSaveMessage('게시글이 삭제되었습니다.')
  }

  const handleChangeCommentDraft = (postId: string, value: string) => {
    setCommentDrafts((prev) => ({
      ...prev,
      [postId]: value,
    }))
  }

  const handleCreateComment = async (postId: string) => {
    setErrorMessage('')
    setSaveMessage('')

    if (!currentUserId) {
      setErrorMessage('로그인 정보를 확인할 수 없습니다.')
      return
    }

    const draft = commentDrafts[postId] ?? ''

    if (!draft.trim()) {
      setErrorMessage('댓글 내용을 입력해주세요.')
      return
    }

    setSavingCommentPostId(postId)

    const payload = {
      post_id: postId,
      author_id: currentUserId,
      content: draft.trim(),
    }

    const { data, error } = await supabase
      .from('comments')
      .insert(payload)
      .select('id, post_id, author_id, content, created_at')
      .single()

    if (error) {
      setErrorMessage(`댓글 작성에 실패했습니다: ${error.message}`)
      setSavingCommentPostId(null)
      return
    }

    setComments((prev) => [...prev, data as CommentRow])
    setCommentDrafts((prev) => ({
      ...prev,
      [postId]: '',
    }))
    setSaveMessage('댓글이 등록되었습니다.')
    setSavingCommentPostId(null)
  }

  const handleDeleteComment = async (commentId: string) => {
    const ok = window.confirm('이 댓글을 삭제하시겠습니까?')
    if (!ok) return

    setErrorMessage('')
    setSaveMessage('')

    const { error } = await supabase.from('comments').delete().eq('id', commentId)

    if (error) {
      setErrorMessage(`댓글 삭제에 실패했습니다: ${error.message}`)
      return
    }

    setComments((prev) => prev.filter((comment) => comment.id !== commentId))
    setSaveMessage('댓글이 삭제되었습니다.')
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">커뮤니티를 불러오는 중...</p>
      </section>
    )
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-slate-500">글 작성</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">새 게시글</h2>
          <p className="mt-2 text-sm text-slate-500">
            공동체와 공유하고 싶은 내용을 자유롭게 작성하세요.
          </p>
        </div>

        <div className="space-y-4">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            rows={10}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
            placeholder="공지, 안부, 간단한 공유 내용을 입력하세요"
          />

          {(errorMessage || saveMessage) && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm ${
                errorMessage
                  ? 'border border-red-200 bg-red-50 text-red-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {errorMessage || saveMessage}
            </div>
          )}

          <button
            type="button"
            onClick={handleCreatePost}
            disabled={savingPost}
            className="w-full rounded-2xl bg-slate-900 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
          >
            {savingPost ? '등록 중...' : '게시글 등록'}
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">게시글 목록</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">최근 글</h2>
            <p className="mt-2 text-sm text-slate-500">
              최신 작성 순으로 표시됩니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
            <p className="text-xs text-slate-500">게시글</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {posts.length}개
            </p>
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            아직 등록된 게시글이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const postComments = commentsByPostId.get(post.id) ?? []
              const canDeletePost = currentUserId === post.author_id

              return (
                <article
                  key={post.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 md:p-5"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {profileNameMap.get(post.author_id) ?? '사용자'}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDateTime(post.created_at)}
                        </p>
                      </div>

                      {canDeletePost && (
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          삭제
                        </button>
                      )}
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {post.content}
                    </p>

                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-slate-900">
                          댓글
                        </h4>
                        <span className="text-xs text-slate-500">
                          {postComments.length}개
                        </span>
                      </div>

                      <div className="space-y-3">
                        {postComments.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            아직 댓글이 없습니다.
                          </p>
                        ) : (
                          postComments.map((comment) => {
                            const canDeleteComment =
                              currentUserId === comment.author_id

                            return (
                              <div
                                key={comment.id}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-xs font-semibold text-slate-900">
                                      {profileNameMap.get(comment.author_id) ?? '사용자'}
                                    </p>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                      {formatDateTime(comment.created_at)}
                                    </p>
                                  </div>

                                  {canDeleteComment && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteComment(comment.id)}
                                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                      삭제
                                    </button>
                                  )}
                                </div>

                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                                  {comment.content}
                                </p>
                              </div>
                            )
                          })
                        )}
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <input
                          value={commentDrafts[post.id] ?? ''}
                          onChange={(e) =>
                            handleChangeCommentDraft(post.id, e.target.value)
                          }
                          className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                          placeholder="댓글을 입력하세요"
                        />
                        <button
                          type="button"
                          onClick={() => handleCreateComment(post.id)}
                          disabled={savingCommentPostId === post.id}
                          className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
                        >
                          {savingCommentPostId === post.id ? '등록 중...' : '댓글 등록'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('ko-KR')
}