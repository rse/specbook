/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import * as fs                                               from "node:fs"
import { parseDocument, isNode, LineCounter, type Document } from "yaml"
import * as v                                                from "valibot"
import { mergeWith, isPlainObject }                          from "es-toolkit"

import { Schema, diagramsOf, reservedAttributes,
    type SchemaObject, type SchemaProperty }                            from "./specbook-format-schema.js"
import { compileValueExpr, anchored, admitsReferences, type ValueExpr } from "./specbook-parse-value.js"
import { type Diagnostic }                                              from "./specbook-diagnostic.js"

/*  a path into the YAML document (object keys and sequence indexes)  */
type YamlPath = (string | number)[]

/*  determine line/column of a YAML document path via the node ranges
    of the parsed document, falling back to the closest ancestor node  */
export const lineColOfPath = (doc: Document, lines: LineCounter, path: YamlPath) => {
    for (let i = path.length; i >= 0; i--) {
        const node  = doc.getIn(path.slice(0, i), true)
        const start = isNode(node) ? node.range?.[0] : undefined
        if (start !== undefined) {
            const pos = lines.linePos(start)
            return { line: pos.line, column: pos.col }
        }
    }
    return { line: 1, column: 1 }
}

/*  the identity by which the elements of the lists of the configuration
    are matched on merging: the artifacts by their kind plus id or name
    and the nested objects by their kind alone (exactly like the sibling
    resolution), the properties by their name, the diagrams by their
    type, and the scalar entries by their value  */
const identityOf = (item: unknown, list?: string): string => {
    if (!isPlainObject(item))
        return String(item)
    const object = item as Record<string, unknown>
    if (list === "props")
        return String(object.name ?? "")
    else if (list === "diagram")
        return String(object.type ?? "graph")
    else if (list === "children")
        return String(object.kind ?? "")
    else
        return `${String(object.kind ?? "")}:${String(object.id ?? object.name ?? "")}`
}

/*  merge a source configuration (or a nested part of it) into a target
    one: the objects merge deeply, while the elements of the lists are
    matched by their identity, so a matching element is merged into its
    counterpart and an unmatched one is appended  */
const mergeConfig = (target: unknown, source: unknown, list?: string): unknown => {
    /*  an empty or comment-only YAML document carries no content at
        all, so it leaves the target intact instead of discarding it  */
    if (source === null || source === undefined)
        return target
    else if (Array.isArray(target) && Array.isArray(source)) {
        const items = target as unknown[]
        for (const item of source as unknown[]) {
            const ident = identityOf(item, list)
            const i     = items.findIndex((existing) => identityOf(existing, list) === ident)
            if (i < 0)
                items.push(item)
            else
                items[i] = mergeConfig(items[i], item, list)
        }
        return items
    }
    else if (isPlainObject(target) && isPlainObject(source))
        return mergeWith(target, source, (t: unknown, s: unknown, key: string) => {
            if (Array.isArray(t) && Array.isArray(s))
                return mergeConfig(t, s, key)

            /*  a single diagram and a list of diagrams merge as lists, and
                so do two single diagrams of different types  */
            if (key === "diagram" && t !== undefined && t !== null && s !== undefined && s !== null
                && (Array.isArray(t) || Array.isArray(s) || identityOf(t, key) !== identityOf(s, key)))
                return mergeConfig(Array.isArray(t) ? t : [ t ], Array.isArray(s) ? s : [ s ], key)
            return undefined
        })
    else
        return source
}

/*  deep copy a converted YAML document, as the conversion resolves all
    aliases of an anchor onto one shared object, which the in-place
    merge otherwise would alter through every alias at once  */
const unshared = (value: unknown): unknown => {
    if (Array.isArray(value))
        return (value as unknown[]).map((item) => unshared(item))
    else if (isPlainObject(value))
        return Object.fromEntries(Object.entries(value).map(([ key, val ]) => [ key, unshared(val) ]))
    else
        return value
}

/*  a parsed configuration file: its document (with the line positions
    for the diagnostics) and its raw content for the path translation  */
type ConfigDoc = { file: string, doc: Document, lines: LineCounter, raw: unknown }

/*  an artifact several configuration files define (and hence merge),
    labeled by its kind plus id (or name)  */
export interface ConfigOverlap { artifact: string, files: string[] }

/*  the configuration files contributing every node of the merged
    configuration, keyed by "originKey"  */
export type ConfigOrigins = Map<string, string[]>

/*  the key of a node of the merged configuration in its origins: the
    identities of the object kinds along its path (the artifact first),
    plus the identity of a property of the last one  */
