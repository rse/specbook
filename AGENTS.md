
## About

**Specification Book (SpecBook)** is the opinionated tooling of *Dr.
Ralf S. Engelschall* for a generic, Markdown-based *specification
format*, which is configured for particular contexts through a YAML
*schema configuration*. SpecBook allows specifications to be
*initialized*, *linted*, *exported* (JSON, JSON5, YAML, TOON, HTML, PDF,
and normalized Markdown), *previewed* (HTML, live in the browser),
*queried* (ASTq selectors on the AST), and
*described*, while shareable schema configurations are *searched* --
through an API class
`SpecBook`, a CLI `specbook <cmd>`, and an MCP service `specbook mcp`
with tools `specbook_<cmd>`, where CLI and MCP are based entirely on the
API.

## Repository Layout

-   `src/`: the TypeScript sources
    -   `src/specbook-api.ts`: the API facade class `SpecBook`, wiring all commands
    -   `src/specbook-cli.ts`: the Commander-based CLI (thin wrapper over the API)
    -   `src/specbook-mcp.ts`: the MCP stdio service (thin wrapper over the API)
    -   `src/specbook-cmd-*.ts`: one module per command
        (`init`, `lint`, `export`, `preview`, `query`, `describe`);
        `init` delegates its `--sample` scaffolding to
        `src/specbook-cmd-init-sample.ts` (the sample objects derived
        from the schema configuration, rendered through the Markdown
        renderer);
        `export` dispatches onto the format renderers in `src/specbook-export-*.ts`
        and delegates its `--schema` mode to
        `src/specbook-cmd-export-schema.ts` (the specification describing
        the effective schema configuration itself, generated in memory
        against the bundled meta schema configuration and parsed like
        the specification files);
        `preview` is the Fastify-based HTTP/WebSocket server of the live
        HTML preview, fed by the watch mechanism of `export`;
        `query` is the class `SpecBookDocument` of `load` (the
        custom ASTq adapter over the AST, its parent index, the `refs()`
        query function, and the `plain()`/`html()` text helpers);
        `describe` emits `src/specbook-format.md`, the static description of
        the SpecBook models and formats
    -   `src/specbook-export-common.ts`: cross-renderer helpers (HTML
        escaping, the pre-assembled stylesheet plus its charset-driven
        font subsetting, the bundled fallback logo, and the document
        properties of the title object: `TITLE`, `SUBTITLE`, `LOGO`,
        `LANG`, `CHARSET`, `THEME-STYLE`, `THEME-TONE`, `PAPER-SIZE`,
        the latter also yielding the print stylesheet)
    -   `src/specbook-export-ast.ts`: the AST renderer (JSON, JSON5,
        YAML, TOON), optimizing the embedded images and attaching the
        derived Gradia spec of a diagram-configured object as its `diagram` field (a
        list of specs for an object kind configuring several diagrams, except for the
        title object, whose diagram the HTML/PDF export reserves) and
        the covered/total counts of a coverage-configured object as its
        `coverage` field
    -   `src/specbook-export-md.ts`: the normalized Markdown renderer,
        embedding the images as reference-style `data:` URL definitions and
        re-basing the remaining image references onto the output directory
    -   `src/specbook-export-html.ts`: the HTML renderer facade
        (the asynchronous preparation of the diagrams, images, and
        listings, the document outline, the live preview placeholder,
        and the assembly of the document), with
        `src/specbook-export-html.styl` as its inlined stylesheet,
        compiled from Stylus to CSS at build time, and
        `src/specbook-export-html-search.js` as its bundled client-side
        fuzzy search
    -   `src/specbook-export-html-template.ts`: the built-in Nunjucks
        templates of the HTML renderer and their compiled rendering
    -   `src/specbook-export-html-widget.ts`: the client-side scripts
        of the small, self-contained page widgets of the HTML export,
        inlined as strings -- color theme, live preview, scroll progress
        meter, diagram maximization, table of contents side panel, and
        description popups (plus the format of their injected INFO/SPEC
        tables)
    -   `src/specbook-export-html-fold.ts`: the client-side folding
        script and its server-side counterparts of the `--omit` option
        (the long cell text cutting and the dropped fold controls)
    -   `src/specbook-export-html-render.ts`: the synchronous rendering
        of the objects into HTML (Markdown and typography, references,
        embeddings, descriptions, property values, tables, title page,
        and table of contents) under the per-document state
        `withDocument` establishes
    -   `src/specbook-export-image.ts`: the conversion of the embedded
        PDF pages into SVG images (`pdfjs-dist` and `@napi-rs/canvas`
        loaded lazily, glyphs as outlines), the on-the-fly optimization of
        the embedded images for the HTML/PDF and AST exports (Sharp for the
        PNG/JPEG/WebP rescaling and re-encoding, SVGO for the SVG
        minification), the "auto" judgement of the images on the dark
        theme, and the in-memory caches of all of them
    -   `src/specbook-export-diagram.ts`: the rendering of the embedded
        Mermaid/D2 diagrams (fenced `mermaid`/`mmd`/`d2` code blocks and
        embedded `.mmd`/`.mermaid`/`.d2` files) into a light and a dark SVG
        variant in the theme colors (`beautiful-mermaid` and
        `@terrastruct/d2`, both loaded lazily, the D2 worker fed one
        request at a time and unreferenced in between, so it never keeps
        the process alive), and the in-memory cache of the rendered SVGs
    -   `src/specbook-export-code.ts`: the code listings (fenced code
        blocks of a known language and embedded source code files): their
        decoding, their syntax highlighting (`shiki/core` with the
        JavaScript regex engine and the grammars, all loaded lazily,
        through a marker theme mapping the TextMate scopes onto the token
        classes `code-keyword`, `code-literal`, and `code-comment`), their
        HTML rendering (numbered and marked lines), and their fenced
        Markdown form
    -   `src/specbook-export-pdf.ts`: the PDF renderer (HTML printed
        via Playwright/Chromium, post-processed with `pdf-lib`)
    -   `src/specbook-theme.ts`: the theme color spreads generated from
        the `THEME-TONE` (via `@rse/mrcs`), their layer-1 `:root` CSS
        variable block, and the layer-2 semantic mapping the PDF
        decoration needs outside of CSS
    -   `src/specbook-diagram.ts`: the derivation of the Gradia specs of
        the configured `graph`/`hub`/`grid`/`state`/`layer`/`slice`/`tree`/`matrix`/`sequence`/`petri`/`gantt`
        diagrams (one or a list of them per object kind) from the object
        model and its references (including the `links` restriction onto
        listed properties, the `descend` attribution of the references of
        descendants of listed kinds to their node, the `reverse` edges of
        listed properties, the `nest` container
        nesting of the nodes, the `local` restriction of the node and
        edge patterns onto the own subtree, and the `list(...)`-valued
        `edgeTarget` yielding one edge per target, the initial/final
        pseudo-states of a `state` diagram drawn from the `automaton`
        flags, the `nest` containers of a `layer`/`slice` diagram drawn as
        its bands and clusters, of a `tree` diagram as the parents, and of
        a `matrix` diagram as its partitions, the messages of a
        `sequence` diagram with their kinds and timing constraints, their
        validation (participant lifecycle, durations on answered calls
        only, mirroring Gradia), and its participants in the order of
        their first involvement, the places and transitions of a `petri`
        diagram with the tokens and capacities of its places and their
        validation (mirroring Gradia, too), the tasks of a `gantt`
        diagram with their durations and earliest starts, their
        dependencies, and their validation (non-negative numbers, no
        dependency cycle, mirroring Gradia once more) with the `nest`
        containers as the partitions of its rows,
        the opt-in `markUncovered` marking of the objects lacking their
        demanded `referenced` or reported `coverage` coverage, and the
        object kind `badge` icons and `multiple` stacks of the
        nodes), the compact Gradia
        geometry presets a diagram `config` overrides, their validation,
        and the in-memory cache of the rendered SVGs
    -   `src/specbook-config.ts`: YAML schema configuration loading,
        merging, and validation (Valibot), plus the `origins` telling
        the files contributing every object kind and property
    -   `src/specbook-project.ts`: the upward search, loading, and
        validation (Valibot) of the YAML project configuration file
        `.specbook.yaml` with its `config` and `basedir` entries,
        its writing by `init`, and the `isRemote` predicate telling
        the remote references apart from the local paths
    -   `src/specbook-remote.ts`: the remote references of the schema
        configurations (`npm:` through `pacote`, `github:` through the
        codeload tarballs and `tar`, and `http:`/`https:` URLs), their
        download cache (`SPECBOOK_CACHE`, else the native cache
        location), the resolution of a reference into schema
        configuration files (`resolveConfig`), the `search` of the npm
        registry and GitHub, the report of the artifacts several
        configuration files define, and the installation constants
        `version`, `standardConfig`, and `metaConfig`
    -   `src/specbook-files.ts`: the expansion of the base directory
        patterns (`specDirs`, `isPattern`), the recursive scan of the
        specification Markdown files below the base directories
        (`specFiles`), and the below-directory predicate (`isBelow`) of
        the Markdown output guard
    -   `src/specbook-ignore.ts`: the Git exclude rules of the
        `--gitignore` option (`excluder`): the global excludes file,
        the `info/exclude` of the Git common directory, and the
        `.gitignore` files, compiled into `picomatch` matchers under
        `core.ignoreCase`, with Git's precedence and directory semantics
    -   `src/specbook-diagnostic.ts`: the `Diagnostic` type and its
        single-line/verbose renderers, shared by all layers
    -   `src/specbook-verbose.ts`: the marking (`literal`) and rendering
        (`renderVerbose`) of the literal values inside verbose messages,
        which the CLI styles with Chalk
    -   `src/specbook-link.ts`: Wiki-style reference (`[[xxx]]`) syntax,
        link index building, reference resolution, and anchor path derivation
    -   `src/specbook-parse.ts`: the parser facade `parseSpecification`,
        wiring the two parsing phases plus the diagram validation with
        file/line-precise diagnostics
    -   `src/specbook-parse-common.ts`: parsing types, the shared phase
        context, and the image embedding syntax, theme variants, and
        MIME type mapping
    -   `src/specbook-parse-syntax.ts`: the syntactic phase, parsing
        Markdown into the `Spec` AST
    -   `src/specbook-parse-semantic.ts`: the semantic phase, validating
        the AST against the schema configuration (property values,
        uniqueness/presence, symmetric/acyclic references, the
        `automaton` state machines, and the `referenced` coverage) and
        the link references
    -   `src/specbook-coverage.ts`: the reference coverage the
        `referenced`-flagged object kinds receive (feeding the semantic
        check and the verbose ratio) and the `coverage`-configured
        objects report (feeding the verbose output, the HTML coverage
        table, and the AST `coverage` field)
    -   `src/specbook-parse-value.ts`: property value expression language
        (Tokenizr-based compiler for regex/enum/tags/list/reference constraints)
    -   `src/specbook-format-spec.ts`: types/schema of the generic Markdown
        structure (the AST of the specification)
    -   `src/specbook-format-schema.ts`: types/schema of the YAML schema
        configuration (which domain-specific objects are allowed)
    -   `src/specbook-format-schema.d/std-N-XXX.yaml`: the bundled
        standard YAML schema configuration (`std-0-meta` through
        `std-6-test`), assembled into one file at build time and used
        whenever no particular one is given
    -   `src/specbook-format-schema.d/pm.yaml`: the bundled project
        management YAML schema configuration (a single file, copied to
        `dst/specbook-format-pm.yaml` at build time, never assembled
        into the standard one) and named through the literal `pm`: a stand-alone
        schema configuration (its own `META: Title` artifact and the
        `PM` artifacts Project Charter, Project Organization, Governance
        Model, Delivery Scope, Work Breakdown, Project Schedule, Risk
        Register, and Change Log, the charter holding the objectives with their measurable
        success criteria, the constraints (of kind `Time`, `Budget`,
        `Scope`, `Quality`, `Resource`, `Technology`, or `Legal`), and
        the assumptions, and stating as its own properties the
        development `APPROACH` (`Predictive`, `Agile`, or `Hybrid`), the
        money `BUDGET`, and the `RESERVE` held back out of it, every
        deliverable tracing back onto the objectives it `SERVES`, so the
        Delivery Scope reports the objective coverage, naming its
        producing `OWNER` and its accepting `APPROVER`, its `ACCEPTANCE`
        criteria and the `VERIFICATION` method checking them (`Review`,
        `Test`, `Demonstration`, or `Audit`), and the Delivery
        Scope listing the `EXCLUSION`s of the scope, every milestone
        naming the deliverables it `ACCEPTS`, so the Project Schedule
        reports the deliverable coverage, and the `GATES` of the
        Governance Model held at it (the governance preceding the plan,
        so the ceremonies know no milestones), the schedule anchoring its
        week `0` onto the calendar through its own `START` date, the
        deliverables and tasks
        tracking their progress through an optional `STATUS` defaulting
        to `Planned` (a deliverable also `Rejected`, a task also
        `Blocked` or `Cancelled`), the phases carrying a person-day
        `BUDGET`, the work packages a non-labor money `COST` beside
        their person-day `EFFORT`, and the
        parties a `RATE` for the money view, the risks a `TYPE` (`Threat`,
        the default, or `Opportunity`), a response
        `STRATEGY` out of the threat, the opportunity, and the shared
        responses (`Accept`, `Escalate`), and an early-warning `TRIGGER`,
        and threatening tasks,
        too, the parties placed on the power/interest grid through
        `INFLUENCE` and `INTEREST`, planned by their `ENGAGEMENT` and
        `ATTITUDE`, a party of kind `Stakeholder` affected by the results
        without contributing members, every party engaged through the
        ceremonies naming it as a participant (beside the members) and
        threatened by the risks naming it, the tasks naming their
        `STAFF`, the Work Breakdown and the Governance Model reporting
        the deliverable and the member and party coverage, the
        schedule drawn as a `gantt`
        diagram, and the Change Log closing the artifact chain with the
        `ISSUE` objects of kind `Request`, `Problem`, or `Off-Spec`,
        each `RAISED-BY` a member or party, owned, analyzed for its
        `IMPACT`, `DECIDED-BY` a ceremony, tracked through its `STATUS`
        (`Open`, `Approved`, `Rejected`, `Deferred`, `Resolved`), naming
        the objects of the other artifacts it `CONCERNS` (apart from the
        `AFFECTS` of the risks, so their graphs stay apart) and the
        occurred risk it was `CAUSED-BY`, while the baseline alone is
        modeled, never the actuals, which the header of the schema
        configuration states beside its other modeling decisions) for
        the project management handbook
        written beside the specification of the solution it delivers
    -   `src/specbook-format-schema.d/meta.yaml`: the bundled meta YAML
        schema configuration (copied to `dst/specbook-format-meta.yaml`
        at build time, never assembled into the standard one),
        describing a schema configuration itself: the `META: Title`
        and `META: Reference Matrix` artifacts and the recurring `ARTIFACT-KIND` artifact holding
        the `ARTIFACT`, `OBJECT-KIND`, `PROPERTY`, and `REFERENCE`
        object kinds
