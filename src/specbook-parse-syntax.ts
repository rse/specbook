/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import * as fs   from "node:fs"
import * as path from "node:path"

import { marked, type Tokens } from "marked"

import { type SpecArtifact, type SpecObject, type SpecProperty, type SpecDescription }
    from "./specbook-format-spec.js"
import { type ParseContext, type SourceFile, becauseRegex, embeddingRegex,
    embeddingDataRegex, embeddingMimeType, embeddingFileType, embeddingVariants, embeddingFragment,
    markDark, pdfType, codeType, codeLanguage, fenceInfo }
    from "./specbook-parse-common.js"

/*  a grouping container context (e.g. "### STATE")  */
interface Group {
    parent: SpecObject
    kind:   string
}

/*  split a description text into statement and optional rationale, where
    the rationale ends with its paragraph and any blocks following it
    (further paragraphs, images, diagrams) form the elaboration  */
const splitDescription = (text: string): SpecDescription => {
    const m = text.match(becauseRegex)
    if (m === null || m.index === undefined)
        return { description: text }
    const rest = text.slice(m.index + m[0].length)
    const end  = rest.search(/\n[ \t]*\n/)
    if (end < 0)
        return { description: text.slice(0, m.index), rationale: rest }
    return {
        description: text.slice(0, m.index),
        rationale:   rest.slice(0, end),
        elaboration: rest.slice(end).trim()
    }
}

/*  strip the trailing explicit Wiki-style anchor ("{{xxx}}"), the
    primary marker ("(*)"), and/or the implicit parenthesized anchor
    token ("(xxx)") off a name, in any order  */
const parseMarkers = (raw: string) => {
    let text    = raw
    let anchor:   string | undefined
    let paren:    string | undefined
    let primary = false
    for (;;) {
        const am = text.match(/\{\{([^{}]+)\}\}\s*$/)
        if (am !== null && am.index !== undefined && anchor === undefined) {
            anchor = am[1].trim()
            text   = text.slice(0, am.index).trim()
            continue
        }
        const sm = text.match(/\(\*\)\s*$/)
        if (sm !== null && sm.index !== undefined) {
            primary = true
            text    = text.slice(0, sm.index).trim()
            continue
        }
        const pm = text.match(/\(([^()]+)\)\s*$/)
        if (pm !== null && pm.index !== undefined && paren === undefined) {
            paren = pm[1].trim()
            text  = text.slice(0, pm.index).trim()
            continue
        }
        break
    }
    return { text, anchor, paren, primary }
}

/*  parse a heading text of the form
    "<KIND>: <name> [(<token>)] [(*)] [{{<anchor>}}] [<a id="..."></a>]"  */
const parseHeadingText = (raw: string) => {
    let text = raw.trim()
    let id: string | undefined
    const am = text.match(/<a\s+id="([^"]+)"\s*>\s*<\/a>\s*$/)
    if (am !== null && am.index !== undefined) {
        id   = am[1]
        text = text.slice(0, am.index).trim()
    }

    /*  detect a malformed trailing anchor fragment, still salvaging its id  */
    let malformed: string | undefined
    const fm = text.match(/<a\b[^>]*>?\s*(?:<\/a>)?\s*$/)
    if (fm !== null && fm.index !== undefined) {
        malformed = fm[0].trim()
        id      ??= malformed.match(/id="([^"]+)"/)?.[1]
        text      = text.slice(0, fm.index).trim()
    }

    /*  detect the trailing markers (an HTML anchor id takes
        precedence over the explicit Wiki-style anchor)  */
    const markers = parseMarkers(text)
    const km      = markers.text.match(/^([^:]+):\s*(.*)$/)
    return {
        kind:    km !== null ? km[1].trim() : markers.text,
        name:    km !== null ? km[2].trim() : "",
        id:      id ?? markers.anchor,
        paren:   markers.paren,
        primary: markers.primary,
        malformed
    }
}

