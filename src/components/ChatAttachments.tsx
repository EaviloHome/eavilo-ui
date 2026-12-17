import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FileText, RotateCw, X } from 'lucide-react'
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

function FilePreview({ file, disabled }: { file: File; disabled: boolean }) {
  const { t } = useLocale()
  const [src, setSrc] = useState('')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  if (!src)
    return (
      <span className="chat-file-thumb">
        <FileText aria-hidden size={20} />
      </span>
    )
  const label = t('预览图片 ', 'Preview image ') + file.name
  return (
    <>
      <button
        className="chat-file-thumb"
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        data-tip={label}
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <img src={src} onError={() => setSrc('')} alt="" draggable={false} />
      </button>
      {open && (
        <Dialog title={file.name} className="chat-file-preview" onClose={() => setOpen(false)}>
          <img src={src} alt={file.name} />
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
              const state = upload && transfers.get(file)
              const working = upload && !state?.id && !state?.failed
              return (
                <div className="chat-file" key={fileKey(file)} data-tools>
                  <FilePreview file={file} disabled={disabled} />
                  <span className="chat-file-info">
                    <FileName name={file.name} />
                    <span className={'numeric ' + (state?.failed ? 'danger' : 'muted')} role="status">
                      {state?.failed
                        ? t('上传失败', 'Upload failed')
                        : working
                          ? state?.progress === undefined
                            ? t('上传中…', 'Uploading…')
                            : state.progress + '%'
                          : fileSize(file.size)}
                    </span>
                  </span>
                  {state?.failed && (
                    <Icon
                      className="small"
                      size={16}
                      icon={RotateCw}
                      label={t('重试上传 ', 'Retry upload ') + file.name}
                      disabled={disabled}
                      onClick={() => retry(file)}
                    />
                  )}
                  <Icon
                    className="small"
                    size={16}
                    icon={X}
                    label={t('移除附件 ', 'Remove attachment ') + file.name}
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
