
SpecBook Models and Formats
===========================

```
╭───────────────────╮      ╭───────────────────╮
│     SpecBook      │      │     SpecBook      │
│      SCHEMA       │      │       SPEC        │
│    META Model     │      │    META Model     │
│    (internal)     │      │    (internal)     │
╰─────────┬─────────╯      ╰─────────┬─────────╯
          │                          │
          │                          │
╭─────────▼─────────╮      ┏━━━━━━━━━▼━━━━━━━━━┓
│     SpecBook      │      ┃     SpecBook      ┃
│      SCHEMA       ├──────▶       SPEC        ┃
│       Model       │      ┃       Model       ┃
╰───────────────────╯      ┗━━━━━━━━━━━━━━━━━━━┛
```

**SpecBook** deals with four distinct object models and their particular
formats, each represented in a formal language and serving a particular
task:

-   **SpecBook SCHEMA Meta Model**:
    This is an object model, described in *TypeScript*, internal
    to **SpecBook**, which defines the format of all **SpecBook**
    *Schemas*. It is generic and applied onto the **SpecBook SCHEMA
    Model** to validate that it is technically well-structured.

-   **SpecBook SPEC Meta Model**:
    This is an object model, described in *TypeScript*, internal
    to **SpecBook**, which defines the format of all **SpecBook**
    *Specifications*. It is generic and applied onto the **SpecBook SPEC
    Model** to validate that it is technically well-structured.

-   **SpecBook SCHEMA Model**:
    This is an object model, described in *YAML*, outside of
    **SpecBook**, which defines a particular **SpecBook** *Schema*.
    It is user-supplied (or the bundled standard one) and non-generic
    but reusable and applied onto the **SpecBook SPEC Model** to
    validate that it is domain-wise well-structured.

-   **SpecBook SPEC Model**:
    This is an object model, described in *Markdown*, outside
    of **SpecBook**, which defines a particular **SpecBook**
    *Specification*. It is user-supplied and non-generic and
    non-reusable and is the standalone specification of a particular
    project.

SpecBook SCHEMA Meta Model
--------------------------

### Structure

This meta model defines which domain-specific objects are allowed in
a *Schema*: the object kinds with their `file` mapping on the first
level, the object kinds of the deeper levels, and their properties
with optional value constraints: regular expressions `/xxx/` (implicitly
anchored, so they have to match the value as a whole),
object references `[[xxx]]`, enumerations `enum(xxx,yyy)`, tag sets
`tags(xxx,yyy)`, and lists `list(xxx[, ...])` of such alternatives,
whose comma-separated items are split at top-level commas only, i.e.
outside double quotes, `[[xxx]]` references, and parentheses.

```ts
type Schema = SchemaObject[]
type SchemaObject = {
    kind:              string
    name?:             string
    id?:               string
    file?:             string
    desc?:             string
    refs?:             string
    optional?:         boolean
    referenced?:       string[]
    coverage?:         string[]
    automaton?:        SchemaAutomaton
    badge?:            SchemaBadge
    multiple?:         SchemaMultiple
    diagram?:          SchemaDiagram | SchemaDiagram[]
    format?:           SchemaFormat
    props?:            SchemaProperty[]
    children?:         SchemaObject[]
}
type SchemaBadge = BadgeIcon | {
    property:          string
    map:               Record<string, BadgeIcon>
    default?:          BadgeIcon
}
type SchemaMultiple = {
    property:          string
    pattern:           string
}
type BadgeIcon =
    "person" | "team" | "bot" | "device" | "mobile" | "browser" | "service" |
    "function" | "api" | "code" | "package" | "database" | "cache" | "queue" |
    "document" | "mail" | "communication" | "clock" | "security" | "cloud" | "network"
type SchemaAutomaton = {
    nodes:             string
    edges:             string
    source:            string
    target:            string
    initial:           string
    final:             string
}
type SchemaDiagramCenter = {
    source?:           string
    property?:         string
    label?:            string
    kind?:             string
}
type SchemaDiagramCenterEdges = {
    property:          string
    inbound?:          string
    outbound?:         string
    both?:             string
    labeled?:          string
    via?:              string
}
type SchemaDiagramNest = {
    properties?:       string[]
    parent?:           boolean
    kind?:             boolean
    layout?:           "graph" | "hub" | "grid"
    crossing?:         "nodes" | "target" | "both"
}
type SchemaDiagram = {
    type?:             "graph" | "hub" | "grid" | "state" | "layer" |
                       "slice" | "tree" | "matrix" | "sequence" | "petri" |
                       "gantt"
    nodes?:            string
    edges?:            string
    local?:            boolean
    center?:           string | SchemaDiagramCenter
    centerEdges?:      SchemaDiagramCenterEdges
    links?:            "props" | "all" | string[]
    labeled?:          boolean
    edgeSource?:       string
    edgeTarget?:       string
    edgeArity?:        string
    edgeGuard?:        string
    edgeKind?:         string
    edgeDuration?:     string
    edgeTime?:         string
    places?:           string
    tokens?:           string
    capacity?:         string
    duration?:         string
    start?:            string
    hierarchy?:        boolean
    deep?:             boolean
    descend?:          string[]
    reverse?:          string[]
    onlyConnected?:    boolean
    collapse?:         boolean
    qualified?:        boolean
    ordered?:          boolean
    markUncovered?:    "none" | "referenced" | "coverage" | "all"
    nest?:             SchemaDiagramNest
    properties?:       string[]
    config?:           SchemaGradiaConfig
}
type SchemaFormat = {
    type?:             "auto" | "complex" | "compact" | "concise"
    maxTableColumns?:  number
    maxCellHeight?:    number
    withUnusedProps?:  boolean
}
type SchemaProperty = {
    name:              string
    desc?:             string
    value?:            string
    optional?:         boolean
    unique?:           boolean | string
    present?:          boolean | string
    local?:            boolean
    symmetric?:        boolean
    acyclic?:          boolean
}
type SchemaGradiaConfig = Partial<{
    "font-family":               string
    "font-embed":                boolean
    "color-node-regular-name":   string
    "color-node-regular-box":    string
    "color-node-regular-border": string
    "color-node-primary-name":   string
    "color-node-primary-box":    string
    "color-node-primary-border": string
    "color-node-ghost-name":     string
    "color-node-ghost-box":      string
    "color-node-ghost-border":   string
    "color-node-self-name":      string
    "color-node-self-box":       string
    "color-node-self-border":    string
    "color-node-lifeline":       string
    "color-group-name":          string
    "color-group-box":           string
    "color-group-border":        string
    "color-container-name":      string
    "color-container-box":       string
    "color-container-border":    string
    "color-composite-border":    string
    "color-node-pseudo-name":    string
    "color-node-pseudo-box":     string
    "color-node-pseudo-border":  string
    "color-node-place-name":     string
    "color-node-place-box":      string
    "color-node-place-border":   string
    "color-edge-line":           string
    "color-edge-name":           string
    "color-edge-arity":          string
    "color-edge-halo":           string
    "color-mark-violation":      string
    "color-mark-critical":       string
    "size-font-node":            number
    "size-font-type":            number
    "size-font-prop":            number
    "size-font-edge":            number
    "size-font-arity":           number
    "size-canvas-margin":        number
    "size-node-width-min":       number
    "size-node-width-max":       number
    "size-node-height-scale":    number
    "size-edge-corner-radius":   number
    "size-edge-hop-radius":      number
    "size-edge-track-gap":       number
    "size-edge-port-gap":        number
    "group-box-padding":         number
    "group-box-gap":             number
    "container-box-padding":     number
    "graph-columns-max":         number
    "graph-channel-width-max":   number
    "graph-channel-width-min":   number
    "graph-gutter-height-max":   number
    "graph-gutter-height-min":   number
    "graph-node-separation":     number
    "graph-rank-separation":     number
    "graph-node-degree-max":     number
    "hub-channel-width-max":     number
    "hub-channel-width-min":     number
    "hub-node-gap":              number
    "hub-node-degree-max":       number
    "hub-node-count-max":        number
    "grid-columns-max":          number
    "grid-columns-min":          number
    "grid-gap-horizontal":       number
    "grid-gap-vertical":         number
    "grid-node-width-equal":     boolean
    "grid-node-height-equal":    boolean
    "sequence-column-gap":       number
    "sequence-message-gap":      number
    "tree-level-gap":            number
    "tree-sibling-gap":          number
    "tree-row-max":              number
    "tree-stack-min":            number
    "tree-stack-double":         boolean
    "tree-node-width-equal":     boolean
    "tree-horizontal":           boolean
    "gantt-unit-width":          number
    "gantt-unit-name":           string
    "gantt-critical":            boolean
    "mark-violation":            boolean
    "layer-numbered":            boolean
    "slice-numbered":            boolean
}>
```

