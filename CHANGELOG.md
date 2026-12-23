
ChangeLog
=========

1.7.0 (2026-12-23)
------------------

-   IMPROVEMENT [code, docs]: Reference Matrix in Schema Configuration Export
    The `-S`/`--schema` document carries a `META: Reference Matrix` artifact, which counts the
    references between all object kinds across all artifacts and artifact kinds.

-   BUGFIX [code]: Missing Reference Targets in Schema Configuration Export
    The artifact kind graphs and the hub diagrams of the `-S`/`--schema` document draw an edge to
    every target of a reference instead of to the first one only.

-   BUGFIX [code]: Anchors of Non-ASCII Names
    Keeps all Unicode letters and digits in the derived ids, so Cyrillic, Greek, or CJK names no
    longer collide (while the derived anchors of names with umlauts change, like `übersicht`).

-   BUGFIX [code]: HTML Export Widget Corrections
    Honors `maxCellHeight: 0`, keeps the text folds of filtered rows, badges values by their own
    schema property, accepts a `%` in object ids, and hides an open overlay in print.

-   BUGFIX [code]: Markdown and Schema Configuration Export Corrections
    Keeps the blank lines of fenced code blocks in the Markdown export, and the numbering and
    dashes behind inline code spans in the descriptions of the `-S`/`--schema` document.

-   BUGFIX [code]: Unresolved YAML Aliases and Rationale Embeddings
    Reports an unresolvable YAML alias in the schema or project configuration with its file, and
    warns about an embedding inside a rationale, which was silently lost before.

-   BUGFIX [code]: Remote Reference and Watch Freshness
    Notices new npm versions in long-running processes, expands `${VAR?}` in `.npmrc` files like
    npm, and no longer repeats a failed re-export of `--watch`/`preview` every 30 seconds.

-   BUGFIX [code]: Literal Characters in Git Exclude Rules
    Takes parentheses, braces, pipes, double quotes, plus signs, trailing tabs, and an escaped
    `\[!` in the `-g`/`--gitignore` rules literally, exactly like Git.

-   BUGFIX [code]: Standard Schema Configuration Constraints
    Accepts `AMQP` interfaces, rejects cyclic `DIALOG-PATTERN` compositions, limits four
    properties to `REQUIREMENT` targets, and shows the patterns in the principle hub diagrams.

-   BUGFIX [code, docs]: Schema Configuration and Option Descriptions
    Corrects the lists, the `X..Y` ranges, and the artifact names in the bundled schema
    configurations, and the descriptions of `onlyConnected` and the MCP option `gitignore`.

-   BUGFIX [code]: Coverage, Code Spans, and Logo in HTML/PDF Export
    Shows the reference coverage of objects rendered as table rows, no longer breaks code spans
    inside operators like `>=`, and converts a PDF page `LOGO` for the PDF page header, too.

-   BUGFIX [code]: Reference, Base Directory, and Git Ref Parsing
    Checks the references behind a leading three-backtick code span, expands brace-only `-b`
    patterns like `spec/{a,b}`, and fetches `github:` refs carrying a `#` correctly.

-   BUGFIX [code]: Closed Pipes, Re-Created Files, Repeated Kinds, and Gantt Order
    Ends silently on a closed output pipe, notices re-created files on `--watch` at once, exports
    kinds occurring three times with `--schema`, and orders nested `gantt` tasks by document.

-   BUGFIX [code]: Standard Schema Configuration Hub Diagrams and Constraints
    Shows all related objects in the API, UI, and architecture hub diagrams, limits seven more
    properties to `REQUIREMENT` targets, and rejects cyclic `BASE` references of a `TYPE`.

-   BUGFIX [docs]: Meta Model and Rejected Diagram Fields
    Corrects the introduction of the SPEC meta model and completes the lists of the fields a
    `grid` and a `sequence` diagram reject in the format description.

-   REFACTOR [code]: Split Schema Configuration Generator
    Splits the generator of the `-S`/`--schema` document along its phases and shares the
    duplicated property lists of the meta schema configuration through YAML aliases.

-   REFACTOR [code]: Split Diagram Derivation and Share Font Face Rules
    Splits the over-long diagram derivation along its selection, filtering, and validation steps
    and generates the font faces of the HTML export through a single stylesheet mixin.

1.6.7 (2026-12-15)
------------------

-   UPDATE [infr]: Upgrade NPM Dependencies
    Upgrades the NPM dependencies (`@d2lang/d2` 0.4.0, `playwright` 1.66.0, `marked`, `tar`,
    `glob`, `@rse/gradia`, `fastify`, and others).

-   UPDATE [code, infr]: Upgrade NPM Dependencies
    Upgrades the NPM dependencies (`tar` 8, `glob` 15, `@d2lang/d2` 0.3.0, and others) and hands
    the downloaded GitHub tarball straight to `tar` for the extraction of `github:` references.

-   UPDATE [othr]: Sync Broadcast Sample with Its Application
    Merges the manager and administrator personas into one and splits the moderator's answer into
    a public reply and a direct reply through the support lane.

1.6.6 (2026-11-25)
------------------

-   FEATURE [code, docs]: Multiple Base Directories
    `-b`, `SPECBOOK_BASEDIR`, and `basedir` accept several directories or glob patterns, whose
    `.md` files jointly form the specification, while `init` fills the first, literal one.

-   IMPROVEMENT [code]: Concurrent Schema Configuration Search
    Queries the npm registry and GitHub concurrently in `search`, so the search takes the longer
    instead of the sum of both round-trips.

-   BUGFIX [code]: Remote Schema Configuration Containment
    Keeps the glob matches of a remote package inside it (also through brace expansions) and
    rejects the npm package names `.` and `..`, so no reference leaves its package or cache entry.

-   BUGFIX [code]: Gantt Dependency Cycle Location
    Reports a dependency cycle of a `gantt` diagram on a task of the cycle instead of on the task
    the search started at.

-   BUGFIX [code]: HTML Export Widget Corrections
    Folds a nested table by the `maxCellHeight` of its own object kind (like `--omit text:long`)
    and unmarks the anchored table of contents entry when the scroll meter strips the URL hash.

-   BUGFIX [code]: Rationale Images, Center Edge Values, and Overlap Reports
    Re-bases the image references of a rationale in the Markdown export, accepts the `centerEdges`
    values in code spans, and reports no single file defining an artifact twice as an overlap.

-   BUGFIX [code]: Diagram Merging, Code Span References, and Manifests
    Merges two single diagrams of different types as two, ignores code span `[[...]]` in the
    relation and `automaton` checks, and tolerates a `null` `specbook.schema` manifest entry.

-   BUGFIX [code]: Live Preview Placeholder and Fold Listener
    Updates a placeholder page whose first export finished before it connected, and drops the cell
    text fold resize listener on every body swap instead of leaking the swapped-out body.

-   BUGFIX [code]: Dark Theme Detection, Omitted Cell Texts, and Verbose Figures
    Honors the `viewBox` origin and non-painting shapes on the SVG background check, keeps a fitting
    last word under `--omit text:long`, and corrects the coverage and image figures.

-   UPDATE [infr]: Upgrade NPM Dependencies
    Upgrades the NPM dependencies.

-   CLEANUP [code]: Code Lint Corrections
    Splits the over-long class diagram, diagram derivation, and chunked table functions, merges the
    duplicated tab styles, drops the dead property fold height, and corrects drifted comments.

-   CLEANUP [code]: Further Code Lint Corrections
    Splits the over-long schema export, lint, diagram spec, and HTML functions, derives the tab
    offsets from one formula, deduplicates the MCP options, and corrects drifted comments.

1.6.5 (2026-11-22)
------------------

-   UPDATE [infr]: Upgrade `source-code-error` to 1.2.1
    The new version depends on the deduplicated `strip-ansi` 6.0.1 instead of the outdated 6.0.0.

-   BUGFIX [infr]: Re-Runnable Website Deployment
    Names the Pages artifact per run attempt (like ASE), so a re-run no longer fails to find it.

1.6.4 (2026-11-22)
------------------

-   UPDATE [infr]: No High Advisories in Transitive NPM Dependencies
    Upgrades `@rse/mrcs`, `@rse/nunjucks-addons`, and `json-asty`, and pins fixed versions of
    `underscore`, `axios`, and `fast-xml-parser` via overrides.

1.6.3 (2026-11-11)
------------------

-   BUGFIX [othr]: Bring Website in Sync with Tool
    Documents `query`, `-S`, `-P`, `std`/`meta`/`pm`, the rationale syntax, and more, and corrects
    the outdated claim that only the schema's `file` entries are loaded as specification files.

-   UPDATE [infr]: Upgrade NPM Dependencies
    Upgrades the NPM dependencies of the tool and the website (like `marked`, `playwright`,
    `commander`, `astro`, and `tailwindcss`) and the website's PDF.js viewer.

-   UPDATE [othr]: Refresh Website Samples and Contributors
    Refreshes the Broadcast sample exports of the website and thanks Carol Gutzeit, Zoltan Ruzman,
    and Michael Schäfer as contributors.

-   CLEANUP [infr, othr]: Bring README and AGENTS in Sync with Implementation
    Fixes the sample commands, the skill usage, and the stale `build-watch`/`lint-watch` targets,
    and documents `describe -z 0`, the website PDF.js viewer, and its GitHub Pages deployment.

1.6.2 (2026-11-02)
------------------

-   IMPROVEMENT [code, infr, othr]: Type Guards for Query Results
    The API type guards `isSpecification`, `isArtifact`, and `isObject` narrow the results of
    `query()` and `parent()`, so scripts no longer cast the generic `SpecNode` results.

-   UPDATE [infr]: Upgrade NPM Dependency Shiki
    The code listing highlighter `shiki` is upgraded from version 4.5.0 to 4.6.0.

-   CLEANUP [code]: Proofread Schema Configuration Descriptions
    Fixes spelling, punctuation, and hyphenation in the `desc` texts of the bundled `pm` and `std`
    schema configurations.

-   REFACTOR [code]: Various Code Cleanups
    Simplifies the code of the parser, the diagrams, the coverage, the HTML/PDF/Markdown exports,
    and the query module, without changing their behavior.

