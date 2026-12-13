// The site's texts are in German, English and Spanish: each text field holds the three (schemaTypes/fields.ts,
// localeString / localeText / localeBlock). So that a page's form does not list every text three times, the Studio
// shows one language at a time: the switch in the bar at the top of the page (German | English | Spanish | All)
// chooses which. Pictures, links, dates and the like are the same in every language and always show. "All" shows
// the three under each other, as before, e.g. to compare a translation. The choice is kept in this browser and
// applies to every page; the content itself is unchanged (the switch only changes what the form shows). Lists of
// items (pictures, cards, quotes, …) name each item in the chosen language too (localePreview, LocalePreview).
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react'
import {Box, Button, Flex, Text} from '@sanity/ui'
import {Menu, MenuButton, MenuItem} from '@sanity/ui/menu'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {TranslateIcon} from '@sanity/icons/Translate'
import {
  ObjectInputMember,
  type FormNodeValidation,
  type ObjectFieldProps,
  type ObjectInputProps,
  type ObjectSchemaType,
  type PreviewConfig,
  type PreviewProps,
  type PreviewValue,
  type RenderFieldCallback,
  type SchemaType,
} from 'sanity'

export const LANGUAGES = [
  {id: 'de', title: 'German', short: 'DE'},
  {id: 'en', title: 'English', short: 'EN'},
  {id: 'es', title: 'Spanish', short: 'ES'},
] as const

type Language = (typeof LANGUAGES)[number]['id']
type Choice = Language | 'all'
const CHOICES: readonly {id: Choice; title: string; short: string}[] = [
  ...LANGUAGES,
  {id: 'all', title: 'All', short: 'All'},
]
const isChoice = (v: unknown): v is Choice => CHOICES.some((c) => c.id === v)

/** the three text types of fields.ts */
export const LOCALE_TYPES: ReadonlySet<string> = new Set(['localeString', 'localeText', 'localeBlock'])

/** whether a text (or list) has content */
export const filled = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null

// The choice: one value for the whole Studio, kept in the browser's storage (German until one is chosen).
const KEY = 'prs-studio-language'
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
let current: Choice | undefined

function getChoice(): Choice {
  if (current === undefined) {
    try {
      const saved = window.localStorage.getItem(KEY)
      current = isChoice(saved) ? saved : 'de'
    } catch {
      current = 'de'
    }
  }
  return current
}