-   `etc/`: the tool configurations (`eslint.mjs`, `eslint-yaml.mjs`, `markdownlint.yaml`,
    `markdownlint-skill.yaml`, `tsconfig.json`, `postcss.config.mjs`, `stx.conf`), the assembler of
    the standard schema configuration (`specbook-format-assemble.mjs`),
    the version bumper of the `publish` target (`version.mjs`, keeping
    `package.json`, `plugin/.claude-plugin/plugin.json`, and
    `web/package.json` in sync),
    and the artwork (logos, posters, screenshots)
-   `smp/`: the sample specification corpus (`broadcast/`, based on the
    standard schema configuration, exported into the git-ignored
    `smp/broadcast.*` files), a small standalone sample (`sample/`,
    with its own `sample.yaml` schema configuration), and the project
    management handbook of the Broadcast project (`pm/`, based on the
    bundled `pm` schema configuration, exported into the git-ignored
    `smp/pm.*` files), each sample directory carrying its own
    `.specbook.yaml` (which applies only when working inside it, so the
    `sample-sample` and `sample-pm` targets pass `-c` explicitly), plus the query sample
    `query.ts` (a foreign document generated out of `broadcast/` through
    the API)
-   `web/`: the project website, a self-contained Astro/Tailwind
    single-page application with its own `package.json`, `etc/stx.conf`,
    and `node_modules/` (see "Website" below)
-   `plugin/`: the Claude Code plugin `specbook` (listed by the
    marketplace manifest `.claude-plugin/marketplace.json` at the
    repository root), consisting of the manifest
    `plugin/.claude-plugin/plugin.json`, the MCP server registration
    `plugin/.mcp.json` (running `specbook mcp`), and the single,
    self-contained skill `plugin/skills/specbook/SKILL.md`: `/specbook
    init|lint|export` parse their CLI-style options ad-hoc and pass them
    through to the `specbook_<cmd>` MCP tools, while `/specbook edit`
    edits the specification in one shot from a query (format and schema
    known through `specbook_describe`, with `--grill`, `--grill-rounds`,
    `--verify`, and `--loop`), and a command-less `/specbook [<query>]`
    activates the format and schema know-how for ad-hoc work (its
    frontmatter `description` forces the model to invoke it before any
    reading or changing of a specification); it never enters the npm
    package either
-   `.github/workflows/static.yml`: the GitHub Actions workflow building
    the website (`npm start build` in `web/`, with `SITE_URL` set) and
    deploying `web/dst/` to GitHub Pages on every push to `master`
    touching `web/`
