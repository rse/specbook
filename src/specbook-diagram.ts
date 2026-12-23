/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import { Gradia }
    from "@rse/gradia"

import type { Spec, SpecObject, SpecProperty }
    from "./specbook-format-spec.js"
import { diagramsOf, type Schema, type SchemaObject, type SchemaAutomaton, type SchemaDiagram,
    type SchemaDiagramCenterEdges, type SchemaDiagramNest, type BadgeIcon }
    from "./specbook-format-schema.js"
import { referenceRegex, buildLinkIndex, resolveUnique, resolveSet, anchorPaths,
    chainOf, expandReferences, plainText, referenceText, type LinkIndex }
    from "./specbook-link.js"
import type { ParseContext }
    from "./specbook-parse-common.js"
import { collectSchemas, collectParenProps }
    from "./specbook-parse-semantic.js"
import { referencedCoverage, specCoverage }
    from "./specbook-coverage.js"
import type { OmitAspect }
    from "./specbook-export-common.js"
import { literal, type Verbose }
    from "./specbook-verbose.js"

/*  the single Wiki-style reference match (the non-global sibling of
    the imported, global "referenceRegex")  */
const referenceOnce = new RegExp(referenceRegex.source)

/*  a single invalid diagram situation: the reason plus the optionally
    offending object, to whose location the diagnostic is attributed  */
export interface DiagramError {
    reason:  string
    object?: SpecObject
}

/*  the result of a single Gradia spec derivation of an object: its
    diagram type and either the spec text with the Gradia rendering
    options (which a rendering has to receive explicitly, as Gradia drops
    the trust-sensitive font options from the "#config" directives) and,
    for a "hub" diagram, its number of occupied columns (the center plus
    the non-empty input and output columns of the three-column layout),
    or the reasons for omitting the diagram (none for a silently omitted
    empty or collapsed one)  */
export interface DiagramResult {
    type:     DiagramType
    spec?:    string
    config?:  SchemaDiagram["config"]
    columns?: number
    errors:   DiagramError[]
}

/*  the Gradia rendering options preset for every diagram, which the
    "config" of a diagram configuration overrides: inside a document
    the diagrams are rendered compactly, as their defaults are
    dimensioned for a stand-alone canvas -- no canvas margin beyond the
    box strokes (the document spaces the diagram), the node boxes at
    their content height, tighter gaps between the stacked nodes and
    the tiles, a "hub" column of more than six nodes wrapped into
    two staggered sub-columns, and four tiles per "grid" row, as the
    square derivation of the column count otherwise leaves a third of
    the document width unused at the reduced coordinate scale. The node
    types and the edge labels are raised by about 20% over their Gradia
    defaults, as that very coordinate scale would otherwise shrink them
    below a comfortably readable size (the "--gradia-size-font-*" custom
    properties of the stylesheet mirror them for a display-time tweak).
    The parallel edges are spread further apart for the same reason, and
    the "graph" channels are practically uncapped, as a capped channel
    squeezes its many edges into an unreadable bundle  */
const diagramPresets: NonNullable<SchemaDiagram["config"]> = {
    "size-canvas-margin":      8,
    "size-node-height-scale":  2,
    "size-font-type":          19,
    "size-font-edge":          19,
    "size-font-arity":         19,
    "size-edge-track-gap":     20,
    "graph-channel-width-max": 1000,
    "hub-node-gap":            10,
    "hub-node-count-max":      6,
    "grid-gap-horizontal":     24,
    "grid-gap-vertical":       12,
    "grid-columns-min":        4
}

/*  the diagram shape, i.e., the "type" of a diagram configuration
    with its default applied  */
export type DiagramType = NonNullable<SchemaDiagram["type"]>

/*  render a text as a double-quoted Gradia string, with the
    backslashes and the double quotes escaped  */
const quoted = (text: string): string =>
    `"${text.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"`

/*  render a text as a Gradia atom: a bareword where possible
    (no whitespace, no special characters, no "--"), a quoted
    string otherwise  */