-   `Schema`:
    whole schema: the object kinds the corpus consists of,
    BECAUSE this configures SpecBook for a particular context

-   `SchemaObject`:
    object kind: an artifact (level 1) or an object nested below it,
    BECAUSE artifacts and their content follow one recursive structure

-   `SchemaObject.kind: string`:
    kind name of the object (e.g. `REQS`, `REQUIREMENT`), unique among
    its siblings, on level 1 together with its `id`,
    BECAUSE it discriminates objects and anchors `[[xxx]]` references

-   `SchemaObject.name?: string`:
    exact artifact name (level 1) or name regex (deeper levels), where a
    level 1 object kind with neither `name` nor `id` is a *recurring*
    artifact, which any number (also none) of level 1 objects of its
    kind match, all in its `file`,
    BECAUSE artifacts are fixed documents, deeper names need a rule only,
    while a catalog of equally shaped artifacts knows no fixed names

-   `SchemaObject.id?: string`:
    short locally-unique identifier the object explicitly carries in its heading,
    BECAUSE stable ids keep `[[xxx]]` references free of prose names

-   `SchemaObject.file?: string`:
    Markdown file the level 1 artifact is generated into (by `init`),
    optionally shared with the other artifacts carrying the same file,
    BECAUSE artifacts must map deterministically onto files when created,
    while every `.md` file below the base directory is parsed afterwards

-   `SchemaObject.desc?: string`:
    prose description of the object kind,
    BECAUSE it guides the authors and instructs the AI

-   `SchemaObject.refs?: string`:
    Markdown list of the standards, books, articles, or websites
    (`-   <id>: <title> (<year>),` followed by an indented `<url>` line)
    primarily describing the methodology the object kind picks up (left
    out when the configuration is emitted compressed by level 2 or higher),
    BECAUSE the authors and the AI can consult the original method

-   `SchemaObject.optional?: boolean`:
    whether the kind may be absent below its parent or, for a level 1
    artifact, from its file (default: `false`),
    BECAUSE not every kind is mandatory below every parent object

-   `SchemaObject.referenced?: string[]`:
    wildcard references (e.g. `[[*]]` for any object, `[[UC.USE-CASE:*]]`
    for the use cases) matching the objects -- themselves or through their
    descendants -- from which every object of this kind has to be referenced
    at least once, where a lapse is reported as a warning only,
    BECAUSE a term nobody uses or a requirement no use case exercises is dead weight

-   `SchemaObject.coverage?: string[]`:
    wildcard references (e.g. `[[SCENARIO:*]]` for the use case scenarios)
    matching the objects whose reference coverage every object of this kind
    reports: the share of them referenced -- themselves or through their
    descendants -- from the object or its descendants (see below),
    BECAUSE a test artifact has to state how much of the specification it verifies

-   `SchemaObject.automaton?: SchemaAutomaton`:
    finite state machine the child objects of every object of this kind form,
    BECAUSE a lifecycle is only trustworthy when its dead-ends and
    livelocks are ruled out

-   `SchemaObject.badge?: SchemaBadge`:
    badge icon drawn inside the node box of every object of this kind in
    every diagram (left out when the configuration is emitted compressed
    by level 2 or higher),
    BECAUSE the nature of a node is recognized at a glance from an icon,
    while its type label has to be read

-   `SchemaBadge`:
    a fixed icon, or the icon the value of the `property` of an object
    maps onto through `map` (a mapped value of an `enum(...)` valued
    property has to be one of its members), else the `default` icon,
    else none,
    BECAUSE the kind alone does not always tell the nature of an object
    -- a `Server` node and a `Function` node deserve different icons

-   `SchemaObject.multiple?: SchemaMultiple`:
    the several instances an object of this kind stands for, drawn as a
    stack of node boxes in every diagram: whenever the value of the
    `property` matches the (unanchored) regular expression `pattern`,
    e.g. `0..n per environment` matched by a pattern for a range with an
    upper bound beyond 1 (left out when the configuration is emitted
    compressed by level 2 or higher),
    BECAUSE a replicated node is a different operational beast than a
    single one, yet both are specified by one object

-   `SchemaObject.diagram?: SchemaDiagram | SchemaDiagram[]`:
    diagram, or list of diagrams (rendered in their order), generated for
    every object of this kind (left out when the configuration is emitted
    compressed by level 2 or higher), where merged configuration files
    match the diagrams of a list by their `type`,
    BECAUSE relations buried in references are graspable only when drawn,
    and the same relations often tell more than one story

-   `SchemaObject.format?: SchemaFormat`:
    HTML/PDF rendering format of the objects of this kind (left out when
    the configuration is emitted compressed by level 2 or higher),
    BECAUSE rich objects need sections, uniform ones read as tables

-   `SchemaObject.props?: SchemaProperty[]`:
    properties allowed on objects of this kind,
    BECAUSE they carry the structured, machine-checkable content

-   `SchemaObject.children?: SchemaObject[]`:
    object kinds allowed one level below this object (RECURSION),
    BECAUSE the nesting defines and bounds the document structure

-   `SchemaAutomaton`:
    finite state machine formed by the child objects of an object: the
    nodes have to be reachable from an initial node, a node without
    outgoing edge has to be final (else it is a dead-end), and a final
    node has to be reachable from every node (else it is a livelock),
    BECAUSE the structural sanity of a state machine is checkable, not just describable

-   `SchemaAutomaton.nodes: string`:
    child object kind whose objects are the nodes (e.g. `STATE`),
    BECAUSE the states are objects of their own, carrying descriptions and flags

-   `SchemaAutomaton.edges: string`:
    child object kind whose objects are the edges (e.g. `TRANSITION`),
    BECAUSE the transitions are objects of their own, carrying guards and effects

-   `SchemaAutomaton.source: string`:
    reference-valued property of an edge object referencing its source node,
    BECAUSE an edge is directed

-   `SchemaAutomaton.target: string`:
    reference-valued property of an edge object referencing its target node,
    BECAUSE an edge is directed

-   `SchemaAutomaton.initial: string`:
    property of a node object flagging (with the value `true`) an initial node,
    BECAUSE reachability needs a start (the check is skipped without any
    initial node)

-   `SchemaAutomaton.final: string`:
    property of a node object flagging (with the value `true`) a final node,
    BECAUSE resting is legal in a final node only (the livelock check is
    skipped without any final node)

-   `SchemaDiagram`:
    diagram derived for every object of an object kind,
    BECAUSE the relations of a specification are graspable only when drawn

-   `SchemaDiagram.type?: "graph" | "hub" | "grid" | "state" | "layer" |
    "slice" | "tree" | "matrix" | "sequence" | "petri" | "gantt"`:
    diagram shape: `graph` (free), `hub` (centered), `grid` (edge-less),
    `state` (state machine, with the `automaton` flags as pseudo-states),
    `layer` (stacked bands, with the `nest` containers as the layers),
    `slice` (side-by-side bands, with the `nest` containers as the
    slices), `tree` (tidy tree, with the `nest` containers as the
    parents), `matrix` (dependency structure matrix, with the `nest`
    containers as the partitions), `sequence` (sequence diagram, with
    the edge objects as the messages), `petri` (Petri net, with the
    `places` objects as the places and all other nodes as the transitions),
    `gantt` (Gantt chart, with the nodes as the tasks, the edges as their
    dependencies, and the `nest` containers as the partitions),
    BECAUSE one object set tells different stories as different shapes

-   `SchemaDiagram.nodes?: string`:
    comma-separated `[[xxx]]` patterns of nodes (default: self and descendants),
    BECAUSE a diagram is readable only when reduced to relevant objects

-   `SchemaDiagram.edges?: string`:
    comma-separated `[[xxx]]` patterns of the objects acting as edges, not nodes,
    BECAUSE some relations are objects, yet still connect two nodes

-   `SchemaDiagram.local?: boolean`:
    whether the `nodes` and `edges` patterns match only the object
    itself and its descendants (default: `false`),
    BECAUSE the patterns match corpus-wide, while a per-object diagram
    of a recurring kind shows the own subtree only

