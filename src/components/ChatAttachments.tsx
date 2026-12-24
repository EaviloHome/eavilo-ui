import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AudioLines, FileText, ImageOff, RotateCw, Video, X } from 'lucide-react'
import { useLocale } from '../locale.js'
import { Icon } from './Actions.js'
import { Dialog } from './Overlays.js'
import { Scrollbar } from './Scrollbar.js'

export type ChatUpload = (
  file: File,
  options: { signal: AbortSignal; onProgress: (percent: number) => void },
) => Promise<string>

type FileOptions = {
  files: readonly File[]
  onChange: (files: File[]) => void
  upload?: ChatUpload
  accept?: string
  maxFiles?: number
  disabled: boolean
}

type Transfer = {
  controller?: AbortController
  progress?: number
  id?: string
  failed?: boolean
}

// Use File identity for uploads. Picking the same path again after removal starts a fresh transfer.
function useTransfers({ files, upload, disabled }: FileOptions) {
  const active = useRef(new Map<File, Transfer>())
  const [transfers, setTransfers] = useState(() => new Map<File, Transfer>())

  function start(file: File) {
    if (!upload || disabled) return
    const controller = new AbortController()
    const { signal } = controller
    const update = (next: Transfer) => {
      if (signal.aborted || active.current.get(file)?.controller !== controller) return
      active.current.set(file, next)
      setTransfers(new Map(active.current))
    }
    active.current.set(file, { controller })
    // A development StrictMode mount can be torn down before the first request starts.
    queueMicrotask(async () => {
      if (signal.aborted) return
      try {
        const id = await upload(file, {
          signal,
          onProgress(percent) {
            if (Number.isFinite(percent))
              update({ controller, progress: Math.round(Math.max(0, Math.min(100, percent))) })
          },
        })
        update(id.trim() ? { id } : { failed: true })
      } catch {
        update({ failed: true })
      }
    })
  }

  useEffect(() => {
    const tasks = active.current
    return () => {
      for (const task of tasks.values()) task.controller?.abort()
      tasks.clear()
    }
  }, [])

  useEffect(() => {
    const keep = new Set(upload ? files : [])
    const tasks = active.current
    let changed = false
    for (const [file, task] of tasks) {
      if (keep.has(file)) continue
      tasks.delete(file)
      task.controller?.abort()
      changed = true
    }
    for (const file of keep) {
      if (disabled || tasks.has(file)) continue
      start(file)
      changed = true
    }
    if (changed) setTransfers(new Map(tasks))
  }, [files, upload, disabled])

  function retry(file: File) {
    if (!active.current.get(file)?.failed) return
    start(file)
    setTransfers(new Map(active.current))
  }
  return { transfers, retry }
}

function fileKey(file: File) {
  return JSON.stringify([file.name, file.size, file.lastModified, file.type])
}

function accepts(file: File, rules: string[]) {
  const type = file.type.toLowerCase()
  return (
    !rules.length ||
    rules.some((rule) => {
      if (rule === '*/*') return true
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule)
      return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule
    })
  )
}

function fileSize(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024
    i++
  }
  return Math.round(bytes * 10) / 10 + '\u00a0' + units[i]
}

function mediaKind(file: File) {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
}

function MediaPreview({
  file,
  kind,
  disabled,
}: {
  file: File
  kind: 'image' | 'video' | 'audio'
  disabled: boolean
}) {
  const { t } = useLocale()
  const [src, setSrc] = useState('')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  if (!src) {
    const Glyph = kind === 'image' ? ImageOff : kind === 'video' ? Video : AudioLines
    return (
      <span className="chat-file-thumb">
        <Glyph aria-hidden size={20} />
      </span>
    )
  }
  const label = {
    image: t('预览图片', 'Preview image'),
    video: t('预览视频', 'Preview video'),
    audio: t('预览音频', 'Preview audio'),
  }[kind]
  return (
    <>
      <button
        className="chat-file-thumb"
        type="button"
        aria-label={label + ' ' + file.name}
        aria-haspopup="dialog"
        data-tip={label}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        {kind === 'image' ? (
          <img src={src} onError={() => setSrc('')} alt="" draggable={false} />
        ) : kind === 'video' ? (
          <video src={src} muted playsInline preload="metadata" onError={() => setSrc('')} />
        ) : (
          <AudioLines aria-hidden size={20} />
        )}
      </button>
      {open && (
        <Dialog title={label} className="chat-file-preview" onClose={() => setOpen(false)}>
          {kind === 'image' ? (
            <img src={src} alt={file.name} />
          ) : kind === 'video' ? (
            <video src={src} controls playsInline />
          ) : (
            <audio src={src} controls />
          )}
        </Dialog>
      )}
    </>
  )
}

