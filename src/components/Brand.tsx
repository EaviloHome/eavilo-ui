import { useId, useSyncExternalStore, type ComponentPropsWithRef } from 'react'
import { complete, faces, outline, type Piece } from './truss.js'
import { useLocale } from '../locale.js'

type ImageProps = Omit<ComponentPropsWithRef<'img'>, 'src' | 'srcSet'>

export function Logo({
  mark = false,
  collapseAt,
  alt = 'Eavilo',
  ...props
}: ImageProps & { mark?: boolean; collapseAt?: number }) {
  const symbol = new URL('../assets/mark.svg', import.meta.url).href
  const wordmark = new URL('../assets/logo.svg', import.meta.url).href
  const image = <img src={mark ? symbol : wordmark} alt={alt} {...props} />
  return collapseAt && !mark ? (
    <picture>
      <source media={'(max-width: ' + collapseAt + 'px)'} srcSet={symbol} />
      {image}
    </picture>
  ) : (
    image
  )
}

type LoopProps = Omit<ImageProps, 'width' | 'height'> & { progress?: undefined; src?: string }
type ProgressProps = Omit<ComponentPropsWithRef<'svg'>, 'width' | 'height' | 'viewBox' | 'children'> & {
  progress: number
  src?: never
}
export type LoaderProps = { size?: number; fullLogo?: boolean; alt?: string } & (
  LoopProps | ProgressProps
)

// Match the truss artwork's opacity stops. A frame depends only on the supplied
// percentage, so seeking backwards or resetting never leaves a timer running.
function opacity(t: number) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  if (t < 0.32) return (0.23 * t) / 0.32
  if (t < 0.72) return 0.23 + (0.63 * (t - 0.32)) / 0.4
  return 0.86 + (0.14 * (t - 0.72)) / 0.28
}

function Truss({ value }: { value: number }) {
  const id = useId()
  function piece([start, end, path]: Piece, index: number) {
    if (value <= start) return null
    return <path key={index} d={path} opacity={opacity((value - start) / (end - start))} />
  }
  return (
    <g fill="#fff">
      {value < 100 && (
        <g opacity={Math.min(1, (100 - value) * 10)}>
          {faces.map(({ clip, frame, fill }, i) => (
            <g key={i}>
              <clipPath id={id + i}>
                <path d={clip} />
              </clipPath>
              <g clipPath={'url(#' + id + i + ')'}>
                <g fill="none" stroke="#fff" strokeLinejoin="round" strokeWidth={0.44}>
                  {frame.map(piece)}
                </g>
                {fill.map(piece)}
              </g>
            </g>
          ))}
          <path d={outline} fill="none" stroke="#fff" strokeWidth={1.25} />
        </g>
      )}
      {value > 92 && <path d={complete} opacity={(value - 92) / 8} />}
    </g>
  )
}

// Check the host preference too. An external SVG can run under different
// media settings from the document that displays it.
const motionQuery = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
function watchMotion(update: () => void) {
  const media = motionQuery()
  media?.addEventListener('change', update)
  return () => media?.removeEventListener('change', update)
}

function LoopImage({ src, ...image }: ImageProps & { src?: string }) {
  const still = useSyncExternalStore(
    watchMotion,
    () => !!motionQuery()?.matches,
    () => false,
  )
  const artwork = still
    ? new URL('../assets/loader-still.svg', import.meta.url).href
    : new URL('../assets/loader.svg', import.meta.url).href
  return <img src={src ?? artwork} {...image} />
}

function ProgressSymbol({ progress, size, alt, ...svg }: ProgressProps & { size: number; alt: string }) {
  const value = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0
  return (
    <svg
      width={size}
      height={size}
      viewBox="-10 -9.7913 116 116"
      role="progressbar"
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      {...svg}
    >
      <Truss value={value} />
    </svg>
  )
}

export function Loader({ size = 42, fullLogo = false, alt, ...props }: LoaderProps) {
  const { t } = useLocale()
  const label = alt ?? t('载入中', 'Loading')
  const symbol =
    props.progress === undefined ? (
      <LoopImage width={size} height={size} alt={label} {...props} />
    ) : (
      <ProgressSymbol size={size} alt={label} {...props} />
    )
  if (!fullLogo) return symbol
  // At the loader's 116-unit height the wordmark is 378 × 96/117 units
  // wide. Leave the same 26-unit gap between ink edges as in logo.svg.
  return (
    <span className="loader-logo" dir="ltr" style={{ width: (size * 439.69) / 116 }}>
      {symbol}
      <img src={new URL('../assets/wordmark.svg', import.meta.url).href} alt="" aria-hidden="true" />
    </span>
  )
}