1.6.1 (2026-11-02)
------------------

-   IMPROVEMENT [code]: Specification Query API and Command
    The new API method `load()`, CLI command `query`, and MCP tool `specbook_query` query the
    validated AST with ASTq selectors (plus `refs()` and text helpers), so scripts can generate
    documents.

1.6.0 (2026-11-01)
------------------

-   CHANGE [code]: Every Markdown File Below the Base Directory Is Specification
    `lint`, `export`, and `preview` parse and observe all `.md` files below the base directory
    (added files included), while the `file` fields of the schema drive `init` only.

-   CHANGE [code, spec]: Runtime View Artifact (BREAKING: File Renumbering)
    The new artifact `ARCH: Runtime View` (`26-ARCH-RV`) precedes the moved Concurrency View, so
    rename the files: `28-CO` → `27-CO`, `26-TS` → `28-TS`, `27-DA` → `29-DA`, and `29`–`34` by +1.

-   IMPROVEMENT [spec]: Project Management Schema Configuration
    The new bundled schema configuration `pm` (charter, organization, governance, scope, work
    breakdown, schedule, risks, change log) plans the delivery of a solution beside its spec.

-   IMPROVEMENT [code]: Gantt Chart Diagrams
    The new diagram type `gantt` (options `duration`, `start`) draws the nodes as scheduled
    tasks and milestones with their dependencies, slack, and critical path, validated like Gradia.

-   CLEANUP [spec]: Backward-Only Kind References
    The Deployment View defines its networks before its nodes, so the standard schema carries no
    reference onto an object kind defined later anymore.

-   IMPROVEMENT [code, spec]: Petri Net Diagrams of the Concurrency View
    The new type `petri` (options `places`, `tokens`, `capacity`, `reverse`) draws and analyzes the
    new Concurrency View resources as places between the units consuming and producing them.

-   IMPROVEMENT [code]: Two-Row Folding Panel
    The folding tab of the HTML export slides out a panel like the artifact filter tab, holding the
    Gradia diagram types in its first row and the controls from the diagrams as code on in a second.

-   IMPROVEMENT [code]: Interactions in the Component, Role, and Context Entity Hubs
    The new diagram option `descend` attributes the references of descendants of listed kinds to
    their node, so the hubs show the interactions whose messages involve their center object.

-   IMPROVEMENT [code]: Sequence Diagram Message Validation
    The messages of a `sequence` diagram are validated like Gradia does (participant lifecycle,
    durations on answered calls only), reporting a violation on its edge object at lint time.

-   IMPROVEMENT [spec]: Traceability Coverage Reports
    The standard schema reports coverage on the Functionality, Runtime, Concurrency, and Deployment
    Views, the Authorization Model, and the Dialog Storyboard, tracing requirements down to nodes.

-   IMPROVEMENT [code]: Content-Aware Table Column Widths
    The property columns of the concise (also split) tables take one to two and a half shares by
    their longest word, so a reference kind label or a property name no longer breaks inside.

-   IMPROVEMENT [code]: Sequence Diagrams
    The new diagram type `sequence` draws edge objects as messages with the options `edgeKind`
    (`Call`, `Signal`, `Return`, `Create`, `Destroy`), `edgeDuration`, and `edgeTime`.

-   IMPROVEMENT [code]: Multiple Instances in Diagrams
    The new object kind field `multiple` draws an object whose instance count property matches a
    pattern (like `0..n`) as a stack of node boxes, used for deployment nodes and runtime units.

-   IMPROVEMENT [code]: Slice and Tree Diagrams
    The new types `slice` (side-by-side bands) and `tree` (tidy tree, from a `nest` reference like
    `BROADER`) are added, the latter used for the glossary, roles, datatypes, and deployment.

-   IMPROVEMENT [code]: Coverage Lapses Marked in Diagrams
    The new diagram option `markUncovered` draws objects lacking their demanded (`referenced`) or
    reported (`coverage`) coverage with a violation border, used on the standard overviews.

-   BUGFIX [code]: Reserved Diagram Property Names
    A diagram property named like a node attribute Gradia consumes (e.g. `mark` or `layer`) is
    rejected by the schema configuration check, as it silently altered the node before.

-   IMPROVEMENT [code]: Multiple Diagrams and Matrix Diagrams
    An object kind can configure a list of diagrams, and the new type `matrix` draws a dependency
    structure matrix, used for components, data model entities, requirements, and dialog patterns.

-   IMPROVEMENT [code]: Layer Diagrams
    The new diagram type `layer` draws the `nest` containers as stacked, numbered bands, and
    replaces the tile grid of the Technology Stack in the standard schema configuration.

-   IMPROVEMENT [code]: Diagram Node Badges
    The new object kind field `badge` draws a fixed or a property-mapped icon into the diagram
    nodes, used by the standard schema for roles, personas, entities, interfaces, and components.

-   IMPROVEMENT [code]: State Diagrams
    The new diagram type `state` draws the `automaton` flags as initial/final pseudo-states and
    is used for the lifecycles of the standard schema, plus the edge label option `edgeGuard`.

-   IMPROVEMENT [code]: Schema Configuration Export
    The new option `-S`/`--schema` of `export` and `preview` renders the effective schema
    configuration itself as a SpecBook document, generated against the bundled meta schema (`-c meta`).

-   IMPROVEMENT [code]: Semi-Bold Markdown Bold in Descriptions
    The Markdown bold (`**...**`) of the descriptions renders semi-bold in the HTML/PDF export,
    so it stands out from the prose without the weight of the headings and object kinds.

-   IMPROVEMENT [code]: Line Breaking of Long Inline Code Spans
    An inline code span breaks behind its commas, semicolons, and pipes, and else inside a word,
    so a long space-less span like a value expression no longer overflows its table cell.

-   BUGFIX [code]: No References Inside Inline Code Spans
    A `[[...]]` inside an inline code span is plain code now, like inside a fenced code block,
    instead of being expanded into link markup, which the code span then showed as raw HTML.

-   IMPROVEMENT [code]: Accent-Colored Mermaid Class Boxes
    The class boxes of a Mermaid class diagram carry a light title on a dark accent header and
    their members in accent colors (on a dark body on the dark theme), instead of Mermaid's grey.

-   IMPROVEMENT [code]: Recurring Artifacts
    A level 1 object kind configured with neither `name` nor `id` is matched by any number of
    level 1 objects of its kind, all in its `file`, so a catalog of equally shaped artifacts works.

-   IMPROVEMENT [code]: List-Valued Diagram Edge Targets
    An `edgeTarget` property carrying a `list(...)` of references yields one edge per target, and
    the new diagram flag `local` restricts the `nodes`/`edges` patterns to the subtree of the object.

-   IMPROVEMENT [code]: Remote Schema Configurations
    `-c` accepts the remote references `npm:`, `github:`, and `http[s]:` (cached, per `--fetch`),
    and `specbook search` finds the shareable schema configurations on npm and GitHub.

-   IMPROVEMENT [code]: Sample Scaffolding of `init`
    The new option `-s`/`--sample` of `init` scaffolds one lint-clean sample object per allowed
    object kind, with placeholder values satisfying the schema, so the format is learnable from it.

-   IMPROVEMENT [code]: PDF Export of Very Large Specifications
    The PDF export waits for `load` without a timeout and its HTML omits the screen-only scripts and
    the ToC side panel, so huge specifications finish.

-   IMPROVEMENT [code]: Batched Layout of the Cell Text Folds
    The client-side cell text folding measures all cells before it cuts any, so it no longer forces
    a full layout per cut, which stalled large documents (contributed by Matthias Brusdeylins).

-   IMPROVEMENT [code]: Artifact Filter Tab of the HTML Export
    A new brand bar tab slides out a grid of the artifact kinds and their top-level artifacts, whose
    enabled ones show entirely, while elsewhere only the transitively referenced objects stay visible.

-   IMPROVEMENT [code]: Rationale Keyword in the Document Language
    The HTML/PDF export follows the `BECAUSE` of the rationales with its translation into the `LANG`
    of the title object, like `BECAUSE (weil)` for `de`, through an internal mapping.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The NPM dependencies were updated.

1.5.2 (2026-10-10)
------------------

-   IMPROVEMENT [spec]: Grouping of Non-Functional Requirements
    The Non-Functional Requirements artifact gets a `GROUP` kind (a quality goal spanning the
    categories, drawn as a box around its requirements) and the requirements a `GROUP` property.

1.5.0 (2026-10-10)
------------------

-   IMPROVEMENT [spec]: Architecture Tenets Artifact in the Standard Schema
    The new ARCH artifact `Architecture Tenets` (AT) holds the architecture maxims and principles
    the decisions, tactics, and aspects reference via `GUIDED-BY`; the artifacts after it renumber.

-   IMPROVEMENT [spec]: Architecture Patterns Artifact in the Standard Schema
    The new ARCH artifact `Architecture Patterns` (AP) holds the reusable structural patterns the
    components, tactics, decisions, and code patterns reference; the artifacts after it renumber.

-   IMPROVEMENT [spec]: Compact Tables for the Requirements
    The requirements of the Functional Requirements and Non-Functional Requirements artifacts now
    render as `compact` tables, as their many properties no longer fit a concise table row.

-   IMPROVEMENT [spec]: Grouping and Dependencies of Functional Requirements
    The Functional Requirements artifact gets a `GROUP` kind (an epic or feature, drawn as a box
    around its requirements) and the requirements a `GROUP` and an acyclic `DEPENDS-ON` property.

-   IMPROVEMENT [code]: Lay Out D2 Diagrams With TALA By Default
    The embedded D2 diagrams are now laid out by the TALA engine of `@d2lang/d2` by default,
    while a diagram's own `d2-config` `layout-engine` still wins.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The NPM dependencies were updated.

1.4.1 (2026-10-08)
------------------

-   IMPROVEMENT [code]: Create Project Configuration on Initialization
    `specbook init` now persists the effective `config` and `basedir` into a new `.specbook.yaml`
    in the working directory, unless one already applies.

