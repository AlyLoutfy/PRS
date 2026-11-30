import {fieldTypes} from './fields'
import {documentTypes} from './documents'

export const schemaTypes = [...fieldTypes, ...documentTypes]

/** Every document type exists exactly once (its id is the type name): pages and shared parts, no lists of documents. */
export const SINGLETONS: ReadonlySet<string> = new Set(documentTypes.map((t) => t.name))
