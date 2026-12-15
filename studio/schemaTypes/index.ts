import {fieldTypes} from './fields'
import {documentTypes} from './documents'
import {guestArea} from './guest'
import {news} from './news'

export const schemaTypes = [...fieldTypes, ...documentTypes, guestArea, news]

/**
 * Every type in documentTypes, and the guest area, exists exactly once (its id is the type name): pages and shared
 * parts. The news posts (type "news") are the one list of documents: editors create and delete them.
 */
export const SINGLETONS: ReadonlySet<string> = new Set([...documentTypes, guestArea].map((t) => t.name))
