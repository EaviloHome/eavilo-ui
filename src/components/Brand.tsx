import type { ComponentPropsWithRef } from 'react'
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

export function Loader({
  size = 42,
  src,
  alt,
  ...props
}: Omit<ImageProps, 'width' | 'height'> & { size?: number; src?: string }) {
  const { t } = useLocale()
  return (
    <img
      src={src ?? new URL('../assets/loader.svg', import.meta.url).href}
      width={size}
      height={size}
      alt={alt ?? t('载入中', 'Loading')}
      {...props}
    />
  )
}