-   `SchemaDiagram.center?: string | SchemaDiagramCenter`:
    object a `hub` diagram is projected onto (default: `self`), or a
    synthetic center node, labeled from a referenced `source` object (or
    one of its properties, via `property`, falling back onto the `label`
    or the object name while absent) or a literal `label`, typed
    (under `qualified`) by `kind`, and linked to the `source` object,
    BECAUSE the focus of a hub is not always a specification object --
    the solution itself, e.g., sits in the middle of a context diagram
    without being modeled anywhere

-   `SchemaDiagram.centerEdges?: SchemaDiagramCenterEdges`:
    synthesized center edges of a `hub`: the `property` of the node
    objects whose `inbound` value maps onto a node-to-center edge, whose
    `outbound` value onto a center-to-node edge, and whose `both` value
    onto both edges (the second placement rendered as a "ghost" node),
    each optionally named by the value of the `labeled` property and/or
    by the mediating object referenced by the `via` property (as `via
    <name>`), BECAUSE the nodes carry no `[[xxx]]` reference to a
    synthetic center, so their relation to it lives in a direction
    property instead

-   `SchemaDiagram.links?: "props" | "all" | string[]`:
    edge source: property values (`props`), also texts (`all`), or the
    values of the listed properties only (e.g. `[ DEPENDS-ON ]`, where
    an empty list derives no reference edges at all),
    BECAUSE prose references are incidental and need an opt-in, and a
    diagram about one relation must not mix in the others

-   `SchemaDiagram.labeled?: boolean`:
    whether the edges derived from property values carry the lower-cased
    property key as their label (default: `false`),
    BECAUSE edges of several reference properties need telling apart

-   `SchemaDiagram.edgeSource?: string`:
    edge property naming the source node (default: the parent object),
    BECAUSE an edge object is not always nested below its own source

-   `SchemaDiagram.edgeTarget?: string`:
    edge property naming the target node (default: the first non-source
    property whose value is a single reference), where a `list(...)`
    of references yields one edge per target,
    BECAUSE the convention breaks on multiple references per object

-   `SchemaDiagram.edgeArity?: string`:
    edge property carrying the edge arity (default: `ARITY`),
    BECAUSE cardinality labels are named domain-specifically

-   `SchemaDiagram.edgeGuard?: string`:
    edge property whose value follows the edge name in brackets
    (e.g. `submit [complete]`), rendered italic in a `state` diagram,
    BECAUSE a transition is only understood together with its condition

-   `SchemaDiagram.edgeKind?: string`:
    edge property whose value is the message kind of a `sequence`
    diagram: `Call` (the default), `Signal`, `Return`, `Create`, or
    `Destroy` (case-insensitive, plus the Gradia names `sync` and `async`),
    BECAUSE a call, a notification, and a response read differently

-   `SchemaDiagram.edgeDuration?: string`:
    edge property whose value is the duration constraint of a call of a
    `sequence` diagram up to its return (e.g. `< 200ms`),
    BECAUSE response time budgets belong to the interaction they bound

-   `SchemaDiagram.edgeTime?: string`:
    edge property whose value is the time constraint or observation at
    the start of a message of a `sequence` diagram (e.g. `t = now`),
    BECAUSE some interactions are defined by their timing

-   `SchemaDiagram.hierarchy?: boolean`:
    whether containment edges derive from the nesting (default: `false`),
    BECAUSE the nesting carries no reference and would stay invisible

-   `SchemaDiagram.deep?: boolean`:
    whether the references of the descendants of a node count as its own,
    counted as the arity (default: `false`),
    BECAUSE the relations between coarse objects live in their fine parts

-   `SchemaDiagram.descend?: string[]`:
    child object kinds whose references (and those of their descendants
    of the listed kinds) count as the uncounted own references of their
    node, labeled with the lower-cased kind under `labeled` (e.g.
    `[ MESSAGE ]`, so an interaction references the components its
    messages involve),
    BECAUSE a relation can live in a part of an object without the
    whole object's references being worth counting

-   `SchemaDiagram.reverse?: string[]`:
    properties whose reference edges point back from the referenced
    object onto the referencing node (e.g. `[ CONSUMES ]`, so a unit
    consuming a resource yields the arc from the resource to the unit),
    BECAUSE a relation drawn against the direction of its reference
    keeps the references of the specification pointing backward

-   `SchemaDiagram.places?: string`:
    comma-separated `[[xxx]]` patterns of the node objects acting as the
    places of a `petri` diagram, all other nodes acting as its
    transitions (without it, Gradia infers them from the arcs),
    BECAUSE the kind of an object, not its position in the net, tells
    whether it holds items or does work

-   `SchemaDiagram.tokens?: string`:
    property of a place carrying its initial tokens (an integer of at
    least 0) in a `petri` diagram,
    BECAUSE the analysis of the net starts from its initial marking

-   `SchemaDiagram.capacity?: string`:
    property of a place carrying its capacity (an integer of at least 1)
    in a `petri` diagram, an absent one leaving the place unbounded,
    BECAUSE a bound decides whether a producer has to wait

-   `SchemaDiagram.duration?: string`:
    property of a task carrying its duration (a non-negative number of
    time units) in a `gantt` diagram, an absent one making the task a
    milestone,
    BECAUSE the length of a bar is the one fact a schedule rests on

-   `SchemaDiagram.start?: string`:
    property of a task carrying its earliest start (a non-negative number
    of time units, default: `0`) in a `gantt` diagram,
    BECAUSE some tasks start at an agreed time, not when their
    dependencies allow

-   `SchemaDiagram.onlyConnected?: boolean`:
    whether a diagram (except a `hub` or `grid`) drops its edge-less
    nodes (default: `false`),
    BECAUSE isolated nodes dilute a diagram about relationships

-   `SchemaDiagram.collapse?: boolean`:
    whether a single-node diagram is omitted (default: `true`),
    BECAUSE it carries no information but still consumes space

-   `SchemaDiagram.qualified?: boolean`:
    whether every node is labeled with its kind (default: `false`),
    BECAUSE names alone are ambiguous across multiple object kinds

-   `SchemaDiagram.ordered?: boolean`:
    whether the nodes are placed in document order instead of by the
    layered layout, the top-level ones stacked top-down and the members
    of a container lined up left-to-right (default: `false`),
    BECAUSE in a coarse-to-fine specification the references then all
    point backward, i.e. upward

-   `SchemaDiagram.markUncovered?: "none" | "referenced" | "coverage" | "all"`:
    which uncovered nodes are marked as incomplete, i.e. drawn with a
    border in the violation (signal) color: none (`none`, the default),
    the ones lacking the reference coverage their `referenced` kind
    demands (`referenced`), the ones the `coverage` reports count
    as unreferenced while no report counts them as referenced
    (`coverage`, e.g. the requirements no test case references), or
    both (`all`),
    BECAUSE a coverage lapse spotted in the overview is fixed sooner
    than one listed among the lint warnings or coverage ratios only

-   `SchemaDiagram.nest?: SchemaDiagramNest`:
    nesting of the nodes into container nodes,
    BECAUSE a containment drawn as a box beats one drawn as an edge

-   `SchemaDiagramNest.properties?: string[]`:
    properties whose single referenced object is the container of a node
    (in a `tree` diagram the first of several referenced objects, the
    others becoming further parents),
    BECAUSE a `PART-OF` or `TIER` reference is a containment, not a relation

-   `SchemaDiagramNest.parent?: boolean`:
    whether the parent object is the container of a node (default: `false`),
    BECAUSE the nesting of the objects is a containment, too

-   `SchemaDiagramNest.kind?: boolean`:
    whether a synthetic container per object kind holds the nodes
    (default: `false`),
    BECAUSE a kind is a grouping no object models

-   `SchemaDiagramNest.layout?: "graph" | "hub" | "grid"`:
    shape the members of every container are laid out with
    (default: the diagram type),
    BECAUSE the inside of a container may tell a different story than the whole

-   `SchemaDiagramNest.crossing?: "nodes" | "target" | "both"`:
    ends of a boundary-crossing edge lifted onto the containers
    (default: `nodes`, i.e. none),
    BECAUSE a bundle of references into a container reads as one edge onto it

-   `SchemaDiagram.properties?: string[]`:
    property names attached to the nodes as key/value annotations, none
    of which may be a node attribute Gradia reserves (`url`, `type`,
    `primary`, `group`, `cluster`, `parent`, `container`, `order`,
    `badge`, `multiple`, `mark`, `layer`, `slice`, `state`, `region`,
    `petri`, `tokens`, `capacity`, `duration`, or `start`),
    BECAUSE the node name alone rarely makes the nodes comparable