-   `dst/`: the compiled output (`main` is `dst/specbook-api.js`,
    `bin` `specbook` is `dst/specbook-cli.js`) -- never edit it; it is regenerated

## Build System

Build orchestration uses `@rse/stx`, not plain npm scripts. The only npm
script is `npm start`, which invokes stx with `etc/stx.conf`:

```
npm start build            # lint + build-cmd
npm start build-cmd        # tsc, stylus+postcss, and the asset copies (all into dst/)
npm start lint             # eslint on src/*.ts and src/specbook-format-schema.d/*.yaml, markdownlint-cli2 on src/specbook-format.md and plugin/skills/*/*.md
npm start sample           # sample-broadcast + sample-sample + sample-pm + sample-query
npm start browser          # download the Chromium of the installed Playwright version, if absent (run by the PDF-exporting samples)
npm start sample-broadcast # lint smp/broadcast/, export it into all formats, and describe it
npm start sample-sample    # lint smp/sample/ and export it into HTML and PDF
npm start sample-pm        # lint smp/pm/ (against "pm") and export it into HTML and PDF
npm start sample-query     # query smp/broadcast/ through the API (smp/query.ts via tsx) and the CLI
npm start dev              # chokidar rebuild + dev-sample on src/ and smp/broadcast/ changes
npm start dev-sample       # export smp/broadcast/ into smp/broadcast.html only
npm start publish          # version bump (-i<part>), commit, tag, push, npm publish, GitHub release
npm start publish-minor    # publish with a minor version bump
npm start publish-major    # publish with a major version bump
npm start clean            # remove regularly built files
npm start distclean        # also remove node_modules and package-lock.json
```

Beyond `tsc`, the `build-cmd` target compiles `src/specbook-export-html.styl`
to `dst/specbook-export-html.css` (Stylus, then PostCSS inlining the font
faces as base64 `data:` URIs), copies the client-side search script and
`src/specbook-format.md`, assembles `src/specbook-format-schema.d/std-*.yaml`
into `dst/specbook-format.yaml`, copies `src/specbook-format-schema.d/meta.yaml`
to `dst/specbook-format-meta.yaml` and `src/specbook-format-schema.d/pm.yaml`
to `dst/specbook-format-pm.yaml`, and copies the two theme variants of the
logo.

No test target is defined.

## Website

The project website under `web/` is a *separate* project with its own
`package.json` and `node_modules/`, so it never enters the npm package of
the tool (`files` is `dst` only). Its infrastructure and setup are taken
over from the ASE website: an Astro static site (`output: "static"`,
`outDir: "dst"`), styled with Tailwind 4 through `@tailwindcss/vite`,
oriented at `@rse/stx` again (`cd web && npm start <target>` with
`web/etc/stx.conf`):

```
npm start build      # lint + pdfjs + astro build
npm start lint       # astro check + eslint on src/**/*.{ts,astro}
npm start pdfjs      # download and place the prebuilt PDF.js viewer into public/pdfjs/
npm start dev        # pdfjs + astro dev
npm start preview    # astro preview
npm start clean      # remove dst and public/pdfjs
npm start distclean  # also remove node_modules and package-lock.json
```

The `pdfjs` target (`web/etc/pdfjs.mjs`) fetches the pinned PDF.js
release, trims it down to the viewer, and patches its defaults (a
read-only, light-themed preview without the secondary toolbar) into the
git-ignored `web/public/pdfjs/`. The "Sneak Preview" section shows the
Broadcast sample through it: `web/public/assets/broadcast.html` (in an
`<iframe>`) and `web/public/assets/broadcast.pdf` (in the viewer) are
committed copies of the `smp/broadcast.*` exports, refreshed by hand.
The "Sharing" section queries the npm registry at build time, and the
GitHub Actions workflow `.github/workflows/static.yml` builds and deploys
the website to GitHub Pages.

The Astro configuration (`web/etc/astro.config.mjs`) adds a sitemap and a
`robots.txt`, and a post-build integration which strips the Vite content
hashes off the emitted `dst/_astro/` assets and rewrites all references
to them. The `site` URL defaults to `https://specbook.tools` and is
overridable through the `SITE_URL` environment variable.

The sources are organized as `web/src/pages/index.astro` (the single
page), `web/src/layouts/BaseLayout.astro` (head, header, footer, and the
page-level features), `web/src/components/` (`Section-*` for the page
sections, `Widget-*` for the reusable pieces, `Modal-*` for the
overlays, and `Feature-*` for the behavioral, markup-less scripts), and
`web/src/data/` (the content of the fit check, the highlights, the
comparison, the export formats, and the site itself).

The color theme of `web/src/styles/theme.css` is a *light* white/blue
one, whose nine `--brand-*` steps are picked out of the very 32-step
accent color spread SpecBook itself generates from its default theme
color tone `#336699` (`--brand-600` is the accent of the SpecBook light
theme), and whose semantic tokens mirror the light-theme layer-2 mapping
of the SpecBook HTML export. Unlike that export, the website is
deliberately *light-only*: there is no dark token set, no theme
switcher, and hence no persisted theme choice. Assets therefore carry no
theme variants either -- the two sponsor logos exist as a blue-ink
variant (on the white sponsor plates) and a white-ink one (on the deep
blue hero flag).

## CLI Commands

```
specbook init     [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-s]
specbook lint     [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-g]
specbook export   [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-g] [-S] [-w] [-O <aspect>[,...]] [-o [<format>:]<output-file>] [...]
specbook preview  [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-g] [-S] [-O <aspect>[,...]] [-a <ip-addr>] [-p <tcp-port>]
specbook query    [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-g] [-S] [-P <name>=<value>] [...] [-f <format>] [-o [<format>:]<output-file>] <selector>
specbook describe [-v [<level>]] [-c <yaml-file>] [-b <basedir>] [-F <mode>] [-e] [-z [<level>]] [-f <format>] [-p <part>] [-o <markdown-file>]
specbook search   [-v [<level>]] [-F <mode>] [<term> ...]
specbook mcp      [-v [<level>]]
```

The YAML schema configuration of `init`, `lint`, `export`, `preview`, and `query` falls back
onto the bundled standard one (assembled from `src/specbook-format-schema.d/`
into `dst/` at build time), while `describe` references the given one only
and falls back onto the standard one by embedding it.

The option `-c`/`--config` accepts glob patterns (expanded via `glob`
through `expandPattern` of `src/specbook-remote.ts`) and remote references
(see below) and can occur multiple times: the matching files (in pattern order,
alphabetically within a pattern, with the literal `std` naming the
bundled standard one and the literal `meta` the bundled meta one, and
a pattern matching no file being an error) are
merged in order into one effective schema configuration (the later files
into the earlier ones, via `mergeWith` of `es-toolkit`), where the
objects merge deeply and the list elements are matched by identity
(artifacts by `kind` plus `id`/`name`, nested objects by `kind`,
properties by `name`): every file has to be valid YAML on its own, while
the merged result alone is validated.

The API methods and MCP tools take the patterns as `string[]`, and
`SPECBOOK_CONFIG` carries a `path.delimiter`-separated list of patterns.
With several files, `describe` references each of them, and embeds (or
emits raw) the merged configuration re-emitted as YAML instead of a
verbatim file.

An absent `-c`/`-b` is resolved on the API level (so the CLI, the MCP
service, and the skill never resolve it themselves): first through the
environment variables `SPECBOOK_CONFIG`/`SPECBOOK_BASEDIR`, whose
relative paths anchor like the ones of an explicit option, and then
through the optional project configuration file `.specbook.yaml` (Valibot-validated entries
`config` and `basedir`, each a pattern or a list of them), which is searched
from the working directory upwards to the filesystem root (the closest
one wins) and whose relative paths resolve against its own directory; an
explicit option wins over its environment variable, which wins over the
project entry, and the fallbacks are the standard schema
configuration and `.`. The API/MCP option `cwd` names the working
directory of a caller not sharing the one of the process (the skill
passes it): it starts the search, anchors the explicit relative paths
(the MCP output files included), and keeps all paths absolute, while
otherwise the project paths are rendered relative to the process one.

The `init` command also persists the effective `config` patterns (`std`
if absent) and `basedir` patterns (`.` if absent), relative to the working
directory, into a new `.specbook.yaml` there (`writeProject` of
`src/specbook-project.ts`), but only if no project configuration file
applies at all, as a new one would shadow it.

