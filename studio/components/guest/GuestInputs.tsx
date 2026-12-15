// The Studio's "Guest area" (schemaTypes/guest.ts): the password and the course materials of the website's guest area
// (the person icon in the bar). The password is set, changed or started again here (GuestLockInput); it is stored
// nowhere, only a lock that it opens. A material's file is sealed here, in the browser, before it is uploaded
// (GuestFileInput), so Sanity holds it only sealed, and the website hands it out only to visitors who type the
// password (crypto.ts; the website: src/lib/guest-crypto.ts).
import {useRef, useState, type FormEvent} from 'react'
import {Box, Button, Card, Flex, Spinner, Stack, Text, TextInput} from '@sanity/ui'
import {LockIcon} from '@sanity/icons/Lock'
import {UploadIcon} from '@sanity/icons/Upload'
import {TrashIcon} from '@sanity/icons/Trash'
import {DocumentIcon} from '@sanity/icons/Document'
import {set, unset, useClient, useFormValue, type ObjectInputProps} from 'sanity'
import {changePassword, makeLock, MIN_LENGTH, sealFile, type GuestLock, type SealedFile} from './crypto'

const hasLock = (v: unknown): v is GuestLock => !!v && typeof v === 'object' && !!(v as GuestLock).id && !!(v as GuestLock).publicKey
const dateOf = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', {day: '2-digit', month: 'long', year: 'numeric'}) : ''
const megabytes = (n: number) => `${Math.max(n / 1e6, 0.1).toLocaleString('en-GB', {maximumFractionDigits: 1})} MB`

function Field(props: {label: string; value: string; onChange: (v: string) => void; autoComplete: string; disabled?: boolean}) {
  return (
    <Stack gap={2}>
      <Text size={1} weight="medium">
        {props.label}
      </Text>
      <TextInput
        type="password"
        value={props.value}
        autoComplete={props.autoComplete}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.currentTarget.value)}
      />
    </Stack>
  )
}