-   `SchemaDiagram.config?: SchemaGradiaConfig`:
    arbitrary Gradia rendering options (e.g. `grid-columns-max: 2`),
    BECAUSE layout tuning is cosmetics, not a schema concern

-   `SchemaFormat`:
    HTML/PDF rendering of the objects of an object kind among their siblings,
    BECAUSE one uniform rendering fits neither rich nor numerous objects

-   `SchemaFormat.type?: "auto" | "complex" | "compact" | "concise"`:
    rendering: `complex` (sections), `concise` (tables), `compact`
    (tables of section-like cells), or `auto`,
    BECAUSE sections bury small objects, tables truncate rich ones

-   `SchemaFormat.maxTableColumns?: number`:
    maximum column count of the table of the kind (default: `4`),
    BECAUSE the fixed print/PDF page width bounds the table width

-   `SchemaFormat.maxCellHeight?: number`:
    percent a table cell may tower over its row before it folds (default: `40`),
    BECAUSE a cell of rich prose otherwise dwarfs the whole table

-   `SchemaFormat.withUnusedProps?: boolean`:
    whether unused properties still render (default: `false`),
    BECAUSE empty entries are noise, unless the gap is the message

-   `SchemaProperty`:
    property allowed on the objects of an object kind,
    BECAUSE properties carry the structured content beside the prose

-   `SchemaProperty.name: string`:
    property key as it occurs in the Markdown content,
    BECAUSE the key binds the authored content to its constraint

-   `SchemaProperty.desc?: string`:
    prose description of the property,
    BECAUSE it guides the authors and instructs the AI

-   `SchemaProperty.value?: string`:
    constraint: regexp `/xxx/`, link `[[xxx]]`, `enum(...)`, `tags(...)`, `list(...)`,
    BECAUSE constrained values stay checkable and resolvable

-   `SchemaProperty.optional?: boolean`:
    whether the property may be missing (default: `false`),
    BECAUSE not every property applies to every object

-   `SchemaProperty.unique?: boolean | string`:
    whether every value (`true`) or only the values matching a regexp or
    enum expression occur at most once among the sibling objects of the kind,
    BECAUSE some markers, like a `Main` flow, designate a single sibling

-   `SchemaProperty.present?: boolean | string`:
    whether some value (`true`) or a value matching a regexp or enum
    expression has to occur on at least one sibling object of the kind,
    so that `unique` plus `present` demand exactly one and `present` on
    an optional kind demands at least one object of that kind,
    BECAUSE some markers, like an initial state, are not just single but indispensable

-   `SchemaProperty.local?: boolean`:
    whether the reference-valued property has to reference objects below
    the parent object of the referencing object only (default: `false`),
    BECAUSE a transition between the states of two different lifecycles is nonsense

-   `SchemaProperty.symmetric?: boolean`:
    whether every object the reference-valued property references has to
    reference the referencing object back through the same property
    (default: `false`),
    BECAUSE an undirected relation authored on one side only is half a lie

-   `SchemaProperty.acyclic?: boolean`:
    whether following the reference-valued property from object to object
    must never return to an object already passed (default: `false`),
    BECAUSE a hierarchy with a loop has no root and an inclusion with a
    loop never ends

-   `SchemaGradiaConfig`:
    the Gradia rendering options, mirrored from `@rse/gradia`,
    BECAUSE the diagram cosmetics remain Gradia's concern, not SpecBook's

-   `SchemaGradiaConfig."font-*": string | boolean`:
    font of all diagram texts and whether it is embedded into the SVG,
    BECAUSE an embedded font renders alike where it is not installed

-   `SchemaGradiaConfig."color-node-*": string`:
    colors of the node boxes in their regular, primary, ghost, and self
    role, of the pseudo-states of a `state` diagram, of the places of a
    `petri` diagram, and of the lifelines of a `sequence` diagram,
    BECAUSE the role of a node has to be readable at a glance

-   `SchemaGradiaConfig."color-{group,container,composite,edge}-*": string`:
    colors of the group, container, and composite boxes and of the
    edges and their labels,
    BECAUSE both have to stay visible yet recede behind the nodes

-   `SchemaGradiaConfig."color-mark-*": string`:
    colors of the violation marks and of the critical path of a `gantt`
    diagram,
    BECAUSE a flaw or a bottleneck has to stand out from the regular drawing

-   `SchemaGradiaConfig."size-*", "group-box-*", "container-box-*": number`:
    font sizes of the node names, types, properties, edge names, and
    arities, and geometry of the canvas, the node, group, and container
    boxes, and the edge routing,
    BECAUSE the geometry has to fit both the page and the text lengths

-   `SchemaGradiaConfig."graph-*": number`:
    layout of a `graph`: columns, channel and gutter bounds, and separations,
    BECAUSE a free network needs room for its edges, not just its nodes

-   `SchemaGradiaConfig."hub-*": number`:
    layout of a `hub`: channel widths, node gap, node degree, and the
    node count of a column before it wraps into two staggered sub-columns,
    BECAUSE a hub grows sideways and has to be bounded per side

-   `SchemaGradiaConfig."grid-*": number | boolean`:
    layout of a `grid`: column bounds, tile gaps, and tile width,
    BECAUSE a catalog reads best as evenly sized tiles in stable columns

-   `SchemaGradiaConfig."sequence-*": number`:
    layout of a `sequence`: the gap between the lifelines and between
    the messages,
    BECAUSE an interaction reads top-down only with room between its steps

-   `SchemaGradiaConfig."tree-*": number | boolean`:
    layout of a `tree`: level and sibling gaps, the nodes per row, the
    stacking of leaf siblings, equal node widths, and a horizontal
    orientation,
    BECAUSE a wide or deep hierarchy has to fit the page width

-   `SchemaGradiaConfig."gantt-*": number | string | boolean`:
    layout of a `gantt`: the width and the name of a time unit and the
    marking of the critical path,
    BECAUSE the time scale of a schedule is domain-specific

-   `SchemaGradiaConfig."mark-violation", "layer-numbered", "slice-numbered": boolean`:
    whether violations are marked at all (e.g. the cycles of a `matrix`
    or the cross links of a `tree`) and whether the bands of a `layer`
    or `slice` diagram are numbered,
    BECAUSE a structure which is legitimate in one domain is a flaw in another

### Links