The option `-s`/`--sample` of `init` (the API/MCP option `sample`,
default `false`) scaffolds a sample into the created artifact files
instead of the bare headings, derived from the schema configuration
alone (`sampleArtifacts` of `src/specbook-cmd-init-sample.ts`): one
object per allowed object kind -- two where a relation needs a partner,
i.e. the node kind of an `automaton` (the first node flagged initial,
the last one final, and one edge from the first to the last) and a kind
carrying a `symmetric` or `acyclic` property (mutual references, resp.
a reference from the first object only) -- carrying *every* configured
property (the optional ones included) with a placeholder value
satisfying its constraint (`enum`/`tags`: the first member, `[[...]]`:
the shortest uniquely resolving reference onto the nearest sample
object of the pattern, `list`: the first satisfiable alternative,
`/regex/`: the first matching one of `Sample <Name>` and a few common
literals, else a deterministic match generated by `randexp`), where a
`present` expression is satisfied by the first object of the kind and a
`unique` flag by distinct values among the siblings, and whose
description is the first sentence of the `desc` of its kind followed by
a fixed `, BECAUSE` rationale. Every object lacking the coverage its
`referenced` kind demands then gets referenced from an object matching
one of the patterns (or from below one, never from its own subtree):
preferably by extending a list-valued property admitting it (none
flagged `unique`, `symmetric`, or `acyclic`, and a `local` one kept
local), else through a generated elaboration of the description of the
first such object. The names derive from the kind (the
first of the casing variants `Sample Use Case`, `SampleUseCase`,
`sampleUseCase`, `sample-use-case`, ..., and then of the single word
`Sample`, matching the `name` pattern, the
partner object named `Other ...`), the `META: Title` object keeps the
`init` defaults of its document properties, and the objects are
rendered through `renderObjectMd` of `src/specbook-export-md.ts`, whose
overlong lines `wrapSample` then wraps onto 100 columns through
`wrap-ansi`: just the text part (description or property value) is
broken, the line prefix (indentation, list marker, property key, or the
leading segments of a Concise Format item) stays unbreakable on the
first line, the continuation lines are indented onto the text column,
the spaces inside `[[...]]` references and code spans never break, and
a line whose wrapping would start a continuation line with a block
marker stays unwrapped. As
the generation is best-effort, the created files are re-parsed
afterwards and their diagnostics reported (the errors at verbose level
`none`, the warnings at `notice`), the files staying as the starting
point to fix. Without the option, the output stays as before.

Wherever a schema configuration pattern is expected (`-c`,
`SPECBOOK_CONFIG`, the `config` entry of `.specbook.yaml`, the API/MCP
option `config`), a *remote reference*
is accepted, too, which `src/specbook-remote.ts` resolves into the files of
the download cache (`isRemote` of `src/specbook-project.ts` telling them
apart from the local paths, the literals `std`, `meta`, and `pm` counting as ones):
`npm:<pkg>[@<range>][/<path>]` (the package perhaps scoped, the range
resolved through `pacote.manifest` against the registry, default
`latest`, the tarball extracted through `pacote.extract` without ever
running a script, the `.npmrc` files -- `NPM_CONFIG_USERCONFIG` or
`~/.npmrc`, then the one of the working directory -- and the
`npm_config_*` environment variables passed on as the client options,
with `${VAR}` expanded), `github:<user>/<repo>[/<path>][#<ref>]` (the
codeload tarball of the branch, tag, or commit, default `HEAD`, its
top-level directory stripped by `tar`, `GITHUB_TOKEN` or
`SPECBOOK_GITHUB_TOKEN` authenticating), and an `http:` or `https:` URL
of a single file. A `<path>` never leaves its package (no `..`), names a
file, a glob pattern (expanded inside the package), or a named building
block of the `specbook.schema` map of the `package.json`, while an
absent one resolves through the `specbook.schema` file entry, then the
`config` entries of the `.specbook.yaml` of the package
(`loadProjectFile`, remote entries recursively with a cycle being an
error), then its `index.yaml`. An `engines.specbook` range of a
`package.json` (of the root, and of a nested package directory) is
checked against our version. The specifications themselves (`-b`) are
deliberately never remote: they are the authored, locally versioned
source of a project, not a consumed dependency.

The download cache lives under `SPECBOOK_CACHE`, else the native cache
location (`~/Library/Caches/specbook`, `%LOCALAPPDATA%\specbook\Cache`,
`$XDG_CACHE_HOME/specbook` or `~/.cache/specbook`), as `npm/<name>/<version>/`
(plus the `npm/_cacache` of pacote), `github/<user>/<repo>/<ref>/`, and
`url/<sha256>/<file>` entries, each materialized through a temporary
sibling renamed into place: an exact version or a commit hash is
immutable (an already extracted exact npm version not even consulting
the registry), while a floating reference (a range, a branch, a tag, a
URL) expires after five minutes (`floatingTtl`), the TTL
of the npm packuments. The option `-F`/`--fetch <mode>` (the API/MCP
option `fetch`, `SPECBOOK_FETCH`, validated by `parseFetchMode`) of
`init`, `lint`, `export`, `preview`, `query`, `describe`, and `search` selects
when `ensure` fetches through the network: `never` resolves out of the
cache only (pacote in its `only-if-cached` mode via `offline`), an
uncached reference being an error, `auto` (the default) fetches a
missing or no longer fresh entry, and `always` fetches every entry again
(pacote revalidating via `preferOnline`, an exact npm version consulting
the registry again, too). The files
of the cache are never observed by `export --watch`/`preview`
(`isCached`), and `describe` always embeds a cached schema configuration
(like the standard one). The artifacts several configuration files
define are reported by `reportOverlaps` after every `loadConfig` (whose
result carries them as `overlaps`): at verbose level `detail`, or at
`none` if two cached files collide, as such a merge is hardly intended.

The `search` command (the API method `search`, the MCP tool
`specbook_search`) lists the bundled schema configurations first
(references `std`, `meta`, and `pm`, our version, source `builtin`, matched locally by all
words of the term against their reference, name, and description, and the
only sources `--fetch never` searches), then queries the npm registry (`/-/v1/search` through
`npm-registry-fetch` for the keyword `specbook-schema`) and GitHub (the
repository search for the same topic, a `User-Agent` being mandatory
there), where a failing source is reported at level `none` but does not
fail the search, and returns the deduplicated hits (`ref`, `name`,
`version`, `description`, `source`), which the CLI renders as aligned
lines and the MCP tool as JSON. There is no curated index of our own to
maintain: the website merely renders the npm packages discovered through
the keyword at build time in its "Sharing" section
(`Section-Sharing.astro`, the table left out while none exists).

The `query` command (the API method `load`, the MCP tool
`specbook_query`) serves third-party scripts generating foreign
documents out of a specification: `load` parses the specification (or,
under `schema`, the effective schema configuration) strictly like
`export` (any error diagnostic fails it, the warnings are `none`
messages) into a `SpecBookDocument` of `src/specbook-cmd-query.ts`,
whose `query(selector, params?, guard?)` runs an XPath-like selector of
the NPM package ASTq on the *original* AST nodes (`SpecNode`) through a
custom, forced adapter: the root of type `specification` holds the
artifacts of type `artifact` (attributes `created` and `modified` as ISO
strings and the source `file`), which hold the object trees typed by
their kind (whitespace dashed), an object carrying the attributes
`kind`, `id`, `anchor`, `paren`, `name`, `primary`, `description`,
`rationale`, and `elaboration` (where present) plus one per property key
(a fixed name and a duplicate key never overriding). The pre-registered
query function `refs()` yields the targets of the references of an
object (`referenceTargets` of `src/specbook-link.ts`), `func(name, fn)`
registers a custom one, `parent(node, guard?)` walks upwards (the AST
carrying no parent references), the type guards (`SpecNodeGuard`)
`isSpecification`, `isArtifact`, and `isObject` (which the adapter
discriminates the nodes by, too) narrowing the results of both onto the
nodes they accept (`query(selector, guard)` omitting the parameters),
so no caller casts a `SpecNode`, and `plain(text, from?)` resp.
`html(text, from?)` render a Markdown text into plain text (via the
`marked` lexer tokens) resp. an HTML fragment (a private `Marked`
instance without SpecBook styling), both replacing every reference
outside code by the name of its target. The CLI command (repeatable `-P <name>=<value>`
parameters) and the MCP tool write the matched nodes as an array in one
of the AST export formats `json`, `json5`, `yaml`, or `toon`
(`renderNodes`: subtrees included, the `embedding` fields dropped) to
the output (`-o`, default `-` for stdout), where an explicit `-f` wins
and the format is otherwise inferred like for an export output
(`parseQueryOutput` over `parseOutputSpec`: a `<format>:` prefix, else
the filename extension, `-` being JSON, a non-AST format an error). The
sample `smp/query.ts` generates a small foreign Markdown document out of
`smp/broadcast/`.

A level 1 object kind configured with neither `name` nor `id` is a
*recurring* artifact (`isRecurring` of `src/specbook-parse-semantic.ts`):
`resolveArtifact` matches every level 1 object of its kind onto it as a
last resort, it is optional by definition (`lint` never demands it),
the bare `init` emits no heading for it, and `init --sample` names its
sample object like a nested one.

