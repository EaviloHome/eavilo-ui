// Keep the translated name in its own language, including when the active UI language changes.
export const languages = [
  { value: 'zh', label: '简体中文', lang: 'zh-CN' },
  { value: 'en', label: 'English', lang: 'en' },
] as const
export type Locale = (typeof languages)[number]['value']
export function language(code: string | null) {
  return languages.find((item) => item.value === code) ?? languages[0]
}