The edges are derived from the `[[xxx]]` references of the node objects
-- from their property values only, or, with `links: all`, from their
descriptions as well, or, with a list of property names, from the
values of these properties only. Every referenced object is lifted to its nearest
ancestor-or-self within the node set, so a reference onto the scenario
of a use case yields an edge onto the use case. With `deep: true` the
references of all descendants of a node object count as its own and the
number of references behind an edge becomes its arity, so a diagram of
coarse objects (like the artifacts of a whole specification) shows the
relations living in their fine-grained parts. With `descend` the
references of the descendants of the listed kinds alone count as the
node's own, uncounted, so one edge per target remains. With `labeled:
true` an edge derived from a property value carries the lower-cased
property key as its label (or, for a `descend` descendant, its
lower-cased kind), telling the edges of different properties apart,
while the edges derived from descriptions stay unlabeled.

An object acting as an edge (`edges`) connects its parent object to the
object its target property references. Where an edge object is a sibling
of its own source instead of a child of it, `edgeSource` names the
property carrying that source, and where the target property named by
`edgeTarget` carries a `list(...)` of references, the edge object yields
one edge per resolvable target. With `edgeGuard`, the value of the named
property follows the name of every such edge in brackets.

As the *nesting* of the objects carries no such reference, `hierarchy:
true` additionally derives a containment edge from every node object to
each of its child objects which is part of the node set.

This is what turns a parent object into the hub of its own children. A
`grid` is edge-less by definition and hence accepts neither `links`,
`edges`, `hierarchy`, `deep`, `descend`, `reverse`, `labeled`, nor
`onlyConnected`.

### Diagrams

An object kind can additionally carry a `diagram` field, which derives
a [Gradia](https://github.com/rse/gradia) diagram for every object of
that kind -- or a list of such diagram configurations, which derives
all of them, in their order. Its `type` selects the diagram shape
(`graph`, `hub`, `grid`, `state`, `layer`, `slice`, `tree`,
`matrix`, `sequence`, `petri`, or `gantt`), `nodes` and
`edges` select the participating objects through
comma-separated `[[xxx]]` reference patterns (`nodes` defaults to the
object itself plus all objects below it, and `local: true` restricts the
matches of both patterns to the object itself plus all objects below it,
as the patterns match corpus-wide), and `center` names the object
a `hub` is projected onto (default: `self`). An edge object of the
center targeting the center itself (a self-reference) places the center
a second time among its outputs, rendered as a dashed "self" node.

A `state` diagram is laid out like a `graph`, but draws a state machine:
where its object kind carries an `automaton`, a single initial
pseudo-state (a dot) leads into every node flagged `initial`, and every
node flagged `final` leads into a single final pseudo-state (a
bullseye), so a final node may still have outgoing edges. A `state`
diagram accepts no `nest`, as every container would be a composite
state needing an initial state of its own.

A `layer` diagram draws a layered architecture: the `nest` container of
a node names the band it sits in, the bands stack top-down in the
document order of their first node and are numbered bottom-up (unless
`config` sets `layer-numbered: false`), and the containers enclosing a
container group its band into a cluster column. The containers are no
nodes there, so the edges ending at a container are dropped, an edge
pointing upwards against the layering is marked as a violation, and
neither `nest.layout`, a lifting `nest.crossing`, nor `ordered` apply.
A `slice` diagram is its side-by-side companion: the bands line up
left-to-right (numbered only with `config` setting `slice-numbered:
true`), the nodes of a band stack top-down, the enclosing containers
group the bands into cluster rows, and an edge pointing back to a left
band closing a direct cycle is marked as a violation.

A `tree` diagram draws a tidy tree (or a forest of them): the `nest`
container of a node becomes its parent, so a child-to-parent reference
like `BROADER` or `PART-OF`, named by `nest.properties`, yields the
tree, while the containers stay nodes. Where such a property carries
several references (like a multiple `INHERITS`), the first one names
the parent and the others further parents. Every other edge (the ones
from the further parents included) is drawn as a dashed cross link and
marked as a violation (unless `config` sets `mark-violation: false`, as
for a legitimate multiple inheritance), so `links: []` derives a pure
tree (plus its further parents). With
`ordered: true` the children follow the document order. A `tree`
diagram accepts neither `nest.layout` nor a lifting `nest.crossing`.

A `matrix` diagram draws a dependency structure matrix: the nodes are
both its rows and its columns, the cell of a row and a column counts the
edges from the one to the other (a numeric arity counting as its
number), and the nodes are ordered topologically (with `ordered: true`
in document order instead), so all entries lie above the diagonal
except the ones of the cycles, which are outlined and marked as
violations (unless `config` sets `mark-violation: false`, as for
relations where mutual references are regular). A `nest` container
partitions its members, and the partitions are outlined on the
diagonal: a container taking part in the relation itself stays a row
and a column of its own, heading its partition, while a mere grouping
object (without any edge) names the partition only. `qualified: true`
puts the shared object kind into the corner. A `matrix` diagram accepts
no `nest.layout`. It usually restricts the `links` onto the very
relation it is about, e.g. `links: [ DEPENDS-ON ]`.

A `sequence` diagram draws the edge objects (`edges`) as its messages,
top-down in document order and never merged, so a repeated message
stays: `edgeSource` and `edgeTarget` name the sender and the receivers,
`edgeKind` the message kind (a `Return` answering the latest unanswered
`Call` of its sender, which activates the callee until then),
`edgeDuration` a duration constraint of a call, and `edgeTime` a time
constraint at a message. Its participants are the senders and receivers
of its messages, lined up in the order the messages first involve
them (unless `nodes` restricts them), so `local: true` usually
restricts the messages onto the own subtree. A `sequence` diagram
derives no reference edges and hence accepts neither `links`,
`hierarchy`, `deep`, `descend`, `reverse`, `labeled`, `nest`, nor
`ordered`, while `edgeKind`,
`edgeDuration`, and `edgeTime` apply to it alone. Its messages are
validated, each violation reported on its edge object: a participant is
created only by the first message it takes part in, takes part in no
message after its destruction, and a duration constraint belongs to a
call answered by a return.

A `petri` diagram draws a Petri net from the reference edges: the node
objects matching `places` are its places (drawn as circles holding their
`tokens` and showing their `capacity`), all other nodes its
transitions, and every edge an arc, where `reverse` turns the edges of
a consuming property into the arcs from the place to the transition, so
both arc directions stem from references of the transitions. Gradia
analyzes the net from its initial marking (within a bounded
exploration budget) and marks the unbounded places (missing
backpressure), the places holding a token in a deadlock, and the dead
and non-live transitions. The net is validated, each violation reported
on its object: the tokens are an integer of at least 0, the capacity one
of at least 1 holding them, and an arc connects a place with a
transition. A `petri` diagram accepts no `nest`, `places`, `tokens`,
and `capacity` apply to it alone, and `tokens` and `capacity` require
`places`.

A `gantt` diagram draws a Gantt chart: the node objects are its tasks
(one row each, a task without a `duration` being a milestone), the
edges its finish-to-start dependencies (so a property referencing the
*preceding* tasks is listed under `reverse`, as a dependency arrow runs
from the predecessor), and the `nest` containers the partitions of its
rows (like in a `matrix`, the containers themselves being no tasks).
The `duration` and `start` options name the properties of the tasks
carrying their duration and earliest start in abstract time units (a
`gantt-unit-name` in `config` labels them), from which Gradia schedules
the tasks as early as possible, draws the slack of every task, and
marks the critical path. The schedule is validated, each violation
reported on its object: the duration and the start are non-negative
numbers, and the dependencies form no cycle. A `gantt` diagram accepts
no `nest` layout or crossing, and `duration` and `start` apply to it
alone.

Instead of naming an existing object, `center` can also declare a
*synthetic* center node, which represents something no specification
object models -- like the solution itself in the middle of a context
diagram. Such a center is labeled from a referenced `source` object (or
one of its properties, via `property`, falling back onto the `label` or
the object name while the property is absent) or a literal `label`, and links
to the `source` object. As the nodes carry no `[[xxx]]` reference to a
synthetic center, `centerEdges` synthesizes the edges from a direction
`property` of the node objects: its `inbound` value maps onto a
node-to-center edge, its `outbound` value onto a center-to-node edge,
and its `both` value onto both edges, each optionally named by the value
of the `labeled` property.

`onlyConnected` drops the edge-less nodes of a diagram (except of a
`hub` or `grid`), `collapse`
(default: `true`) omits a degenerated diagram consisting of a single
node only, `qualified` labels every node with its object kind,
`properties` lists the property names whose values are attached to the
nodes as key/value annotations (with every `[[xxx]]` reference stripped
to its target object name), and `config` passes arbitrary Gradia
rendering options (e.g. `grid-columns-max: 2`) through to the diagram.
As the Gradia defaults are dimensioned for a stand-alone canvas,
SpecBook presets a compact geometry for every diagram, which `config`
overrides: `size-canvas-margin: 8`, `size-node-height-scale: 2`,
`size-font-type`, `size-font-edge`, and `size-font-arity: 19` (about
20% over the Gradia defaults, as the diagrams are embedded at half
their coordinate scale), `size-edge-track-gap: 20` (the parallel edges
spread further apart), `graph-channel-width-max: 1000` (a capped
channel squeezes its many edges into an unreadable bundle),
`hub-node-gap: 10`, `hub-node-count-max: 6` (a `hub` column of more
nodes wraps into two staggered sub-columns), `grid-gap-horizontal: 24`,
`grid-gap-vertical: 12`, and `grid-columns-min: 4` (the square
derivation of the column count otherwise leaves a third of the document
width unused).

`ordered` replaces the layered layout of a `graph` by the document
order of the objects: the top-level nodes stack top-down in that order
(a synthetic container at the position of its first member), while the
members of a container line up left-to-right in it, wrapped by the
Gradia option `graph-columns-max`, so the references of a coarse-to-fine
specification all point backward, i.e. upward or leftward.

`nest` nests the nodes into *container* nodes, drawn as boxes around
their members with the edges crossing the box borders: the first of its
`properties` carrying exactly one resolvable reference names the
container of a node (a container outside the node set is added to it,
labeled and linked like a node, and nested on its own in turn, so a
`NODE` sits in its `TIER` and the tier in the tier it is `PART-OF`),
else with `parent: true` the parent object is the container when part
of the node set, else with `kind: true` a synthetic container per object
kind is. An edge between a container and one of its own members is
dropped, as the nesting already shows it, `layout` selects the shape
the members of every container are laid out with (default: the diagram
type), a `hub` carries no containers, as every container would need a
primary node of its own, and a node nested into itself or into a cycle
is reported. With `crossing: target` an edge crossing a container
boundary ends at the outermost container of its target not enclosing
its source, too, and with `crossing: both` it also starts at the
corresponding container of its source, where the edges coinciding
afterwards merge into one with their arities summed, so the edges
inside a container stay node-to-node while the bundles of references
into a container become single edges onto it.

### Coverage

An object kind can carry a `coverage` field, a list of `[[xxx]]`
reference patterns, which makes every object of that kind report how
much of the objects matching each pattern it references: the *coverage*
is the share of the matching objects (those below the reporting object
itself excluded) which are referenced from the reporting object or one
of its descendants, where a matching object also counts as referenced
through one of its descendants, so a use case is covered as soon as one
of its scenarios is. While the `referenced` field demands the coverage
of an object kind and warns about every lapse, the `coverage` field
merely measures it: the HTML/PDF export renders a coverage table below
the description of the reporting object (one row per pattern, labeled
by the kinds of the matching objects, with the covered and total counts
and the ratio as a bar), the AST exports attach the counts as the
`coverage` field of the object, and the verbose output of `lint` and
`export` states the ratio at its higher levels and names the
unreferenced objects at its highest one.

### Format

An object kind can furthermore carry a `format` field, which controls
how the HTML/PDF export renders the objects of that kind among their
siblings, so that the sibling kinds below one parent can render
differently (e.g. one kind as a table, another as sections). Its `type`
selects the rendering: `complex` (nested sections), `concise` (one
compact table of all sibling objects of the kind), `compact` (one
table of the name and a single cell per object, which renders the
object like `complex`, but without its heading: diagram, properties as
key/value lines, and description, for a kind whose many properties a
table row cannot hold), or the default `auto`, which collapses only the
deepest level into tables.

Inside a `concise` table, unconfigured child kinds implicitly stay
`concise` and render as sub-tables inside the description cells, while
an explicitly configured `type` is always honored, even a `complex`
rendering pressed into a cell. `maxTableColumns` (default: `4`) bounds
the columns of the compact table of the kind (a wider group chunks
its properties into embedded per-object tables, while a `compact`
one ignores it), `maxCellHeight`
(default: `40`) is the percentage a table cell of the kind may exceed
the height of every other non-empty cell of its row before the HTML
export folds its remaining text away, and `withUnusedProps`
(default: `false`) unconditionally renders the defined but unused
properties of that kind, as property table lines or table columns.
Within a `concise` table, the name column takes a fixed fifth of the
width, the description column two shares of the rest, and every property
column one to two and a half shares by its longest word (its header
included), so a property name or a reference kind label never breaks
inside a narrow column. In
the HTML/PDF export, a property absent from an object shows an "empty
set" marker in place of its value, which tells it apart from a property
given with an empty value.
Property lines and table columns follow the property order of the
schema, with properties unknown to the schema appended in document order.
Objects collapsed into tables carry no headings and hence leave the
table of contents and the PDF outline.

SpecBook SPEC Meta Model
------------------------

### Structure

This meta model defines the generic structure of every *Specification*,
whatever its domain: artifacts holding trees of objects, which carry
descriptions and properties.

```ts
type Spec = {
    artifacts:         SpecArtifact[]
}
type SpecArtifact = {
    created:           Date
    modified:          Date
    objects:           SpecObject[]
}
type SpecObject = {
    kind:              string
    id:                string
    anchor?:           string
    paren?:            string
    name:              string
    primary?:          boolean
    description?:      SpecDescription
    properties:        SpecProperty[]
    children:          SpecObject[]
}
type SpecDescription = {
    description:       string
    rationale?:        string
    elaboration?:      string
    embedding?:        string[]
}
type SpecProperty = {
    key:               string
    value:             string
    embedding?:        string[]
}
```

-   `Spec`:
    whole specification: the artifacts the corpus consists of,
    BECAUSE a specification is one corpus of separately authored files

-   `Spec.artifacts: SpecArtifact[]`:
    all artifacts parsed from the Markdown files below the base directory,
    BECAUSE the corpus is parsed as a whole to resolve references

-   `SpecArtifact`:
    single artifact: one level 1 heading plus its file timestamps,
    BECAUSE artifacts are the unit of authoring, review, and generation

-   `SpecArtifact.created: Date`:
    creation timestamp from the `Created:` "frontmatter" field,
    BECAUSE an origin has to survive Git checkouts and file copies

-   `SpecArtifact.modified: Date`:
    last modification timestamp from the `Modified:` "frontmatter" field,
    BECAUSE freshness steers review and reconciliation of an artifact

-   `SpecArtifact.objects: SpecObject[]`:
    root objects of the artifact, opened by its level 1 heading,
    BECAUSE an artifact is the tree below exactly one root object

-   `SpecObject`:
    object of the artifact tree: the atom of a specification,
    BECAUSE every statement needs an addressable, kind-typed carrier

-   `SpecObject.kind: string`:
    kind name of the object (e.g. `ENTITY`), case-sensitive,
    BECAUSE the kind decides which schema rules apply to the object

-   `SpecObject.id: string`:
    locally-unique anchor id, explicitly given or "slugified" from the name,
    BECAUSE every object has to be linkable by a stable handle

-   `SpecObject.anchor?: string`:
    explicit `{{xxx}}` anchor given in the heading, if any,
    BECAUSE an explicit anchor keeps ids stable when names change

-   `SpecObject.paren?: string`:
    parenthesized `(xxx)` token trailing the name, if any,
    BECAUSE one token serves as artifact id, property value, or anchor

-   `SpecObject.name: string`:
    name of the object, as written in its heading or list item,
    BECAUSE the name is the human handle and a reference target

-   `SpecObject.primary?: boolean`:
    whether the `(*)` marker flags the object as primary,
    BECAUSE some kinds have a distinguished member among their peers

-   `SpecObject.description?: SpecDescription`:
    description statement of the object, with its rationale,
    BECAUSE the WHAT alone leaves the WHY of an object unrecorded

-   `SpecObject.properties: SpecProperty[]`:
    key/value properties of the object, in canonical order,
    BECAUSE properties carry the structured, machine-checkable content

-   `SpecObject.children: SpecObject[]`:
    child objects nested one level below this object (RECURSION),
    BECAUSE a specification is a tree, not a flat list of statements

-   `SpecDescription`:
    description of an object: statement, rationale, elaboration, and images,
    BECAUSE the WHAT and the WHY are stored apart to be rendered apart

-   `SpecDescription.description: string`:
    statement text of the description (the WHAT),
    BECAUSE the WHAT is the substance every object has to carry

-   `SpecDescription.rationale?: string`:
    rationale text behind the `, BECAUSE ` split (the WHY),
    up to the end of its paragraph,
    BECAUSE a statement without its WHY cannot be judged or revised

-   `SpecDescription.elaboration?: string`:
    blocks following the paragraph of the rationale (e.g. images or diagrams),
    BECAUSE further content must not end up inside the WHY

-   `SpecDescription.embedding?: string[]`:
    image, diagram source, and source code files embedded via `![xxx](yyy)`,
    inlined at parse time, one entry per file in markup order (those of
    the statement first, those of the elaboration second, and empty for
    an unreadable file),
    BECAUSE the exports have to stand alone, without the image files

-   `SpecProperty`:
    key/value property attached to an object,
    BECAUSE the structured facts of an object belong beside its prose

-   `SpecProperty.key: string`:
    property key, as written in the Markdown content,
    BECAUSE the key selects the schema rule the value is checked by

-   `SpecProperty.value: string`:
    property value, joined from its (possibly wrapped) lines,
    BECAUSE constraints and references are checked against this text

-   `SpecProperty.embedding?: string[]`:
    image, diagram source, and source code files embedded in the value,
    inlined at parse time,
    one entry per file in markup order (empty for an unreadable file),
    BECAUSE the exports have to stand alone, without the image files

SpecBook SCHEMA Model
---------------------

### Artifacts

A schema consists of a YAML file, which is exactly a serialization of
the object model defined by the **SpecBook SCHEMA Meta Model**, or of
several such files, merged in order into one schema (the later files
into the earlier ones, where the objects merge deeply and the elements
of the lists are matched by their identity). If no particular schema is
given, the standard schema configuration bundled with **SpecBook**
applies. Beside it (named `std`), **SpecBook** bundles the meta schema
configuration (named `meta`), which describes a schema configuration
itself, and the project management schema configuration (named `pm`),
which plans the delivery of the solution a specification describes.

SpecBook SPEC Model
-------------------

### Artifacts

A specification consists of Markdown *artifact* files: every `.md` file
below a base directory (recursively, except below `.`-prefixed entries),
whatever its name, while the `file` fields of the SCHEMA Model only tell
where the generated files are created. Every file has to start with
a "frontmatter" block carrying the `Created:` and `Modified:` timestamps
(format `yyyy-LL-dd HH:mm`):

```
---
Created:  2026-06-18 10:18
Modified: 2026-06-18 10:18
---
```

Every level 1 heading opens a new *artifact*, so usually each file
carries exactly one. Several artifacts nevertheless reside in one file
whenever the schema configures the same `file` for them (or the author
places them so): they then follow each other on level 1, below the
single frontmatter block of that file. Both ATX headings (`# <text/>`,
`## <text/>`, ...) and Setext headings (`<text/>` underlined with `===`
or `---`) are supported.