/** the lock: set a password, change it, or start again with a new one */
export function GuestLockInput(props: ObjectInputProps) {
  const lock = hasLock(props.value) ? props.value : undefined
  const [mode, setMode] = useState<'change' | 'again' | undefined>()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const disabled = busy || !!props.readOnly

  const reset = (message = '') => {
    setMode(undefined)
    setCurrent('')
    setNext('')
    setRepeat('')
    setError('')
    setDone(message)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setDone('')
    if (next.length < MIN_LENGTH) return setError(`Please choose a password of at least ${MIN_LENGTH} characters.`)
    if (next !== repeat) return setError('The two new passwords are not the same.')
    setBusy(true)
    try {
      if (lock && mode === 'change') {
        const changed = await changePassword(lock, current, next)
        if (!changed) return setError('The current password is not correct.')
        props.onChange(set(changed))
        reset('The password is changed. Publish to put it on the website; the old one then no longer opens the guest area.')
      } else {
        props.onChange(set(await makeLock(next)))
        reset(
          lock
            ? 'The guest area has a new password. Upload the course materials again, then publish.'
            : 'The password is set. Add the course materials below, then publish.',
        )
      }
    } catch (err) {
      setError(`That did not work: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const form = (button: string, withCurrent: boolean) => (
    <form onSubmit={submit}>
      <Stack gap={4}>
        {withCurrent && <Field label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" disabled={disabled} />}
        <Field label="New password" value={next} onChange={setNext} autoComplete="new-password" disabled={disabled} />
        <Field label="New password again" value={repeat} onChange={setRepeat} autoComplete="new-password" disabled={disabled} />
        {error && (
          <Card tone="critical" padding={3} radius={2} border>
            <Text size={1}>{error}</Text>
          </Card>
        )}
        <Flex gap={2} align="center">
          <Button type="submit" text={button} tone="primary" icon={LockIcon} disabled={disabled} />
          {lock && <Button mode="ghost" text="Cancel" disabled={busy} onClick={() => reset()} />}
          {busy && <Spinner muted />}
        </Flex>
      </Stack>
    </form>
  )

  return (
    <Stack gap={4}>
      {done && (
        <Card tone="positive" padding={3} radius={2} border>
          <Text size={1}>{done}</Text>
        </Card>
      )}
      {!lock ? (
        <Card padding={4} radius={2} border tone="caution">
          <Stack gap={4}>
            <Text size={1}>
              No password yet: until one is set, the guest area does not open. Choose one of at least {MIN_LENGTH} characters, for
              example a few words with a number. It is stored nowhere, so keep it safe; course participants need it to open the
              guest area.
            </Text>
            {form('Set the password', false)}
          </Stack>
        </Card>
      ) : (
        <Card padding={4} radius={2} border>
          <Stack gap={4}>
            <Text size={1}>
              A password is set{lock.setAt ? ` (${dateOf(lock.setAt)})` : ''}. It is stored nowhere: course participants need it
              to open the guest area.
            </Text>
            {mode === 'change' && form('Change the password', true)}
            {mode === 'again' && (
              <Stack gap={4}>
                <Card tone="critical" padding={3} radius={2} border>
                  <Text size={1}>
                    For a forgotten password: a new password with a new lock. The course materials uploaded so far no longer
                    open and leave the website, until they are uploaded again.
                  </Text>
                </Card>
                {form('Start again with this password', false)}
              </Stack>
            )}
            {!mode && (
              <Flex gap={2} wrap="wrap">
                <Button mode="ghost" text="Change the password" disabled={disabled} onClick={() => {
                    reset()
                    setMode('change')
                  }} />
                <Button mode="ghost" tone="critical" text="Forgot it? Start again" disabled={disabled} onClick={() => {
                    reset()
                    setMode('again')
                  }} />
              </Flex>
            )}
          </Stack>
        </Card>
      )}
    </Stack>
  )
}

type FileValue = Partial<SealedFile> & {asset?: {_ref?: string}}

/** a course material's file: sealed here, then uploaded */
export function GuestFileInput(props: ObjectInputProps) {
  const value = props.value as FileValue | undefined
  const lockValue = useFormValue(['lock'])
  const lock = hasLock(lockValue) ? lockValue : undefined
  const client = useClient({apiVersion: '2025-02-19'})
  const picker = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const disabled = busy || !!props.readOnly || !lock

  async function upload(file: File | undefined) {
    if (!file || !lock) return
    setBusy(true)
    setError('')
    try {
      const {sealed, meta} = await sealFile(lock, file)
      const asset = await client.assets.upload('file', new Blob([sealed], {type: 'application/octet-stream'}), {
        filename: 'guest-material.bin',
        contentType: 'application/octet-stream',
      })
      props.onChange(set({_type: 'file', asset: {_type: 'reference', _ref: asset._id}, ...meta}))
    } catch (err) {
      setError(`The upload did not work: ${(err as Error).message}`)
    } finally {
      setBusy(false)
      if (picker.current) picker.current.value = ''
    }
  }

  const stale = !!value?.asset && !!lock && value.lock !== lock.id
  return (
    <Stack gap={3}>
      {!lock && (
        <Card tone="caution" padding={3} radius={2} border>
          <Text size={1}>Set the password first (above): files are sealed with it before they are uploaded.</Text>
        </Card>
      )}
      {value?.asset && (
        <Card padding={3} radius={2} border tone={stale ? 'critical' : 'default'}>
          <Flex gap={3} align="center">
            <Text size={2}>
              <DocumentIcon />
            </Text>
            <Stack gap={2} flex={1}>
              <Text size={1} weight="medium" textOverflow="ellipsis">
                {value.name || 'File'}
              </Text>
              <Text size={1} muted>
                {stale
                  ? 'Uploaded under an earlier password: not on the website until it is uploaded again.'
                  : `${value.size ? megabytes(value.size) : ''} · sealed, opens with the password`}
              </Text>
            </Stack>
          </Flex>
        </Card>
      )}
      {error && (
        <Card tone="critical" padding={3} radius={2} border>
          <Text size={1}>{error}</Text>
        </Card>
      )}
      <Flex gap={2} align="center">
        <Button
          mode="ghost"
          icon={UploadIcon}
          text={value?.asset ? 'Replace the file' : 'Upload a file'}
          disabled={disabled}
          onClick={() => picker.current?.click()}
        />
        {value?.asset && <Button mode="ghost" tone="critical" icon={TrashIcon} text="Remove" disabled={busy || !!props.readOnly} onClick={() => props.onChange(unset())} />}
        {busy && (
          <Flex gap={2} align="center">
            <Spinner muted />
            <Text size={1} muted>
              Sealing and uploading …
            </Text>
          </Flex>
        )}
      </Flex>
      <Box hidden>
        <input ref={picker} type="file" onChange={(e) => upload(e.currentTarget.files?.[0])} />
      </Box>
    </Stack>
  )
}