export const originKey = (chain: SchemaObject[], prop?: SchemaProperty): string =>
    chain.map((object, i) => identityOf(object, i > 0 ? "children" : undefined)).join("/") +
        (prop !== undefined ? `#${identityOf(prop, "props")}` : "")

/*  determine the configuration files contributing every object kind
    and property, by walking the raw documents along the very identities
    the merge matches the list elements with  */
const originsOf = (docs: ConfigDoc[]): ConfigOrigins => {
    const origins = new Map<string, string[]>()
    const add = (key: string, file: string) => {
        const files = origins.get(key) ?? []
        if (!files.includes(file))
            files.push(file)
        origins.set(key, files)
    }
    const walk = (items: unknown, prefix: string, depth: number, file: string) => {
        if (!Array.isArray(items))
            return
        for (const item of items as unknown[]) {
            if (!isPlainObject(item))
                continue
            const object = item as Record<string, unknown>
            const key    = (prefix !== "" ? `${prefix}/` : "") + identityOf(item, depth > 1 ? "children" : undefined)
            add(key, file)
            if (Array.isArray(object.props))
                for (const prop of object.props as unknown[])
                    if (isPlainObject(prop))
                        add(`${key}#${identityOf(prop, "props")}`, file)
            walk(object.children, key, depth + 1, file)
        }
    }
    for (const { file, raw } of docs)
        walk(raw, "", 1, file)
    return origins
}

/*  determine the artifacts several configuration files define  */
const overlapsOf = (docs: ConfigDoc[]): ConfigOverlap[] => {
    const defined = new Map<string, ConfigOverlap>()
    for (const { file, raw } of docs)
        if (Array.isArray(raw))
            for (const item of raw as unknown[]) {
                if (!isPlainObject(item))
                    continue
                const object  = item as Record<string, unknown>
                const kind    = String(object.kind ?? "")
                const label   = object.id !== undefined ? `${kind} (${String(object.id)})` : `${kind}: ${String(object.name ?? "")}`
                const ident   = identityOf(item)
                const overlap = defined.get(ident) ?? { artifact: label, files: [] }
                if (!overlap.files.includes(file))
                    overlap.files.push(file)
                defined.set(ident, overlap)
            }
    return Array.from(defined.values()).filter((overlap) => overlap.files.length > 1)
}

/*  determine file and line/column of a path into the merged
    configuration by translating the path into every document (from the
    last to the first one, as a later document overrides an earlier one),
    where a list index is translated through the identity of the merged
    element, and by taking the deepest reaching translation, whose path
    is returned, too (or the original one if it does not reach fully)  */
const posOfMergedPath = (docs: ConfigDoc[], merged: unknown, path: YamlPath) => {
    const at = (value: unknown, key: string | number): unknown =>
        (value as Record<string | number, unknown> | null | undefined)?.[key]
    let best = { file: docs[docs.length - 1].file, line: 1, column: 1, path, depth: -1 }
    for (const { file, doc, lines, raw } of docs.toReversed()) {
        const translated: YamlPath = []
        let node = merged
        let own  = raw
        let list: string | undefined
        for (const segment of path) {
            let key: string | number = segment
            if (typeof segment === "number" && Array.isArray(own)) {
                const ident = identityOf(at(node, segment), list)
                key = own.findIndex((item: unknown) => identityOf(item, list) === ident)
            }
            const reaches = typeof key === "number" ?
                Array.isArray(own) && key >= 0 :
                isPlainObject(own) && key in own
            if (!reaches)
                break
            translated.push(key)
            node = at(node, segment)
            own  = at(own, key)
            if (typeof segment === "string")
                list = segment
        }
        if (translated.length > best.depth)
            best = { file, ...lineColOfPath(doc, lines, translated), path: translated, depth: translated.length }
    }
    return { file: best.file, line: best.line, column: best.column,
        path: best.depth === path.length ? best.path : path }
}

/*  the sink of the constraint diagnostics, positioned by a path into
    the merged configuration  */
type Diagnose = (path: YamlPath, message: string) => void

/*  check the properties of an object: the value expressions have to be
    syntactically valid, the relation shape flags apply to
    reference-valued properties only, and the sibling marker flags
    optionally carry a regexp or enum expression  */