const atom = (text: string): string => {
    const plain = text.replace(/\s+/g, " ").trim()
    return /^[^\s[\]{}():,">#]+$/.test(plain) && !plain.includes("--") ? plain : quoted(plain)
}

/*  render a text as a Gradia edge name or edge arity token
    (each with its own, more lenient character set)  */
const nameToken = (text: string): string =>
    /^[^\s()"]+$/.test(text) ? text : quoted(text)
const arityToken = (text: string): string =>
    /^[^\s[\]"]+$/.test(text) ? text : quoted(text)

/*  render a value as a Gradia "#config" directive value: a bareword
    where possible, a quoted string otherwise (with the whitespace
    collapsed, as a directive is a single line)  */
const configValue = (value: string | number | boolean): string => {
    const text = String(value).replace(/\s+/g, " ").trim()
    return /^[^\s"]+$/.test(text) ? text : quoted(text)
}

/*  a derived diagram edge between two specification objects  */
interface DiagramEdge {
    source:    SpecObject
    target:    SpecObject
    name?:     string
    arity?:    string
    kind?:     MessageKind
    duration?: string
    time?:     string
    object?:   SpecObject
}

/*  the message kinds of a "sequence" diagram, and the (case-insensitive)
    values of an "edgeKind" property mapping onto them: the SpecBook
    vocabulary plus the Gradia one  */
type MessageKind = "sync" | "async" | "return" | "create" | "destroy"
const messageKinds: Record<string, MessageKind> = {
    call:    "sync",   sync:    "sync",
    signal:  "async",  async:   "async",
    return:  "return", create:  "create",
    destroy: "destroy"
}

/*  the synthetic properties supplied by the parenthesized name tokens
    consumed as property values, which the AST does not carry, as the
    tokens stay plain heading markers on export  */
type ParenProps = Map<SpecObject, SpecProperty>

/*  the derivation-wide context of the diagrams of a specification:
    the link index, the anchor paths, the index positions, the parent
    objects, and the object kinds of all objects, the synthetic
    properties, and the objects lacking the reference coverage their
    "referenced" kind demands or the "coverage" reports count  */
interface DiagramContext {
    index:      LinkIndex
    anchors:    Map<SpecObject, string>
    positions:  Map<SpecObject, number>
    parents:    Map<SpecObject, SpecObject | undefined>
    schemas:    Map<SpecObject, SchemaObject>
    parenProps: ParenProps
    uncovered:  { referenced: Set<SpecObject>, coverage: Set<SpecObject> }
}

/*  the properties of an object, the synthetic one included  */
const propsOf = (parenProps: ParenProps, object: SpecObject): SpecProperty[] => {
    const synthetic = parenProps.get(object)
    return synthetic !== undefined ? [ ...object.properties, synthetic ] : object.properties
}

/*  the value of a single property of an object, by its key  */
const propValue = (parenProps: ParenProps, object: SpecObject, key: string): string | undefined =>
    propsOf(parenProps, object).find((property) => property.key === key)?.value

/*  the badge icon of an object: the fixed one of its object kind, or the
    one the value of the configured property maps onto, else the default  */
const badgeOf = (ctx: DiagramContext, object: SpecObject): BadgeIcon | undefined => {
    const badge = ctx.schemas.get(object)?.badge
    if (badge === undefined || typeof badge === "string")
        return badge
    const value = plainText(propValue(ctx.parenProps, object, badge.property) ?? "").trim()
    return Object.hasOwn(badge.map, value) ? badge.map[value] : badge.default
}

/*  whether an object stands for several instances: the value of the
    configured property of its object kind matches the configured pattern  */
const isMultiple = (ctx: DiagramContext, object: SpecObject): boolean => {
    const multiple = ctx.schemas.get(object)?.multiple
    if (multiple === undefined)
        return false
    const value = propValue(ctx.parenProps, object, multiple.property)
    return value !== undefined && new RegExp(multiple.pattern).test(plainText(value))
}

/*  the kind of a synthetic pseudo-state of a "state" diagram  */
type PseudoState = "initial" | "final"

/*  the derived nesting of the nodes of a diagram: the container node
    of every nested node, plus the set of all container nodes, and (for
    a "tree" diagram only) the further containers a property carrying
    several references names beyond the first one  */
interface DiagramNesting {
    parentOf:   Map<SpecObject, SpecObject>
    containers: Set<SpecObject>
    furtherOf:  Map<SpecObject, SpecObject[]>
}

/*  the initial tokens or the capacity of a place of a "petri" diagram,
    or the duration or earliest start of a task of a "gantt" diagram:
    the trimmed value of the property the option of the same name
    names (if any)  */
const optionValue = (ctx: DiagramContext, diagram: SchemaDiagram, node: SpecObject,
    key: "tokens" | "capacity" | "duration" | "start"): string | undefined => {
    const name  = diagram[key]
    const value = name !== undefined ? propValue(ctx.parenProps, node, name) : undefined
    return value !== undefined ? plainText(value).trim() : undefined
}

/*  the explicit top-down order of a node of an "ordered" diagram: the
    members of a container share one row (which Gradia wraps), while the
    top-level nodes stack in document order, a synthetic container taking
    the position of its first member (a "matrix", "tree", or "gantt" knows
    no container rows, so there every node takes its own position)  */
const nodeOrder = (positions: Map<SpecObject, number>, nesting: DiagramNesting, type: DiagramType,
    node: SpecObject): number => {
    if (nesting.parentOf.has(node) && type !== "matrix" && type !== "tree" && type !== "gantt")
        return 0
    let order = positions.get(node) ?? Number.MAX_SAFE_INTEGER
    for (const [ member, container ] of nesting.parentOf)
        if (container === node)
            order = Math.min(order, positions.get(member) ?? order)
    return order
}

/*  render a derived edge as a Gradia edge statement: the edge operator
    carrying its name and arity, plus the message kind and the timing
    constraints of a "sequence" diagram  */
const renderEdge = (anchors: Map<SpecObject, string>, edge: DiagramEdge): string => {
    const op = "--" +
        (edge.name  !== undefined && edge.name  !== "" ? `(${nameToken(edge.name)})--` : "") + ">" +
        (edge.arity !== undefined && edge.arity !== "" ? `[${arityToken(edge.arity)}]` : "")
    const attrs = new Array<string>()
    if (edge.kind !== undefined && edge.kind !== "sync")
        attrs.push(`kind: ${edge.kind}`)
    if (edge.duration !== undefined && edge.duration !== "")
        attrs.push(`duration: ${atom(edge.duration)}`)
    if (edge.time !== undefined && edge.time !== "")
        attrs.push(`time: ${atom(edge.time)}`)
    return `${atom(anchors.get(edge.source) ?? edge.source.id)} ${op} ` +
        atom(anchors.get(edge.target) ?? edge.target.id) +
        (attrs.length > 0 ? ` { ${attrs.join(", ")} }` : "")
}

/*  generate the Gradia spec text of a derived diagram, opened by a
    "#type" directive and the configured "#config" directives so every
    embedded spec is self-contained: one node statement per object (the
    unique anchor path as the node id, the object name as the displayed
    label, the container node as the parent, band, or cluster, the badge icon
    and the multiplicity of its object kind, the "incomplete" mark of an
    uncovered object, the pseudo-state kind of a synthetic pseudo-state,
    the place or transition kind of a Petri net node, the duration and
    start of a task) and one edge statement per derived edge  */
const renderSpec = (ctx: DiagramContext, diagram: SchemaDiagram, type: DiagramType, center: SpecObject,
    centerUrl: string | undefined, nodes: SpecObject[], edges: DiagramEdge[], nesting: DiagramNesting,
    pseudo: Map<SpecObject, PseudoState>, places: Set<SpecObject> | undefined): string => {
    const { index, anchors, positions, parenProps } = ctx
    const lines  = [ `#type ${type}` ]
    const config = { ...diagramPresets, ...diagram.config }
    for (const [ key, value ] of Object.entries(config))
        if (value !== undefined)
            lines.push(`#config ${key} ${configValue(value)}`)
    lines.push("")

    /*  one node statement per node object  */
    for (const node of nodes) {
        const anchor = anchors.get(node)
        const attrs  = new Array<string>()

        /*  a synthetic center or container node (the only nodes without
            an anchor path) links to its source object, or nowhere at all  */
        const url = anchor !== undefined ? `#${anchor}` : (node === center ? centerUrl : undefined)
        if (url !== undefined)
            attrs.push(`url: ${atom(url)}`)
        if (diagram.qualified === true && node.kind !== "")
            attrs.push(`type: ${atom(node.kind)}`)
        if (type === "hub" ? node === center : node.primary === true)
            attrs.push("primary: true")
        const container = nesting.parentOf.get(node)
        const banded    = type === "layer" || type === "slice"
        if (banded || type === "matrix" || type === "gantt") {
            /*  a "layer", "slice", "matrix", or "gantt" diagram knows no
                containers: in a "layer" or "slice" one the container
                names the band of the node and the containers enclosing
                it the path of the clusters grouping that band, while in
                a "matrix" one a container (itself a row and column there)
                and all containers of a node form the path of its partition
                (in a "gantt" one just the containers of a task, as a
                container is no task)  */
            if (banded && container !== undefined)
                attrs.push(`${type}: ${atom(plainText(container.name))}`)
            const clusters = new Array<string>()
            const first    = banded ? (container !== undefined ? nesting.parentOf.get(container) : undefined) :
                nesting.containers.has(node) ? node : container
            for (let p = first; p !== undefined; p = nesting.parentOf.get(p))
                clusters.unshift(plainText(p.name))
            if (clusters.length > 0)
                attrs.push(`cluster: ${atom(clusters.join("/"))}`)
        }
        else if (container !== undefined && type !== "tree")
            attrs.push(`parent: ${atom(anchors.get(container) ?? container.id)}`)
        if (diagram.nest?.layout !== undefined && nesting.containers.has(node))
            attrs.push(`container: ${diagram.nest.layout}`)
        if (diagram.ordered === true)
            attrs.push(`order: ${nodeOrder(positions, nesting, type, node)}`)
        const badge = badgeOf(ctx, node)
        if (badge !== undefined)
            attrs.push(`badge: ${badge}`)
        if (isMultiple(ctx, node))
            attrs.push("multiple: true")
        const marking = diagram.markUncovered ?? "none"
        if (((marking === "referenced" || marking === "all") && ctx.uncovered.referenced.has(node))
            || ((marking === "coverage" || marking === "all") && ctx.uncovered.coverage.has(node)))
            attrs.push("mark: incomplete")
        const state = pseudo.get(node)
        if (state !== undefined)
            attrs.push(`state: ${state}`)

        /*  the kind of a node of a "petri" diagram, plus the initial
            tokens and the capacity of a place, and the duration and the
            earliest start of a task of a "gantt" diagram  */
        if (places !== undefined)
            attrs.push(`petri: ${places.has(node) ? "place" : "transition"}`)
        const options = places?.has(node) === true ? [ "tokens", "capacity" ] as const :
            type === "gantt" ? [ "duration", "start" ] as const : [] as const
        for (const key of options) {
            const value = optionValue(ctx, diagram, node, key)
            if (value !== undefined)
                attrs.push(`${key}: ${value}`)
        }

        /*  attach the values of the configured properties as Gradia
            key/value attributes (a node lacking a property is fine, as
            the node set can mix objects of different kinds), with every
            "[[...]]" reference stripped to its target object name  */
        for (const key of diagram.properties ?? []) {
            const value = propValue(parenProps, node, key)
            if (value !== undefined) {
                const text = expandReferences(value, (reference) =>
                    resolveUnique(index, reference, node).target?.name ?? reference)
                attrs.push(`${atom(key)}: ${atom(plainText(text))}`)
            }
        }
        lines.push(`${atom(anchor ?? node.id)}: ${atom(plainText(node.name))}` +
            (attrs.length > 0 ? ` [ ${attrs.join(", ")} ]` : ""))
    }
    if (edges.length > 0)
        lines.push("", ...edges.map((edge) => renderEdge(anchors, edge)))
    return lines.join("\n") + "\n"
}

/*  derive the reference edges of a diagram from the "[[...]]" references
    of the node objects (per the "links" selection: all property values,
    also the texts, or the values of the listed properties only, named
    with the property key when "labeled", for a "deep" diagram also of
    their descendants, with the reference count as the arity, and also
    of their descendants of the "descend" kinds, uncounted and named with
    the descendant kind when "labeled"), with every target lifted to its
    nearest node, and with the edges of the "reverse" properties pointing
    back onto the node  */
const deriveReferenceEdges = (ctx: DiagramContext, diagram: SchemaDiagram, nodes: SpecObject[],
    nodeSet: Set<SpecObject>): DiagramEdge[] => {
    const { index, anchors, parents, parenProps } = ctx
    const edges = new Array<DiagramEdge>()

    /*  lift an object to its nearest ancestor-or-self within the
        node set, as a reference onto a descendant of a node object
        (like the scenario of a use case) is a reference onto the node  */
    const lift = (object: SpecObject | undefined): SpecObject | undefined => {
        while (object !== undefined && !nodeSet.has(object))
            object = parents.get(object)
        return object
    }
    for (const node of nodes) {
        /*  the reference-carrying objects of the node: the node itself
            and, for a "deep" diagram, its descendants, else its
            descendants of the "descend" kinds (each halting at the
            descendants which are nodes on their own)  */
        const objects   = new Array<SpecObject>()
        const descended = new Set<SpecObject>()
        const walk = (object: SpecObject) => {
            objects.push(object)
            for (const child of object.children) {
                if (nodeSet.has(child))
                    continue
                if (diagram.deep === true)
                    walk(child)
                else if ((diagram.descend ?? []).includes(child.kind)) {
                    descended.add(child)
                    walk(child)
                }
            }
        }
        walk(node)
        const counts = new Map<string, { target: SpecObject, name?: string, reversed: boolean, count: number }>()
        for (const object of objects) {
            const texts: { text: string, name?: string, reversed?: boolean }[] = propsOf(parenProps, object)
                .filter((property) => !Array.isArray(diagram.links) || diagram.links.includes(property.key))
                .map((property) => ({
                    text: property.value,
                    name: diagram.labeled !== true ? undefined :
                        descended.has(object) ? object.kind.toLowerCase() : property.key.toLowerCase(),
                    reversed: (diagram.reverse ?? []).includes(property.key)
                }))
            if (diagram.links === "all" && object.description !== undefined) {
                texts.push({ text: object.description.description })
                if (object.description.rationale !== undefined)
                    texts.push({ text: object.description.rationale })
                if (object.description.elaboration !== undefined)
                    texts.push({ text: object.description.elaboration })
            }
            for (const { text, name, reversed = false } of texts)
                for (const m of referenceText(text).matchAll(referenceRegex)) {
                    const target = lift(resolveUnique(index, m[1].trim(), object).target)
                    if (target !== undefined && target !== node) {
                        const key   = `${anchors.get(target) ?? target.id}\u0000${name ?? ""}\u0000${reversed}`
                        const entry = counts.get(key) ?? { target, name, reversed, count: 0 }
                        entry.count++
                        counts.set(key, entry)
                    }
                }
        }

        /*  an edge of a "reverse" property points back onto the node  */
        for (const { target, name, reversed, count } of counts.values())
            edges.push({ source: reversed ? target : node, target: reversed ? node : target, name,
                arity: diagram.deep === true ? String(count) : undefined })
    }
    return edges
}

/*  derive the object edges of a diagram from the edge objects by
    convention (source: parent object, target: first reference in the
    property values, name: object name, arity: "ARITY" property),
    overridable via "edgeSource"/"edgeTarget"/"edgeArity", where a
    configured target property carrying several references (a "list"
    valued one) yields one edge per resolvable target, where the
    "edgeGuard" property value follows the name in brackets, and where
    the "edgeKind", "edgeDuration", and "edgeTime" property values make
    the message kind and the timing constraints of a "sequence" diagram  */
const deriveObjectEdges = (ctx: DiagramContext, diagram: SchemaDiagram, admits: (object: SpecObject) => boolean,
    edgeObjects: SpecObject[], errors: DiagramError[]): DiagramEdge[] => {
    const { index, parents, parenProps } = ctx
    const edges = new Array<DiagramEdge>()

    /*  resolve the nodes an edge object references through a named
        property (all of its references), or through the first reference
        of its first reference-carrying property when no name is configured
        (skipping the source property)  */
    const edgeNodes = (edgeObject: SpecObject, key: string | undefined): SpecObject[] => {
        const value = key !== undefined ?
            propValue(parenProps, edgeObject, key) :
            propsOf(parenProps, edgeObject).filter((property) => property.key !== diagram.edgeSource)
                .map((property) => property.value).find((v) => referenceOnce.test(referenceText(v)))
        if (value === undefined)
            return []
        const references = Array.from(referenceText(value).matchAll(referenceRegex), (m) => m[1].trim())
        return (key !== undefined ? references : references.slice(0, 1))
            .map((reference) => resolveUnique(index, reference, edgeObject).target)
            .filter((target): target is SpecObject => target !== undefined)
    }
    for (const edgeObject of edgeObjects) {
        const source = diagram.edgeSource !== undefined ?
            edgeNodes(edgeObject, diagram.edgeSource)[0] : parents.get(edgeObject)
        const targets = edgeNodes(edgeObject, diagram.edgeTarget)
        if (source === undefined) {
            errors.push({ object: edgeObject, reason: diagram.edgeSource !== undefined ?
                "carries no resolvable source reference" :
                "has no parent object as source" })
            continue
        }
        if (targets.length === 0) {
            errors.push({ object: edgeObject, reason: "carries no resolvable target reference" })
            continue
        }
        const arity = propValue(parenProps, edgeObject, diagram.edgeArity ?? "ARITY")
        const guard = diagram.edgeGuard !== undefined ?
            propValue(parenProps, edgeObject, diagram.edgeGuard) : undefined
        const name  = plainText(edgeObject.name) + (guard !== undefined ?
            ` [${plainText(expandReferences(guard, (reference) =>
                resolveUnique(index, reference, edgeObject).target?.name ?? reference))}]` : "")
        const text  = (key: string | undefined) => {
            const value = key !== undefined ? propValue(parenProps, edgeObject, key) : undefined
            return value !== undefined ? plainText(value).trim() : undefined
        }
        const label = text(diagram.edgeKind)
        const kind  = label !== undefined && Object.hasOwn(messageKinds, label.toLowerCase()) ?
            messageKinds[label.toLowerCase()] : undefined
        if (label !== undefined && kind === undefined) {
            errors.push({ object: edgeObject, reason: `carries the unknown message kind "${label}"` })
            continue
        }
        for (const target of targets)
            if (admits(source) && admits(target))
                edges.push({ source, target, name,
                    arity: arity !== undefined ? plainText(arity) : undefined,
                    kind, duration: text(diagram.edgeDuration), time: text(diagram.edgeTime), object: edgeObject })
    }
    return edges
}

/*  validate the messages of a "sequence" diagram exactly like Gradia
    does, so an invalid message becomes a diagnostic on its edge object
    instead of failing the rendering: a participant is created at most
    once, and only by the first message it takes part in, takes part in
    no further message once destroyed, and a duration constraint needs
    a call answered by a return (the next return from its callee to its
    caller, answering the innermost such call still open on the callee)  */
const validateMessages = (edges: DiagramEdge[], errors: DiagramError[]) => {
    const seen      = new Set<SpecObject>()
    const destroyed = new Set<SpecObject>()
    const pending   = new Map<SpecObject, number[]>()
    const answered  = new Set<number>()
    edges.forEach((edge, i) => {
        const kind = edge.kind ?? "sync"
        for (const party of [ edge.source, edge.target ])
            if (destroyed.has(party))
                errors.push({ object: edge.object,
                    reason: `involves participant "${party.name}" after its destruction` })
        if (kind === "create" && (edge.source === edge.target || seen.has(edge.target)))
            errors.push({ object: edge.object, reason: `cannot create participant "${edge.target.name}", ` +
                "as only the first message a participant takes part in can create it" })
        seen.add(edge.source)
        seen.add(edge.target)
        if (kind === "destroy")
            destroyed.add(edge.target)
        if (kind === "sync" || kind === "create")
            pending.set(edge.target, [ ...(pending.get(edge.target) ?? []), i ])
        else if (kind === "return") {
            const calls = pending.get(edge.source) ?? []
            const k     = calls.findLastIndex((call) => edges[call].source === edge.target)
            if (k >= 0) {
                answered.add(calls[k])
                calls.length = k
            }
        }
    })
    edges.forEach((edge, i) => {
        if (edge.duration !== undefined && edge.duration !== "" && !answered.has(i))
            errors.push({ object: edge.object,
                reason: "carries a duration, but is not a call answered by a return" })
    })
}

/*  validate the net of a "petri" diagram exactly like Gradia does, so
    an invalid net becomes a diagnostic on the offending object instead
    of failing the rendering: the initial tokens of a place are an
    integer of at least 0 and its capacity one of at least 1, holding
    them, and every arc connects a place with a transition  */
const validatePetri = (ctx: DiagramContext, diagram: SchemaDiagram, nodes: SpecObject[],
    edges: DiagramEdge[], places: Set<SpecObject>, errors: DiagramError[]) => {
    for (const node of nodes) {
        if (!places.has(node))
            continue
        const numbers: { tokens?: number, capacity?: number } = {}
        for (const [ key, min ] of [ [ "tokens", 0 ], [ "capacity", 1 ] ] as const) {
            const value = optionValue(ctx, diagram, node, key)
            if (value === undefined)
                continue
            if (!(/^\d+$/).test(value) || Number(value) < min)
                errors.push({ object: node, reason: `carries the invalid ${key} "${value}" ` +
                    `(expected an integer of at least ${min})` })
            else
                numbers[key] = Number(value)
        }
        if (numbers.tokens !== undefined && numbers.capacity !== undefined && numbers.tokens > numbers.capacity)
            errors.push({ object: node, reason: "carries more tokens than its capacity" })
    }
    for (const edge of edges)
        if (places.has(edge.source) === places.has(edge.target))
            errors.push({ object: edge.object ?? edge.source,
                reason: `connects ${places.has(edge.source) ? "place" : "transition"} "${edge.source.name}" ` +
                    `with ${places.has(edge.target) ? "place" : "transition"} "${edge.target.name}", ` +
                    "but an arc connects a place with a transition only" })
}

/*  validate the schedule of a "gantt" diagram exactly like Gradia does,
    so an invalid plan becomes a diagnostic on the offending object
    instead of failing the rendering: the duration and the earliest
    start of a task are non-negative numbers, and the dependencies form
    no cycle (reported on the first task of the cycle found)  */
const validateGantt = (ctx: DiagramContext, diagram: SchemaDiagram, nodes: SpecObject[],
    edges: DiagramEdge[], errors: DiagramError[]) => {
    for (const node of nodes)
        for (const key of [ "duration", "start" ] as const) {
            const value = optionValue(ctx, diagram, node, key)
            if (value !== undefined && !(/^\d+(?:\.\d+)?$/).test(value))
                errors.push({ object: node, reason: `carries the invalid ${key} "${value}" ` +
                    "(expected a non-negative number)" })
        }
    const successors = new Map<SpecObject, SpecObject[]>()
    for (const edge of edges)
        successors.set(edge.source, [ ...(successors.get(edge.source) ?? []), edge.target ])
    const done  = new Set<SpecObject>()
    const path  = new Set<SpecObject>()
    const visit = (node: SpecObject): SpecObject | undefined => {
        if (path.has(node))
            return node
        if (done.has(node))
            return undefined
        path.add(node)
        let cycle: SpecObject | undefined
        for (const successor of successors.get(node) ?? [])
            if ((cycle = visit(successor)) !== undefined)
                break
        path.delete(node)
        done.add(node)
        return cycle
    }
    for (const node of nodes) {
        const cycle = visit(node)
        if (cycle !== undefined) {
            errors.push({ object: cycle, reason: "takes part in a cycle of dependencies" })
            break
        }
    }
}

/*  derive the edges of a diagram: the reference edges of the node
    objects, the object edges of the edge objects, and the containment
    edges of the object hierarchy (a "grid" diagram is edge-less by
    definition, so no edges are derived at all, and a "sequence" diagram
    knows the object edges, its messages, only)  */
const deriveEdges = (ctx: DiagramContext, diagram: SchemaDiagram, type: DiagramType,
    nodes: SpecObject[], nodeSet: Set<SpecObject>, edgeObjects: SpecObject[],
    errors: DiagramError[]): DiagramEdge[] => {
    const edges = new Array<DiagramEdge>()
    if (type === "sequence") {
        /*  a "sequence" diagram draws the edge objects as its messages
            alone, as references and the object nesting carry no order,
            between any objects unless "nodes" restricts its participants  */
        for (const field of [ "links", "hierarchy", "deep", "descend", "reverse", "labeled" ] as const)
            if (diagram[field] !== undefined && diagram[field] !== false)
                errors.push({ reason: `"sequence" diagram cannot carry a "${field}" configuration` })
        edges.push(...deriveObjectEdges(ctx, diagram,
            (object) => diagram.nodes === undefined || nodeSet.has(object), edgeObjects, errors))
    }
    else if (type !== "grid") {
        edges.push(...deriveReferenceEdges(ctx, diagram, nodes, nodeSet))
        edges.push(...deriveObjectEdges(ctx, diagram, (object) => nodeSet.has(object), edgeObjects, errors))

        /*  derive the containment edges from the object hierarchy, as
            the nesting of the objects carries no "[[...]]" reference  */
        if (diagram.hierarchy === true)
            for (const node of nodes) {
                const parent = ctx.parents.get(node)
                if (parent !== undefined && nodeSet.has(parent))
                    edges.push({ source: parent, target: node })
            }
    }
    else {
        for (const field of [ "links", "edges", "hierarchy", "deep", "descend", "reverse", "labeled",
            "onlyConnected" ] as const)
            if (diagram[field] !== undefined && diagram[field] !== false)
                errors.push({ reason: "\"grid\" diagram cannot carry " +
                    `${(/^[aeiou]/).test(field) ? "an" : "a"} "${field}" configuration` })
    }
    return edges
}

/*  deduplicate the edges (a containment, object, or center edge can
    coincide with a reference edge, and several edge objects can
    describe the very same edge)  */
const dedupEdges = (edges: DiagramEdge[], anchors: Map<SpecObject, string>): DiagramEdge[] => {
    const seenEdges = new Set<string>()
    return edges.filter((edge) => {
        const key = `${anchors.get(edge.source) ?? edge.source.id}` +
            `\u0000${anchors.get(edge.target) ?? edge.target.id}` +
            `\u0000${edge.name ?? ""}\u0000${edge.arity ?? ""}`
        if (seenEdges.has(key))
            return false
        seenEdges.add(key)
        return true
    })
}

/*  resolve a comma-separated "[[...]]" reference pattern string into
    its (deduplicated, order-preserving) object match set, reporting
    every unresolvable non-wildcard pattern as an error (a wildcard
    pattern legitimately matches nothing when an optional kind is absent)  */
const resolvePatterns = (index: LinkIndex, errors: DiagramError[],
    value: string, field: string): SpecObject[] => {
    const matches = new Array<SpecObject>()
    const seen    = new Set<SpecObject>()
    let   found   = false
    for (const m of value.matchAll(referenceRegex)) {
        found = true
        const pattern = m[1].trim()
        const set     = resolveSet(index, pattern)
        if (set.length === 0 && !pattern.includes("*"))
            errors.push({ reason: `unresolvable diagram "${field}" pattern "[[${pattern}]]"` })
        for (const match of set)
            if (!seen.has(match)) {
                seen.add(match)
                matches.push(match)
            }
    }
    if (!found)
        errors.push({ reason: `diagram "${field}" carries no "[[...]]" reference pattern` })
    return matches
}

/*  the center of a "hub" diagram: the center object plus, for a
    synthetic center, the URL of its source object  */
interface DiagramCenter {
    center:     SpecObject
    centerUrl?: string
}

/*  determine the center object of a "hub" diagram: the current
    object for the default "self" configuration, the uniquely
    resolved object of an explicit "[[...]]" reference, or a fresh
    synthetic node for the object configuration, labeled from a
    referenced source object (or one of its properties) or a
    literal text and linked to the source object (the solution
    itself, e.g., is no specification object, yet a context
    diagram places it in the middle) and injected into the node
    set (the center is absent whenever the configuration is invalid)  */
const deriveCenter = (ctx: DiagramContext, object: SpecObject, diagram: SchemaDiagram,
    nodes: SpecObject[], nodeSet: Set<SpecObject>, errors: DiagramError[]): DiagramCenter | undefined => {
    const { index, anchors, parenProps } = ctx
    if (typeof diagram.center === "string" && diagram.center !== "self") {
        const reference = diagram.center.match(referenceOnce)?.[1].trim()
        const resolved  = reference !== undefined ? resolveUnique(index, reference, object) : undefined
        if (resolved?.target === undefined) {
            errors.push({ reason: (resolved?.ambiguous === true ? "ambiguous" : "unresolvable") +
                ` diagram "center" reference "${diagram.center}"` })
            return undefined
        }
        return { center: resolved.target }
    }
    else if (typeof diagram.center === "object") {
        const centerCfg = diagram.center
        let   label     = centerCfg.label
        let   centerUrl: string | undefined
        if (centerCfg.property !== undefined && centerCfg.source === undefined) {
            errors.push({ reason: "diagram \"center\" property requires a \"source\" reference" })
            return undefined
        }
        if (centerCfg.source !== undefined) {
            const reference = centerCfg.source.match(referenceOnce)?.[1].trim()
            const resolved  = reference !== undefined ? resolveUnique(index, reference, object) : undefined
            const source    = resolved?.target
            if (source === undefined) {
                errors.push({ reason: (resolved?.ambiguous === true ? "ambiguous" : "unresolvable") +
                    ` diagram "center" source reference "${centerCfg.source}"` })
                return undefined
            }
            centerUrl = `#${anchors.get(source) ?? source.id}`
            const value = centerCfg.property !== undefined ?
                propValue(parenProps, source, centerCfg.property) : undefined
            if (value !== undefined)
                label = plainText(expandReferences(value, (ref) =>
                    resolveUnique(index, ref, source).target?.name ?? ref))
            else if (label === undefined)
                label = plainText(source.name)
        }
        if (label === undefined) {
            errors.push({ reason: "diagram \"center\" configuration yields no label" })
            return undefined
        }

        /*  inject the synthetic center node into the node set, with a
            collision-free id ("@" never occurs in an anchor path)  */
        const center: SpecObject = { kind: centerCfg.kind ?? "",
            id: `${anchors.get(object) ?? object.id}-@center`, name: label, properties: [], children: [] }
        nodes.unshift(center)
        nodeSet.add(center)
        return { center, centerUrl }
    }
    return { center: object }
}

/*  synthesize the center edges of a "hub" diagram from the
    direction property of the node objects: the "inbound" value
    maps onto a node-to-center edge, the "outbound" value onto a
    center-to-node edge, and the "both" value onto both (which
    Gradia renders as an input node plus an output "ghost" node),
    named by the "labeled" property and/or by the mediating object
    the "via" property references (as "via <name>")  */
const deriveCenterEdges = (ctx: DiagramContext, cfg: SchemaDiagramCenterEdges, nodes: SpecObject[],
    center: SpecObject, errors: DiagramError[]): DiagramEdge[] => {
    const { index, parenProps } = ctx
    const edges = new Array<DiagramEdge>()
    for (const node of nodes) {
        if (node === center)
            continue
        const raw      = propValue(parenProps, node, cfg.property)
        const value    = raw !== undefined ? plainText(raw).trim() : undefined
        const inbound  = cfg.inbound  !== undefined && value === cfg.inbound
        const outbound = cfg.outbound !== undefined && value === cfg.outbound
        const both     = cfg.both     !== undefined && value === cfg.both
        if (!inbound && !outbound && !both) {
            errors.push({ object: node, reason: value === undefined ?
                `lacks the diagram "centerEdges" property "${cfg.property}"` :
                `carries the unmapped diagram "centerEdges" value "${value}"` })
            continue
        }
        const expand = (text: string) => plainText(expandReferences(text, (reference) =>
            resolveUnique(index, reference, node).target?.name ?? reference))
        const label  = cfg.labeled !== undefined ?
            propValue(parenProps, node, cfg.labeled) : undefined
        const via    = cfg.via !== undefined ?
            propValue(parenProps, node, cfg.via) : undefined
        const names  = new Array<string>()
        if (label !== undefined)
            names.push(expand(label))
        if (via !== undefined)
            names.push(`via ${expand(via)}`)
        const name   = names.length > 0 ? names.join(" ") : undefined
        if (inbound || both)
            edges.push({ source: node, target: center, name })
        if (outbound || both)
            edges.push({ source: center, target: node, name })
    }
    return edges
}

/*  derive the nesting of the nodes into container nodes: per node the
    first configured property carrying exactly one resolvable reference
    (or, with "multiple", at least one, the further ones collected
    apart) names its container (added to the node set when absent, and
    nested on its own in turn), else its parent object when part of the
    node set, else a synthetic container per object kind; a node nested
    into itself or into a cycle stays un-nested and is reported  */
const deriveNesting = (ctx: DiagramContext, nest: SchemaDiagramNest, nodes: SpecObject[],
    nodeSet: Set<SpecObject>, errors: DiagramError[], multiple = false): DiagramNesting => {
    const { index, parents, parenProps } = ctx
    const parentOf  = new Map<SpecObject, SpecObject>()
    const furtherOf = new Map<SpecObject, SpecObject[]>()
    const byKind    = new Map<string, SpecObject>()
    const include   = (container: SpecObject) => {
        if (!nodeSet.has(container)) {
            nodes.push(container)
            nodeSet.add(container)
        }
    }

    /*  the iteration also visits the containers appended underway  */
    for (const node of nodes) {
        let container: SpecObject | undefined
        let further = new Array<SpecObject>()
        for (const key of nest.properties ?? []) {
            const value   = propValue(parenProps, node, key)
            const refs    = value !== undefined ? Array.from(referenceText(value).matchAll(referenceRegex)) : []
            const targets = (multiple || refs.length === 1 ? refs : [])
                .map((ref) => resolveUnique(index, ref[1].trim(), node).target)
                .filter((target): target is SpecObject => target !== undefined)
            if (targets.length > 0) {
                [ container, ...further ] = targets
                break
            }
        }
        if (container === undefined && nest.parent === true) {
            const parent = parents.get(node)
            if (parent !== undefined && nodeSet.has(parent))
                container = parent
        }
        if (container === undefined && nest.kind === true && node.kind !== "") {
            container = byKind.get(node.kind)
            if (container === undefined) {
                container = { kind: "", id: `@kind-${node.kind}`, name: node.kind, properties: [], children: [] }
                byKind.set(node.kind, container)
            }
        }
        if (container === undefined)
            continue

        /*  a container chain leading back to the node would close a
            cycle, which Gradia rejects exactly like a self-nesting  */
        let ancestor: SpecObject | undefined = container
        while (ancestor !== undefined && ancestor !== node)
            ancestor = parentOf.get(ancestor)
        if (ancestor === node) {
            errors.push({ reason: `node "${node.name}" is nested into itself` })
            continue
        }
        parentOf.set(node, container)
        include(container)
        if (further.length > 0) {
            furtherOf.set(node, further)
            further.forEach(include)
        }
    }
    return { parentOf, containers: new Set(parentOf.values()), furtherOf }
}

/*  lift the edges crossing a container boundary onto the containers:
    an end is replaced by its outermost ancestor container not enclosing
    the other end as well (the target end only, or both ends), and the
    edges coinciding afterwards merge into one, with their arities summed
    where numeric, so a bundle of references into a container becomes a
    single edge onto it  */
const liftEdges = (edges: DiagramEdge[], parentOf: Map<SpecObject, SpecObject>,
    mode: "target" | "both", anchors: Map<SpecObject, string>): DiagramEdge[] => {
    const ancestors = (object: SpecObject): SpecObject[] => {
        const chain = new Array<SpecObject>()
        for (let p = parentOf.get(object); p !== undefined; p = parentOf.get(p))
            chain.push(p)
        return chain
    }
    const lift = (end: SpecObject, other: SpecObject): SpecObject => {
        const enclosing = new Set<SpecObject>([ other, ...ancestors(other) ])
        let   lifted    = end
        for (const ancestor of ancestors(end)) {
            if (enclosing.has(ancestor))
                break
            lifted = ancestor
        }
        return lifted
    }
    const merged = new Map<string, DiagramEdge>()
    for (const edge of edges) {
        const target = lift(edge.target, edge.source)
        const source = mode === "both" ? lift(edge.source, edge.target) : edge.source
        if (source === target)
            continue
        const key   = `${anchors.get(source) ?? source.id}\u0000${anchors.get(target) ?? target.id}` +
            `\u0000${edge.name ?? ""}`
        const known = merged.get(key)
        if (known === undefined)
            merged.set(key, { source, target, name: edge.name, arity: edge.arity })
        else if (known.arity !== undefined && edge.arity !== undefined
            && /^\d+$/.test(known.arity) && /^\d+$/.test(edge.arity))
            known.arity = String(Number(known.arity) + Number(edge.arity))
        else if (known.arity !== edge.arity)
            known.arity = undefined
    }
    return Array.from(merged.values())
}

/*  determine the node objects of a diagram: the objects matching its
    "nodes" patterns, or by default the current object plus all
    objects below it  */
const deriveNodes = (index: LinkIndex, object: SpecObject, diagram: SchemaDiagram,
    errors: DiagramError[]): SpecObject[] => {
    if (diagram.nodes !== undefined)
        return resolvePatterns(index, errors, diagram.nodes, "nodes")
    const nodes = new Array<SpecObject>()
    const walk = (o: SpecObject) => {
        nodes.push(o)
        for (const child of o.children)
            walk(child)
    }
    walk(object)
    return nodes
}

/*  the end objects of a list of edges, in the order of their first occurrence  */
const endsOf = (edges: DiagramEdge[]): Set<SpecObject> =>
    new Set(edges.flatMap((edge) => [ edge.source, edge.target ]))

/*  project a "hub" diagram onto its center object: only the edges
    incident to the center and only the nodes connected through them
    remain, as Gradia requires exactly this constrained topology, and
    the occupied columns are the center plus the input column, when an
    edge of another node targets the center, plus the output column,
    when an edge originates from the center, where Gradia places the
    target of its self-loop, too  */
const projectHub = (nodes: SpecObject[], edges: DiagramEdge[],
    center: SpecObject): { nodes: SpecObject[], edges: DiagramEdge[], columns: number } => {
    const incident  = edges.filter((edge) => edge.source === center || edge.target === center)
    const connected = endsOf(incident).add(center)
    const columns   = 1 +
        (incident.some((edge) => edge.target === center && edge.source !== center) ? 1 : 0) +
        (incident.some((edge) => edge.source === center) ? 1 : 0)
    return { nodes: nodes.filter((node) => connected.has(node)), edges: incident, columns }
}

/*  nest the nodes of a diagram into container nodes (except in a "hub"
    diagram, where every container would need a primary node of its own,
    in a "state" diagram, where every container would be a composite
    state needing an initial state of its own, and in a "sequence" or
    "petri" diagram, whose nodes nest not at all), dropping the edges
    between a container and its own members, which Gradia rejects, as
    the nesting already shows them  */
const nestDiagram = (ctx: DiagramContext, diagram: SchemaDiagram, type: DiagramType, nodes: SpecObject[],
    nodeSet: Set<SpecObject>, edges: DiagramEdge[],
    errors: DiagramError[]): { nodes: SpecObject[], edges: DiagramEdge[], nesting: DiagramNesting } => {
    const nest = diagram.nest
    if (nest === undefined || type === "hub" || type === "state" || type === "sequence" || type === "petri") {
        if (nest !== undefined)
            errors.push({ reason: `"${type}" diagram cannot carry a "nest" configuration` })
        return { nodes, edges, nesting: { parentOf: new Map(), containers: new Set(), furtherOf: new Map() } }
    }
    const nesting = deriveNesting(ctx, nest, nodes, nodeSet, errors, type === "tree")
    const unboxed = type === "layer" || type === "slice" || type === "gantt"
    if ((unboxed || type === "tree" || type === "matrix") && nest.layout !== undefined)
        errors.push({ reason: `"${type}" diagram cannot carry a "nest" layout configuration` })
    if ((unboxed || type === "tree") && nest.crossing !== undefined && nest.crossing !== "nodes")
        errors.push({ reason: `"${type}" diagram cannot carry a "nest" crossing configuration` })
    if (unboxed) {
        /*  a "layer" or "slice" diagram draws its containers as bands
            and cluster groups, a "gantt" one as the partitions of its
            rows, instead of as nodes, so they drop the edges ending at one  */
        nodes = nodes.filter((node) => !nesting.containers.has(node))
        edges = edges.filter((edge) => !nesting.containers.has(edge.source)
            && !nesting.containers.has(edge.target))
    }
    else if (type !== "tree" && nest.crossing !== undefined && nest.crossing !== "nodes")
        edges = liftEdges(edges, nesting.parentOf, nest.crossing, ctx.anchors)

    /*  a "matrix" diagram keeps its containers as regular rows
        and columns (only partitioning their members), so it
        keeps their edges onto their own members, too  */
    if (type !== "matrix")
        edges = edges.filter((edge) => nesting.parentOf.get(edge.source) !== edge.target
            && nesting.parentOf.get(edge.target) !== edge.source)

    /*  a "tree" diagram draws the nesting as its parent-to-child
        edges (the containers staying nodes), placed first, as the
        first edge into a node makes its source the parent, while
        every other edge (the ones from the further containers of
        a node included) becomes a dashed cross link  */
    if (type === "tree")
        edges = [
            ...Array.from(nesting.parentOf, ([ member, container ]) => ({ source: container, target: member })),
            ...Array.from(nesting.furtherOf).flatMap(([ member, further ]) =>
                further.map((container) => ({ source: container, target: member }))),
            ...edges
        ]
    return { nodes, edges, nesting }
}

/*  add the pseudo-states of a "state" diagram of an object kind carrying
    an "automaton", which Gradia knows instead of its flags: a single
    initial one leading into every node flagged initial, and a single
    final one every node flagged final leads into  */
const addPseudoStates = (ctx: DiagramContext, object: SpecObject, automaton: SchemaAutomaton,
    nodes: SpecObject[], edges: DiagramEdge[]): Map<SpecObject, PseudoState> => {
    const pseudo = new Map<SpecObject, PseudoState>()
    for (const role of [ "initial", "final" ] as const) {
        const states = nodes.filter((node) => node.kind === automaton.nodes
            && plainText(propValue(ctx.parenProps, node, automaton[role]) ?? "").trim() === "true")
        if (states.length === 0)
            continue
        const state: SpecObject = { kind: "", id: `${ctx.anchors.get(object) ?? object.id}-@${role}`,
            name: role, properties: [], children: [] }
        pseudo.set(state, role)
        if (role === "initial") {
            nodes.unshift(state)
            edges.push(...states.map((target) => ({ source: state, target })))
        }
        else {
            nodes.push(state)
            edges.push(...states.map((source) => ({ source, target: state })))
        }
    }
    return pseudo
}

/*  select the node objects and the edge objects (default: none) of a
    diagram, with the edge objects never acting as nodes themselves,
    where a "local" diagram keeps only the matches of its patterns below
    the object itself (as the patterns match corpus-wide), and where
    a "sequence" diagram without "nodes" takes its participants from
    its messages instead (see "deriveDiagram")  */
const selectObjects = (index: LinkIndex, object: SpecObject, diagram: SchemaDiagram, type: DiagramType,
    errors: DiagramError[]): { nodes: SpecObject[], edgeObjects: SpecObject[] } => {
    let nodes       = type === "sequence" && diagram.nodes === undefined ? [] :
        deriveNodes(index, object, diagram, errors)
    let edgeObjects = diagram.edges !== undefined ? resolvePatterns(index, errors, diagram.edges, "edges") : []
    if (diagram.local === true) {
        const below = (match: SpecObject) => chainOf(index, match).includes(object)
        nodes       = nodes.filter(below)
        edgeObjects = edgeObjects.filter(below)
    }
    const edgeSet = new Set<SpecObject>(edgeObjects)
    return { nodes: nodes.filter((node) => !edgeSet.has(node)), edgeObjects }
}

/*  drop the nodes of a diagram which take no part in its relation  */
const filterNodes = (diagram: SchemaDiagram, type: DiagramType, nodes: SpecObject[],
    edges: DiagramEdge[], nesting: DiagramNesting): SpecObject[] => {
    /*  the "onlyConnected" filtering keeps only the nodes with at
        least one incident edge (sensible for all diagrams except the
        "hub" and "grid" ones), and the containers enclosing such a node  */
    if (diagram.onlyConnected === true && type !== "hub" && type !== "grid") {
        const connected = endsOf(edges)
        for (const node of Array.from(connected))
            for (let p = nesting.parentOf.get(node); p !== undefined; p = nesting.parentOf.get(p))
                connected.add(p)
        nodes = nodes.filter((node) => connected.has(node))
    }

    /*  a "matrix" diagram keeps a container as a row and column only
        where it takes part in the relation itself, as a mere grouping
        object (like a requirement group) would yield an empty row and
        column, while it still names the partition of its members  */
    if (type === "matrix") {
        const ends = endsOf(edges)
        nodes = nodes.filter((node) => !nesting.containers.has(node) || ends.has(node))
    }
    return nodes
}

/*  validate the options of the "petri" and "gantt" diagrams (rejecting
    them on all other ones), yielding the places of a "petri" diagram  */
const validateOptions = (ctx: DiagramContext, diagram: SchemaDiagram, type: DiagramType,
    nodes: SpecObject[], edges: DiagramEdge[], errors: DiagramError[]): Set<SpecObject> | undefined => {
    /*  a "petri" diagram takes the objects matching its "places" patterns
        as its places and all other nodes as its transitions (without
        "places", Gradia infers them from the arcs), where the "tokens"
        and "capacity" options name properties of the places  */
    let places: Set<SpecObject> | undefined
    if (type === "petri" && diagram.places !== undefined) {
        places = new Set(resolvePatterns(ctx.index, errors, diagram.places, "places"))
        validatePetri(ctx, diagram, nodes, edges, places, errors)
    }
    else
        for (const field of [ "places", "tokens", "capacity" ] as const)
            if (diagram[field] !== undefined)
                errors.push({ reason: type === "petri" ?
                    `"petri" diagram cannot carry a "${field}" configuration without a "places" one` :
                    `"${type}" diagram cannot carry a "${field}" configuration` })

    /*  a "gantt" diagram takes the nodes as its tasks (a node without a
        duration being a milestone) and the edges as their dependencies,
        where the "duration" and "start" options name properties of the tasks  */
    if (type === "gantt")
        validateGantt(ctx, diagram, nodes, edges, errors)
    else
        for (const field of [ "duration", "start" ] as const)
            if (diagram[field] !== undefined)
                errors.push({ reason: `"${type}" diagram cannot carry a "${field}" configuration` })
    return places
}

/*  derive the Gradia spec of a single object from its "diagram:"
    schema configuration and its optional "automaton:" one (the
    returned spec is absent whenever the configured diagram situation
    is invalid, the node set is empty, or the diagram collapses onto a
    single node)  */
const deriveDiagram = (ctx: DiagramContext, object: SpecObject, diagram: SchemaDiagram,
    automaton: SchemaAutomaton | undefined): DiagramResult => {
    const { index, anchors } = ctx
    const type   = diagram.type ?? "graph"
    const errors = new Array<DiagramError>()

    /*  select the node objects and the edge objects  */
    const selected    = selectObjects(index, object, diagram, type, errors)
    const edgeObjects = selected.edgeObjects
    let   nodes       = selected.nodes
    const nodeSet     = new Set<SpecObject>(nodes)

    /*  derive the edges of the diagram, with the message kinds and the
        timing constraints known to a "sequence" diagram only  */
    let edges = deriveEdges(ctx, diagram, type, nodes, nodeSet, edgeObjects, errors)
    if (type !== "sequence")
        for (const field of [ "edgeKind", "edgeDuration", "edgeTime" ] as const)
            if (diagram[field] !== undefined)
                errors.push({ reason: `"${type}" diagram cannot carry an "${field}" configuration` })

    /*  determine the center of a "hub" diagram (the only shape
        carrying a center at all)  */
    if (type !== "hub") {
        if (diagram.center !== undefined)
            errors.push({ reason: `"${type}" diagram cannot carry a "center" configuration` })
        if (diagram.centerEdges !== undefined)
            errors.push({ reason: `"${type}" diagram cannot carry a "centerEdges" configuration` })
    }
    const derived: DiagramCenter | undefined = type === "hub" ?
        deriveCenter(ctx, object, diagram, nodes, nodeSet, errors) : { center: object }
    if (derived === undefined)
        return { type, errors }
    const { center, centerUrl } = derived

    /*  synthesize the center edges of a "hub" diagram, as the nodes
        carry no "[[...]]" reference to a synthetic center, and only
        then deduplicate all edges, as a center edge of a real center
        can coincide with a reference edge of a node onto it (except
        the messages of a "sequence" diagram, which may repeat)  */
    if (type === "hub" && diagram.centerEdges !== undefined)
        edges.push(...deriveCenterEdges(ctx, diagram.centerEdges, nodes, center, errors))
    if (type !== "sequence")
        edges = dedupEdges(edges, anchors)

    /*  the participants of a "sequence" diagram line up in the order
        their messages first involve them, the uninvolved ones dropped  */
    if (type === "sequence") {
        nodes = Array.from(endsOf(edges))
        if (diagram.ordered === true)
            errors.push({ reason: "\"sequence\" diagram cannot carry an \"ordered\" configuration" })
        validateMessages(edges, errors)
    }

    /*  project a "hub" diagram onto its center object, which has
        to be part of the node set  */
    let columns: number | undefined
    if (type === "hub") {
        if (!nodeSet.has(center))
            errors.push({ reason: `"hub" diagram center "${center.name}" is not part of the node set` })
        else
            ({ nodes, edges, columns } = projectHub(nodes, edges, center))
    }

    /*  nest the nodes into container nodes  */
    const nested  = nestDiagram(ctx, diagram, type, nodes, nodeSet, edges, errors)
    const nesting = nested.nesting
    nodes = nested.nodes
    edges = nested.edges
    if ((type === "layer" || type === "slice") && diagram.ordered === true)
        errors.push({ reason: `"${type}" diagram cannot carry an "ordered" configuration` })

    /*  filter the nodes and validate the type-specific options  */
    nodes = filterNodes(diagram, type, nodes, edges, nesting)
    const places = validateOptions(ctx, diagram, type, nodes, edges, errors)
    if (errors.length > 0)
        return { type, errors }

    /*  an empty node set silently omits the diagram, as a wildcard
        "nodes" pattern legitimately matches nothing when an optional
        kind is absent, and the "collapse" handling (enabled by default)
        does the same for the degenerate diagram of a single node, as
        such a diagram carries no information beyond the object itself  */
    if (nodes.length === 0
        || (diagram.collapse !== false && nodes.length === 1 && edges.length === 0))
        return { type, errors }

    /*  a "state" diagram of an object kind carrying an "automaton" draws
        its flags as pseudo-states  */
    const pseudo = type === "state" && automaton !== undefined ?
        addPseudoStates(ctx, object, automaton, nodes, edges) : new Map<SpecObject, PseudoState>()

    return { type, spec: renderSpec(ctx, diagram, type, center, centerUrl, nodes, edges, nesting, pseudo, places),
        config: { ...diagramPresets, ...diagram.config }, columns, errors }
}

/*  the memoized diagram derivations, keyed by specification, as the
    lint validation and every renderer of an export derive the very
    same diagrams of the very same parsed specification again  */
const derivations = new WeakMap<Spec, { config: Schema, results: Map<SpecObject, DiagramResult[]> }>()

/*  derive the Gradia specs of all diagrams of all diagram-configured
    objects of a specification, in their configured order (memoized
    per specification and schema)  */
export const specDiagrams = (specification: Spec,
    config: Schema): Map<SpecObject, DiagramResult[]> => {
    const derived = derivations.get(specification)
    if (derived !== undefined && derived.config === config)
        return derived.results
    const index     = buildLinkIndex(specification)
    const anchors   = anchorPaths(index)
    const parents   = new Map<SpecObject, SpecObject | undefined>()
    const positions = new Map<SpecObject, number>()
    index.forEach((node, position) => {
        parents.set(node.object, node.parent?.object)
        positions.set(node.object, position)
    })
    const schemas = collectSchemas(specification, config)

    /*  determine the uncovered objects (only where a diagram marks them
        at all, as resolving all references is not for free): the ones
        lacking their demanded "referenced" coverage, and the ones a
        "coverage" report counts as unreferenced while no other report
        counts them as referenced; and
        re-derive the synthetic properties of the consumed parenthesized
        name tokens, as the derivation sees the AST alone, while the
        parsing context holding them is long gone by export time  */
    const markings  = new Set(Array.from(schemas.values()).flatMap((schema) =>
        diagramsOf(schema).map((diagram) => diagram.markUncovered ?? "none")))
    const uncovered = { referenced: new Set<SpecObject>(), coverage: new Set<SpecObject>() }
    if (markings.has("referenced") || markings.has("all"))
        for (const result of referencedCoverage(index, schemas))
            result.uncovered.forEach((object) => uncovered.referenced.add(object))
    if (markings.has("coverage") || markings.has("all")) {
        const reports = Array.from(specCoverage(index, schemas).values()).flat()
        const covered = new Set(reports.flatMap((report) => report.covered))
        for (const report of reports)
            for (const object of report.uncovered)
                if (!covered.has(object))
                    uncovered.coverage.add(object)
    }
    const ctx     = { index, anchors, positions, parents, schemas,
        parenProps: collectParenProps(schemas), uncovered }
    const results = new Map<SpecObject, DiagramResult[]>()
    for (const [ object, schema ] of schemas) {
        const diagrams = diagramsOf(schema)
        if (diagrams.length > 0)
            results.set(object, diagrams.map((diagram) => deriveDiagram(ctx, object, diagram, schema.automaton)))
    }
    derivations.set(specification, { config, results })
    return results
}

/*  determine the diagrams the given aspects omit: the ones of a diagram
    type and the ones from an object tree nesting level on (the top-level
    objects being level 1)  */
export const omittedDiagrams = (specification: Spec, config: Schema,
    omit: Set<OmitAspect>): Set<DiagramResult> => {
    const omitted = new Set<DiagramResult>()
    if (omit.size === 0)
        return omitted
    const results = specDiagrams(specification, config)
    for (const node of buildLinkIndex(specification)) {
        let level = 1
        for (let parent = node.parent; parent !== undefined; parent = parent.parent)
            level++
        for (const result of results.get(node.object) ?? [])
            if (omit.has(`diagram:${result.type}`)
                || ([ 1, 2, 3 ] as const).some((n) => n <= level && omit.has(`diagram:${n}`)))
                omitted.add(result)
    }
    return omitted
}

/*  the in-memory cache of the rendered diagram SVGs, keyed by Gradia
    spec text plus rendering options, as a long-running process (the
    live preview, the export watch, the MCP service) and the multiple
    passes and formats of a single export render the very same diagrams
    over and over again  */
let svgCache = new Map<string, string>()

/*  render the Gradia specs of all diagrams of all diagram-configured
    objects of a specification into embeddable SVGs, in their configured
    order (a runtime rendering failure omits the diagram and is surfaced
    as a notice only, as the statically detectable invalid situations are
    already reported as lint diagnostics), served from the cache where
    possible, which is afterwards swept to the diagrams of this very
    rendering, so it never grows beyond a single document; the omitted
    diagrams are skipped  */
export const renderDiagrams = async (specification: Spec, config: Schema,
    verbose?: Verbose, omit = new Set<OmitAspect>()): Promise<Map<SpecObject, (DiagramResult & { svg: string })[]>> => {
    const cache    = new Map<string, string>()
    const rendered = new Map<SpecObject, (DiagramResult & { svg: string })[]>()
    const omitted  = omittedDiagrams(specification, config, omit)
    let   cached   = 0
    let   total    = 0
    for (const [ object, results ] of specDiagrams(specification, config)) {
        for (const result of results) {
            if (result.spec === undefined || omitted.has(result))
                continue
            const key = result.spec + JSON.stringify(result.config ?? {})
            let   svg = svgCache.get(key) ?? cache.get(key)
            if (svg !== undefined)
                cached++
            else {
                try {
                    svg = await Gradia.render(result.spec,
                        { format: "svg:embedded", config: result.config })
                }
                catch (err) {
                    verbose?.(`rendering ${result.type} diagram of ${object.kind} ` +
                        `"${literal(plainText(object.name))}" failed: ` +
                        (err instanceof Error ? err.message : String(err)))
                    continue
                }
            }
            cache.set(key, svg)
            rendered.set(object, [ ...(rendered.get(object) ?? []), { ...result, svg } ])
            total++
        }
    }
    svgCache = cache
    if (cached > 0 && cached === total)
        verbose?.(`reusing ${literal(cached)} cached diagram(s)`)
    else
        verbose?.(`rendering ${literal(total)} diagram(s) (${literal(cached)} cached)`)
    return rendered
}

/*  validate all configured diagrams of a specification, reporting
    every invalid diagram situation as a file/line-precise diagnostic  */
export const validateDiagrams = (ctx: ParseContext, specification: Spec,
    config: Schema) => {
    const seen = new Set<string>()
    for (const [ object, results ] of specDiagrams(specification, config))
        for (const error of results.flatMap((result) => result.errors)) {
            /*  attribute an edge object situation to the offending edge
                object itself and report it just once, as a wildcard
                "edges" pattern lets every diagram walk the very same
                edge objects again  */
            const meta    = ctx.metaOf(error.object ?? object)
            const message = error.object !== undefined ?
                `invalid diagram edge on ${error.object.kind} "${error.object.name}": ${error.reason}` :
                `invalid diagram on ${object.kind} "${object.name}": ${error.reason}`
            const key     = `${meta.file}\u0000${meta.line}\u0000${message}`
            if (seen.has(key))
                continue
            seen.add(key)
            ctx.diagnose(meta.file, meta.line, message)
        }
}

