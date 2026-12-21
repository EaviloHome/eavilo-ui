import { useLocale } from '@eavilo/ui'
import { Check, Copy } from 'lucide-react'
import { useCopy } from '../Code'

const colors = [
  ['bg', '页面背景', 'Page'],
  ['canvas', '画布', 'Canvas'],
  ['surface', '面板', 'Surface'],
  ['elevated', '浮层', 'Elevation'],
  ['hover', '悬停', 'Hover'],
  ['selected', '选中', 'Selection'],
  ['line', '分隔线', 'Divider'],
  ['border', '边界', 'Border'],
  ['text', '主要文字', 'Primary text'],
  ['text2', '次要文字', 'Secondary text'],
  ['muted', '辅助文字', 'Muted text'],
  ['field-line', '输入边框', 'Field border'],
  ['accent', '品牌强调', 'Accent'],
  ['accent-high', '强调悬停', 'Accent hover'],
  ['accent-muted', '强调底色', 'Accent surface'],
  ['accent-border', '强调描边', 'Accent border'],
  ['panel-glass', '通铺栏底色', 'Panel glass'],
  ['floating-glass', '浮动工具', 'Floating glass'],
  ['mist', '数据卡', 'Inset glass'],
  ['glass-line', '玻璃描边', 'Glass edge'],
  ['focus', '键盘焦点', 'Focus ring'],
  ['menu-glass', '菜单', 'Menu glass'],
  ['dialog-glass', '对话框', 'Dialog glass'],
  ['success', '成功', 'Success'],
  ['info', '信息', 'Info'],
  ['warning', '提醒', 'Warning'],
  ['danger', '危险', 'Danger'],
] as const
const fontSizes = ['title', 'body', 'md', 'sm', 'xs'] as const
const radii = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r10']
function read(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue('--' + name)
    .trim()
}
function Token({ name, label }: { name: string; label: string }) {
  const { t } = useLocale()
  const { state, copy } = useCopy()
  const token = 'var(--' + name + ')'
  const value = read(name)
  const text = t('复制变量 ', 'Copy variable ') + token
  return (
    <button type="button" onClick={() => copy(token)} title={text}>
      <span className="visually-hidden">{t('复制变量 ', 'Copy variable ')}</span>
      <span className="tone" style={{ backgroundColor: token }} />
      <span className="token-label">
        <strong>{label}</strong>
        {state === 'ok' ? <Check size={15} /> : <Copy size={13} />}
      </span>
      <span className="token-data">
        <code>--{name}</code>
        <code>{value.toUpperCase()}</code>
      </span>
      <span className={state === 'manual' ? '' : 'visually-hidden'} role="status">
        {state === 'manual' ? token : state === 'ok' ? t('已复制', 'Copied') : ''}
      </span>
    </button>
  )
}
export function Foundations() {
  const { t } = useLocale()
  return (
    <article className="doc-article doc-guide">
      <h1>{t('设计基础', 'Foundations')}</h1>
      <p className="article-lead">
        {t(
          '这里的颜色、字级和圆角直接读取自 Eavilo UI 现用样式。',
          'Colors, type sizes and radii are read directly from the active Eavilo UI stylesheet.',
        )}
      </p>
      <section>
        <h2>{t('颜色', 'Colors')}</h2>
        <p>
          {t(
            '点击色块复制 CSS 变量，在界面中使用语义名称。',
            'Select a swatch to copy its semantic CSS variable.',
          )}
        </p>
        <div className="doc-colors">
          {colors.map(([name, z, e]) => (
            <Token key={name} name={name} label={t(z, e)} />
          ))}
        </div>
      </section>
      <section>
        <h2>{t('文字与读数', 'Typography and readings')}</h2>
        <p>
          {t(
            '使用 Inter 和系统中文字体。设备状态和尺寸使用等宽数字，避免更新时抖动。',
            'Inter is paired with system Chinese fonts. Tabular numbers keep readings aligned as values change.',
          )}
        </p>
        <dl className="doc-defs type-samples">
          {fontSizes.map((name) => (
            <div key={name}>
              <dt>
                <code>--{name}</code> <small>{read(name)}</small>
              </dt>
              <dd className="numeric" style={{ fontSize: 'var(--' + name + ')' }}>
                {t('客厅主灯', 'Living room light')} · 75% · 2700 K
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>{t('圆角', 'Corner radius')}</h2>
        <p>
          {t(
            '内层半径取外层半径减去内边距，最小为 4 px。按钮、开关与圆形标记在悬停和选中时保持同一轮廓。',
            'Subtract padding from the outer radius for nested surfaces, using a 4 px minimum. Buttons, switches and circular markers keep the same outline on hover and selection.',
          )}
        </p>
        <div className="doc-radii">
          {radii.map((name) => (
            <div key={name}>
              <div style={{ borderRadius: 'var(--' + name + ')' }} />
              <code>--{name}</code>
              <small>{read(name)}</small>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2>{t('交互节奏', 'Interaction timing')}</h2>
        <dl className="doc-defs">
          <div>
            <dt>300 ms</dt>
            <dd>
              {t(
                '点按或拖动亮度条可调节亮度。按住窗帘的玻璃滑块时，滑块放大并变透明，松开后回弹。',
                'Tap or drag the brightness bar to adjust the light. The glass thumb on the curtain slider grows transparent and larger on press, then springs back on release.',
              )}
            </dd>
          </div>
          <div>
            <dt>375 / 265 ms</dt>
            <dd>
              {t(
                '温度与缩放读数沿变化方向滚动，落位后轻弹。连续调节时，滚动时间缩短到 265 ms。',
                'Temperature and zoom digits roll in the direction of change and settle with a small rebound. A new change during the roll shortens it to 265 ms.',
              )}
            </dd>
          </div>
          <div>
            <dt>155 / 260 ms</dt>
            <dd>
              {t(
                '原位选择器收起和展开的时间。按钮隐藏时仍占据原来的位置。',
                'The in-place picker closes in 155 ms and opens in 260 ms. The trigger keeps its layout space.',
              )}
            </dd>
          </div>
          <div>
            <dt>370 ms</dt>
            <dd>
              {t(
                '分段控件和工具栏的选中块随目标移动，连续切换时从当前位置调整方向。',
                'The selection moves between segments or tools. A new selection redirects it mid-transition.',
              )}
            </dd>
          </div>
          <div>
            <dt>520 / 440 ms</dt>
            <dd>
              {t(
                '水滴分合用于从主按钮旁弹出一个相关操作。分离用时 520 ms，合拢用时 440 ms。两种动效都可以中途反向。',
                'Liquid split reveals a related action next to its main button. Splitting takes 520 ms and merging takes 440 ms. Either motion can reverse mid-flight.',
              )}{' '}
              <a href="#/components/liquid-split">{t('试用水滴分合', 'Try Liquid split')}</a>
            </dd>
          </div>
          <div>
            <dt>500 ms</dt>
            <dd>
              {t(
                '首次悬停显示工具提示，键盘聚焦可直接查看。',
                'Initial tooltip delay. Keyboard focus reveals hints immediately.',
              )}
            </dd>
          </div>
          <div>
            <dt>400 ms</dt>
            <dd>
              {t(
                '同组工具提示连续查看时免等待的时间窗口。',
                'Window for switching immediately between related hints.',
              )}
            </dd>
          </div>
          <div>
            <dt>700 / 900 ms</dt>
            <dd>
              {t(
                '交互浮卡和大型资源预览的首次悬停延迟。',
                'First hover for interactive cards and large asset previews.',
              )}
            </dd>
          </div>
          <div>
            <dt>Reduced motion</dt>
            <dd>
              {t(
                '减少动态效果时关闭位移和缩放，保留状态变化。',
                'Reduced motion skips travel and scale while preserving state feedback.',
              )}
            </dd>
          </div>
        </dl>
      </section>
    </article>
  )
}