The base directory option `-b`/`--basedir` is repeatable like `-c`
(the API option `basedir` as `string | string[]`, the MCP one likewise,
and `SPECBOOK_BASEDIR` a `path.delimiter`-separated list), so a
specification can span several directories not staying side by side,
without ever scanning a common parent holding foreign Markdown files.
`specDirs` of `src/specbook-files.ts` expands the patterns (in pattern
order, alphabetically within a pattern, a literal path taken as-is even
if absent, a glob pattern matching no directory being an error, and a
directory named twice taken once) on every `lint` run, so a re-export
of `--watch`/`preview` picks up a newly matching directory, and
`describe` names the expanded directories.

The `file` fields of the artifacts drive `init` only, which places the
generated specification Markdown files below the *first* base
directory, which it hence demands as a literal path (unlike all other
commands), and which skips every configured artifact already present
below any base directory (the existing files parsed and their artifacts
resolved through `resolveArtifact`, whatever their files are named)
besides never overwriting an existing file. The
specification itself is *every* `.md` file below the base directories
(`specFiles` of `src/specbook-files.ts`: recursively, the `.`-prefixed
entries skipped, each file taken once, as the directories can nest,
sorted by path), as all of them are taken for SpecBook
ones, whatever their names, and the artifacts are ordered along the
schema configuration afterwards anyway. Base directories holding no
`.md` file at all are the error `no specification files found`, while
a single one holding none (with files in the others) is just a warning,
and a
demanded (neither `optional` nor recurring) artifact found in no file is
the error `missing artifact "..."`, reported against its configured
`file` below the first base directory (where `init` would create it, present
or not), else against the schema configuration file. As a normalized
Markdown output below a base directory would be parsed as a
specification file on the next run, `export` (and `preview`) refuses an
`md` output whose re-basing directory is at or below any base directory
(`guardRebase` of `src/specbook-api.ts`, `isBelow` of
`src/specbook-files.ts`).

The option `-g`/`--gitignore` of `lint`, `export`, `preview`, and `query` (the
API/MCP option `gitignore`, default `false`) additionally sets aside a
specification file the Git exclude rules prune out of its project, as
it is no part of the project -- silently if all of its artifacts are
optional (which its separate parsing tells, as its own diagnostics are
irrelevant), and as the error `artifact file excluded by Git`
otherwise. The rule sources and
their precedence are Git's own: the global excludes file
(`core.excludesFile`, else the XDG fallback), the repository-local
`info/exclude` of the Git *common* directory (so a linked worktree shares
the one of its main working tree), and the `.gitignore` files from the
working tree root down to the artifact file, where the last matching rule
wins and an excluded ancestor directory excludes everything below it. A
file follows the Git working tree of the first base directory holding
it, and a base directory outside any Git working tree excludes nothing.

The option `-S`/`--schema` of `export`, `preview`, and `query` (the API/MCP
option `schema`, `SPECBOOK_SCHEMA`, default `false`) exports (resp. queries) the
*effective schema configuration itself* (`-c`, merged out of its local,
bundled, or remote files) as a SpecBook document in every export format,
instead of the specification below the base directory (an explicit
`basedir` is a usage error then, while `--watch` and `preview` observe
the non-cached configuration files only): `lintSchema` of
`src/specbook-cmd-export-schema.ts` generates the specification in
memory and parses it with `parseSpecification` against the bundled meta
schema configuration (`src/specbook-format-schema.d/meta.yaml`, the
`metaConfig` of `src/specbook-remote.ts`), returning the very
`LintResult` the renderers consume. The generated corpus consists of a
`META: Title` artifact (`TITLE: Schema Configuration`, the given
configuration references or paths as `SUBTITLE`, `SpecBook <version>`
as `VERSION`, the counts of the artifact kinds, artifacts, object kinds,
and reference relationships as the abstract, followed by the
explanation of the meta model and the class diagram notation (once,
while every artifact states just its own figures: object kinds,
associations, and the other artifacts they reach into), and
the artifact-level overview graph --
`deep`, the artifacts nested into their artifact kind boxes, the edges
lifted onto the boxes -- as the "Diagram of Contents"), a
`META: Reference Matrix` artifact (left out without any reference
relationship: the counts of the references within an artifact, between
artifacts of the same artifact kind, and between artifact kinds, and the
`matrix` diagram counting the `REFERENCE` edges among the artifacts and
object kinds having any, partitioned by artifact), and one level 1
`ARTIFACT-KIND` object per artifact kind, all matching the recurring
`ARTIFACT-KIND` artifact of the meta schema configuration and residing
in its one file (its artifacts and a `local` graph
of its artifacts and object kinds nested along their `PARENT`
references), one
`ARTIFACT` object per artifact (named after its `name`, its `id` as the
parenthesized token, `FILE`, `OPTIONAL`, `REFERENCED`, `COVERAGE`,
`AUTOMATON`, `BADGE`, `MULTIPLE`, `DIAGRAM`, and `FORMAT`, the latter five flattened into
`key=value` pairs, a `hub` diagram of its references, and a Mermaid
`classDiagram` of it and its object kinds at the end of its elaboration
-- the artifact stereotyped `artifact` and named `<kind>.<id>`, the
object kinds named by their kind (qualified as `<artifact-id>.<kind>`
only where the name collides among the classes of the diagram, like the
references do), the non-reference properties as attributes typed
`<kind>[<multiplicity>]`, the nesting as compositions, and the
reference-valued properties as associations labeled with the property
and its arity, omittable like every embedded diagram via `-O
diagram:code` and left out when it would carry no relationship at all),
the `OBJECT-KIND`
objects flat below their artifact in pre-order (named after their kind,
qualified by the parent kind on a collision, the `PARENT` reference
naming the artifact or object kind they are nested directly below, the
`NAME` regex, and the same fields as an artifact), and the `PROPERTY`
and `REFERENCE` objects below the artifacts and object kinds (`OPTIONAL`,
`VALUE`, `UNIQUE`, `PRESENT`, `LOCAL`, `SYMMETRIC`, `ACYCLIC`, and for a
`REFERENCE` -- a property whose value constraint references at least
one kind -- the `TARGET` list of the referenced artifacts and object
kinds plus its `ARITY`, so it acts as the edge object of the diagrams,
one edge per target). The `desc` of a node is its description (split
at `, BECAUSE ` like any other), followed by the prose of its
`referenced`, `coverage`, and `automaton` relations (with references
onto the involved kinds) and its `refs` as an ordered list, and when
several configuration files are merged, every object carries its
`ORIGIN` (the contributing files, labeled by the reference or path they
were given as, `std`, `meta`, and `pm` included), taken from the `origins`
`loadConfig` reports per object kind and property. The reference
patterns of the configuration are resolved at the kind level through
the regular `resolveSet` against a skeleton corpus holding one object
per schema node (the artifacts with their ids and names, every name
part of a pattern generalized to the wildcard, a pattern matching every
node naming no target), the verbatim values (value expressions, name
patterns, file names, patterns, configurations, and origins) become
inline code spans, in which a `[[` is plain code, the description texts
are escaped outside their code (a `[[` as `\[\[`, an `![` and a
line-leading `#` likewise, an inline code span carrying an `![`
flattened into escaped text, as the parser loads an embedding even
there, and the unordered list items turned into ordered ones, as they
would parse as properties), and the objects are rendered through `renderObjectMd`
with a frontmatter carrying the oldest and the latest modification time
of the configuration files. The meta schema configuration is also
directly usable through the literal `meta` wherever `std` is accepted.

Parsing runs in two phases: the syntactic one turns the Markdown into
the `Spec` AST, the semantic one validates it against the schema
configuration. The latter checks the property values against the value
expression language (regex, `enum(...)`, `tags(...)`, `list(...)`, and
`[[...]]` reference constraints), the `unique`/`present` flags among the
sibling objects, the `local`/`symmetric`/`acyclic` shape of the
reference-valued properties, the finite state machines of the
`automaton` object kinds (reachability, dead-ends, livelocks), the
`referenced` coverage an object kind demands (a warning), and the
resolvability of every Wiki-style reference. Both `lint` and `export`
report all diagnostics and fail on any error among them, so a partial or
invalid specification is never exported.

The syntactic phase splits a description at its first `, BECAUSE ` into
the statement (`description`) and the `rationale`, which ends with its
paragraph: the blocks following it form the `elaboration`, whose
embeddings follow those of the statement in the shared `embedding` list,
and which every consumer of the description (reference checks, coverage,
diagram links, embedded diagrams, and all exports) treats like the
statement.