As the timestamps are a property of the *file* and not of the individual
artifact, the normalized Markdown export -- which merges the entire
corpus into a single document -- carries the earliest `Created:` and the
latest `Modified:` timestamp of all artifacts in its single frontmatter
block, so the per-artifact timestamps do not survive this round-trip.

### Object Model

An artifact carries a tree of *objects*. Every object has a mandatory
*kind* (e.g. `ENTITY`), a mandatory *name*, an anchor *id* (explicitly
given or derived from the name, and unique among the sibling objects of
its kind), an optional *primary* marker, optional *properties* (key/value
pairs), an optional *description* statement with an optional rationale,
and optional *child* objects. Which kinds, properties, and nestings are
allowed is defined by the schema.

### Format Variant: Complex Format

This Markdown format to represent objects is usually used on object
hierarchy levels 1-3 (`#`, `##`, `###`). A heading opens the object,
an optional unordered list carries its properties, and the remaining
content up to the next heading is its description:

```
#   <kind/>: <name/>

-   <key/>: <value/>
-   [...]

<statement/>, BECAUSE <rationale/>.
```

The heading level directly reflects the nesting level: a `##` object
becomes a child of the preceding `#` object, a `###` object a child of
the preceding `##` object, etc. Skipping a level (a heading without a
parent object on the level above) is an error.