const checkProperties = (props: SchemaProperty[], at: YamlPath, diagnose: Diagnose) => {
    for (const [ j, prop ] of props.entries()) {
        /*  the sibling marker flags optionally carry a regexp or
            enum expression selecting the values they apply to  */
        for (const flag of [ "unique", "present" ] as const) {
            const marker = prop[flag]
            if (typeof marker !== "string")
                continue
            let kind: ValueExpr["kind"] | undefined
            try {
                kind = compileValueExpr(marker).kind
            }
            catch (err) {
                diagnose([ ...at, "props", j, flag ],
                    `invalid "${flag}" expression "${marker}": ` +
                        (err instanceof Error ? err.message : String(err)))
            }
            if (kind !== undefined && kind !== "regex" && kind !== "enum")
                diagnose([ ...at, "props", j, flag ],
                    `"${flag}" expression "${marker}" is neither a regexp nor an enum`)
        }

        /*  the relation shape flags apply to reference-valued
            properties only (an invalid expression is reported on
            its own, without a cascading flag diagnostic)  */
        let expr: ValueExpr | undefined
        if (prop.value !== undefined) {
            try {
                expr = compileValueExpr(prop.value)
            }
            catch (err) {
                diagnose([ ...at, "props", j, "value" ],
                    `invalid value expression "${prop.value}": ` +
                        (err instanceof Error ? err.message : String(err)))
                continue
            }
        }
        for (const flag of [ "local", "symmetric", "acyclic" ] as const)
            if (prop[flag] === true && (expr === undefined || !admitsReferences(expr)))
                diagnose([ ...at, "props", j, flag ],
                    `"${flag}" flag requires a reference-valued property`)
    }
}

/*  check the automaton of an object (if any): it names the child kinds
    acting as nodes and edges, the reference-valued edge properties
    referencing the source and target nodes, and the node properties
    flagging the initial and final nodes  */
const checkAutomaton = (object: SchemaObject, at: YamlPath, diagnose: Diagnose) => {
    if (object.automaton === undefined)
        return
    const automaton = object.automaton
    const childOf   = (kind: string) => (object.children ?? []).find((c) => c.kind === kind)
    const propOf    = (child: SchemaObject | undefined, name: string) =>
        (child?.props ?? []).find((p) => p.name === name)
    /*  an invalid value expression is reported on its own (see
        "checkProperties"), so it must not cascade into a shape diagnostic  */
    const isReference = (prop: SchemaProperty): boolean | undefined => {
        try {
            return prop.value !== undefined && admitsReferences(compileValueExpr(prop.value))
        }
        catch {
            return undefined
        }
    }
    const nodes = childOf(automaton.nodes)
    const edges = childOf(automaton.edges)
    for (const [ field, child ] of [ [ "nodes", nodes ], [ "edges", edges ] ] as const)
        if (child === undefined)
            diagnose([ ...at, "automaton", field ],
                `"automaton" ${field} kind "${automaton[field]}" is not a child object kind`)
    for (const field of [ "source", "target" ] as const) {
        const prop = propOf(edges, automaton[field])
        if (edges !== undefined && prop === undefined)
            diagnose([ ...at, "automaton", field ],
                `"automaton" ${field} property "${automaton[field]}" is not a property of "${automaton.edges}"`)
        else if (prop !== undefined && isReference(prop) === false)
            diagnose([ ...at, "automaton", field ],
                `"automaton" ${field} property "${automaton[field]}" is not reference-valued`)
    }
    for (const field of [ "initial", "final" ] as const)
        if (nodes !== undefined && propOf(nodes, automaton[field]) === undefined)
            diagnose([ ...at, "automaton", field ],
                `"automaton" ${field} property "${automaton[field]}" is not a property of "${automaton.nodes}"`)
}

/*  check the diagrams of an object (if any): a displayed property must
    not be named like a node attribute Gradia consumes instead of
    displaying it (e.g. "mark" or "layer"), as it would silently alter
    the node instead of annotating it  */
const checkDiagrams = (object: SchemaObject, at: YamlPath, diagnose: Diagnose) => {
    for (const [ i, diagram ] of diagramsOf(object).entries()) {
        const base = Array.isArray(object.diagram) ? [ ...at, "diagram", i ] : [ ...at, "diagram" ]
        for (const [ j, key ] of (diagram.properties ?? []).entries())
            if ((reservedAttributes as readonly string[]).includes(key))
                diagnose([ ...base, "properties", j ],
                    `diagram property "${key}" collides with the reserved Gradia node attribute "${key}"`)
    }
}

/*  check the multiplicity of an object (if any): it names a property
    of the object kind and a valid regular expression  */