-   IMPROVEMENT [code]: Seed Title Properties on Initialization
    `specbook init` now seeds the `META: Title` artifact with the properties the exports interpret
    (`LOGO`, `TITLE`, ..., `PAPER-SIZE`), each with its rendering default, as far as configured.

-   IMPROVEMENT [spec]: Optional Artifact Contents in the Standard Schema
    The properties and child object kinds of all artifacts are now optional, so a freshly
    initialized specification (`specbook init`) already lints cleanly instead of failing.

-   IMPROVEMENT [code]: Diagram Center Label Falls Back on Absent Property
    A synthetic diagram `center` whose `source` lacks the `property` now takes its `label` or the
    name of the source object, instead of failing the diagram.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The NPM dependencies were updated.

1.4.0 (2026-10-04)
------------------

-   IMPROVEMENT [code]: Lined Instead of Striped Property Tables
    The property tables drop their row stripes for a tinted key column, a transparent value column,
    and thin grey row lines, and attach seamlessly to the cell borders inside `compact` tables.

-   IMPROVEMENT [code]: Fixed-Width Name Column of the Object Tables
    The name column of the concise/compact tables and the key column of the property tables take
    a fixed 20%, so all tables align, while the property columns share the remaining 80%.

-   IMPROVEMENT [code]: Sub-Headers in the Compact Object Format
    The content cell of a `compact` table leads its diagram, properties, and description with the
    sub-headers "Diagram", "Properties", and "Description", styled like the chunk headers.

-   FEATURE [code]: Compact Object Format
    The new `format` type `compact` renders a table whose single content cell holds the hub diagram,
    properties, and description; used for `COMPONENT`, `PREMISE`, `TERM`, and `PERMISSION`.

-   FEATURE [spec]: Code Patterns Artifact in the Standard Schema
    The new `ARCH: Code Patterns` artifact (after Design Decisions) records `CODE-PATTERN` objects
    showing as a listing how a recurring concern is coded (`APPLIES-TO`, `REALIZES`, `DECIDED-BY`).

-   REFACTORING [spec]: Dialog Pattern Kind Renamed to `DIALOG-PATTERN`
    The `PATTERN` kind of `UXUI: Dialog Patterns` is now `DIALOG-PATTERN` (headings and `[[...]]`
    references alike), which frees the name for the code patterns and reads unambiguously.

-   FEATURE [code]: Syntax-Highlighted Code Listings
    Fenced code blocks and embedded source files (`#lines=`, `#mark=`) render via Shiki with line
    numbers and themed keywords/literals/comments in DejaVu Sans Mono, and fold, maximize, omit.

-   FEATURE [code]: Embedded Mermaid and D2 Diagrams
    Fenced `mermaid`/`mmd`/`d2` blocks and embedded `.mmd`/`.mermaid`/`.d2` files are rendered
    as themed diagrams, which fold, maximize, and omit (`-O diagram:code`) like Gradia ones.

-   FEATURE [code]: Embedded PDF Pages
    Embedded `.pdf` files (`#page=<n>` selecting the page) are converted to vector SVG with lazily
    loaded `pdfjs-dist`/`@napi-rs/canvas` and then treated exactly like embedded SVG images.

-   IMPROVEMENT [code]: Embedded Images Fold and Maximize
    Embedded SVG/PNG/JPEG/WebP images (except the title page logo) fold, maximize, and omit
    (`-O diagram:image`) in the HTML/PDF export exactly like the embedded diagrams.

-   FEATURE [code]: Dark Theme Treatment of Embeddings
    The `dark` fragment parameter of images and PDF pages selects `invert`, `none`, or `auto`
    (the default, detecting light pages with dark ink) as their treatment on the dark theme.

-   BUGFIX [code]: Rationale Ends with Its Paragraph
    The blocks following a `, BECAUSE ` paragraph ended up inside the rationale and lost their
    embeddings and diagrams, and now form the new description `elaboration` instead.

-   BUGFIX [code]: Self-Adapting SVG Images Follow the Document Theme
    An SVG image with `light-dark()` colors followed the system color scheme instead of the
    document theme, as the HTML export now sets `color-scheme` on every image on screen.

1.3.2 (2026-09-29)
------------------

-   UPDATE [infr]: Upgrade NPM Dependencies
    The NPM dependencies were updated.

1.3.1 (2026-09-22)
------------------

-   BUGFIX [code]: Git Exclude Rules Matched Exactly like Git
    A trailing `/**` no longer excludes the directory itself, `[!...]` classes, `core.ignoreCase`,
    and leading/escaped trailing whitespace are honored, and `core.excludesFile` is expanded by Git.

-   BUGFIX [code]: References Inside Diagrams and Automata Resolved Completely
    The diagram derivation matched `[[...]]` on the raw instead of the plain property text, and the
    automaton checks took only the first reference of an edge, so edges and transitions got lost.

-   BUGFIX [code]: Artifact and Configuration Inputs Handled Robustly
    A UTF-8 byte order mark no longer hides the frontmatter, `C:\...` artifact paths are rejected,
    `-c std` embeds the standard configuration, and inaccessible directories count as absent.

-   BUGFIX [code]: Title Object Properties Rendered Consistently
    An empty `SUBTITLE`/`AUTHOR`/`VERSION`/`LOGO` counts as absent (the fallback logo included), and
    an absent `TITLE` falls back onto "Specification" instead of the name of the title object.

-   BUGFIX [code]: PDF Decoration Accent and Browser Resolution
    The dark accent of the brand bar and headers used spread index 24 instead of the 22 of the
    HTML, and a failed browser lookup was memoized for the process lifetime of the MCP service.

-   BUGFIX [code]: Client-Side Scripts of the HTML Export
    The popup title regex lost its `\s`, a stale search outlived a live preview body swap, the fold
    chevron of a search-hidden diagram floated, and the theme switch clobbered `maximized`.

-   BUGFIX [code]: `-O text:long` Aligned with the Client-Side Cell Folding
    A cell is cut only when it exceeds the `maxCellHeight` excess (both sides sharing one pair of
    threshold constants), and a cut behind a task list checkbox no longer emits `</input>`.

-   BUGFIX [code]: Watch Mode and Preview Robustness
    An edit during the initial export is no longer lost, a failing observe start releases the bound
    port, and usage errors are reported before the browser is probed or the port is bound.

-   IMPROVEMENT [code]: Clearer Diagnostics for Themes, Nested Blocks, and Image Optimizations
    Invalid `THEME-TONE`/`THEME-STYLE` values fail up-front naming the property, block content
    nested into list items yields `nested <type> ... ignored`, and a failed Sharp/SVGO run a notice.

-   IMPROVEMENT [code]: Consistent Option Parsing across `--verbose`, `--compress`, and `--port`
    `--compress` accepts the boolean words of `--verbose` (`SPECBOOK_COMPRESS=yes`), and `--port`
    rejects hexadecimal, exponent, and padded forms like the other numeric options.

-   IMPROVEMENT [code]: Search Filters the Table of Contents in a Single Layout Pass
    The visibility reads and the hiding writes of the entries are batched instead of interleaved,
    which forced a synchronous re-layout per heading on every search run.

-   REFACTOR [code]: Internal Structure of the Diagram Derivation, Renderers, and API Types
    The derivation context travels as one `DiagramContext`, over-long functions are split below
    the 100-line mark, and `ExportRequest`/`WatchRequest` name the API option shapes.

-   CLEANUP [code]: Stylus Mixins, Type-Safe Choice Parsing, and Minor Consistency Fixes
    The brand bar tabs and circle icons share `tab()`/`icon()` mixins, the choice parsers narrow
    via `find`, and misleading names, redundant checks, and the formatting are corrected throughout.

1.3.0 (2026-09-20)
------------------

-   BUGFIX [infr]: fix version

1.2.6 (2026-09-20)
------------------

-   FEATURE [code, docs, infr]: Option `--omit`/`-O <aspect>[,...]` for the HTML/PDF Exports
    The aspects `diagram[:graph|hub|grid|1|2|3]` and `text:long` omit the content of the matching
    folding controls at generation time (the AST drops the `diagram` fields), controls included.

-   FEATURE [infr]: Claude Code Plugin with the Skill `/specbook init|lint|export|edit`
    The new `plugin/` registers the MCP service and passes `init`, `lint`, and `export` through to
    it, `edit` edits the specification from a query, and no command activates the know-how ad-hoc.

-   FEATURE [code]: Project Configuration File `.specbook.yaml` with `config` and `basedir` Entries
    An absent `--config`/`--basedir` (option and environment variable) now defaults to the validated
    entries of the closest `.specbook.yaml`, searched upwards from the (API/MCP `cwd`) directory.

-   FEATURE [code]: Optional Second Color Tone in `THEME-TONE` for the Complement Color
    `THEME-TONE` now accepts `#RRGGBB #RRGGBB`, where the second tone seeds the signal color spread,
    which otherwise still derives from the complement of the first (accent) tone.

-   FEATURE [code, infr]: Self-References Rendered in `hub` Diagrams as a Dashed "Self" Node
    An edge object of the center targeting the center itself is no longer dropped: Gradia 1.2.4
    places the center again among its outputs, as a dashed box in a darker grey than the ghosts.

-   FEATURE [code]: WebP Images Embeddable like PNG/JPEG Ones
    A local `.webp` file is embedded and optimized, too: downscaled if wider than the cap, else
    kept untouched for HTML (no repeated lossy re-encoding), and converted to JPEG for PDF.

-   IMPROVEMENT [code]: No Orphaned Chunk Headers at a Page End of the PDF Export
    In print, a chunk header row ("Diagram", property names) sticks to its value row, so an object
    whose diagram wraps moves to the next page as a whole instead of leaving an empty row behind.

-   IMPROVEMENT [code]: Diagram Folding per Type and per Nesting Level in the HTML Export
    The folding tab folds the `graph`, `hub`, and `grid` diagrams individually and all diagrams from
    the object tree nesting level 1, 2, or 3 on, as OR-combined sticky filters marked while active.

-   IMPROVEMENT [code]: Larger Node Types and Edge Labels in the Diagrams
    The presets raise `size-font-type`, `size-font-edge`, and `size-font-arity` by about 20% to 19,
    as the half coordinate scale of the HTML export shrank them below a readable size.