### Format Variant: Concise Format

This Markdown format to represent objects is usually used on level 4
and deeper. A single unordered list item carries the entire object as
`;`-separated segments -- the `<kind/>: <name/>` head, the `<key/>:
<value/>` properties, and the trailing description -- and may wrap over
multiple (indented) lines:

```
-   <kind/>: <name/>; <key/>: <value/>; [...];
    <statement/>, BECAUSE <rationale/>.
```

A list item is recognized as a Concise Format object (instead of a
property of the enclosing object) by carrying at least one `;` on its
first line. Every segment of the form `<key/>: <value/>` (with a
possibly empty value) becomes a property, unless it contains a
` BECAUSE ` or is the last segment of a `.`-terminated item (as a
description like `Note: xxx` has to survive the round-trip through
exported Markdown); all remaining segments are joined into the
description. Child objects nest as indented list items below their
parent item, where key/value items become properties and concise items
become child objects of that parent:

```
-   <kind/>: <name/>; <key/>: <value/>;
    <statement/>, BECAUSE <rationale/>.

    -   <kind/>: <name/>; <key/>: <value/>;
        <statement/>, BECAUSE <rationale/>.
```

### Format Variant: Grouped Format

This Markdown format to represent objects is a special variant of the
Concise Format. Here, a heading carrying just a *kind* and no `<kind/>:
<name/>` pair opens a *grouping container* instead of an object. The
list items below it are Concise Format items whose kind comes from that
heading, so they start with the (optionally backquoted) name directly:

```
### <kind/>

-   `<name/>`; <key/>: <value/>; [...];
    <statement/>, BECAUSE <rationale/>.
```

The heading kind is taken literally, so `### STATE` groups objects of
kind `STATE`. The grouped objects become children of the object the
heading is nested under. An unquoted name must not contain a `:` (else
the item would look like a key/value pair) -- backquote it in this case.

### Format Usage

When **SpecBook** itself generates specification Markdown, it emits
the Complex Format on levels 1-3 and the Concise Format from level 4
upwards -- unless a descendant of an object carries a description which
no single list item can carry: a multi-line one (a fenced code block, an
ordered list, a blockquote, or multiple paragraphs) or one carrying a
`;` (which a re-parse would split into a spurious property plus a
truncated description). All child objects of such an object then stay in
the Complex Format (as sibling objects have to share the format), with
headings reaching down to level 6. When **SpecBook** edits existing
files, it mirrors the format each existing object already uses.

### Names, Anchors, and Ids

In all formats, the `<name/>` may carry trailing decorations, in any
order:

-   `{{<id/>}}`: the explicit Wiki-style anchor, setting the object id
    (e.g. `## ENTITY: Attendee {{attendee}}`).

-   `(<token/>)`: a parenthesized token with three possible roles: on
    level 1 it becomes the artifact id (e.g. `# DATA: Data Model (DM)`);
    on deeper levels it acts as the implicit anchor id.

-   `(*)`: the *primary* marker, flagging the object as primary (e.g.
    the primary attributes of an entity).

When no explicit id is given, the id is derived by "slugifying" the name
(lowercased, with non-alphanumeric character runs dashed). An explicit
`{{<id/>}}` anchor always takes precedence over a `(<token/>)` id. When
the schema configures a fixed `id` for an object, it has to be
explicitly written in the input, via either `{{<id/>}}` or `(<id/>)`.

### Properties

In the Complex Format, each property is an unordered list item of the
form `<key/>: <value/>`, whose value may continue on the following
indented lines of the item (joined with spaces). In the Concise Format,
each property is a `<key/>: <value/>` segment. A value carrying a `;`
or a ` BECAUSE ` cannot be a segment and has to become a key/value item
nested below the item instead -- a `;` value additionally starting on a
continuation line of that item, as a `;` on the first line of a list
item marks a Concise Format object. The key is matched
against the schema exactly as written and may occur only once per
object, and the value has to satisfy the configured constraint as a
whole.

### Descriptions and Rationales