/*  derive a stable slug identifier from an object name  */
export const slugify = (text: string): string =>
    text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "")

/*  extract the plain text lines of a Markdown list item (excluding any
    nested lists), whose body is a "text" token in a tight list, but a
    "paragraph" token in a loose list (and never "item.text", as this
    still contains the source of the nested lists)  */
const itemLines = (item: Tokens.ListItem): string[] => {
    const text = item.tokens
        .filter((token) => token.type === "text" || token.type === "paragraph")
        .map((token) => (token as Tokens.Text | Tokens.Paragraph).text)
        .join("\n")
    return text.split("\n").map((line) => line.trim())
}

/*  a single parsed frontmatter timestamp key  */
interface FrontmatterKey {
    date:  Date | null
    line:  number
    value: string | null
}

/*  parse the optional Markdown frontmatter with Created/Modified timestamps  */
const parseFrontmatter = (text: string) => {
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
    const missing: FrontmatterKey = { date: null, line: 1, value: null }
    if (m === null)
        return { present: false, created: missing, modified: missing, body: text, offset: 0 }

    /*  grab a single timestamp key with its raw value and source line  */
    const grab = (key: string): FrontmatterKey => {
        const km = m[1].match(new RegExp(`^${key}:[ \\t]*(.+)$`, "m"))
        if (km === null || km.index === undefined)
            return missing
        const line  = 2 + (m[1].slice(0, km.index).match(/\n/g) ?? []).length
        const value = km[1].trim()
        const date  = new Date(value)
        return { date: Number.isNaN(date.getTime()) ? null : date, line, value }
    }
    return {
        present:  true,
        created:  grab("Created"),
        modified: grab("Modified"),
        body:     text.slice(m[0].length),
        offset:   (m[0].match(/\n/g) ?? []).length
    }
}

/*  recursively load the files embedded via "![alt](file)" into the
    description and the property values of an object (SVG as-is, the
    PNG/JPEG/WebP images, PDF documents, Mermaid/D2 diagram sources, and
    source code excerpts as base64 data: URLs), resolving the references
    relative to the source file and expanding a "{theme}" reference into
    its theme variants, which are loaded into consecutive embedding
    entries (an unreadable file leaves an empty entry, keeping the
    positions aligned), while a reference-style "![alt][label]" takes
    the image of its definition  */