The `coverage` field of an object kind lists `[[...]]` patterns whose
matching objects (a target also counting through its descendants) every
object of the kind reports as covered/total counts of the references
from its own subtree: the verbose output of `lint` and `export` prints
at verbosity level 2 one line per `referenced` flag (the ratio only, as
the lapses are warnings) and per `coverage` pattern (the ratio, plus a
second line naming the unreferenced objects at level 3 only), the
HTML/PDF export renders a coverage table (kinds,
counts, ratio bar) below the description of the reporting object, and
the AST exports attach the counts as its `coverage` field. The standard
schema configuration reports the use case, scenario, requirement, and
rule coverage on the Test Cases artifact, plus the traceability chain
of the architecture (the functional requirements and entities on the
Functionality View, the use cases and scenarios on the Runtime View,
the components on the Concurrency View, the units on the Deployment
View), the entities and use cases on the Authorization Model, and the
use cases on the Dialog Storyboard.

The export output option `-o`/`--output` (`-` for stdout) is required
(an absent one is an error, unless `SPECBOOK_OUTPUT` provides it) and can
occur multiple times; the format is inferred from the filename extension,
unless explicitly given as a `<format>:` prefix, and plain `-` (stdout)
defaults to JSON.

The normalized Markdown export stands alone like all other exports: it
embeds every embedded image (optimized like the ones of the HTML export,
sharing its cache) by turning its `![alt](file)` into the reference-style
`![alt][img-N]`, whose definition `[img-N]: data:image/...;base64,...`
(an SVG base64-encoded, too, and equal images sharing one definition)
ends the document, so the prose stays readable. A `{theme}` reference
takes its `light` variant, as Markdown knows no themes. The parser
resolves this form again (`def` tokens carrying such a `data:` URL are
the only supported link definitions, an unresolvable label is an error),
so the export re-parses into the same images and re-exports identically.

The normalized Markdown export merges all artifact files into one
output file, so it re-bases the remaining (not embeddable) local relative image references
(`![alt](file)`, which resolve against the directory of their artifact
file below the base directory) onto the directory of the output file,
while `-` (stdout) keeps them unchanged. The parser hence reports the
source file of every artifact (`origins`), and the API option `rebase`
of `export`/`watch` names, per requested format, the output directory
(anchored at `cwd`), which the CLI and the MCP service derive from the
output file -- the CLI rendering the Markdown once per distinct output
directory.

The export option `-w`/`--watch` performs the regular export and then
observes the schema configuration files, the specification files, their
embedded assets, and the base directories as a whole (below which only the
`.md` files and the observed assets count, so an export output written
into it never re-triggers the export, and whose `.`-prefixed directories
are never entered), re-exporting once a change burst stayed silent for
one second, where a failed re-export is reported but leaves the observe
loop intact and where `-` (stdout) and an output which is itself an
observed source file are rejected as an output. The observed set is
re-synchronized after every re-export, as an edit can add or drop an
embedded asset, while an added or removed specification file is noticed
through its base directory.

The HTML export embeds the diagram SVGs at half their coordinate scale
(the node names at about the document text size) and strips their
`<style>` elements: as Gradia names a CSS class after its declarations,
the union of the few distinct rules is appended once to the document
stylesheet. Likewise, the description popup attributes (`data-info`,
`data-info-path`, `data-info-spec`) carry just the indices of the
injected INFO (schema nodes) and SPEC (objects: anchor id, parent index,
kind, plain name, description HTML) tables, from which the client-side
script composes the title paths (a trailing `^` of `data-info-path`
keeps the last segment kind-only).

The embedded Mermaid/D2 diagrams -- a fenced `mermaid`/`mmd`/`d2` code
block of a description, or an `![alt](file)` embedding of a `.mmd`,
`.mermaid`, or `.d2` file, which the parser loads like an image as a
`data:text/vnd.mermaid` or `data:text/vnd.d2` URL -- are rendered by
every export except the Markdown one for its fenced blocks: the HTML/PDF
export emits a regular `div.diagram` block (type `mermaid`/`d2`, nesting
level of the carrying object) holding the two theme variants as `<img>`
elements (isolating their styles), drawn in colors picked out of the
`THEME-TONE` spreads (where the class boxes of a Mermaid class diagram
are recolored in the rendered SVG, an option Mermaid lacks: a dark
accent header with a light stereotype and name, the member names,
types, and separators in accent steps, and on the dark theme a dark
neutral body setting the deep accent header apart), while the Markdown
and AST exports replace an
embedded file by its rendered `light` SVG. A D2 diagram is laid out by
the TALA engine by default (the `layout-engine` and `theme-overrides`
are prepended as one `d2-config` line, so the own `d2-config` of a
diagram still wins). A rendering failure is a verbose notice only and
omits the diagram.

The code listings -- a fenced code block whose info word is a Shiki
language id or alias (except the diagram languages, as the embeddable
file types win), or an `![alt](file)` embedding of a file whose
extension is such an id or alias, which the parser loads as a
`data:text/x-code;lang=<id>;start=<n>[;mark=<hunks>];base64,...` URL --
are rendered by the HTML/PDF export as a `div.diagram` block of type
`listing` holding a `pre.listing`: one block-level `span.line` per
source line (class `marked` for a marked one), the line numbers drawn
from a CSS counter (`--listing-start`, `--listing-digits`), and the
tokens as `span.code-keyword` (keywords, operators, punctuation; accent
color, bold), `span.code-literal` (strings, numbers, constants; signal
color), and `span.code-comment` (dim color, italic), colored through the
layer-2 variables `--theme-color-specbook-code-*`. As marked renders
synchronously, `prepareListings` loads the highlighter and the grammars
of the used languages upfront. A fence takes the parameters `start=<n>`
and `mark=<a>[-<b>][,...]` behind its language, an embedded file the
fragment parameters `lines=<a>[-<b>]` (the excerpt, applied at parse
time) and `mark`, all validated by the parser (`fenceInfo` and
`fragmentParams` of `src/specbook-parse-common.ts`). A fence of no or an
unknown language stays a plain `pre` block. The `[[...]]` inside a
fenced code block or an inline code span is plain code: `referenceText`
and `expandReferences` (through `outsideCode`) of `src/specbook-link.ts`
skip both, so it is neither expanded, nor validated, nor counted by the
coverage, nor drawn as a diagram edge, nor followed by the artifact
filter (while `plainText`, which strips just the backticks, keeps
serving the matching of names and the constraint checks of property
values). The Markdown
export turns an embedded file of a description into a fenced block with
its `start`/`mark` parameters at the end of the elaboration (one of a
property value stays a `data:` definition), so it round-trips, while
the AST exports carry the `data:` URL unchanged. All code -- listings,
plain `pre` blocks, and inline code spans (scaled to `0.89em`, so the
x-height matches Source Sans 3) -- uses the embedded DejaVu Sans Mono
faces (regular, bold, italic) of `@fontsource/dejavu-mono`. An inline
code span carries a `<wbr>` behind every comma, semicolon, and pipe (the
`codespan` renderer of `src/specbook-export-html-render.ts`) and, as the
last resort, breaks inside a word (`overflow-wrap: anywhere`), so a long
space-less span (like a value expression) never overflows its cell.

An embedded PDF page -- `![alt](file.pdf)` or `![alt](file.pdf#page=<n>)`
for the 1-based page `<n>` -- is loaded by the parser as a
`data:application/pdf;page=<n>;base64,...` URL and treated as an image:
the image optimization first converts it (`convertDocuments` of
`src/specbook-export-image.ts`, cached like the optimized images) with
`pdfjs-dist` (its legacy build) and `@napi-rs/canvas` (both imported only
once a `.pdf` file is referenced at all) onto an SVG canvas
(`SvgExportFlag.NoPrettyXML`) as vector graphics with the glyphs as
outlines, where PDF.js takes the standard fonts, CMaps, ICC profiles,
and WebAssembly decoders from its own package directory, and then
handles the SVG exactly like an embedded SVG image (SVGO, the `dark`
treatment, the `image` block). A page failing to render (e.g. an absent
page) is a verbose notice only and is omitted by every export.

The fragment of an embedding reference is a `&`-joined list of
`<key>=<value>` parameters, which `embeddingFragment` of
`src/specbook-parse-common.ts` validates per file type (`page` for the
documents and `dark` for them plus the plain images), the parser
reporting an invalid fragment as an error. The `page` parameter of a
document travels URI-encoded as a parameter of its `data:` URL, while
the `dark` parameter selects the treatment on the dark theme of an image
or document page, exactly as described for the images below (a
Mermaid/D2 diagram always brings its own dark colors instead). The HTML
export marks an inverted image with the class `dark-invert` (the filter
`invert(1) hue-rotate(180deg)` on the dark theme, on screen only, kept by
the clone of the maximize overlay).

A self-adapting SVG image (one drawing with `light-dark()` colors or
`prefers-color-scheme` rules, like a draw.io SVG export) takes the color
scheme of its `<img>` element, which otherwise falls back onto the one of
the system: the stylesheet hence sets `color-scheme` on every image (on
screen only, so print stays light) to the color theme of the document.

