// A news post's "Preview" tab (proposal 7.4.1, 10 Dec): the website's preview page (src/pages/[lang]/preview.astro) in
// the post's language, which shows the post as its page will look, unpublished changes included, as they are made.
// The post goes to the page in this browser only (src/scripts/preview.ts), each time it changes. Above it, the width
// to look at it in: a phone's, an iPad's or the desktop's; a page wider than the tab is shown smaller.
// The website's address: SANITY_STUDIO_SITE_URL (e.g. http://localhost:4321 for the site on this computer, npm run
// dev), else the website online.
import {useCallback, useEffect, useRef, useState} from 'react'
import {Box, Button, Card, Flex, Text} from '@sanity/ui'
import {DesktopIcon} from '@sanity/icons/Desktop'
import {MobileDeviceIcon} from '@sanity/icons/MobileDevice'
import {RefreshIcon} from '@sanity/icons/Refresh'
import {TabletDeviceIcon} from '@sanity/icons/TabletDevice'
import type {UserViewComponent} from 'sanity/structure'

const SITE = (import.meta.env.SANITY_STUDIO_SITE_URL || 'https://alyloutfy.github.io/PRS').replace(/\/+$/, '')
const ORIGIN = new URL(SITE).origin
const LANGUAGES = ['de', 'en', 'es']
const WIDTHS = [
  {id: 'phone', title: 'Phone', width: 390, icon: MobileDeviceIcon},
  {id: 'ipad', title: 'iPad', width: 834, icon: TabletDeviceIcon},
  {id: 'desktop', title: 'Desktop', width: 1440, icon: DesktopIcon},
] as const

export const NewsPreview: UserViewComponent = ({document}) => {
  const post = document.displayed
  const lang = typeof post.lang === 'string' && LANGUAGES.includes(post.lang) ? post.lang : 'en'
  const frame = useRef<HTMLIFrameElement>(null)
  const latest = useRef(post)
  const stage = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState({width: 0, height: 0})
  const [width, setWidth] = useState<number>(WIDTHS[2].width)
  const [loads, setLoads] = useState(0)

  // the post to the page (which takes it only from this Studio): as it changes, and whenever the page has loaded
  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage({type: 'prs-preview', post: latest.current}, ORIGIN)
  }, [])
  useEffect(() => {
    latest.current = post
    send()
  }, [post, send])
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === ORIGIN && e.source === frame.current?.contentWindow && e.data?.type === 'prs-preview-ready') send()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  useEffect(() => {
    const el = stage.current
    if (!el) return undefined
    const observer = new ResizeObserver(([entry]) => setRoom({width: entry.contentRect.width, height: entry.contentRect.height}))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scale = room.width ? Math.min(1, room.width / width) : 1
  return (
    <Flex direction="column" height="fill">
      <Card borderBottom padding={2}>
        <Flex align="center" gap={1}>
          {WIDTHS.map((w) => (
            <Button
              key={w.id}
              icon={w.icon}
              text={w.title}
              mode="bleed"
              fontSize={1}
              padding={2}
              selected={w.width === width}
              onClick={() => setWidth(w.width)}
            />
          ))}
          <Box flex={1} />
          {scale < 1 && (
            <Text size={1} muted>
              {Math.round(scale * 100)} %
            </Text>
          )}
          <Button icon={RefreshIcon} mode="bleed" padding={2} title="Load again" onClick={() => setLoads((n) => n + 1)} />
        </Flex>
      </Card>
      <Card ref={stage} flex={1} tone="transparent" overflow="hidden" style={{position: 'relative'}}>
        <iframe
          key={loads}
          ref={frame}
          src={`${SITE}/${lang}/preview/`}
          title="Preview of the post"
          style={{
            position: 'absolute',
            top: 0,
            left: Math.max(0, (room.width - width * scale) / 2),
            width,
            maxWidth: 'none',
            height: room.height / scale,
            border: 0,
            background: '#fff',
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
          }}
        />
      </Card>
    </Flex>
  )
}