const embed = (ctx: ParseContext, object: SpecObject, file: string, defs: Map<string, string>) => {
    const load = (target: { embedding?: string[] }, text: string, line: number) => {
        for (const m of text.matchAll(embeddingRegex)) {
            if (m[2] === undefined) {
                const label = m[3].trim().toLowerCase().replace(/\s+/g, " ")
                const image = defs.get(label)
                target.embedding ??= []
                target.embedding.push(image ?? "")
                if (image === undefined)
                    ctx.diagnose(file, line, `unresolvable image reference "${m[3].trim()}"`)
                continue
            }
            const reference = m[2].trim()
            const type      = embeddingMimeType(reference)
            if (type === undefined) {
                if (embeddingFileType(reference) !== undefined)
                    ctx.diagnose(file, line, `invalid fragment of embedding "${reference}"`)
                continue
            }
            for (const variant of embeddingVariants(reference)) {
                /*  the page a fragment of a document selects travels as a
                    parameter of its data: URL, while an image or document
                    gets marked with an explicit treatment on the dark theme
                    deviating from its default ("auto"), unless its "{theme}"
                    variants already serve the dark theme  */
                target.embedding ??= []
                const split  = embeddingFragment(variant, type) ?? { file: variant, params: {} }
                const image  = type.startsWith("image/") || type === pdfType
                const asset  = path.resolve(path.dirname(file), split.file)
                const params = Object.entries(split.params).filter(([ key ]) => key !== "dark")
                    .map(([ key, value ]) => `;${key}=${encodeURIComponent(value)}`).join("")
                ctx.assets.add(asset)
                if (type.startsWith(`${codeType};`)) {
                    /*  a source code file is embedded as the excerpt of its
                        lines, numbered from its first line, with the hunks
                        of its marked lines  */
                    try {
                        const lines = fs.readFileSync(asset, "utf8").replace(/\r?\n$/, "").split(/\r?\n/)
                        const range = split.params.lines ?? `1-${lines.length}`
                        const [ first, last = first ] = range.split("-").map(Number)
                        if (first > lines.length || last < first) {
                            target.embedding.push("")
                            ctx.diagnose(file, line, `empty line range "${range}" of embedding "${variant}"`)
                            continue
                        }
                        const mark = split.params.mark !== undefined ?
                            `;mark=${encodeURIComponent(split.params.mark)}` : ""
                        const code = lines.slice(first - 1, last).join("\n")
                        target.embedding.push(`data:${type};start=${first}${mark};base64,` +
                            Buffer.from(code, "utf8").toString("base64"))
                    }
                    catch (err) {
                        target.embedding.push("")
                        ctx.diagnose(file, line, `unreadable embedding file "${variant}": ` +
                            (err instanceof Error ? err.message : String(err)))
                    }
                    continue
                }
                try {
                    const data    = fs.readFileSync(asset)
                    const content = type === "image/svg+xml" ?
                        data.toString("utf8") : `data:${type}${params};base64,${data.toString("base64")}`
                    const dark    = split.params.dark
                    const mark    = image && !reference.includes("{theme}")
                        && (dark === "invert" || dark === "none") ? dark : undefined
                    target.embedding.push(mark !== undefined ? markDark(content, mark) : content)
                }
                catch (err) {
                    target.embedding.push("")
                    ctx.diagnose(file, line, `unreadable embedding file "${variant}": ` +
                        (err instanceof Error ? err.message : String(err)))
                }
            }
        }
    }
    const line = ctx.metaOf(object).line
    if (object.description !== undefined) {
        load(object.description, object.description.description, line)
        load(object.description, object.description.elaboration ?? "", line)

        /*  report the embeddings of the rationale, as only the statement
            and the elaboration carry embeddings  */
        for (const m of (object.description.rationale ?? "").matchAll(embeddingRegex))
            if (m[2] === undefined || embeddingFileType(m[2].trim()) !== undefined)
                ctx.diagnose(file, line, `embedding "${(m[2] ?? m[3]).trim()}" inside rationale ignored ` +
                    "(place it into a separate paragraph)", "warning")

        /*  validate the listing parameters of the fenced code blocks  */
        for (const text of [ object.description.description, object.description.elaboration ?? "" ])
            marked.walkTokens(marked.lexer(text), (token) => {
                const info = token.type === "code" ? fenceInfo((token as Tokens.Code).lang) : undefined
                if (info?.error !== undefined && codeLanguage(info.lang) !== undefined)
                    ctx.diagnose(file, line, info.error)
            })
    }
    for (const property of object.properties)
        load(property, property.value, ctx.propMeta.get(property)?.line ?? line)
    for (const child of object.children)
        embed(ctx, child, file, defs)
}

/*  parse an unordered list of key-values and/or concise-format objects  */
const parseList = (ctx: ParseContext, list: Tokens.List, object: SpecObject, file: string, line: number) => {
    for (const item of list.items) {
        const lines = itemLines(item)
        const first = lines[0]

        /*  a concise-format item carries a further segment on its first
            line, or ends it with the segment terminator (the case of an
            object without properties, whose description follows below)  */
        if (/^[^:;]+:\s+.+;.*$/.test(first))
            parseConcise(ctx, item, object, file, line)
        else {
            const km = first.match(/^([^:;]+):\s*(.*)$/)
            if (km !== null) {
                /*  a key/value property, whose value may continue
                    on the following lines of the item  */
                const value = [ km[2], ...lines.slice(1) ].join(" ").trim()
                const property: SpecProperty = { key: km[1].trim(), value }
                ctx.propMeta.set(property, { line })
                object.properties.push(property)
                const ignored = item.tokens.find((sub) =>
                    sub.type !== "text" && sub.type !== "paragraph" && sub.type !== "space")
                if (ignored !== undefined)
                    ctx.diagnose(file, line, `nested ${ignored.type} below property "${property.key}" ignored`)
            }
            else
                ctx.diagnose(file, line, `unrecognized list item "${first}"`)
        }
        line += (item.raw.match(/\n/g) ?? []).length
    }
}