-   IMPROVEMENT [code, infr]: Four Tiles per Row in the `grid` Diagrams
    The preset `grid-columns-min: 4` widens the grids the square column derivation left at 72% of
    the content width, and the standard schema caps their columns at 4, as 5 overflowed the width.

-   IMPROVEMENT [code, infr]: Embedded Images Optimized On-the-Fly in the HTML/PDF Export
    PNG/JPEG images are capped to twice the content width and re-encoded with Sharp (PNG as WebP in
    HTML and as JPEG in PDF), and SVG images are minified with SVGO, each kept only if smaller.

-   IMPROVEMENT [code]: Standalone Markdown Export through Embedded Images
    An embedded image becomes `![alt][img-N]` with an optimized `[img-N]: data:...` definition at
    the document end, which the parser resolves again, so the export re-parses identically.

-   IMPROVEMENT [code]: Image References Re-Based onto the Output Directory in the Markdown Export
    The remaining (not embeddable) local `![alt](file)` references now resolve from the directory
    of the `-o` file, while `-` (stdout) keeps them unchanged (API option `rebase`).

-   IMPROVEMENT [code]: Far Smaller JSON/JSON5/YAML/TOON Exports through Optimized Embedded Images
    The AST exports now carry the embedded images optimized exactly like the HTML export (sharing
    its cache), which makes them 72% smaller for the sample while they still stand alone.

-   IMPROVEMENT [code]: `describe` Compression Level 2 Drops the `diagram` and `format` Fields, too
    Beside the `refs` fields, `--compress` level 2 (and higher) now also leaves out the
    rendering-only `diagram` and `format` fields, and MCP `specbook_describe` defaults to level 2.

-   IMPROVEMENT [code]: Far Smaller PDF Export through Halo-Less Diagram Edge Labels in Print
    The edge labels of the diagrams drop their halo stroke in print, as Chromium prints a stroked
    text as glyph curve outlines, which alone made up nearly half of the size of the PDF.

-   IMPROVEMENT [code, infr]: More Compact Diagrams in the HTML/PDF Export
    Compact Gradia geometry presets (overridable by `config`), `hub` columns of more than 6 nodes
    wrapped into two sub-columns (Gradia 1.3.0), and node names zoomed to the document text size.

-   IMPROVEMENT [code, infr]: Smaller HTML Export through Shared Diagram Styles and Popup Tables
    The CSS class rules of the Gradia 1.3.0 diagrams are declared once in the document stylesheet,
    and the description popup attributes carry table indices instead of repeated title paths.

-   IMPROVEMENT [code, infr]: `SPECBOOK_CONFIG` and `SPECBOOK_BASEDIR` Resolved by the API Itself
    The API now resolves both environment variables (instead of the CLI and the skill), so they
    apply to the API methods and the MCP tools, too, still winning over the project entries.

-   IMPROVEMENT [code]: CLI `specbook export` Requires an Explicit `-o`/`--output` Option
    An absent `--output` (option and `SPECBOOK_OUTPUT`) is now an error instead of silently
    exporting JSON to stdout, which still is available through an explicit `-o -`.

-   IMPROVEMENT [code]: More Compact Rendering of the Embedded Sub-Tables in the HTML Export
    The headers of the embedded per-object tables now render at 80% font size, and their column is
    headed "Properties & Description" (instead of "Properties") once it carries description cells.

-   IMPROVEMENT [code]: Slightly Dimmed the Lightest Accent Colors of the Dark Theme
    The dark theme accent, spec-popup-path, progress, and primary-node colors drop one to two
    spread steps (24 to 22, 25 to 24, 21 to 20), as the lightest ones stood out too brightly.

-   BUGFIX [code]: Readable Parallel Edges in the `graph` Diagrams
    The presets raise `size-edge-track-gap` to 20 and lift `graph-channel-width-max` to 1000, as the
    capped channels squeezed many edges into a bundle and turned their arrow heads sideways.

-   BUGFIX [code]: Text Fold Chevrons of the HTML Export Follow the Line Breaks
    The cell text folds were cut once at page load, so a later viewport width or font arrival left
    the chevron stranded early in the line: they are now redone on every such change.

1.2.15 (2026-09-18)
-------------------

-   BUGFIX [code]: Search Filter Also Covers the Abstract on the Title Page
    The client-side search of the HTML export now filters and highlights the paragraphs of the
    title page abstract, which previously stayed fully visible during a search.

-   IMPROVEMENT [code]: Filter Icon and Telling Placeholder for the Search Filter
    The search tab of the HTML export now shows a funnel icon instead of a magnifying glass, and
    its input field the placeholder "Filter... (fuzzy matched keywords)".

1.2.14 (2026-09-18)
-------------------

-   IMPROVEMENT [code]: Description of the Title Object Rendered as the Abstract
    The description of `META: Title` closes the title page of the HTML/PDF export below the
    `Modified` date as the abstract: justified, with the follow-up paragraphs indented.

-   IMPROVEMENT [othr]: Synced the Broadcast Sample with Its Application's Initial-Activation Rules
    The broadcast sample now derives the first channel and resource as active on creation and
    unlinks retained user statistics from their users on event finish.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The dependencies `fastify` and `@fastify/websocket` and the development dependency
    `@types/node` are upgraded to their latest patch releases.

1.2.13 (2026-09-14)
-------------------

-   IMPROVEMENT [spec]: Back-Referencing Object Kinds as Hub Diagram Inputs
    The hub diagrams of the standard schema configuration now include the later object kinds
    referencing them (e.g. `LIFECYCLE` onto `ENTITY`), so the back-links render as inputs.

-   IMPROVEMENT [spec]: Wider `RELATION` Table in the Data Model
    The `RELATION` objects of the standard schema configuration now allow 5 table columns, so
    name, `TARGET`, `KIND`, `ARITY`, and description render as one compact table.

-   IMPROVEMENT [code]: Clarified the `Aggregation` Wording of the Data Model `RELATION.KIND`
    The `aggregation` kind of a `RELATION` now notes its shared part-of target as merely
    optional, not implied, matching how the plain `association` kind already read.

-   CHANGE [spec]: Capitalized Enumeration Values in the Standard Schema
    The lowercase values of `THEME-STYLE`, `GENDER`, `PROFICIENCY`, and the relation `KIND`
    are now capitalized (`Dark`, `Male`, `Novice`, `Association`, ...) like all other ones.

1.2.12 (2026-09-14)
-------------------

-   IMPROVEMENT [code]: Anchor Id in the Description Popups of the HTML Export
    The description popup of an object instance now trails its title path with the anchor id of
    the object (the explicit `{{xxx}}` one or the one derived from its name) as ` (#xxx)`.

1.2.11 (2026-09-14)
-------------------

-   IMPROVEMENT [code]: Search by Anchor Id in the HTML Export
    The search filter of the HTML export now also matches the explicit `{{xxx}}` anchor ids of the
    objects, marking the anchor symbol of a hit object, as the id itself is nowhere visible.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The dependencies `marked`, `yaml`, `fastify`, and `zod` and the development dependency
    `@types/node` are upgraded to their latest patch releases.

1.2.10 (2026-09-11)
-------------------

-   FEATURE [code]: Git Exclude Awareness of the Artifact Files
    The new option `-g`/`--gitignore` of `lint`, `export`, and `preview` treats an artifact file the
    Git exclude rules prune out of its project exactly like an absent one.

1.2.9 (2026-09-10)
------------------

-   FEATURE [code, othr]: Diagram Maximization in the HTML Export
    Two controls fading in at the top right corner of a hovered diagram maximize it temporarily in
    a viewport overlay or the browser fullscreen, closed by an "X" mark, `Escape`, or a backdrop.

-   IMPROVEMENT [spec, othr]: Entity Groups in the Standard Data Model
    A "GROUP" object kind and an "ENTITY" property "GROUP" referencing it nest the strongly related
    entities into boxes of the overview diagram, now folded to two columns, used by six groups of
    the sample corpus.

-   IMPROVEMENT [spec]: Two Tiers per Row in the Standard Technology Stack Diagram
    The grid diagram of the Technology Stack artifact now caps its columns at two instead of three,
    so the tier boxes and the component tiles inside them stay readable.

-   IMPROVEMENT [code, othr]: Compact Container Boxes in the Grid Diagrams
    Gradia 1.2.3 keeps a container box nested into a grid at the height of its own content, so the
    tier boxes of the Technology Stack diagram no longer all grow to the height of the largest one.

-   BUGFIX [code]: Hyperlink onto a Search-Hidden Target Had No Effect in the HTML Export
    A click on an in-document hyperlink whose target the search filter hides now leaves the search
    mode (like `Escape`), reveals the document again, and then performs the regular jump.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The dependency `marked` is upgraded from 18.0.11 to 18.0.12 and the development dependency
    `typescript-eslint` from 8.69.0 to 8.70.0.

1.2.8 (2026-09-07)
------------------

-   IMPROVEMENT [code]: Safety-Net Scan Behind the File Observation of `export --watch` and `preview`
    A 30s modification time scan in `watchSpecification` catches the changes the Chokidar watcher
    missed (macOS drops its FSEvents streams across sleep/wake) and re-establishes the observation.

-   IMPROVEMENT [othr]: Link to the Project Website `specbook.tools` in `README.md`
    The README now links to the project website right below the tagline.

-   UPDATE [infr]: Upgrade NPM Dependencies
    The development dependency `@types/node` is upgraded from 26.4.1 to 26.5.0.

1.2.7 (2026-09-06)
------------------

-   FEATURE [infr, othr]: Project Website under `web/`
    An Astro/Tailwind single-page website, taking over the build infrastructure of the ASE site
    and dressed in a light white/blue theme spread from the SpecBook accent color `#336699`.

-   FEATURE [infr]: GitHub Pages Deployment via GitHub Actions Workflow
    A `.github/workflows/static.yml` workflow builds `web/` and deploys it onto GitHub Pages on
    every `master` push touching the website or the workflow itself.

-   FEATURE [code, infr, othr]: Verbosity Levels via `-v [<level>]` Option and Renamed Message Levels
    The verbose option now takes an optional level gating the messages by their renamed levels
    (0: `none`, 1 and bare flag: `notice`, 2: `detail` like coverage ratios, 3: `trace` like names).