function FileName({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const label = ref.current!
    const observer = new ResizeObserver(() => {
      if (label.scrollWidth > label.clientWidth) label.dataset.tip = name
      else delete label.dataset.tip
    })
    observer.observe(label)
    return () => observer.disconnect()
  }, [name])
  return (
    <span ref={ref} className="ellipsis">
      {name}
    </span>
  )
}

export function useChatFiles(options: FileOptions) {
  const { files, onChange, upload, accept, maxFiles, disabled } = options
  const { transfers, retry } = useTransfers(options)
  const { t } = useLocale()
  const picker = useRef<HTMLInputElement>(null)
  const messages = {
    type: t('已跳过不支持的文件类型。', 'Unsupported file types were skipped.'),
    duplicate: t('已跳过重复附件。', 'Duplicate files were skipped.'),
    limit: t('附件数量上限为 ' + maxFiles + '。', 'Attachment limit reached (' + maxFiles + ').'),
  }
  const [issues, setIssues] = useState<(keyof typeof messages)[]>([])

  function add(list: FileList) {
    if (disabled || !list.length) return
    const rules = (accept ?? '')
      .toLowerCase()
      .split(',')
      .map((rule) => rule.trim())
      .filter(Boolean)
    const next = [...files]
    const keys = new Set(files.map(fileKey))
    const rejected = new Set<keyof typeof messages>()
    for (const file of list) {
      const key = fileKey(file)
      if (!accepts(file, rules)) rejected.add('type')
      else if (keys.has(key)) rejected.add('duplicate')
      else if (maxFiles !== undefined && next.length >= maxFiles) rejected.add('limit')
      else {
        keys.add(key)
        next.push(file)
      }
    }
    setIssues([...rejected])
    if (next.length !== files.length) onChange(next)
  }
  const uploads = files.flatMap((file) => {
    const id = upload && transfers.get(file)?.id
    return id ? [{ file, id }] : []
  })
  const input = (
    <input
      ref={picker}
      type="file"
      hidden
      multiple
      disabled={disabled}
      accept={accept}
      onChange={(e) => {
        if (e.currentTarget.files) add(e.currentTarget.files)
        e.currentTarget.value = ''
      }}
    />
  )
  const tray =
    files.length || issues.length ? (
      <>
        {files.length > 0 && (
          <div className="chat-files" role="group" aria-label={t('附件', 'Attachments')}>
            {files.map((file) => {
              const media = mediaKind(file)
              const state = upload && transfers.get(file)
              const status = state?.failed
                ? t('上传失败', 'Upload failed')
                : upload && !state?.id
                  ? state?.progress === undefined
                    ? t('上传中…', 'Uploading…')
                    : state.progress + '%'
                  : !media && fileSize(file.size)
              const action = (label: string) => ({
                label: media ? label : label + ' ' + file.name,
                'aria-label': label + ' ' + file.name,
              })
              return (
                <div className="chat-file" key={fileKey(file)} data-media={media} data-tools>
                  {media ? (
                    <MediaPreview file={file} kind={media} disabled={disabled} />
                  ) : (
                    <span className="chat-file-thumb">
                      <FileText aria-hidden size={20} />
                    </span>
                  )}
                  {status && (
                    <span className="chat-file-info">
                      {!media && <FileName name={file.name} />}
                      <span className={'numeric ' + (state?.failed ? 'danger' : 'muted')} role="status">
                        {status}
                      </span>
                    </span>
                  )}
                  {state?.failed && (
                    <Icon
                      className="small"
                      size={16}
                      icon={RotateCw}
                      {...action(t('重试上传', 'Retry upload'))}
                      disabled={disabled}
                      onClick={() => retry(file)}
                    />
                  )}
                  <Icon
                    className="small chat-file-remove"
                    size={16}
                    icon={X}
                    {...action(t('移除附件', 'Remove attachment'))}
                    disabled={disabled}
                    onClick={() => {
                      setIssues([])
                      onChange(files.filter((entry) => entry !== file))
                    }}
                  />
                </div>
              )
            })}
            <Scrollbar />
          </div>
        )}
        {issues.length > 0 && (
          <div className="chat-file-issues" role="alert">
            <span>{issues.map((key) => messages[key]).join(' ')}</span>
            <Icon
              className="small"
              size={16}
              icon={X}
              label={t('关闭附件提示', 'Dismiss attachment warning')}
              onClick={() => setIssues([])}
            />
          </div>
        )}
      </>
    ) : null
  return {
    input,
    tray,
    add,
    clearIssues: () => setIssues([]),
    pick: () => picker.current?.click(),
    uploads,
    pending: !!upload && uploads.length !== files.length,
  }
}