/*  parse a grouped list of concise-format object items of the form
    "`<name>`; <key>: <value>; ...; <statement>, BECAUSE <rationale>.",
    whose kind is given by the enclosing grouping container heading  */
const parseGrouped = (ctx: ParseContext, list: Tokens.List, group: Group, file: string, line: number) => {
    for (const item of list.items) {
        parseConcise(ctx, item, group.parent, file, line, group.kind)
        line += (item.raw.match(/\n/g) ?? []).length
    }
}

/*  parse a concise-format object item of the form
    "<kind>: <name>; <key>: <value>; ...; <statement>, BECAUSE <rationale>.",
    which may continue on the following lines of the item; a grouped item
    omits the leading "<kind>: " and receives its kind from the group  */
const parseConcise = (ctx: ParseContext, item: Tokens.ListItem, parent: SpecObject,
    file: string, line: number, group?: string) => {
    const text     = itemLines(item).join(" ").trim()
    const segments = text.split(/\s*;\s*/).filter((segment) => segment !== "")
    const head     = segments.shift() ?? ""
    let   kind:  string
    let   name:  string
    if (group !== undefined) {
        const nm = head.match(/^`([^`]+)`\s*([^`]*)$|^([^`:]+)$/)
        if (nm === null) {
            ctx.diagnose(file, line, `unrecognized ${group} item "${text}"`)
            return
        }
        kind = group

        /*  a backquoted name keeps its trailing decorations outside the
            backquotes, so they are re-joined for the marker detection below  */
        name = (nm[1] !== undefined ? `${nm[1]} ${nm[2]}` : nm[3]).trim()
    }
    else {
        const km = head.match(/^([^:]+):\s*(.*)$/)
        if (km === null) {
            ctx.diagnose(file, line, `invalid concise object item "${text}"`)
            return
        }
        kind = km[1].trim()
        name = km[2].trim()
    }

    /*  detect the trailing markers of the name  */
    const { text: plain, anchor, paren, primary } = parseMarkers(name)
    name = plain

    /*  create the object with its markers, registering its source location  */
    const object: SpecObject = {
        kind,
        id:         anchor ?? slugify(name),
        name,
        properties: [],
        children:   []
    }
    if (anchor !== undefined)
        object.anchor = anchor
    if (paren !== undefined)
        object.paren = paren
    if (primary)
        object.primary = true
    ctx.objectMeta.set(object, { file, line })

    /*  split the remaining segments into properties (with a possibly
        empty value) and statements, where the last segment of a "."-
        terminated item is always a statement, as only this lets a
        "<key>: <value>"-shaped description round-trip on export  */
    const statements = new Array<string>()
    const last       = text.endsWith(".") ? segments.length - 1 : -1
    for (const [ i, segment ] of segments.entries()) {
        const km = segment.match(/^([^:;]+):(?:\s+(.+))?$/)
        if (km !== null && !becauseRegex.test(segment) && i !== last) {
            const property: SpecProperty = { key: km[1].trim(), value: (km[2] ?? "").trim() }
            ctx.propMeta.set(property, { line })
            object.properties.push(property)
        }
        else
            statements.push(segment)
    }
    if (statements.length > 0)
        object.description = splitDescription(statements.join("; ").replace(/\.\s*$/, ""))

    /*  recurse into nested concise-format child objects, tracking the
        source line of the nested list within the item (an ordered
        nested list or any other block content is not supported, so
        it is reported, not lost)  */
    let subLine = line
    for (const sub of item.tokens) {
        if (sub.type === "list" && !(sub as Tokens.List).ordered)
            parseList(ctx, sub as Tokens.List, object, file, subLine)
        else if (sub.type === "list")
            ctx.diagnose(file, subLine, `nested ordered list below ${kind} "${name}" ignored`)
        else if (sub.type !== "text" && sub.type !== "paragraph" && sub.type !== "space")
            ctx.diagnose(file, subLine, `nested ${sub.type} below ${kind} "${name}" ignored`)
        subLine += (sub.raw.match(/\n/g) ?? []).length
    }
    parent.children.push(object)
}

/*  the object nesting state tracked while walking the Markdown tokens  */
interface WalkState {
    artifacts: SpecArtifact[]
    stack:     SpecObject[]
    current:   SpecObject | null
    group:     Group | null
}

/*  parse a heading token into either a grouping container (e.g. "### STATE",
    collecting objects of its kind below the parent object) or a new object
    (an artifact on level 1, a child of the enclosing object below); a heading
    without a parent object detaches the current object, so the content below
    it is reported, too, instead of being absorbed by the previous object  */
const parseHeading = (ctx: ParseContext, token: Tokens.Heading, state: WalkState,
    stamps: Pick<SpecArtifact, "created" | "modified">, file: string, line: number) => {
    const { depth, text } = token
    const heading         = parseHeadingText(text)
    state.group = null
    if (heading.malformed !== undefined)
        ctx.diagnose(file, line, `malformed anchor "${heading.malformed}" in heading`)

    /*  a nested heading requires the enclosing object one level above  */
    const parent = depth > 1 ? state.stack[depth - 2] : undefined
    if (depth > 1 && parent === undefined) {
        ctx.diagnose(file, line, `heading level ${depth} without parent object`)
        state.current = null
        return
    }
    if (parent !== undefined && heading.name === "") {
        state.group        = { parent, kind: heading.kind }
        state.current      = parent
        state.stack.length = depth - 1
        return
    }

    /*  a level 1 object takes its parenthesized token as the id right
        away, as the artifact resolution of the semantic phase matches
        it against the configured id before any property could consume
        the token (a nested object receives it there, see "validate")  */
    const object: SpecObject = {
        kind:       heading.kind,
        id:         heading.id ?? (depth === 1 ? heading.paren : undefined) ?? slugify(heading.name),
        name:       heading.name,
        properties: [],
        children:   []
    }
    if (heading.id !== undefined)
        object.anchor = heading.id
    if (heading.paren !== undefined)
        object.paren = heading.paren
    if (heading.primary)
        object.primary = true
    ctx.objectMeta.set(object, { file, line })
    if (parent === undefined)
        state.artifacts.push({ ...stamps, objects: [ object ] })
    else
        parent.children.push(object)
    state.stack.length     = depth - 1
    state.stack[depth - 1] = object
    state.current          = object
}

/*  the block-level token types which carry content no description can
    hold, mapped onto their diagnostic name (the only other unhandled
    type is "space", which carries no content at all)  */
const unsupportedTokens: Record<string, string | undefined> = {
    table: "table",
    html:  "raw HTML",
    hr:    "horizontal rule",
    def:   "link definition"
}

/*  parse a single source file into its artifacts  */
export const parseFile = (ctx: ParseContext, source: SourceFile): SpecArtifact[] => {
    /*  strip a leading byte order mark, as it would hide the frontmatter  */
    const { present, created, modified, body, offset } = parseFrontmatter(source.text.replace(/^\uFEFF/, ""))
    if (!present)
        ctx.diagnose(source.file, 1, "missing frontmatter (\"Created:\"/\"Modified:\" block)")
    else
        for (const [ key, info ] of [ [ "Created", created ], [ "Modified", modified ] ] as const)
            if (info.date === null)
                ctx.diagnose(source.file, info.line, info.value === null ?
                    `missing "${key}:" frontmatter key` :
                    `invalid "${key}:" frontmatter timestamp "${info.value}"`)

    /*  the state tracked while walking the Markdown tokens  */
    const state: WalkState = { artifacts: [], stack: [], current: null, group: null }
    const stamps = {
        created:  created.date  ?? new Date(),
        modified: modified.date ?? new Date()
    }
    let   parts     = new Array<string>()
    let   partsLine = 1
    const defs      = new Map<string, string>()

    /*  collect a description part, remembering the line of the first one  */
    const collect = (raw: string, line: number) => {
        if (parts.length === 0)
            partsLine = line
        parts.push(raw.trim())
    }

    /*  flush the accumulated description parts into the current object
        (a grouping container re-targets the parent, whose description
        is already flushed, so further content is reported, not lost)  */
    const flush = () => {
        const current = state.current
        if (current !== null && parts.length > 0) {
            if (state.group !== null)
                ctx.diagnose(source.file, partsLine,
                    `content ignored below ${state.group.kind} container of ${current.kind} "${current.name}"`)
            else if (current.description === undefined)
                current.description = splitDescription(parts.join("\n\n").trim())
            else
                ctx.diagnose(source.file, partsLine,
                    `content ignored, as ${current.kind} "${current.name}" already carries a description`)
        }
        parts = []
    }

    /*  walk the top-level Markdown tokens, tracking source lines  */
    let line = offset + 1
    for (const token of marked.lexer(body)) {
        if (token.type === "heading") {
            flush()
            parseHeading(ctx, token as Tokens.Heading, state, stamps, source.file, line)
        }
        else if (token.type === "list") {
            const list = token as Tokens.List
            if (state.current === null)
                ctx.diagnose(source.file, line, "content outside of any object")
            else if (!list.ordered && state.group !== null)
                parseGrouped(ctx, list, state.group, source.file, line)
            else if (!list.ordered)
                parseList(ctx, list, state.current, source.file, line)
            else
                collect(token.raw, line)
        }
        else if (token.type === "paragraph" || token.type === "blockquote"
            || (token.type === "code" && (token as Tokens.Code).lang !== "gradia")) {
            /*  notice: a "gradia" code block is skipped entirely, as it is
                the derived diagram of the Markdown renderer and hence must
                not become authored content on a re-parse of exported files  */
            if (state.current === null)
                ctx.diagnose(source.file, line, "content outside of any object")
            else
                collect(token.raw, line)
        }
        else {
            /*  an image definition of the Markdown renderer is the one
                supported link definition (its SVG kept as-is again,
                unless marked with an explicit dark theme treatment)  */
            const def         = token.type === "def" ? token as Tokens.Def : undefined
            const m           = def?.href.match(embeddingDataRegex) ?? null
            const unsupported = unsupportedTokens[token.type]
            if (def !== undefined && m !== null)
                defs.set(def.tag, m[1] === "image/svg+xml" && m[2] === undefined ?
                    Buffer.from(m[3], "base64").toString("utf8") : def.href)
            else if (unsupported !== undefined)
                ctx.diagnose(source.file, line, `unsupported ${unsupported} content ignored`)
        }
        line += (token.raw.match(/\n/g) ?? []).length
    }
    flush()

    /*  load the embedded files of all fully parsed objects  */
    for (const artifact of state.artifacts)
        for (const object of artifact.objects)
            embed(ctx, object, source.file, defs)

    /*  report a source file carrying no artifact at all  */
    if (state.artifacts.length === 0)
        ctx.diagnose(source.file, 1, "no artifact (level 1 heading) found")
    return state.artifacts
}