-   BUGFIX [othr]: Broken Markup in the Website Title Section and Page
    An unterminated `style` attribute in `Section-Title.astro` and the still-referenced but unused
    terminal and highlights components are fixed and commented out.

1.2.6 (2026-09-05)
------------------

-   IMPROVEMENT [docs, othr]: Trace the Architecture Back onto the Non-Functional Requirements
    An `NR` requirement now demands a tactic, decision, or concern answering it and shows them in a
    hub, `DRIVEN-BY` is mandatory, the view element hubs show their tactics and decisions, too.

-   IMPROVEMENT [othr]: Close the Architecture Traceability Gaps of the Sample
    The sample adds the requirements, tactics, decisions, and concern references the architecture
    implied but never stated, so every requirement is answered and every decision has its force.

-   FEATURE [code, docs]: Mediated Context Entities via `VIA` Property and `centerEdges.via`
    An `ENTITY` exchanging data only through another entity (e.g. a manually carried file) names
    it in `VIA`, and the hub diagram labels its center edges `via <name>` instead of implying an
    online integration.

-   IMPROVEMENT [docs, othr]: Trace the Context Entities into the Use Cases
    An `ENTITY` now references the `USE-CASES` crossing the boundary at it, shown in the use case
    hub diagram, too, so the use case responsible for an entity is found without a text search.

-   IMPROVEMENT [othr]: Persons Instead of Browsers at the Context Boundary of the Sample
    The sample names the attendee and the event operator as the `Person` entities instead of their
    browsers, and describes the registration system exchange as the manual Excel round trip it is.

-   FEATURE [code, docs]: Reference Coverage Reporting via `coverage` Object Kind Field
    The objects of a kind report the share of the objects matching its patterns they reference
    (HTML/PDF table, AST counts, verbose names), used by the Test Cases of the standard schema.

-   IMPROVEMENT [docs, othr]: Trace the Interaction Principles into the Use Case Scenarios
    A `PRINCIPLE` now references the `USE-CASES` and scenarios exhibiting its behavior, shown in
    both hub diagrams, so its realization is checkable, and the sample fills the references.

-   BUGFIX [code]: Fold Mark Beside Table Cell Diagrams in HTML Export
    The fold chevron of a diagram inside a table cell now sits in a flex row left of the diagram
    instead of on its own line above it, which left too much space at the top of the diagram.

1.2.5 (2026-09-05)
------------------

-   FEATURE [code, docs]: Document Order in Diagrams
    An `ordered` diagram stacks its nodes in document order through the new Gradia `order`
    attribute, so the Diagram of Contents runs top-down from the requirements to the tests.

-   FEATURE [code, docs]: Container Nodes in Diagrams
    A diagram now nests its nodes into container boxes by a reference property, the parent object,
    or the object kind, used by the deployment, functionality, stack, and workflow diagrams.

-   FEATURE [code, docs]: Folding of Diagrams and Table Cell Texts in HTML Export
    The HTML export now folds every diagram and every over-long table cell text individually and,
    for all of them at once, through the two controls of a new tab of the brand bar.

-   FEATURE [code, infr, othr]: Select the Browser of the PDF Export via `SPECBOOK_BROWSER`
    The variable names an executable path or a Playwright channel, an unset one falls back from the
    Playwright Chromium onto Google Chrome, and a missing one hints at `npx playwright install`.

-   IMPROVEMENT [docs, othr]: Trace the Permissions into the Use Case Scenarios
    A `PERMISSION` now references the `USE-CASES` and scenarios exercising and refusing it, and the
    sample adds the configuration and presenter-steering use cases plus the refusal scenarios.

-   IMPROVEMENT [code, docs, othr]: Trace the State Transitions into the Use Case Scenarios
    A `TRANSITION` now traces its `USE-CASES` down to the very scenarios triggering it, a reference
    onto a descendant of a diagram node yields an edge onto it, and the sample closes its gaps.

-   IMPROVEMENT [docs, othr]: First-Class `ROLE` Objects in the User Personas
    The roles move from the Authorization Model into the User Personas, where the personas embody
    them and the use cases, workflows, transitions, and context entities name them as actors.

-   IMPROVEMENT [docs, othr]: Trace the Data Model Entities into the Use Cases
    An `ENTITY` now references the `USE-CASES` touching its instances and its hub diagram shows
    them beside its requirements, while the broadcast sample states its statistics cadence.

-   IMPROVEMENT [docs]: Delimit the Solution Premises from Constraints
    The artifact description now states that a premise lies outside the control of the solution,
    whereas a constraint is imposed on it and belongs to the requirements or the domain rules.

-   IMPROVEMENT [docs, othr]: Document the Coarse-to-Fine Artifact Order and Resolve a Name Clash
    The modeling decisions now state that the artifacts run from the broad context to the fine
    detail, and the broadcast sample no longer names a use case almost like its workflow.

-   IMPROVEMENT [docs, othr]: Rename `PREMISE` Properties to `FAILURE-LIKELIHOOD`/`FAILURE-IMPACT`
    The properties `LIKELIHOOD` and `IMPACT` of a `PREMISE` were misread as rating the premise
    itself instead of its failure, so both now carry the `FAILURE-` prefix.

-   UPDATE [infr]: Upgrade Dependencies
    Gradia is now at 1.2.0, Playwright at 1.63.0, PostCSS CLI at 12.0.0, and `@swc/html` at 1.16.2.

1.2.4 (2026-09-04)
------------------

-   IMPROVEMENT [othr, infr]: Restructured Documentation and Screenshots
    The `README.md` now leads with the CLI, carries more usage hints, corrected references, and
    both sample corpora with their own screenshots, while `AGENTS.md` follows the implementation.

-   BUGFIX [infr]: Resolve Peer Dependency Warning on Installation
    Chokidar is now pulled in under an NPM alias, as Nunjucks declares the unused Chokidar 3 as an
    optional peer dependency and SpecBook's Chokidar 5 caused a peer warning on every installation.

-   CLEANUP [othr]: Reduced Sample Corpora
    The standalone sample dropped the `refs` fields of its schema configuration and the broadcast
    sample dropped its obsolete `ROSTER.txt` file.

-   REFACTOR [code, docs, othr]: Rename Field `childs` to `children`
    The field `childs` of the schema configuration objects and of the specification AST objects is
    now named `children`, which breaks existing schema configurations and AST exports.

1.2.3 (2026-09-04)
------------------

-   FEATURE [code, docs]: Scroll Progress Meter in HTML Export
    The HTML export now carries a screen-only ring at the bottom right corner showing the scrolled
    fraction of the document, which scrolls back to the top on click.

-   IMPROVEMENT [code]: Schema and Corpus Statistics in Verbose Output
    The verbose output now reports the object kinds and link relationships the schema
    configuration specifies and the objects and link relationships the specification defines.

-   BUGFIX [code, othr]: Proofreading Fixes in Standard Schema and Sample Corpus
    Corrected wording and grammar issues in the descriptions of the standard schema configuration
    and in the sample corpus.

-   UPDATE [infr]: Dependency Upgrades
    Upgraded the NPM dependencies, notably `@rse/gradia` to 1.1.9 and `fastify` to 5.12.3.

-   CLEANUP [code]: Code Cleanups
    Applied various code cleanups based on ASE Code Lint results.

-   CLEANUP [code, othr]: Shortest Reference Form in Standard Schema and Sample
    The references of the standard schema configuration now use the plain `[[KIND:*]]` form for
    the unique kinds, and the sample corpus uses `[[KIND:name]]` instead of `[[XX.name]]` paths.

1.2.2 (2026-09-04)
------------------

-   IMPROVEMENT [code]: Link Index Invalidation on Id Promotion
    The id promotion of a parenthesized name token now drops the lazily built lookup structures and
    memoized resolutions of the link index, as those silently froze the ids as of their first use.

-   BUGFIX [code]: Shared YAML Aliases on Configuration Merging
    Merging a configuration file into a base file sharing a node through a YAML anchor/alias no
    longer alters the other alias siblings, too, as the merge now works on unshared copies.

-   BUGFIX [code, docs]: Self-Recovering Preview Placeholder
    The "503" answer of "preview" before the first successful export is now a placeholder page
    carrying the live preview client, as such a browser tab stayed on the error text until a
    manual reload.

-   BUGFIX [code, docs]: Presence Flag on Optional Object Kinds
    A property flagged "present" is now enforced on an optional child object kind without any
    object, too, as its constraint was silently unenforceable there before.

-   BUGFIX [code]: Parenthesized Name Tokens in Diagrams
    A property written as a parenthesized name token is now honored by the diagram derivation, too,
    as its annotations and edges silently vanished and a "centerEdges" one even failed the diagram.

-   BUGFIX [code]: Empty Diagram Node Sets
    A diagram yielding no nodes at all is now silently omitted instead of reported as an error, as a
    wildcard "nodes" pattern legitimately matches nothing when an optional artifact kind is absent.

-   BUGFIX [code]: Empty Configuration Files
    A merged configuration file which is empty or holds comments only no longer discards the entire
    preceding configuration, as its "null" document now leaves the merge target intact.

-   BUGFIX [code]: Unconverged ToC Page Numbers
    The bounded page-number fixpoint iteration of the PDF export now reports an unconverged
    exit, as the ToC otherwise silently carried the page numbers of a different pagination.

-   BUGFIX [code]: Decorated Backquoted Grouped Format Names
    A backquoted name of a Grouped Format item now may carry its trailing decorations, too, as the
    entire item was dropped as unrecognized instead of honoring the marker contract of all formats.

-   BUGFIX [code, docs]: Self-Feeding Watch Outputs
    The watch mode of "export" now also rejects an output file which is itself an observed source
    file, as its own write re-triggered the observation and hence fed an endless re-export loop.

1.2.1 (2026-09-03)
------------------

-   CLEANUP [docs]: tell about live-updates for developers in README.md

1.2.0 (2026-09-03)
------------------