function setChoice(next: Choice) {
  current = next
  try {
    window.localStorage.setItem(KEY, next)
  } catch {
    // storage unavailable (e.g. a private window): the choice lasts until the Studio is reloaded
  }
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const useChoice = () => useSyncExternalStore(subscribe, getChoice, (): Choice => 'de')

// Whether a switch has shown in the bar since the Studio opened. The forms follow the choice only then: the place in
// the bar is an API Sanity still marks as unstable, and the deployed Studio updates itself, so should an update ever
// drop it, the forms show all three languages, as before, rather than one with no way to change it.
let switchShown = false

/** the language the forms show */
const getFormChoice = (): Choice => (switchShown ? getChoice() : 'all')
const useFormChoice = () => useSyncExternalStore(subscribe, getFormChoice, (): Choice => 'all')

// A list item's preview (its line in the list, and its name above it when opened) in each language: the preview
// carries all three under this key, and LocalePreview shows the chosen one.
const EACH_LANGUAGE = 'eachLanguage'
type EachLanguage = Record<Language, PreviewValue>
/** the selected values, typed as Sanity's own PreviewConfig types them */
type Selected<S> = Record<keyof S, any>

/** a rich text as plain text, as Sanity's own previews show it */
const plain = (v: unknown) =>
  Array.isArray(v) && v.every((b) => b?._type === 'block')
    ? v.map((b) => (b.children ?? []).map((c: {text?: string}) => c.text ?? '').join('')).join(' ')
    : v

/**
 * A preview whose texts follow the language chosen in the bar. `select` names the German texts as usual (paths
 * ending in "de", e.g. "title.de"); their English and Spanish are selected with them, and the preview is prepared
 * once per language, with the German where one is empty (as on the site).
 */
export function localePreview<S extends Record<string, string>>({
  select,
  prepare = (value) => value as PreviewValue,
}: {
  select: S
  prepare?: (value: Selected<S>) => PreviewValue
}): PreviewConfig {
  const texts = Object.keys(select).filter((key) => /(^|\.)de$/.test(select[key]))
  const selectAll: Record<string, string> = {...select}
  for (const key of texts) for (const {id} of LANGUAGES) selectAll[`${key}:${id}`] = select[key].replace(/de$/, id)
  return {
    select: selectAll,
    prepare: (value) => {
      const prepared = (language: Language) => {
        const values = Object.fromEntries(
          Object.keys(select).map((key) => {
            const text = texts.includes(key) ? value[`${key}:${language}`] : undefined
            return [key, plain(filled(text) ? text : value[key])]
          }),
        )
        return prepare(values as Selected<S>)
      }
      const each = Object.fromEntries(LANGUAGES.map(({id}) => [id, prepared(id)])) as EachLanguage
      const choice = getFormChoice()
      // the item's name where Sanity uses it directly (above an opened item): the language chosen when it was prepared
      return Object.assign({...each[choice === 'all' ? 'de' : choice]}, {[EACH_LANGUAGE]: each})
    },
  }
}

/** a preview in the forms (registered in sanity.config.ts): one made by localePreview shows the chosen language */
export function LocalePreview(props: PreviewProps) {
  const choice = useFormChoice()
  const {[EACH_LANGUAGE]: each, ...rest} = props as PreviewProps & {[EACH_LANGUAGE]?: EachLanguage}
  if (!each) return props.renderDefault(props)
  const {title, subtitle, description} = each[choice === 'all' ? 'de' : choice]
  return props.renderDefault({...rest, title, subtitle, description})
}

/** whether a type is one of the text types, or contains one (in its fields, nested objects or lists) */
const isLocale = (type: SchemaType | undefined): boolean => {
  for (let t = type; t; t = t.type) if (LOCALE_TYPES.has(t.name)) return true
  return false
}
const containsCache = new WeakMap<SchemaType, boolean>()
function containsLocale(type: SchemaType | undefined, seen = new Set<SchemaType>()): boolean {
  if (!type || seen.has(type)) return false
  const cached = containsCache.get(type)
  if (cached !== undefined) return cached
  seen.add(type)
  const found =
    isLocale(type) ||
    ('fields' in type && Array.isArray(type.fields) && type.fields.some((f) => containsLocale(f.type, seen))) ||
    ('of' in type && Array.isArray(type.of) && type.of.some((t) => containsLocale(t, seen)))
  containsCache.set(type, found)
  return found
}

/**
 * The switch in the bar at the top of a page (next to the menu "…"), for pages with texts in the three languages:
 * from 600 px wide the four buttons; on phones, where the bar is narrow, one button ("EN") that opens them as a menu.
 * Registered in sanity.config.ts (document.unstable_languageFilter: the place Sanity reserves for this).
 */
export function LanguageSwitch({schemaType}: {schemaType: ObjectSchemaType}) {
  const choice = useChoice()
  const id = useId()
  const hasTexts = containsLocale(schemaType)
  useLayoutEffect(() => {
    if (hasTexts && !switchShown) {
      switchShown = true
      notify()
    }
  }, [hasTexts])
  if (!hasTexts) return null
  const chosen = CHOICES.find((c) => c.id === choice) ?? CHOICES[0]
  return (
    <>
      <Box display={['none', 'none', 'block']}>
        <Flex align="center" gap={1} role="group" aria-label="Language shown in the form">
          <Box paddingX={1} aria-hidden="true" style={{opacity: 0.6}}>
            <Text size={1}>
              <TranslateIcon />
            </Text>
          </Box>
          {CHOICES.map((c) => (
            <Button
              key={c.id}
              mode="bleed"
              fontSize={1}
              padding={2}
              text={c.title}
              selected={choice === c.id}
              aria-pressed={choice === c.id}
              onClick={() => setChoice(c.id)}
            />
          ))}
        </Flex>
      </Box>
      <Box display={['block', 'block', 'none']}>
        <MenuButton
          id={`language-${id}`}
          button={
            <Button
              mode="bleed"
              fontSize={1}
              padding={2}
              icon={TranslateIcon}
              text={chosen.short}
              aria-label={`Language shown in the form: ${chosen.title}`}
            />
          }
          menu={
            <Menu>
              {CHOICES.map((c) => (
                <MenuItem
                  key={c.id}
                  text={c.title}
                  iconRight={choice === c.id ? CheckmarkIcon : undefined}
                  pressed={choice === c.id}
                  onClick={() => setChoice(c.id)}
                />
              ))}
            </Menu>
          }
          popover={{portal: true, placement: 'bottom-end'}}
        />
      </Box>
    </>
  )
}

/** what a text field hands to its boxes when one language is chosen: its title, description and messages */
interface FieldInfo {
  id: string
  title: string | undefined
  description: string | undefined
  validation: FormNodeValidation[]
}
const FieldInfoContext = createContext<FieldInfo | null>(null)

/**
 * A text field (the three languages). With "All": as Sanity shows it, the field's title, then the three boxes, each
 * with its language. With one language: that language's box only, shown as a plain field with the text field's
 * title, description and messages (LocaleInput).
 */
export function LocaleField(props: ObjectFieldProps) {
  const choice = useFormChoice()
  const {inputId, title, description, validation} = props
  const info = useMemo(() => ({id: inputId, title, description, validation}), [inputId, title, description, validation])
  if (choice === 'all') return props.renderDefault(props)
  return <FieldInfoContext.Provider value={info}>{props.children}</FieldInfoContext.Provider>
}

/** the boxes of a text field: with one language chosen, that language's box, titled as the text field */
export function LocaleInput(props: ObjectInputProps) {
  const choice = useFormChoice()
  const info = useContext(FieldInfoContext)
  const field = info?.id === props.id ? info : null
  const {renderField, path} = props
  const asTextField: RenderFieldCallback = useCallback(
    (member) =>
      renderField(
        field && member.name === choice && member.path.length === path.length + 1
          ? {
              ...member,
              title: field.title,
              description: field.description,
              validation: [...field.validation, ...member.validation],
            }
          : member,
      ),
    [renderField, field, choice, path.length],
  )
  const member = choice === 'all' ? undefined : props.members.find((m) => m.kind === 'field' && m.name === choice)
  if (!member) return props.renderDefault(props)
  return (
    <ObjectInputMember
      member={member}
      renderAnnotation={props.renderAnnotation}
      renderBlock={props.renderBlock}
      renderInlineBlock={props.renderInlineBlock}
      renderField={field ? asTextField : renderField}
      renderInput={props.renderInput}
      renderItem={props.renderItem}
      renderPreview={props.renderPreview}
    />
  )
}