A plain image without a dark variant (and without a `{theme}` reference)
is treated on the dark theme as `imageDark` of
`src/specbook-export-common.ts` resolves it: an explicit mark wins, and
otherwise `auto` inverts a raster image as `analyzeImages` of
`src/specbook-export-image.ts` judged it (Sharp analyzing a copy
downscaled to 128px: at least 60% transparent or near-white pixels, the
others dark on average, and the quantized colors holding at least 2% of
them covering at least 85%, cached like the optimized images) and an
SVG unless it adapts itself (`light-dark()`, `prefers-color-scheme`,
`color-scheme`), embeds a raster `<image>`, or paints a background which
is not light (a root `background` style, or the topmost of the leading
canvas-covering rectangles or rectangular paths outside of any
definition, as a PDF page paints its background over the white paper of
PDF.js, judged on the original SVG, as SVGO may rewrite the shapes).
The parser keeps an explicit treatment deviating from the default
(`#dark=invert` and `#dark=none`) as the `;dark=invert` or
`;dark=none` data: URL parameter (an SVG hence becoming a data: URL,
too), via `markDark`/`darkMark` of `src/specbook-parse-common.ts`, which
the image optimization strips and re-adds, the AST exports carry along
(an image the detection inverts marked as such), and the Markdown export
emits resolved for every image (an adapting diagram flattened onto its
light variant as the detection judges it), so a re-parse never runs the
detection on a re-optimized image.

The HTML export (and hence the PDF one) optimizes the embedded images
on-the-fly, and so do the AST exports, which carry the images optimized
exactly like the HTML export (sharing its cache), as the images are by
far the bulk of such an export, which still has to stand alone (so the
images are never dropped). A PNG/JPEG/WebP
image is re-encoded with Sharp at quality 85, downscaled if it is wider
than twice the 60rem content width (1920px) -- a JPEG as JPEG again,
and a PNG or WebP as WebP for the HTML export, but as JPEG (flattened onto the
white of the paper) for the PDF one, as JPEG is the one format Chromium
passes through into a PDF unchanged, while it embeds every other one
losslessly. A WebP within that width stays untouched for the HTML
export, as re-encoding it again would just degrade it. An SVG image is minified with SVGO, after the `content`
attribute draw.io leaves on the root element (the entire entity-escaped
diagram source, which exceeds the entity limit of the SVGO parser) got
stripped. An optimization which fails (also a platform Sharp provides
no binary for) or which does not shrink the image keeps the original,
and the optimized images are cached in memory per target medium and
embedded content and swept to the images of the latest rendering,
exactly like the diagrams.

In print (and hence the PDF export), the edge labels of the diagrams
drop their halo (the `stroke` with `paint-order: stroke` of Gradia), as
Chromium prints a stroked text as the curve outlines of its glyphs
instead of as text, which alone made up nearly half of the size of the
PDF: a label sitting on an edge hence is crossed by its line in print.

The rendered diagram SVGs are cached in memory per Gradia spec and swept
to the diagrams of the latest rendering, so the repeated renderings of a
process (watch, preview, MCP, and the passes and formats of a single
export) reuse them.

The `preview` command serves the HTML export as a live preview through
Fastify on `http://<ip-addr>:<tcp-port>/` (`-a`/`--addr`, default
`127.0.0.1`, and `-p`/`--port`, default `12345`): it observes the
sources exactly like `export --watch`, keeps the HTML export in memory
(a failed re-export keeps the previous one, and before the first
successful export a GET answers `503` with a placeholder page which
carries the very same client-side script and hence replaces itself with
the document once the first export arrives), and sends the string `RELOAD` to
all connected WebSocket clients (on `/`, too) after every re-export.

The served HTML is exported with the API-only `realtime` option of
`export`/`watch`, which injects a client-side script connecting back to
the page URL with the scheme `http`/`https` replaced by `ws`/`wss`,
re-connecting every second after a lost connection, and updating the
page on `RELOAD` and on every re-established connection: the fresh page
is fetched and the document replaced in place (title, changed
stylesheet, body, with the body scripts re-executed), so the scroll
position and the theme choice survive the update.

A status tab at the brand bar below the table of contents tab shows the
connection state: its plug icon carries the search filter mark colors
while disconnected (also before the first connection) and blinks in a
soft accent box for 2s after every update. There is no `preview` MCP
tool, as it is a long-running server.

The HTML export (screen only, hidden for print and hence PDF) carries a
scroll progress meter at the bottom right corner of the viewport: a ring
whose done arc and upward arrow (colored `--theme-color-specbook-progress-done`,
by default the accent color) grow over the remaining circle (colored
`--theme-color-specbook-progress-todo`, by default a lighter accent
spread index) with the scrolled fraction of the document, which fades in
once the page is scrolled beyond 400px and scrolls the page back to the
top (stripping the URL hash) on click.

The HTML document is assembled out of the front matter (the title page
rendered from the `META: Title` object, the table of contents, and the
"Diagram of Contents" page rendered from the diagram configured on that
very object) followed by the artifacts, with the title object itself
leaving the regular document flow. The vertical brand bar at the left
viewport edge carries, top down, the theme-switching tab, the
description popup tab, the search tab, the artifact filter tab, the
folding tab, the table of contents side panel tab, and (in the live
preview only) the connection status tab, all of
which follow the bar when the side panel shifts it aside. The side panel
remembers its open state, marks the active and the anchored entry, and
closes on a jump, on `Escape`, and on an outside click. The search is a
client-side fuzzy one: the words of a comma-separated query part are
AND-combined and the parts OR-combined, a match keeps its whole
paragraph, table row, or diagram plus its enclosing headings, and the
table of contents is filtered along; the explicit `{{xxx}}` anchor id
of an object (emitted as the `data-id` attribute of its heading or
table row) is searched like its text, a hit marking the anchor symbol
instead of the invisible id. The description popups (off by
default, persisted) show the schema `desc` of an object kind or property
and the corpus description of an object instance after the mouse rested
400ms on it, the title path of an instance popup trailing the anchor id
of the object (explicit or derived from its name) as ` (#xxx)`. The
rendered HTML is finally minified with `@swc/html`.

The artifact filter tab (screen only) slides out a grid holding one
row per artifact kind: the kind cell first, then one cell per top-level
artifact of the kind, labeled by its explicit anchor or parenthesized
id (else by the upper-cased initials of its name). The cells are sticky
checkboxes (persisted as the anchor paths of the enabled artifacts),
carrying the mark colors while enabled, where a kind cell toggles all
artifacts of its row (and is outlined while only some of them are
enabled) and the tab icon is marked while any is. Every enabled
artifact is an *origin* shown entirely, while in all other artifacts
only the objects stay visible which the closure reaches from the
origin objects through the outgoing `[[...]]` references -- the own
references (name, properties, description) of a reached object
continue the closure, those of its hidden children do not -- each
shown with its properties and description but without its child
objects, plus the headings of its enclosing objects; the table of
contents (page and side panel) is filtered along, the "Diagram of
Contents" is hidden, and the filter combines with the search. The
closure is computed client-side from a per-object reference table
(parent index, anchor path segment, referenced object indices) the
HTML renderer collects through `referenceTargets` of
`src/specbook-link.ts` and injects into the filter script of
`src/specbook-export-html-widget.ts`; a hyperlink whose target the
filter hid clears the filter before it jumps.

The HTML export (screen only, so print and hence PDF always show the
full content) folds the content on two levels: every diagram sits in a
container carrying a
chevron mark in the muted anchor color at its top left corner (in the
page margin beside the content, in the flow left of the diagram inside
a table cell),
and every table cell whose text is taller than the `maxCellHeight`
percentage of its object kind (default: 40) above every other cell of
its row -- the leading name column, the empty cells, the cells carrying
a diagram, and the cells carrying further cells excluded -- gets a fold
back onto
that height, offered by its own chevron in a rounded grey box behind
the last word still shown while folded -- unless that fold would hide
less than 25% of the height of the cell, which is no visible relief. As
a cut holds for the current line breaks only, the cell text folds are
redone (fold states kept) once the viewport width changes or the
embedded fonts arrive. A
folded diagram leaves the icon of its type control behind in the muted
color,
and a running search unfolds
everything, so no match hides inside. Everything starts out
unfolded, while the folding tab slides
out a panel of eighteen controls in two rows (exactly as the artifact
filter tab slides out its grid), which fold and unfold at once all
diagrams of a type (the first row: `graph`,
`hub`, `grid`, `state`, `layer`, `slice`, `tree`, `matrix`, `sequence`, `petri`, and `gantt`; the second row: the Mermaid/D2 ones as `code`, the images and PDF
pages as `image`, and the code listings as `listing`, each with an icon
of its own), all diagrams from an
object tree nesting level on (`1`, hence all, `2`, and `3`, a nesting
glyph carrying the small digit at its bottom right), and all cell
texts (the second row, too). The HTML renderer therefore emits the type and the nesting level
(the top-level objects of an artifact and the "Diagram of Contents"
being level 1) as the `data-type` and `data-level` attributes of every
diagram block. The state persists across page loads, a stored state
overriding the rendered default: the one of the cell texts as a whole,
the one of the diagrams as the list of their active controls (like
`graph,level2`). As the sets of the diagram controls overlap, such a
control is a sticky filter: a click toggles it alone, and exactly the
diagrams at least one active control covers are folded. A diagram
control carries the search filter mark colors while it is active, the
cell text control while any cell text is folded, and the tab icon
while anything at all is folded.