The description of a Complex Format object is all block content below
its heading (up to the next heading) except the property list:
paragraphs, blockquotes, ordered lists (e.g. scenario steps or test
case procedures), and fenced code blocks. A fenced code block of
language `gradia` is skipped, as it is the derived diagram which
**SpecBook** itself emits into exported Markdown and which must not
become authored content on a re-parse. A fenced code block of language
`mermaid` (alias `mmd`) or `d2` is a [Mermaid](https://mermaid.js.org/)
or [D2](https://d2lang.com/) diagram, which the HTML/PDF export renders
as a diagram instead of as code (see "Diagram Embeddings" below). A
fenced code block of any other known language is a syntax-highlighted
code listing (see "Code Listings" below). In
the Concise Format, the description is formed by the non-property
segments of the item, so a description carrying a `;` cannot be a
segment either and forces its object into the Complex Format.

A description is split into its *statement* and *rationale* at the first
`, BECAUSE ` (or `, **BECAUSE** `) occurrence:

```
The event is created and configured but not visible to attendees,
BECAUSE an event needs a private setup phase.
```

The `, BECAUSE ` keyword is the source syntax and stays English in every
document language, while the HTML/PDF export follows the bold `BECAUSE`
with its non-bold, lower-case translation in parentheses into the
language of the `LANG` property of the title object (`BECAUSE (weil)`
for `de`, `BECAUSE (parce que)` for `fr`, and so on, while `en` and an
unknown language render the bare `BECAUSE`).

The rationale ends with its paragraph: all blocks following it (further
paragraphs, embedded images, and diagrams) form the *elaboration*, which
is rendered below the statement and its rationale, so the description
of a Complex Format object can state its WHAT and WHY first and
illustrate them afterwards:

````
The event is created and configured but not visible to attendees,
BECAUSE an event needs a private setup phase.

![Event Lifecycle](event-lifecycle.mmd)
````

### Wiki-Style References

A `[[<reference/>]]` anywhere in a name, property value, description, or
rationale (except inside a fenced code block or an inline code span,
whose code stays verbatim, so e.g. a shell test `[[ -f x ]]` is no
reference) is a Wiki-style
reference to another object, which is checked
for unique resolvability and rendered as a hyperlink in the HTML/PDF
exports. A reference is a `.`-separated path of segments, where each
segment matches a single object as:

-   `<id/>`: the object id or explicit anchor (e.g. `[[attendee]]`)
-   `<name/>`: the object name (e.g. `[[Attendee]]`)
-   `<kind/>:<name-or-id/>`: kind-qualified (e.g. `[[ENTITY:Event]]`)
-   `<kind/>:*` or `*`: wildcards (for match sets, see below)

Each part can be double-quoted to allow spaces, dots, and colons inside
it (e.g. `[["Vue.js"]]`, whose dot would otherwise be taken as a path
separator). A multi-segment path matches object chains connected by
direct parent-to-child steps, where the leading segments up to the root
may be omitted (e.g. `[[FV.relay]]` matches the object `relay` directly
below the artifact with id `FV`).

A reference has to resolve to exactly one object: a single-segment
reference tries the variants (1) id/anchor, (2) name, and (3)
`<kind/>:<name-or-id/>` in order, where the first variant yielding any
matches decides; several matches are narrowed down to the ones nearest
to the referencing object, i.e. sharing the longest ancestor chain with
it (so `[[STATE:Draft]]` inside a lifecycle picks the `Draft` state of
this very lifecycle, even if other lifecycles carry a `Draft` state,
too); still several matches are an ambiguity and zero matches an
unresolvable reference, both reported by the linter. Wildcard references
resolve into match *sets* and are used in the schema configuration to
constrain reference-valued properties (e.g. `[[PERSONA:*]]` or
`[[DM.ENTITY:*]]`).

### Image Embeddings

A Markdown image `![<alt/>](<file/>)` inside a description or property
value embeds a local image file, resolved relative to the artifact file:
SVG files are inlined as-is; PNG/JPEG/WebP files are embedded as base64
`data:` URLs. URLs and other file types are left untouched. The
HTML/PDF export optimizes the embedded images on its own (downscaled
and re-encoded PNG/JPEG/WebP, minified SVG), so the files can stay in their
original resolution. Like a diagram, an embedded image (except the logo
of the title page) folds, maximizes, and is omitted (`-O diagram:image`,
or by nesting level) in the HTML/PDF export, while the AST exports keep
it.

A page of a PDF document is embedded like an image --
`![<alt/>](<file/>.pdf)` for the first page, or
`![<alt/>](<file/>.pdf#page=<n/>)` for the 1-based page number `<n/>` --
where the document is inlined at parse time. The exports convert the
page through `pdfjs-dist` into a vector SVG with its texts as glyph
outlines and then treat it exactly like an embedded SVG image, while a
page failing to render (e.g. an absent page number) is omitted with a
notice. A presentation (e.g. PowerPoint), a spreadsheet (e.g. Excel), or
any other office document is embedded through its PDF export, which
carries its exact rendering and fonts.

A reference carrying the `{theme}` placeholder -- e.g.
`![Logo](logo-{theme}.svg)` -- is a *theme-aware* embedding: it expands
into the two variants `light` and `dark`, both of which have to exist and
both of which are embedded, as two consecutive entries in this order. The
HTML export shows just the variant matching the color theme currently
active in the document, while the PDF export (like print in general)
always uses the `light` variant.

An image without a dark variant is treated on the dark theme of the HTML
export as its `dark` fragment parameter says (see "Fragment Parameters"
below), while print always keeps it as it is. An image defaults to
`dark=auto`, which inverts it (with its hues rotated back) if it most
likely draws dark lines onto a transparent or light canvas: an SVG if it
neither adapts itself (via `light-dark()` colors, `prefers-color-scheme`
rules, or a `color-scheme` declaration, which follows the color theme of
the document anyway), nor embeds a raster image, nor paints a background
which is not light, and a raster image (PNG/JPEG/WebP) if at least 60%
of its pixels are transparent or near-white and the others are dark on
average and of a few colors only (unlike a photo or a colorful
screenshot). As the detection cannot tell a logo or illustration with
brand colors from a line drawing, `#dark=none` keeps such an image as it
is, while `#dark=invert` forces the inversion (e.g.
`![Overview](overview.svg#dark=invert)`). A
[draw.io](https://www.drawio.com/) diagram is best embedded as its
editable SVG (`.drawio.svg`, which draw.io keeps current on every save)
with its "Adaptive Colors" page setting on "Automatic", as it then
adapts all its colors itself. A theme-aware embedding ignores the
fragment, as its `dark` variant already serves the dark theme.

The reference-style image `![<alt/>][<label/>]` embeds the image of its
definition `[<label/>]: data:image/<type/>;base64,<data/>` (SVG, PNG,
JPEG, or WebP, where a `;dark=invert` or `;dark=none` parameter behind
the type carries the treatment on the dark theme, which the export
always resolves for an SVG) in the same file, the only supported link
definition.
This is the form the normalized Markdown export emits for every embedded
image (a theme-aware one by its `light` variant), with the definitions
at the end of the document, so it stands alone without the image files.
Author the inline form; the reference-style one is for re-parsing only.

### Diagram Embeddings

A [Mermaid](https://mermaid.js.org/) or [D2](https://d2lang.com/)
diagram is either written inline into a description as a fenced code
block of language `mermaid` (alias `mmd`) or `d2`, or kept in a file of
its own and embedded like an image -- `![<alt/>](<file/>.mmd)`,
`![<alt/>](<file/>.mermaid)`, or `![<alt/>](<file/>.d2)` -- inside a
description or property value, where its source is inlined at parse time.
The HTML/PDF export renders every such diagram (Mermaid through
`beautiful-mermaid`, D2 through `@d2lang/d2`, laid out by its TALA
engine unless the diagram configures another `layout-engine`) in the
theme colors of the document, once per color theme, like a theme-aware
image. It folds,
maximizes, and is omitted (`-O diagram:code`, for diagrams as code, or
by nesting level) like a derived Gradia diagram. A diagram failing to render
is omitted with a notice. The normalized Markdown and the AST exports
carry the source of a fenced diagram as part of the description, and an
embedded diagram file as its rendered SVG (the `light` variant).

### Code Listings

A code snippet is either written inline into a description as a fenced
code block of a known language (any language id or alias of
[Shiki](https://shiki.style/), like `ts`, `java`, `css`, or `html`), or
kept in a source code file of its own and embedded like an image --
`![<alt/>](<file/>.<ext/>)`, where `<ext/>` is such a language id or
alias (e.g. `.ts`, `.java`, `.css`, `.html`) -- inside a description or
property value, where its source is inlined at parse time. A fenced code
block of no or an unknown language stays plain preformatted text.

The HTML/PDF export renders every such snippet as a *code listing* in
DejaVu Sans Mono, with line numbers and with its keywords, operators,
and punctuation in the accent color and bold, its literals in the signal
color, and its comments in the dim color and italic. A code listing
folds, maximizes, and is omitted (`-O diagram:listing`, or by nesting
level) like a diagram.

A fenced code listing takes whitespace-separated parameters behind its
language, and an embedded one takes them as its fragment (see "Fragment
Parameters" below):

-   `start=<n/>` (fenced only): the number of the first line (default `1`).
-   `lines=<a/>-<b/>` or `lines=<a/>` (embedded only): the excerpt of the
    1-based lines `<a/>` to `<b/>` (or line `<a/>` alone), numbered from
    `<a/>`, where an empty range is reported as an error.
-   `mark=<a/>[-<b/>][,...]`: the lines or line ranges to mark (in the
    shown line numbers) on a very light signal background.

````
```ts start=10 mark=12-13
const greeter = new Greeter("World")
```

![Greeter Class](greeter.ts#lines=5-20&mark=8,12-14)
````

The AST exports carry an embedded source code file as its
`data:text/x-code;lang=<lang/>;start=<n/>[;mark=<hunks/>];base64,<data/>`
URL, while the normalized Markdown export turns one of a description into
a fenced code block (with its `start` and `mark` parameters) at the end
of the elaboration, and keeps one of a property value as a
reference-style image definition of that URL.

#### Fragment Parameters

The fragment of an embedding reference is a list of `<key/>=<value/>`
parameters joined by `&`, in any order and each at most once, with the
values optionally URI-encoded (e.g. `%20` for a space): `page`
(documents), `dark` (documents and images), and `lines` and `mark`
(source code files, see "Code Listings" above). A fragment carrying any
other key or an invalid value is reported as an error. The `dark`
parameter selects the treatment on the dark theme of the HTML export,
while print always shows the original: `dark=invert` inverts the
embedding with its hues rotated back, `dark=none` shows it as it is, and
`dark=auto` (the default) decides by the content of the image or the
rendered document page (inverting a light canvas with dark ink, but
neither a dark one nor one carrying a photo), as an image and a document
page can be anything (line drawings, photos, logos); e.g.
`![<alt/>](<file/>.pdf#page=3&dark=none)` keeps a page which the
detection would invert, but whose colors have to stay.