-   IMPROVEMENT [code, othr]: Design Decisions
    The standard "Decision Record" (part "DECS", id "DR") becomes the "Design Decisions" (part
    "ARCH", id "DD"), as its id collided with the "Domain Rules" and it is an architecture artifact.

-   IMPROVEMENT [code, othr]: Deployment View Identifier
    The standard "Deployment View" gets the id "DV" (freed by "Development Aspects") instead of
    "DP", as the latter collided with the id of the "Dialog Patterns" and made references ambiguous.

-   IMPROVEMENT [code, othr]: Solution Premises References
    The Solution Premises "TERMS", "OWNER", and "AFFECTS" become the "PREMISES" of the glossary
    terms, personas, requirements, and rules, so that the references become backward references.

-   IMPROVEMENT [code, othr]: Use Case Transitions Reference
    The Use Cases "TRANSITIONS" becomes the State Model transition "USE-CASES", so that the
    reference between the two artifacts becomes a backward reference.

-   IMPROVEMENT [code, othr]: Development Aspects
    The standard "Development View" (id "DV") is renamed to "Development Aspects" (id "DA"), as it
    is a categorized list of developer rules rather than a structural view of the architecture.

-   IMPROVEMENT [code, othr]: Development View Position
    The standard "Development View" moves directly behind the "Technology Stack", so that the
    build-time views precede the runtime views "Concurrency", "Deployment", and "Operations".

-   IMPROVEMENT [code, othr]: Operated Tactics Reference
    The Operations View concern "OPERATES" becomes the Quality Perspectives tactic "OPERATED-BY",
    so that the reference between the two views becomes a backward reference.

-   IMPROVEMENT [code, othr]: Technology Stack Position
    The standard "Technology Stack" moves directly behind the "Functionality View", so that the
    "STACK" and "TOOLS" references of the later architecture views become backward references.

-   IMPROVEMENT [code]: Reference Resolution Performance
    The Wiki-style reference resolution now uses per-index lookup maps and memoizes its results,
    and the diagram derivation is memoized per specification, cutting a lint from 9s to 0.4s.

-   IMPROVEMENT [code]: Export Duration
    The verbose output of "export" (and of "export --watch", "preview", and MCP) reports the
    duration of every format rendering, so the export performance can be observed.

-   IMPROVEMENT [code]: Diagram Rendering Cache
    The rendered diagram SVGs are cached in memory per Gradia spec, so the repeated exports of
    "preview", "export --watch", and MCP, and the passes and formats of one export, reuse them.

-   IMPROVEMENT [code, othr]: Test Cases Verify Architecture
    The standard "Test Cases" move last, behind "ARCH" and "DECS", and "VERIFIES" widens onto the
    components, units, aspects, nodes, networks, concerns, tactics, and decisions.

-   IMPROVEMENT [code, othr]: Decision Record Delineation
    The standard "Decision Record" becomes the last kind "DECS", gains "DRIVEN-BY", "DECIDES",
    "ALTERNATIVES", and "CONSEQUENCES", widens "AFFECTS", and capitalizes "STATUS" with "Rejected".

-   IMPROVEMENT [code, othr]: Technology Stack Delineation
    The standard "Technology Stack" opens the tier names (adding "Common"), renames "WHEN" to the
    mandatory tags "PHASE", constrains a phase-aware "COVERAGE", and gains "LICENSE", "USED-BY", and
    a component hub diagram.

-   IMPROVEMENT [code, othr]: Quality Perspectives Delineation
    The standard "Quality Perspectives" delineates its scope, renames "PERSPECTIVE" to "TACTIC" with
    "MECHANISM", gains "TRADES-OFF" and "TOOLS", widens "AFFECTS", swaps "Compliance" for "Safety"
    in "QUALITY", and the Operations View concern gains "OPERATES" referencing tactics.

-   IMPROVEMENT [code, othr]: Operations View Delineation
    The standard "Operations View" delineates its scope, realigns its categories, gains "TRIGGER",
    "OPERATOR", "ADDRESSES", and "TOOLS", and the Technology Stack "WHEN" gains "Operate-Time".

-   IMPROVEMENT [code, othr]: Deployment View Topology
    The standard "Deployment View" gains "TIER" (horizontal) and optional "AREA" (vertical) partitions,
    optional "NETWORK" segments replacing the node "NETWORK" property, and node "PART-OF", "CONNECTS-TO",
    and "INSTANCES".

-   IMPROVEMENT [code, othr]: All Standard Artifacts Optional
    All artifacts of the standard schema are now optional, so that the various specification types
    of the modeling coverage matrix (PRD, StRS, SyRS, SRS, UIS, TCS, AD) can be written alone.

-   IMPROVEMENT [code, othr]: Development View Delineation
    The standard "Development View" becomes optional, gains a "Testing" category and a delineation
    of its scope, and the Decision Record "AFFECTS" now also accepts development aspects.

-   IMPROVEMENT [code, othr]: Concurrency View Traceability
    The Deployment View "HOSTS" and the Quality Perspectives "AFFECTS" now also accept concurrency
    units, closing the deployment mapping and quality traceability chains with backward references.

-   IMPROVEMENT [code, othr]: Concurrency View Structure
    The standard "Concurrency View" gains "PART-OF" containment, "COORDINATES-WITH" peer references,
    and the "Task" kind, drops "Queue", becomes optional, delineates scope, gets a graph overview.

-   IMPROVEMENT [code, othr]: Functionality View Traceability
    The standard "Functionality View" replaces the prose "RESPONSIBILITY" property by "PART-OF" (acyclic
    composition), "REALIZES" (Functional Requirements traceability), and "CONSUMES" (consumed interfaces).

-   IMPROVEMENT [code, othr]: Component Entity Ownership
    The components of the standard "Functionality View" gain the optional "OWNS" property, naming the Data
    Model entities the component is the single authoritative source of truth for.

-   IMPROVEMENT [infr]: Markdown Linting
    The build now lints the Markdown format documents below src/ with markdownlint-cli2, configured
    in etc/markdownlint.yaml to reflect the house style (Setext/ATX headings, 3-space list markers).

-   UPDATE [infr]: Dependency Upgrades
    The dependencies subset-font, zod, typescript-eslint, globals, @types/node, and tsx were upgraded.

-   CLEANUP [code, othr]: Information View Removed
    The artifact "Information View" was removed from the standard schema, as the Data Model, the other
    views, and the Quality Perspectives already cover its concerns, and the files renumbered "25"-"31".

1.1.0 (2026-09-01)
------------------

-   FEATURE [code]: Description Popups
    The HTML export gains an "info" tab below the theme tab, toggling description popups on and off
    (default off, persisted): hovering an object kind or property name label pops up the schema "desc"
    text, titled with the qualified object path, attached above or below the hovered element by the
    larger viewport space, and absent from the PDF print.

-   IMPROVEMENT [code]: Instance Description Popups
    The description popups of the HTML export now distinguish three types: an object kind pops up the
    schema "desc" of the kind (the path ending in the kind), a property name the schema "desc" of the
    property, and -- newly -- an object name (in headings, tables, compact hyperlinks, and diagram
    nodes) the corpus description of the instance (the path ending in "KIND: Name"), with a bold
    "Schema:" or "Specification:" label leading the description to name its origin.

-   IMPROVEMENT [code]: Search Tab
    The full-text search field of the HTML export moved from the title page into a fixed tab riding the
    brand bar below the table of contents tab (following the bar when the panel shifts it aside), whose
    search icon slides the input field out to the right and back in, persisting this across page loads.

-   BUGFIX [code]: Diagram Search Filtering
    The full-text search of the HTML export now treats the diagrams as searchable units: a diagram stays
    visible only if its text labels match the query, with the matched labels highlighted like the prose.

-   FEATURE [code, docs]: Merged Schema Configurations
    The option "-c"/"--config" of all commands in API/CLI/MCP now accepts glob patterns and can be given
    multiple times ("std" for the bundled standard schema), merging the matching files in order into one schema.

-   FEATURE [spec, docs]: Solution Premises
    The standard schema gains the artifact "Solution Premises" (file "02", behind the solution vision),
    recording the assumptions, dependencies, and risks the specification rests on, rated by likelihood/impact.

-   FEATURE [spec, docs]: Authorization Model
    The standard schema gains the artifact "Authorization Model" (file "13", placed between the state
    model and the interface model).

-   FEATURE [spec, docs]: Domain Workflows
    The standard schema gains the optional artifact "Domain Workflows" (file "09"), placed between the
    domain rules and the use cases.

-   FEATURE [spec, othr]: Interface Specification
    The standard schema gains the kind "APIS" with the artifacts "Interface Model", "Interface Datatypes"
    (with an acyclic "EXTENDS" inheritance), and "Interface Endpoints" (files "14"-"16"), before the UXUI.

-   FEATURE [code, docs]: Table of Contents Side Panel
    The HTML export gains a "Table of Contents" tab at the left viewport edge, sliding out a panel with the
    hierarchical, numbered section headings (active/anchored one highlighted), whose open state persists.

-   FEATURE [code, infr, othr]: Describe Schema Compression
    The "describe" command in API/CLI/MCP gained the option "-z"/"--compress [<level>]" (default "1"),
    re-emitting the YAML schema unwrapped (level 1), without "refs" (level 2), and without "desc" (level 3).

-   FEATURE [code]: Schema Method References
    The new object kind field "refs" carries a Markdown list of the standards, books, articles, or websites
    describing the methodology the object kind picks up, which the standard schema now uses throughout.

-   FEATURE [code]: Symmetric and Acyclic References
    The new property flags "symmetric" and "acyclic" demand that a referenced object references back through
    the same property, or that following the property never returns to an already passed object.

-   FEATURE [code]: Unique Sibling Values
    The new property flag "unique" demands that every value (or only the values matching a regexp or enum
    expression) occurs at most once among the sibling objects of the kind.

-   FEATURE [code]: Labeled Diagram Edges
    The new diagram option "labeled" lets the edges derived from property values carry the lower-cased
    property key as their label, while the edges derived from descriptions stay unlabeled.

-   FEATURE [code]: Diagrams in Concise Tables
    The HTML/PDF export now renders the diagram of an object in Concise Format into an additional row of
    its table, spanning all columns but the name one.