const checkMultiple = (object: SchemaObject, at: YamlPath, diagnose: Diagnose) => {
    const multiple = object.multiple
    if (multiple === undefined)
        return
    if (!(object.props ?? []).some((p) => p.name === multiple.property))
        diagnose([ ...at, "multiple", "property" ],
            `"multiple" property "${multiple.property}" is not a property of "${object.kind}"`)
    try {
        RegExp(multiple.pattern)
    }
    catch (err) {
        diagnose([ ...at, "multiple", "pattern" ],
            `invalid "multiple" pattern "${multiple.pattern}": ` +
                (err instanceof Error ? err.message : String(err)))
    }
}

/*  check the property-driven badge of an object (if any): it names a
    property of the object kind, and for an "enum" valued one each mapped
    value is a member of it (else the mapping would never apply)  */
const checkBadge = (object: SchemaObject, at: YamlPath, diagnose: Diagnose) => {
    const badge = object.badge
    if (badge === undefined || typeof badge === "string")
        return
    const prop = (object.props ?? []).find((p) => p.name === badge.property)
    if (prop === undefined) {
        diagnose([ ...at, "badge", "property" ],
            `"badge" property "${badge.property}" is not a property of "${object.kind}"`)
        return
    }
    let expr: ValueExpr | undefined
    try {
        expr = prop.value !== undefined ? compileValueExpr(prop.value) : undefined
    }
    catch {
        /*  an invalid value expression is reported on its own  */
    }
    if (expr?.kind === "enum")
        for (const value of Object.keys(badge.map))
            if (!expr.members.includes(value))
                diagnose([ ...at, "badge", "map", value ],
                    `"badge" map value "${value}" is not a member of "${prop.value}"`)
}

/*  check the constraints of a structurally valid configuration which
    are beyond its schema: sibling objects have to stay distinctly
    resolvable, "file" fields are allowed on the first (artifact) level
    only and have to be relative paths below the base directory,
    property value and marker expressions have to be syntactically
    valid, "referenced" and "coverage" entries have to be reference
    expressions, an "automaton" has to name existing child kinds and
    properties, a "badge" has to name an existing property and its
    members, a "multiple" an existing property and a valid regular
    expression, a diagram must not display a property named like a
    reserved Gradia node attribute, and the names of non-artifact
    objects have to be valid patterns (as they are compiled into
    regular expressions)  */
const checkConstraints = (
    config:    Schema,
    posOfPath: (path: YamlPath) => { file: string, line: number, column: number }
): Diagnostic[] => {
    const diagnostics = new Array<Diagnostic>()
    const diagnose = (path: YamlPath, message: string) => {
        const { file, line, column } = posOfPath(path)
        diagnostics.push({ file, line, column, severity: "error", message })
    }
    const check = (objects: SchemaObject[], path: YamlPath, depth: number) => {
        /*  the sibling objects are resolved by kind and id on the first
            (artifact) level and by kind alone below it, so a sibling
            colliding on this key stays unreachable dead configuration  */
        const seen = new Set<string>()
        for (const [ i, object ] of objects.entries()) {
            const at    = [ ...path, i ]
            const ident = identityOf(object, depth > 1 ? "children" : undefined)
            if (seen.has(ident))
                diagnose([ ...at, "kind" ],
                    `object "${ident}" collides with a preceding sibling object (the later one is unreachable)`)
            else
                seen.add(ident)
            if (depth > 1 && object.file !== undefined)
                diagnose([ ...at, "file" ],
                    `"file" field is only allowed on the first (artifact) level (found on level ${depth})`)

            /*  an artifact file is placed below the base directory, so
                it must neither be absolute nor escape that directory  */
            if (depth === 1 && object.file !== undefined
                && ((/^(?:[/\\]|[A-Za-z]:)/).test(object.file) || (/(?:^|[/\\])\.\.(?:[/\\]|$)/).test(object.file)))
                diagnose([ ...at, "file" ],
                    `"file" field "${object.file}" is not a relative path below the base directory`)
            checkProperties(object.props ?? [], at, diagnose)
            checkAutomaton(object, at, diagnose)
            checkBadge(object, at, diagnose)
            checkMultiple(object, at, diagnose)
            checkDiagrams(object, at, diagnose)
            for (const field of [ "referenced", "coverage" ] as const)
                for (const [ j, entry ] of (object[field] ?? []).entries()) {
                    /*  a reference coverage entry has to be a single
                        (usually wildcard) reference expression  */
                    let expr: ValueExpr | undefined
                    try {
                        expr = compileValueExpr(entry)
                    }
                    catch (err) {
                        diagnose([ ...at, field, j ],
                            `invalid "${field}" entry "${entry}": ` +
                                (err instanceof Error ? err.message : String(err)))
                    }
                    if (expr !== undefined && expr.kind !== "reference")
                        diagnose([ ...at, field, j ],
                            `"${field}" entry "${entry}" is not a single "[[xxx]]" reference`)
                }
            if (depth > 1 && object.name !== undefined) {
                try {
                    anchored(object.name)
                }
                catch (err) {
                    diagnose([ ...at, "name" ],
                        `invalid name pattern "${object.name}": ` +
                            (err instanceof Error ? err.message : String(err)))
                }
            }
            if (object.children !== undefined)
                check(object.children, [ ...at, "children" ], depth + 1)
        }
    }
    check(config, [], 1)
    return diagnostics
}