The option `-O`/`--omit <aspect>[,...]` of `export` and `preview`
(repeatable, comma-separated, the API/MCP option `omit` as `string[]`,
validated up-front by `parseOmit` of `src/specbook-export-common.ts`)
omits content aspects at generation time instead of leaving them
foldable. The aspects match the sets of the folding controls:
`diagram:graph`, `diagram:hub`, `diagram:grid`, `diagram:state`,
`diagram:layer`, `diagram:slice`, `diagram:tree`, `diagram:matrix`, `diagram:sequence`, `diagram:petri`, `diagram:gantt`,
`diagram:code`, `diagram:image`, `diagram:listing`, `diagram:1` (alias
`diagram`, hence all diagrams, the "Diagram of Contents" page included),
`diagram:2`, `diagram:3`, and `text:long`. An omitted diagram
(`omittedDiagrams` of `src/specbook-diagram.ts`, per diagram, as an
object kind can configure several diagrams of different types) is never
rendered and leaves nothing behind, and the AST exports drop its spec
from the `diagram` field, too,
while the Markdown export ignores the option. As no browser measures the
cells at generation time, `text:long` is a server-side heuristic
(`omitLong` of `src/specbook-export-html-fold.ts`): the height of a
table cell is estimated as its number of text lines (its plain text per
block, wrapped at the characters its column width share holds of the
140 ones of a full content width line), and a cell exceeding every other
comparable cell of its row by more than the `maxCellHeight` percentage
is cut back onto the whole lines of that limit at a word boundary and
ends in a grey `[...]` (`span.omit`), unless that hides less than 25% of
it, and the client-side cell text folding is off. The
fold controls of the omitted aspects leave the folding tab along with
the implied ones (`diagram:2` also drops `level3`, all Gradia diagram
types omitted drop the first row of the panel, no diagrams at all drop
all seventeen diagram controls, and everything omitted drops the tab,
the tabs below moving up). The few extra style rules and the two script
variations are emitted under the option only, so an export without it
stays byte-identical. The rendering options `realtime` and `omit` travel
bundled as `ExportOptions` from the API into the renderers.

The HTML export (screen only, too) maximizes every diagram on demand:
hovering a diagram fades in two controls at its top right corner (in
rounded boxes on the page background, like the chevron of an over-long
cell), the first of which maximizes the diagram temporarily in an
overlay covering the browser viewport and the second in the browser
fullscreen (through the Fullscreen API, a refused request leaving the
viewport overlay). Both share one overlay on the page background, into
which the SVG is cloned and scaled to fit the padded area (aspect ratio
kept, centered), while the document beneath stops scrolling. An "X"
mark at the top right corner of the overlay, `Escape`, a click beside
the diagram, and a jump through one of the still active node hyperlinks
close the overlay again, and nothing of it is persisted.

The `META: Title` object drives the document beyond the title page:
`TITLE`/`SUBTITLE`/`AUTHOR`/`VERSION`/`LOGO` fill the title page (a
`{theme}` placeholder in a `LOGO` reference yields one variant per
theme, and an absent `LOGO` falls back onto the bundled SpecBook logo),
the description of the object closes the title page below the
`Modified` date as the abstract (justified, the follow-up paragraphs
indented on their first line),
`LANG` selects the smart typography quote style and the translation
of the rationale keyword, rendered as a bold `BECAUSE` followed by the
non-bold, lower-case translation in parentheses (`BECAUSE (weil)`
for `de`, and so on for the popular languages of the internal mapping
`rationaleKeywords` of `src/specbook-export-html-render.ts`, while
`en` and an unknown language render the bare `BECAUSE`), `CHARSET` (US-ASCII,
ISO-8859-1, ISO-8859-15, or UTF-8) subsets the embedded fonts,
`THEME-STYLE` presets the light/dark theme, `THEME-TONE` seeds the theme
color spreads (one `#RRGGBB` for the accent spread, optionally followed
by a second one for the signal spread, which else derives from the
complement of the first), and `PAPER-SIZE` (A4, Letter, or Legal) sets
up the PDF pagination and the print-time height cap of the diagrams. The
subsetted stylesheets are memoized per charset.

The PDF export prints the HTML through Playwright/Chromium (the browser
explicitly configured by `SPECBOOK_BROWSER`, else the downloaded
Playwright Chromium, else a system-installed Google Chrome, with a
missing browser failing the export before the specification is
even parsed) and post-processes it with `pdf-lib`: header/footer
decoration, a vertical brand bar drawn onto the left edge of every page,
and a hierarchical PDF outline. The page numbers of the table of
contents are found by a bounded fixpoint iteration of at most three
rendering passes, as the number column itself shifts the pagination.

The `describe` command outputs `src/specbook-format.md` verbatim,
followed by a "SpecBook Project Instantiation" section pointing to the
YAML schema configuration (`-c`, falling back onto the embedded standard
one) and the base directories (`-b`, expanded) whenever one of them is present.

There, `-e`/`--embed` embeds the given YAML schema configuration itself
instead of just referencing it, and `-z`/`--compress [<level>]` (default and
bare flag `1`) emits the YAML schema configuration (embedded into the
Markdown or as the `raw` file content) compressed instead of verbatim:
level `0` emits it verbatim, level `1` re-emits it with 2-space indentation, unwrapped lines, and
without comments, level `2` additionally drops its `refs`, `badge`,
`multiple`, `diagram`, and `format` fields, and level `3` additionally drops its `desc` fields of
objects and properties. The MCP tool `specbook_describe` alone defaults to level `2`
(applied in the MCP layer, the API default staying `1`), as its consumer
is an LLM.

The `describe` option `-p`/`--part` (default: `all`) reduces the output
to the generic description alone (`meta`), the YAML schema configuration
alone (`schema`, falling back onto the embedded standard one), or the base
directory reference alone (`spec`), while `-f`/`--format` (default: `md`)
switches from the rendered Markdown onto the raw original file content
(the `schema` one compressed by the `--compress` level)
(`raw`), which is available for the file-backed parts `meta` and
`schema` only.

The default value of every CLI option `--xxx` can be overridden by a
corresponding `SPECBOOK_XXX` environment variable. Beyond those, the
option-less `SPECBOOK_BROWSER` selects the browser of the PDF export: a
value carrying a path separator is taken as an executable path and any
other one as a Playwright channel name (`chromium`,
`chromium-headless-shell`, `chrome`, `chrome-beta`, `chrome-dev`,
`chrome-canary`, `msedge`, `msedge-beta`, `msedge-dev`, or
`msedge-canary`). The variable itself has no default value: an unset one
uses the downloaded Playwright Chromium (the equivalent of `chromium`)
and, only if that one is absent, a system-installed Google Chrome (the
equivalent of `chrome`). An explicitly configured browser failing to
launch fails the export instead of falling back onto another browser.

Every verbose message carries a level, named after the least verbosity
printing it: `none` for the environment problems, the warning
diagnostics, and the preview server events, which the CLI prints
regardless of the option, `notice` for the regular processing
information, `detail` for the additional figures (the coverage ratios),
and `trace` for the lengthy details (the unreferenced objects of a
coverage report). The option `-v`/`--verbose [<level>]` selects the
verbosity gating them: `0` (the default) prints the `none` messages
only, `1` (the bare flag) also the `notice` ones, `2` also the `detail`
ones, and `3` also the `trace` ones. The literal values inside a
message are marked by `literal()` and styled by `renderVerbose()`,
which the CLI feeds with Chalk.

## Code Style

Strict TypeScript conventions are enforced in `src/`: no semicolons
(except inside `for`), double quotes, K&R braces, no braces around
single-statement `if`/`while` blocks, vertically-aligned operators
on similar consecutive lines, `/* ... */` block comments with two
leading/trailing spaces, parens around all arrow parameters, and line
breaks before `else`/`catch`/`finally`. Match existing formatting
exactly when editing.

## CHANGELOG.md entries

Entries to CHANGELOG.md are minimally 2 and maximally 3 lines long.
The first line is always just the classification and the summary. The
description then is just 1 or 2 lines. All lines have to be line-wrapped
at column 100.