-   FEATURE [code, spec, docs]: Per-Kind Rendering Format
    The "format" schema field now configures the HTML/PDF rendering of the objects of the kind it is placed
    on (instead of all child objects), so sibling kinds below one parent can render differently.

-   FEATURE [code, spec, docs]: State Machine Checks
    The new object kind field "automaton" declares the state/transition child kinds of a finite state
    machine, which the linter checks for unreachable states, dead-ends, and livelocks.

-   FEATURE [code, spec, docs]: Scoped Reference Resolution
    A reference matching several objects is narrowed down to the ones nearest to the referencing object,
    so `[[STATE:Draft]]` resolves within its own lifecycle and is ambiguous only if still more remain.

-   FEATURE [code, spec, docs]: Local References
    The new property flag "local" demands that a reference-valued property references objects below the
    parent object of the referencing object only, ruling out transitions between lifecycles.

-   FEATURE [code, spec, docs]: Sibling Presence
    The new property flag "present", the counterpart of "unique", demands that some (or a matching) value
    occurs on at least one sibling object, so "unique" plus "present" demand exactly one.

-   FEATURE [code, spec, docs]: Reference Coverage
    The new object kind flag "referenced" lists the wildcard references (e.g. `[[*]]`) matching the objects
    from which every object of the kind has to be referenced at least once.

-   FEATURE [code, spec, docs]: Diagram of Contents
    The HTML/PDF export renders the diagram of the "META: Title" object on its own page after the Table of
    Contents, which the standard schema configures as a "graph" over all specification/architecture artifacts.

-   FEATURE [code, docs]: Deep Diagram Edges
    The new diagram option "deep" derives the edges of a node from the "[[...]]" references of its
    descendants, too, lifting each referenced object to its nearest node with the reference count as arity.

-   FEATURE [code, othr]: Live Preview Status Icon
    The live preview page shows a connection status icon left of the theme switcher: grey while connected,
    in the search highlight color while disconnected, and blinking for 2s after every content update.

-   FEATURE [code, infr, othr]: Live Preview
    The new "preview" command in API/CLI serves the HTML export via Fastify ("-a"/"--addr", "-p"/"--port"),
    re-exports on every source change, and updates all WebSocket clients in place via "RELOAD".

-   FEATURE [code, infr, othr]: Watched Export
    The "export" command in API/CLI gained the option "-w"/"--watch", re-exporting the specification on
    every change of a referenced artifact file or embedded asset, once the sources stayed silent for 1s.

-   IMPROVEMENT [spec, docs]: Domain Rules
    The artifact "Business Rules" of the standard schema is renamed to "Domain Rules" with the identifier
    "DR" (file "08-REQS-DR-Domain-Rules.md"), as not every domain is a business.

-   IMPROVEMENT [spec, docs]: Split Specification Kind
    The standard schema replaces its catch-all artifact kind "SPEC" by the kinds "REQS", "DATA", "APIS",
    "UXUI", "TEST", and "ARCH".

-   IMPROVEMENT [spec, othr]: Numbered Artifact Files
    The artifact files of the standard schema are now named "NN-KIND-ID-Name.md", numbered consecutively
    across all artifact kinds, instead of "KIND-NN-ID-Name.md".

-   IMPROVEMENT [code]: Standard Schema Coverage Matrix
    The bundled standard schema now opens with its modeling purpose and a coverage matrix, mapping its
    artifacts onto the classical document types PRD, StRS, SyRS, SRS, UIS, UISG, TCS, and AD.

-   IMPROVEMENT [code, othr]: Data Protection Attributes
    The entity attributes of the standard "Data Model" gain the optional GDPR-motivated properties
    "CLASSIFICATION" ("Public", "Internal", "Confidential", "Personal") and "RETENTION".

-   IMPROVEMENT [code]: Stakeholder Personas
    The standard "User Personas" gain the optional "TYPE" property ("User" or "Stakeholder"), so that
    non-user stakeholders like sponsors, regulators, or auditors are modeled as personas, too.

-   IMPROVEMENT [code, othr]: Refined Standard Schema
    The standard schema was refined throughout (Glossary moved second, Use Cases behind the workflows, new
    "OPPORTUNITY", "GOVERNS", "RULES", "RESULT", "OUTCOME" properties, reworked REQS/DATA/TEST/UXUI parts).

-   IMPROVEMENT [othr]: Refined Sample Corpus
    The sample broadcast specification follows the refined standard schema, with missing use/test cases
    added, glossary terms hyperlinked, and "Ventari" replaced by "Event Registration System".

-   IMPROVEMENT [code, docs]: Hierarchical Table of Contents
    The "Table of Contents" of the HTML/PDF export now lists all section headings (exactly like the side
    panel and the PDF outline).

-   IMPROVEMENT [code]: Compact Prose References
    The "[[...]]" references inside descriptions and rationales are rendered in the HTML/PDF export in a
    compact form (icon and name only, full form as tooltip), while property values keep the full form.

-   IMPROVEMENT [code]: Uniform Hub Diagram Zoom
    The "hub" diagrams of the HTML/PDF export are capped to their width share of a full three-column
    canvas, so all hub diagrams share the zoom level of the three-column ones.

-   IMPROVEMENT [code]: HTML Layout Polish
    The HTML/PDF export keeps the line height on lines carrying a link, top-aligns the property names,
    lets empty cells cover a line height, and spaces the parts of an object slightly wider apart.

-   IMPROVEMENT [code]: Live Preview Client Logging
    The "preview" command reports connecting/disconnecting WebSocket clients and the first served export
    as "notice" messages, while the client-side script logs its connection states to the console.

-   IMPROVEMENT [infr]: Developer Build Targets
    The new "dev" build target rebuilds and re-exports the sample broadcast specification on every source
    change through chokidar, with "dev-sample" performing the export alone.

-   IMPROVEMENT [spec, docs]: Visual Design Schema
    The standard "Visual Design" states its decisions with rationale (new "TRADE-OFF", "ACTORS",
    "PRINCIPLES", "SOURCE", and enum "CATEGORY" properties) and carries its mockups as "MOCKUP" objects.

-   IMPROVEMENT [code]: Badged List Members
    The HTML/PDF export now badges the items of a "list(...)" property value which are literal members of
    its "enum(...)"/"tags(...)" alternatives, while the other items (like references) stay prose.

-   IMPROVEMENT [spec, docs]: State Model Schema
    The standard "State Model" checks its lifecycles as automata, scopes transitions to their lifecycle,
    carries "GUARD", "ACTOR", and "RULES" properties, and expects each transition to be referenced.

-   IMPROVEMENT [code, docs]: Absent Property Marker
    The HTML/PDF export renders an "empty set" marker into the table lines/cells of absent properties and
    descriptions, telling a not given property apart from one given with an empty value.

-   IMPROVEMENT [code]: Specification File Set
    The parser now records the resolved paths of the embedded assets and the "LintResult" carries the
    resulting "files" set of the entire specification.

-   BUGFIX [code]: Untruncated CLI Output
    Commander no longer terminates the process on its own: its help, version, and usage-error output is
    flushed through the awaiting stdout/stderr writers, so a piped output is no longer cut off.

-   UPDATE [infr]: Dependency Upgrades
    The dependencies marked, subset-font, zod, typescript-eslint, and @types/node were upgraded and
    chokidar-cli was added for the developer build targets.

-   REFACTOR [code, infr]: Split Standard Schema Files
    The bundled standard schema was split into the per-kind files "src/specbook-format.d/std-N-XXX.yaml",
    assembled by "etc/specbook-format-assemble.mjs" into "dst/specbook-format.yaml" at build time.

1.0.3 (2026-08-27)
------------------

-   FEATURE [code]: PDF Export Browser Preflight
    The "export" command now ensures a Chromium-class browser is available before the specification
    is parsed and names "npx playwright install chromium" as the remedy when none is found.

-   FEATURE [code, infr]: Verbose Message Severity
    The "VerboseSink" gained a third "level" argument ("debug" or "notice"), where the CLI prints
    the environment-related "notice" messages regardless of the "-v"/"--verbose" option.

1.0.2 (2026-08-26)
------------------

-   IMPROVEMENT [othr]: Restructured ChangeLog Layout
    The ChangeLog entries are now laid out as a titled headline plus an indented, wrapped
    description paragraph, instead of a single long one-line entry.

1.0.1 (2026-08-26)
------------------

-   FEATURE [code, infr, othr]: Describe Format and Part Options
    The "describe" command in API/CLI/MCP gained the options "-f"/"--format" ("md", "raw") and
    "-p"/"--part" ("all", "meta", "schema", "spec") to reduce the description to a single part.

-   IMPROVEMENT [code, infr, othr]: Embedded Standard Schema
    The bundled standard YAML schema configuration is now embedded in "describe" even without the
    option "-c", dropping its leading comment block.

-   IMPROVEMENT [code]: Direct File References
    The "describe" pointers to the YAML schema configuration and the base directory are now rendered
    as direct file references.

-   IMPROVEMENT [othr]: README Installation Step
    The missing installation step was added to README, its information reordered and its shell block
    rendering fixed.

-   BUGFIX [code, othr]: Proofreading Fixes
    Proofreading issues were fixed in README, the sample broadcast specification and the bundled
    format description.

-   UPDATE [infr]: Release Version Bump
    The package version was bumped for the release.

0.9.9 (2026-08-26)
------------------

-   IMPROVEMENT [code, docs]: Optional Schema Configuration
    The YAML schema configuration of "init", "lint", and "export" is optional again, as it now falls
    back onto the bundled standard schema configuration.

-   IMPROVEMENT [code]: Explicit Schema in Verbose Output
    The YAML schema configuration in use is now named explicitly in the verbose output.

-   IMPROVEMENT [code]: Tightened Instantiation Wording
    The wording of the "describe" project instantiation section was tightened.

-   IMPROVEMENT [infr, othr]: Second Overview Poster
    A second overview poster is now shown in README.

-   IMPROVEMENT [infr]: Split Sample Build Targets
    The "sample" build target was split into "sample-broadcast"/"sample-sample" and now fails on
    lint problems.