/*  the statistics of a schema configuration: the number of specified
    object kinds (recursively) and of relationship kinds, i.e. the
    reference-valued properties (whose expressions are valid, as the
    configuration is validated before use)  */
export const configStatistics = (config: Schema): { objects: number, links: number } => {
    let objects = 0
    let links   = 0
    const walk = (object: SchemaObject) => {
        objects++
        for (const prop of object.props ?? [])
            if (prop.value !== undefined && admitsReferences(compileValueExpr(prop.value)))
                links++
        for (const child of object.children ?? [])
            walk(child)
    }
    for (const object of config)
        walk(object)
    return { objects, links }
}

/*  load and validate the YAML schema configuration, merged in order out
    of its files (the later ones into the earlier ones), where every file
    has to be readable and syntactically valid on its own, while the
    merged result alone is validated, and report the artifacts several
    files define plus the files contributing every node  */
export const loadConfig = (files: string[]): { config?: Schema, diagnostics: Diagnostic[],
    overlaps: ConfigOverlap[], origins: ConfigOrigins } => {
    if (files.length === 0)
        throw new Error("no configuration files given")
    const diagnostics = new Array<Diagnostic>()

    /*  read and syntactically parse every configuration file into its
        document, keeping the line positions for the diagnostics  */
    const docs = new Array<ConfigDoc>()
    for (const file of files) {
        let yaml: string
        try {
            yaml = fs.readFileSync(file, "utf8")
        }
        catch (err) {
            diagnostics.push({ file, line: 1, column: 1, severity: "error",
                message: "cannot read configuration file: " +
                    (err instanceof Error ? err.message : String(err)) })
            continue
        }
        const lines = new LineCounter()
        const doc   = parseDocument(yaml, { lineCounter: lines })

        /*  strip the position and the source snippet the YAML parser
            appends to its message, as the diagnostic carries the
            position itself  */
        for (const err of doc.errors)
            diagnostics.push({
                file,
                line:     err.linePos?.[0].line ?? 1,
                column:   err.linePos?.[0].col  ?? 1,
                severity: "error",
                message:  "invalid YAML syntax: " + err.message.replace(/ at line \d+, column \d+(?::\n[\s\S]*)?$/, "")
            })
        if (doc.errors.length > 0)
            continue

        /*  convert the document, which still fails on an unresolved or
            an excessively expanded alias  */
        try {
            docs.push({ file, doc, lines, raw: doc.toJS() })
        }
        catch (err) {
            diagnostics.push({ file, line: 1, column: 1, severity: "error",
                message: "invalid YAML content: " +
                    (err instanceof Error ? err.message : String(err)) })
        }
    }
    const overlaps = overlapsOf(docs)
    const origins  = originsOf(docs)
    if (diagnostics.length > 0)
        return { diagnostics, overlaps, origins }

    /*  merge the documents in order, out of unshared deep copies of
        the conversions, as the merge mutates its target while the raw
        ones have to stay intact for the path translation  */
    const merged = docs.map(({ raw }) => unshared(raw))
        .reduce((target, source) => mergeConfig(target, source))

    /*  semantically validate the merged result against the schema of the configuration  */
    const posOfPath = (path: YamlPath) => posOfMergedPath(docs, merged, path)
    const result    = v.safeParse(Schema, merged)
    if (!result.success) {
        for (const issue of result.issues) {
            /*  the path is rendered as it is in the positioned file  */
            const { file, line, column, path } =
                posOfPath((issue.path ?? []).map((item) => item.key as string | number))
            const where = path.length > 0 ? `${path.join(".")}: ` : ""
            diagnostics.push({ file, line, column, severity: "error",
                message: `invalid configuration: ${where}${issue.message}` })
        }
        return { diagnostics, overlaps, origins }
    }

    /*  check the constraints beyond the structural schema  */
    diagnostics.push(...checkConstraints(result.output, posOfPath))

    return { config: diagnostics.length === 0 ? result.output : undefined, diagnostics, overlaps, origins }
}
