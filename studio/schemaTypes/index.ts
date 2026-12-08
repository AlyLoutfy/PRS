import {fieldTypes} from './fields'
import {documentTypes} from './documents'
import {news} from './news'

export const schemaTypes = [...fieldTypes, ...documentTypes, news]

/**
 * Every type in documentTypes exists exactly once (its id is the type name): pages and shared parts. The news
 * posts (type "news") are the one list of documents: editors create and delete them.
 */
export const SINGLETONS: ReadonlySet<string> = new Set(documentTypes.map((t) => t.name))