-   CLEANUP [infr, othr]: Bundled Standard Schema
    The sample YAML schema configuration was promoted to the bundled standard schema configuration
    "src/specbook-format.yaml".

0.9.8 (2026-08-25)
------------------

-   IMPROVEMENT [docs]: Collapsed Timestamps Documented
    It is now documented that the normalized Markdown export collapses the per-artifact
    "Created"/"Modified" timestamps.

-   BUGFIX [code]: Parentless Heading Handling
    The current object is now detached on a heading without a parent object.

-   BUGFIX [code]: Unresolved Edge Reported Once
    A diagram edge object carrying no resolvable source or target reference is now reported just
    once.

-   BUGFIX [code, docs]: Property Values With "BECAUSE"
    A property value carrying a ", BECAUSE " is now emitted as a nested key/value item in the
    Markdown export.

-   BUGFIX [code, docs]: Complex Format Child Objects
    The child objects of an object in Complex Format are now kept in the Markdown export when a
    descendant carries a description containing a ";", too.

-   BUGFIX [code]: Unknown Output Format Prefix
    An unrecognized explicit "<format>:" output prefix is now reported as an error, listing the
    accepted format names, instead of being silently ignored.

-   BUGFIX [code, docs]: Colliding Resolution Keys
    The sibling objects of the schema configuration which collide on their resolution key are now
    reported.

-   BUGFIX [code]: Empty List/Tags Items
    An empty item in a "tags(...)"/"list(...)" property value is now reported.

-   BUGFIX [code]: Anchor Ids Below Unknown Kinds
    The implicit "(xxx)" anchor ids of the objects below an unresolved artifact or an unknown object
    kind are now assigned.

-   BUGFIX [code]: Unsupported Block Content
    Raw HTML (like an "<img>" tag), a horizontal rule, and a link definition below an object are now
    reported as unsupported content, instead of being silently dropped from the AST and the exports.

0.9.7 (2026-08-24)
------------------

-   BUGFIX [code, docs]: Multi-Line Descendant Descriptions
    The child objects of an object in Complex Format are now kept in the Markdown export when a
    descendant carries a multi-line description.

-   BUGFIX [code, docs, othr]: Colliding Anchor Ids
    The sibling objects of the same kind which collide on their anchor id are now reported, instead
    of silently deriving identical anchor paths surfacing only as an ambiguous link reference.

-   BUGFIX [code]: Gradia Rendering Options
    Negative or non-finite numeric Gradia rendering options are now rejected and the configured
    options passed explicitly, so "font-embed" and a WOFF2 "font-family" take effect.

-   BUGFIX [code]: Self-Contained SVG Embedding
    SVG images are now embedded in the HTML/PDF export as "data:" URLs on `<img>` tags, as the
    `<style>` class rules of one inlined SVG silently restyled all others sharing its class names.

-   BUGFIX [code]: Image Embeddings in Properties
    The image embeddings of regular property values are now rendered in the HTML/PDF export from the
    embedded image contents, instead of from their "![xxx](yyy)" markup with a relative file path.

-   BUGFIX [infr]: Generated Sample Files
    The sample files which were generated are no longer shipped.

-   BUGFIX [code, docs]: Concise Format Trailing Segment
    The last segment of a "."-terminated Concise Format item is now always parsed as the description
    and an empty property value accepted, so both no longer swap their roles on re-parsing.

-   BUGFIX [code]: Format Prefix Extension Aliases
    The filename extension aliases ("yml", "htm", "markdown") are now accepted in an explicit
    "<format>:" output prefix, too, instead of such a prefix being silently ignored.

-   BUGFIX [code, docs]: Export Fails on Diagnostics
    The "export" command now fails on any diagnostics, listing them like an invalid configuration,
    instead of silently emitting a partial or invalid specification with exit code 0.

-   BUGFIX [code]: Single Markdown Frontmatter
    A single frontmatter block, carrying the earliest "Created" and latest "Modified" timestamp of
    all artifacts, is now emitted at the start of the Markdown export instead of one per artifact.

-   BUGFIX [code, docs]: Duplicate Property Keys
    A duplicate property key on an object is now reported and the value of every property occurrence
    checked, instead of all occurrences but the first one being silently ignored.

-   BUGFIX [code]: Anchor Ids Before Constraints
    The implicit "(xxx)" anchor ids of all objects are now assigned before checking any property
    reference constraint, so a forward reference to such an object no longer skips its constraint.

-   BUGFIX [code]: MCP Export Stdout Sentinel
    The result of the MCP tool `specbook_export` is now returned directly for the "-" stdout
    sentinel, instead of a file literally named "-" being written.

-   BUGFIX [code, docs]: Anchored Regex Constraints
    The regular expression value constraints "/xxx/" of the schema configuration are now anchored
    implicitly, so a property value has to match as a whole instead of just containing a match.

-   BUGFIX [code, docs]: Semicolons in Property Values
    A property value carrying a ";" is now emitted on a continuation line of its key/value item, as
    a ";" on the first line let a re-parse take the property for a concise child object.

-   IMPROVEMENT [code, docs]: Absent Non-Optional Artifacts
    A non-optional artifact which is absent from its present artifact file is now reported, instead
    of just the existence of the file being checked.

0.9.6 (2026-08-23)
------------------

-   FEATURE [code, docs]: Theme-Aware Image Embeddings
    Theme-aware image embeddings are supported by expanding a "{theme}" placeholder in "![xxx](yyy)"
    references into light/dark variants, of which the HTML export shows the active one only.

-   FEATURE [code, docs]: Multiple Artifacts Per File
    Multiple level 1 artifacts are supported in a single Markdown file by configuring the same
    "file" field on them.

-   IMPROVEMENT [code, infr]: Theme-Aware Fallback Logo
    The built-in fallback logo is now rendered theme-aware and the plain "specbook-export-logo.svg"
    dropped in favor of the "specbook-export-logo-{light,dark}.svg" pair.

-   IMPROVEMENT [code]: Conditional Title Page
    The title page is now rendered only if a "TITLE" property exists and "Created"/"Modified" are
    rendered exclusively on it.

-   IMPROVEMENT [code, docs]: File-Driven Specification Discovery
    The specification files are now determined from the "file" fields of the schema configuration
    instead of by scanning all Markdown files, and a referenced but absent file is reported.

-   IMPROVEMENT [code, docs]: Mandatory Schema Configuration
    The YAML schema configuration is now required for "init", "lint", and "export", as only
    "describe" still works without it.

-   IMPROVEMENT [code, docs]: Command-Qualified Verbose Output
    All verbose output lines are now qualified with the emitting command as in "specbook: lint:
    xxx" and nest the MCP scope as in "specbook: mcp: lint: xxx".

-   IMPROVEMENT [code, infr]: Colorized Verbose Output
    The verbose output lines are now colorized with Chalk (bold command scope, blue literal values),
    but only if the terminal supports colors.

-   IMPROVEMENT [docs, othr]: Spaced Data Model Diagram Edges
    The edges of the sample data model diagram are now spaced out via the new Gradia
    "size-edge-port-gap" option.

0.9.5 (2026-08-21)
------------------

-   IMPROVEMENT [infr, othr]: Rendering Screenshots
    Light/dark HTML and PDF rendering screenshots are now shown in README.

-   UPDATE [infr]: ESLint 10 Upgrade
    The build was upgraded from ESLint 9 to 10.

0.9.4 (2026-08-20)
------------------

-   IMPROVEMENT [code]: Heading Orphan Avoidance
    Headings are now bundled with their following content in the HTML/PDF export to avoid orphans.

-   IMPROVEMENT [code]: Compressed JSON Export
    The JSON/JSON5 export output is now compressed by default, as it is machine-readable only.

-   IMPROVEMENT [code]: Version From Package Manifest
    The own version is now determined from the package manifest instead of being hard-coded.

-   BUGFIX [othr]: Proofreading Fixes
    Proofreading issues were fixed in README and the sample broadcast specification.

-   UPDATE [infr]: Gradia 1.0.0 Upgrade
    The dependency @rse/gradia was upgraded to 1.0.0.

-   CLEANUP [code, infr]: Code and Configuration Cleanups
    Various code and tool configuration cleanups were performed.

0.9.3 (2026-08-19)
------------------

-   FEATURE [code, docs]: Format Schema Field
    The "format" schema field ("type", "maxTableColumns", "withUnusedProps") is supported for
    configuring the complex-to-concise collapse of the HTML/PDF export.

-   FEATURE [code]: Chunked Concise Tables
    Over-wide concise object groups are now rendered as chunked tables honoring
    "--max-table-columns".

-   FEATURE [code, othr]: Diagram Node Properties
    The "properties" field is supported in the diagram schema to attach property values to nodes.

-   IMPROVEMENT [code]: References in Diagram Values
    The "[[...]]" references in diagram property values are now resolved to object names.

-   IMPROVEMENT [othr]: Documented Input Schema Format
    The entire input schema format is now documented in README.

-   IMPROVEMENT [othr]: Interlinked Glossary Terms
    The glossary terms in the sample broadcast specification are now interlinked.

-   IMPROVEMENT [othr]: Improved Sample Schema
    The sample schema configuration was improved by showing more properties and limiting the diagram
    node width.

-   UPDATE [infr]: Dependency Upgrades
    The dependencies @rse/gradia, @rse/mrcs and ai were upgraded.

-   CLEANUP [code, docs]: Per-Kind Table Column Limit
    The CLI option "--max-table-columns" was removed in favor of the per-object-kind
    "maxTableColumns" schema field.

0.9.2 (2026-08-19)
------------------

-   BUGFIX [infr, othr]: Namespaced NPM Package
    The package is now published under the namespaced NPM package name "@rse/specbook".

-   UPDATE [infr]: Release Version Bump
    The package version was bumped for the release.

0.9.1 (2026-08-19)
------------------

-   IMPROVEMENT [infr]: NPM Package Exclusions
    An ".npmignore" was added to exclude files from the NPM package.

-   UPDATE [infr]: Release Version Bump
    The package version was bumped for the release.

-   CLEANUP [infr]: Output Directory Rename
    The compiled output directory was renamed from "dist" to "dst".

0.9.0 (2026-08-19)
------------------

(first rough cut)

