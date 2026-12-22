
<img src="https://raw.githubusercontent.com/rse/specbook/master/etc/specbook-logo-blue-light.svg"
     width="400" align="right" alt=""/>

SpecBook
========

**Markdown-based Specification Format**

[specbook.tools](https://specbook.tools)

[![github (author stars)][badge-stars]](https://github.com/rse)
[![github (author followers)][badge-followers]](https://github.com/rse)

[badge-stars]:
    https://img.shields.io/github/stars/rse?logo=github&label=author%20stars&color=%233377aa
[badge-followers]:
    https://img.shields.io/github/followers/rse?label=author%20followers&logo=github&color=%234477aa

About
-----

**SpecBook** defines a generic, Markdown-based *specification
format* which can be configured for the specifications of particular
contexts through a YAML-based *schema configuration*. SpecBook allows
specifications to be *initialized*, *linted*, *exported* (JSON, JSON5,
YAML, TOON, HTML, PDF, and normalized Markdown), *previewed* (HTML, live
in the browser), *queried* (ASTq selectors on the AST), and *described*
to LLMs, while shareable schema configurations can be *searched* on npm
and GitHub.

**SpecBook** ships with an API class with methods `<xxx>()`, a
CLI with commands `specbook <xxx>`, and an MCP service with tools
`specbook_<xxx>()`.

**SpecBook** provides the following distinct features:

-   **Hierarchical Object Model**:
    A specification is a tree of typed objects, each with a kind and
    name, an optional id, optional properties, an optional description, and
    optional child objects. The allowed object hierarchy is defined per
    context by the YAML schema configuration.

-   **Versatile Object to Markdown Mapping**:
    Objects are authored as plain Markdown headings, property lists,
    and description prose. The objects can be mapped to nested sections
    ("complex" format) or compact bullet point lists ("concise" and
    "group" format).

-   **Wiki-Style Object Linking**:
    Objects can hierarchically reference each other through Wiki-style
    `[[xxx]]` references, which are resolved against the locally unique
    ids and names of all objects. In the HTML and PDF exports they become
    navigable links onto precise anchors.

-   **Strict Validation with Custom Schema**:
    The YAML schema configuration strictly defines the allowed object
    kinds, hierarchies, and properties, whose values are constrained by an
    expression language (regex, enum, tags, list, and reference). Beyond the
    plain values, it constrains the uniqueness and presence of a property
    among the sibling objects and the shape of a reference-valued property
    (local, symmetric, and/or acyclic), and it can declare the child objects
    of an object kind a finite state machine, whose reachability, dead-ends,
    and livelocks are then checked. Violations are reported as file- and
    line-precise diagnostics, while the reference coverage an object kind
    demands is reported as a warning only. A bundled standard schema
    configuration applies if no particular one is given.

-   **Object Model Diagram Visualization**:
    Object kinds can declare one or more "graph", "hub", "grid", "state",
    "layer", "slice", "tree", "matrix", "sequence", "petri", or "gantt" diagrams in
    the schema, whose nodes and edges are automatically derived from the
    object model and its references. The diagrams are rendered with the
    sibling project [Gradia](https://github.com/rse/gradia), which is
    specialized in rendering object models.

-   **CLI, MCP, and API Interface**:
    All commands are implemented once in the API class `SpecBook`, on
    which both the CLI and the MCP service are just thin wrappers.
    This way, humans, scripts, and AI agents use exactly the same
    functionality.

-   **AST Exports for AI/LLMs**:
    The parsed specification Abstract Syntax Tree (AST) can be exported in
    JSON, JSON5, YAML, or TOON format for machine consumption, with the
    derived diagram of an object attached to it as a textual Gradia spec
    and the reference coverage it reports attached as its counts.
    Together with the `describe` command, which explains the models and
    formats, this enables LLMs to both read and write specifications.

-   **HTML Export for Developers**:
    The HTML export is a self-contained single document with a title page,
    a table-of-contents (also as a slide-in side panel for quick navigation),
    a diagram-of-contents, a fuzzy full-text search, embedded images,
    embedded Mermaid and D2 diagrams (inline or as files, in the theme colors),
    embedded PDF pages, syntax-highlighted code listings (fenced or as
    files, with line numbers and marked lines),
    reference coverage tables (e.g. the share of the use cases, scenarios,
    requirements, and rules the test cases verify), a
    scroll progress meter (which also scrolls back to the top on click),
    diagram maximization (into the viewport or the fullscreen),
    folding of the diagrams and over-long table cells, an artifact
    filter (which shows only the objects the selected artifacts reach
    through their references),
    description popups (which show the schema and corpus description of
    an object kind, property, or object instance on hover), and a
    light/dark theme toggle. It is intended for the day-to-day online
    reading during development. The HTML export can map all object kinds
    to nested sections or compact tables, or an automatic mixture which
    collapses only the deepest level into tables. The HTML export even can
    be previewed in the browser with live updates.

-   **PDF Export for Customers**:
    The PDF export prints the HTML rendering via Chromium and post-processes
    it with page numbers, headers/footers, a brand bar, and a hierarchical
    PDF outline. The paper size (A4, Letter, or Legal) drives the pagination
    and scales the diagrams down to fit onto a single page. It is intended
    as a polished, paginated offline document for handing over to customers.

-   **Document Theming and Typography**:
    The title object of the specification drives the entire document:
    its title, subtitle, author, version, and logo fill the title page
    (with an optional light/dark variant of the logo), its language
    selects the smart typography quote style and the translation of the
    rationale keyword (like `BECAUSE (weil)`), its color tone seeds the
    theme color spreads of both the light and the dark theme, and its
    character set subsets the embedded fonts down to the actually needed
    glyphs.

Overview
--------

[![poster-1](etc/poster-1.png)](etc/poster-1.pdf)

[![poster-2](etc/poster-2.png)](etc/poster-2.pdf)

Installation
------------

```bash
$ npm install -g @rse/specbook
```

Usage
-----

### CLI

Commands:

```bash
$ specbook init \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-s|--sample]

$ specbook lint \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-g|--gitignore]

$ specbook export \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-g|--gitignore] \
  [-S|--schema] \
  [-o|--output [<format>:]<output-file>] [...] \
  [-w|--watch] \
  [-O|--omit <aspect>[,...]]

$ specbook preview \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-g|--gitignore] \
  [-S|--schema] \
  [-O|--omit <aspect>[,...]] \
  [-a|--addr <ip-addr>] \
  [-p|--port <tcp-port>]

$ specbook query \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-g|--gitignore] \
  [-S|--schema] \
  [-P|--param <name>=<value>] [...] \
  [-f|--format <format>] \
  [-o|--output [<format>:]<output-file>] \
  <selector>

$ specbook describe \
  [-v|--verbose [<level>]] \
  [-c|--config <schema-yaml-file>] \
  [-b|--basedir <spec-md-file-basedir>] \
  [-F|--fetch <mode>] \
  [-e|--embed] \
  [-z|--compress [<level>]] \
  [-f|--format <format>] \
  [-p|--part <part>] \
  [-o|--output <output-file>]

$ specbook search \
  [-v|--verbose [<level>]] \
  [-F|--fetch <mode>] \
  [<term> ...]

$ specbook mcp \
  [-v|--verbose [<level>]]
```

Options:

-   `-v|--verbose [<level>]`:
    Enable verbose logging of processing information to `stderr` at the
    given verbosity level: `0` (the default) logs the warnings and the
    environment problems only, `1`
    (the bare flag) also the regular processing information, `2` also
    the reference coverage ratios, and `3` also the unreferenced objects
    of a reference coverage.

-   `-c|--config <schema-yaml-file>`:
    The YAML schema configuration (default: the `config` entry of the
    project configuration file `.specbook.yaml`, else the bundled standard
    schema configuration `specbook-format.yaml`) determines the artifacts
    of the specification, while its `file` fields drive `init` only: every
    `.md` file below the base directory is loaded and parsed, whatever its
    name. A base directory without any `.md` file is reported, and so is an
    artifact absent from all of them, unless it is `optional`. Both `lint` and `export` report
    all diagnostics and fail on any error among them (a warning, like a
    lapse of the reference coverage a `referenced` object kind demands,
    is reported only), so a partial or invalid specification is never
    exported. The verbose output additionally states at verbosity level
    `2` the reference coverage ratios: the ones the `referenced` object
    kinds receive and the ones the `coverage` object kinds report, the
    latter naming the unreferenced objects at level `3`.
    The option accepts glob patterns and can be given multiple times: the
    matching files (in the order of the patterns and alphabetically within
    a pattern, where the literal `std` names the bundled standard schema
    configuration, the literal `meta` the bundled meta one, which
    describes a schema configuration itself, and the literal `pm` the
    bundled project management one, which plans the delivery of a
    solution in a handbook beside its specification, and where a pattern matching
    no file is an error) are
    merged in order into one effective schema configuration, the later
    files into the earlier ones. The objects merge deeply, while the
    elements of the lists are matched by identity (artifacts by `kind`
    plus `id`/`name`, nested objects by `kind`, properties by `name`, and
    scalar entries by value): a matching element is merged into its
    counterpart, an unmatched one is appended. Every file has to be valid
    YAML on its own, while the merged result alone is validated against
    the schema of the configuration.
    Instead of a local file, the option also accepts a *remote reference*
    (see "Remote References" below): `npm:<pkg>[@<range>][/<path>]`,
    `github:<user>/<repo>[/<path>][#<ref>]`, or an `http://` or `https://`
    URL of a single file, which is fetched into the download cache and then merged
    exactly like a local file.

-   `-b|--basedir <spec-md-file-basedir>`:
    The base directory (default: the `basedir` entry of the project
    configuration file `.specbook.yaml`, else `.`) is the directory
    whose `.md` files (recursively, except below `.`-prefixed entries)
    make up the specification. A normalized Markdown export written
    into it is refused, as it would be parsed as a specification file.

    The option is repeatable and accepts glob patterns (a pattern matching
    no directory being an error), so a specification can span several
    directories, which do not have to stay side by side: it then is the
    union of their `.md` files, each file taken once, while a parent
    directory holding foreign Markdown files is never scanned. Generated
    specification Markdown files are placed into the first directory,
    which `init` hence demands as a literal path, and `init` skips every
    artifact already found below any of the directories.

-   `-F|--fetch <mode>`:
    When to fetch the remote references of the schema configuration
    through the network: `never` (the download cache only, where a
    reference which is not cached is an error), `auto` (the default:
    whenever the download cache lacks a reference or it is no longer
    fresh), or `always` (ignoring the download cache).

-   `-g|--gitignore` (`lint`, `export`, `preview`, and `query` only):
    Set aside every specification file the Git exclude rules (the global
    excludes file, the repository-local `info/exclude`, and the
    `.gitignore` files, with Git's own precedence) exclude from its
    project, as it is no part of the project: silently if all of its
    artifacts are optional, else as the error `artifact file excluded by
    Git`. A base directory outside any Git working tree excludes nothing.

-   `-S|--schema` (`export`, `preview`, and `query` only):
    Export (or preview, or query) the *effective schema configuration itself* --
    the one `-c|--config` selects, merged out of its local, bundled, or
    remote files -- as a SpecBook document, instead of the specification
    below the base directory (which is not applicable then, so an
    explicit `-b|--basedir` is an error, and `--watch` and `preview`
    observe the configuration files only). The document is generated in
    memory against the bundled meta schema configuration (`meta`) and
    rendered like any other specification, in every export format: a
    title page with the configuration references, the SpecBook version,
    and the counts of the artifact kinds, artifacts, object kinds, and
    reference relationships, an artifact-level overview graph as the
    "Diagram of Contents", a `META: Reference Matrix` artifact
    (counting the references between all object kinds across all artifacts
    and artifact kinds), and one top-level `ARTIFACT-KIND` artifact per
    artifact kind (with a graph of its artifacts and object kinds),
    every artifact and object kind
    (with its file, name pattern, optionality, `referenced`/`coverage`
    patterns, `automaton`, `badge`, `multiple`, `diagram`, and `format`
    configuration, its
    description and literature references, and a hub diagram of its
    references, every artifact also with a Mermaid UML class diagram of
    it and its object kinds, omittable via `-O diagram:code` and left out
    without relationships), and every property (with its value constraint and
    flags, a reference-valued one additionally naming its target
    artifacts and object kinds and its cardinality, and acting as an edge
    of the diagrams). When several configuration files are merged, every
    object also names the files contributing it.

-   `-o|--output [<format>:]<output-file>` (`export` only):
    The output file (`-` for stdout) is required and can be given multiple times.
    The format (`json`, `json5`, `yaml`, `toon`, `html`, `pdf`, or `md`)
    is inferred from the filename extension, unless it is explicitly given
    as a `<format>:` prefix, and plain `-` (stdout) defaults to JSON.
    The `md` export format normalizes the entire corpus into a *single*
    Markdown document.

-   `-w|--watch` (`export` only):
    Keep the outputs in sync with their sources: after the regular export,
    the YAML schema configuration files, the specification files, all
    assets they embed, and the base directory itself (for added and removed
    `.md` files) are observed, and every change re-exports the
    specification once the sources stayed silent for one second. A failed
    re-export is reported and leaves the observe loop intact, so a
    transiently invalid specification (or configuration) does not end the
    watch. The outputs have to be regular files, as `-` (stdout) cannot
    receive a repeated export, and none of them may be an observed source
    file itself, as its own write would re-trigger the observation
    endlessly.

-   `-O|--omit <aspect>[,...]` (`export` and `preview` only):
    Omit content aspects (comma-separated, repeatable) from the HTML and
    PDF outputs at generation time, instead of just leaving them foldable
    in the browser. The aspects match the folding controls of the HTML
    export: `diagram:graph`, `diagram:hub`, `diagram:grid`, `diagram:state`,
    `diagram:layer`, `diagram:slice`, `diagram:tree`, `diagram:matrix`,
    `diagram:sequence`, `diagram:petri`, `diagram:gantt`, `diagram:code`
    (Mermaid/D2), `diagram:image` (images and PDF pages), and
    `diagram:listing` (code listings) omit all diagrams of a type,
    `diagram:1` (alias: `diagram`), `diagram:2`, and
    `diagram:3` omit all diagrams from an object tree nesting level on
    (level 1 hence all, including the "Diagram of Contents" page), and
    `text:long` cuts every table cell whose estimated number of text
    lines towers over all other cells of its row (by the `maxCellHeight`
    percentage of the object kind, default 40) at a word boundary, ending
    it in a grey `[...]`. An omitted diagram leaves nothing behind and is not even
    rendered, the folding controls of the omitted aspects leave the brand
    bar, and the AST outputs (`json`, `json5`, `yaml`, `toon`) drop the
    `diagram` fields of the omitted diagrams, too, while the `md` output
    ignores the option.

-   `-a|--addr <ip-addr>`, `-p|--port <tcp-port>` (`preview` only):
    The IP address (default: `127.0.0.1`) and TCP port (default: `12345`)
    the live preview listens on. The HTML export is served on
    `http://<ip-addr>:<tcp-port>/`, kept in sync with its sources exactly
    like `export --watch`, and updated in the browser after every change
    through a WebSocket connection the served page keeps open, where the
    document is replaced in place, so the scroll position and the theme
    choice survive (a failed re-export keeps the previous HTML in place,
    and a request before the first successful export is answered with a
    placeholder page which replaces itself with the document once that
    export arrives). A status tab at the bottom of the brand bar shows
    the connection state: its plug icon carries the search highlight
    color while disconnected and blinks for 2s after every update.

-   `-P|--param <name>=<value>`, `<selector>` (`query` only):
    Query the specification (strictly validated like `export`) with the
    XPath-like selector of [ASTq](https://github.com/rse/astq) and write
    the matched nodes as an array (their subtrees included, the embedded
    file contents dropped), where `-P|--param` (repeatable) gives the
    value of a `{name}` parameter of the selector.
    The root node is of type `specification`, its children are of type
    `artifact` (attributes `created`, `modified`, and `file`), and the
    objects below are typed by their kind (attributes `kind`, `id`,
    `anchor`, `paren`, `name`, `primary`, `description`, `rationale`,
    `elaboration`, and one per property key), e.g.
    `specbook query "// USE-CASE [ @ACTOR == '[[ROLE:attendee]]' ]"`. The
    query function `refs()` yields the objects the references of an object
    resolve to, e.g. `specbook query "// REQUIREMENT [ count(refs()) == 0 ]"`.

-   `-f|--format <format>`, `-o|--output [<format>:]<output-file>` (`query` only):
    The output file (default: `-` for stdout) receives the matched nodes
    in the format `json`, `json5`, `yaml`, or `toon`, where an explicit
    `-f|--format` wins and the format is otherwise inferred exactly like
    for an `export` output (a `<format>:` prefix, else the filename
    extension, while plain `-` defaults to JSON).

-   `-o|--output <output-file>` (`describe` only):
    The output file (default: `-` for stdout) receives the described
    Markdown document.

-   `-e|--embed` (`describe` only):
    Embed the given YAML schema configuration itself instead of just
    referencing it, so the resulting document describes the specification
    format entirely on its own.

-   `-z|--compress [<level>]` (`describe` only):
    The compression level (default and bare flag: `1`) of the YAML
    schema configuration (embedded into the Markdown or emitted as the
    raw file content), so the configuration costs fewer tokens: `0`
    emits it verbatim, `1` re-emits it with 2-space indentation, unwrapped
    lines, and without comments, `2` additionally leaves out its `refs`,
    `badge`, `multiple`, `diagram`, and `format` fields, and `3`
    additionally leaves out its
    `desc` fields of objects and properties. The MCP tool `specbook_describe` defaults to
    `2` instead, as its consumer is an LLM.

-   `-f|--format <format>` (`describe` only):
    The output format (default: `md`) switches from the rendered Markdown
    onto the raw original file content (the `schema` one compressed by the
    `-z|--compress` level) with `raw`, which is available for
    the file-backed parts `meta` and `schema` only.

-   `-p|--part <part>` (`describe` only):
    The document part (default: `all`) reduces the output to a single part:
    `meta` for the description of the generic SpecBook models and formats,
    `schema` for the YAML schema configuration (the given one, referenced
    or embedded with `-e|--embed`, else the bundled standard one,
    embedded), or `spec` for the reference to the base directory.

The defaults of `-c|--config` and `-b|--basedir` are, unless
`SPECBOOK_CONFIG` and `SPECBOOK_BASEDIR` provide them (see below), taken
from the optional project configuration file `.specbook.yaml`, which is searched
in the current working directory and then upwards in all of its parent
directories (the closest one wins), so SpecBook works from any directory
below the project root:

```yaml
config:  docs/spec/schema.yaml
basedir: docs/spec
```

The entry `config` is a single file or glob pattern or a list of them
(exactly like the repeatable `-c|--config`, including the literals
`std`, `meta`, and `pm`), and the entry `basedir` is a single directory
or glob pattern or a list of them (exactly like the repeatable
`-b|--basedir`). Relative paths resolve
against the directory of the `.specbook.yaml` itself, the file is
validated (an unknown entry or a wrongly typed value fails the command),
and both an explicitly supplied option and its environment variable
win over its entry.

`specbook init` creates such a file in the current working directory
(unless one already applies), so the options of the initialization
stick for all subsequent commands. With `-s|--sample` it scaffolds a
small sample into the created artifact files instead of the bare
headings -- one object per allowed object kind, with every configured
property carrying a placeholder value satisfying the schema and the
first sentence of the schema description of the kind as its statement
-- so the format is learnable from the generated files alone.

The default value of every CLI option `--xxx` can be overridden
by a corresponding `SPECBOOK_XXX` environment variable (e.g.
`SPECBOOK_BASEDIR`, `SPECBOOK_CONFIG`, `SPECBOOK_OUTPUT`,
`SPECBOOK_VERBOSE`, `SPECBOOK_ADDR`, `SPECBOOK_PORT`), while an
explicitly supplied option always wins. As `-c|--config` and
`-b|--basedir` are repeatable, `SPECBOOK_CONFIG` and `SPECBOOK_BASEDIR`
carry a list of patterns separated by the path delimiter of the
platform (`:` on Unix, `;` on Windows). Unlike all
others, `SPECBOOK_CONFIG` and `SPECBOOK_BASEDIR` are resolved by the API
itself, so they apply to the API methods and the MCP tools, too.

Beyond those, the option-less `SPECBOOK_BROWSER` selects the browser
printing the PDF export: a value carrying a path separator is taken as
an executable path and any other one as a Playwright channel name
(`chromium`, `chromium-headless-shell`, `chrome`, `chrome-beta`,
`chrome-dev`, `chrome-canary`, `msedge`, `msedge-beta`, `msedge-dev`,
or `msedge-canary`). The variable itself has no default value: when it
is unset, the downloaded Playwright Chromium is used (the equivalent of
`chromium`) and, only if that one is absent, a system-installed *Google
Chrome* (the equivalent of `chrome`). An explicitly configured browser
failing to launch fails the export instead of falling back onto another
browser.

### API

Third-party scripts generating foreign documents out of a specification
load it (strictly validated like `export`) and query its AST through the
very same ASTq selectors as `specbook query`, retrieving the *original*
AST nodes:

```ts
import { SpecBook, isObject } from "@rse/specbook"

const specbook = new SpecBook()
const document = await specbook.load({ basedir: "docs/spec" })

/*  register a custom query function (beside the built-in "refs()")  */
document.func("contains", (_adapter, _node, list, item) =>
    Array.isArray(list) && list.includes(item))

/*  emit the roles with the use cases referencing them as Markdown  */
for (const role of document.query("// ROLE", isObject)) {
    console.log(`## ${document.plain(role.name)}\n`)
    for (const useCase of document.query("// USE-CASE [ contains(refs(), {role}) ]",
        { role }, isObject))
        console.log(`-   ${document.plain(useCase.name)}`)
}
```

The `SpecBookDocument` returned by `load()` (options like `lint`, plus
`schema`) carries the `specification`, its `config`, and the warning
`diagnostics`, and provides `query(selector, params?, guard?)`,
`parent(node, guard?)` (the AST nodes carrying no parent references),
`func(name, fn)`, and the text helpers `plain(text, from?)` and
`html(text, from?)`, which render a Markdown text (a description part or
property value) into plain text resp. an HTML fragment, replacing every
`[[...]]` reference by the name of its target object. The optional type
guards `isSpecification`, `isArtifact`, and `isObject` narrow the nodes
`query()` (also as `query(selector, guard)`) and `parent()` return onto
the nodes they accept, so no `SpecNode` has to be cast.

Remote References
-----------------

Useful schema configurations should not stay buried in individual
project repositories. SpecBook hence resolves *remote references*
wherever a schema configuration is expected (`-c|--config`, the `config`
entry of `.specbook.yaml`, `SPECBOOK_CONFIG`):

-   `npm:<pkg>[@<range>][/<path>]`: a package of the npm registry (the
    package perhaps scoped, the version a semver range or dist-tag,
    default `latest`), resolved and fetched through the npm registry
    client itself, so the `registry`, the scoped `@scope:registry`, and
    the `//host/:_authToken` credentials of your `.npmrc` files (and the
    `npm_config_*` environment variables) are honored, while none of the
    scripts of the package is ever run.

-   `github:<user>/<repo>[/<path>][#<ref>]`: a GitHub repository at a
    branch, tag, or commit (default: `HEAD`), fetched as its tarball,
    where `GITHUB_TOKEN` (or `SPECBOOK_GITHUB_TOKEN`) authenticates the
    private repositories.

-   `http[s]://<host>[:<port>]/<path>/<file>`: a single schema
    configuration file.

The `<path>` inside a package names a schema configuration file, a glob
pattern of such files, or a named building block of the
`"specbook": { "schema": { "<name>": "<file>", ... } }` map of the
`package.json` of the package. An absent path resolves through the
`"specbook": { "schema": "<file>" }` entry of the `package.json`, then
through the `config` entries of the `.specbook.yaml` of the package
(whose remote entries resolve transitively, a cycle being an error),
and finally through its `index.yaml`. A package may
declare the SpecBook versions it supports through
`"engines": { "specbook": "<range>" }` of its `package.json`, which is
checked. The artifacts several schema configuration files define (and
hence merge) are reported at verbosity level `2`, and unconditionally
if two remote files collide, as such a merge is hardly intended.

The downloads are cached under `SPECBOOK_CACHE` (default: the native
cache location of the platform, like `~/Library/Caches/specbook` on
macOS, `%LOCALAPPDATA%\specbook\Cache` on Windows, and
`$XDG_CACHE_HOME/specbook` or `~/.cache/specbook` elsewhere): an exact
npm version or a commit hash is immutable and stays cached forever,
while a floating reference (a range, a branch, a tag, a URL) is
fetched again after five minutes. With `-F|--fetch never` (or
`SPECBOOK_FETCH=never`), only the cache is consulted, and a reference
which is not cached is an error, while `-F|--fetch always` fetches every
reference again.

To share a schema configuration of your own, publish it as a plain npm
package carrying the keyword `specbook-schema` (or push it to a GitHub
repository carrying the same topic), so `specbook search [<term> ...]`
(and the MCP tool `specbook_search`) finds it, right after the bundled
schema configurations `std`, `meta`, and `pm`, which it always
lists first (and which are all it lists under `--fetch never`).

Agent Skill
-----------

For *Claude Code*, SpecBook ships the plugin `specbook`, which registers
the MCP service `specbook mcp` and provides the skill `/specbook` on top
of it:

```bash
$ claude plugin marketplace add rse/specbook
$ claude plugin install specbook@specbook
```

```text
/specbook        [-c|--config <yaml-file>] [-b|--basedir <basedir>] [<query>]
/specbook init   [-c|--config <yaml-file>] [-b|--basedir <basedir>] [-F|--fetch <mode>]
                 [-s|--sample]
/specbook lint   [-c|--config <yaml-file>] [-b|--basedir <basedir>] [-F|--fetch <mode>]
                 [-g|--gitignore]
/specbook export [-c|--config <yaml-file>] [-b|--basedir <basedir>] [-F|--fetch <mode>]
                 [-g|--gitignore] [-S|--schema] [-O|--omit <aspect>[,...]]
                 [-o|--output [<format>:]<output-file>] [...]
/specbook edit   [-c|--config <yaml-file>] [-b|--basedir <basedir>] [-g|--grill]
                 [-r|--grill-rounds <n>] [-v|--verify] [-l|--loop] [<query>]
```

Without a command, the skill *activates* the SpecBook know-how: it
learns the format and the schema configuration through the MCP tool
`specbook_describe`, so the specification can be queried and changed
ad-hoc in plain conversation for the remainder of the session, and it
directly serves an optional *query*. The agent invokes the skill this
way on its own, as soon as you want to read or change the specification.

The commands `init`, `lint`, and `export` just pass their options
through to the corresponding MCP tools. The command `edit` edits the
specification in one shot from a *query*: it learns the format and the
schema configuration through the MCP tool `specbook_describe`, reads the
related specification files, optionally interviews you about the open
points of the query first (`--grill`, for `--grill-rounds` rounds),
applies the change set, optionally lints the result and fixes the
reported diagnostics (`--verify`), and optionally asks for the next
query (`--loop`). All commands leave an absent `--config` and
`--basedir` to the MCP service, which resolves them through
`SPECBOOK_CONFIG` and `SPECBOOK_BASEDIR` and then through the
`.specbook.yaml` found from the working directory of the session upwards.

Example: Simple
---------------

Check out the *simple* specification of a simple
example data model:

### Sources

-   [Specification](smp/sample/sample.md)
-   [Schema](smp/sample/sample.yaml)

### Generation

```bash
$ specbook export -v \
    -c smp/sample/sample.yaml \
    -b smp/sample \
    -o smp/sample/sample.html \
    -o smp/sample/sample.pdf
```

### HTML Rendering

![screenshot-sample-light](etc/screenshot-sample-light.png)
![screenshot-sample-dark](etc/screenshot-sample-dark.png)

Example: Complex
----------------

Check out the *complex* specification of the Broadcast
application, based on **SpecBook**'s built-in "standard" schema:

### Sources

-   [Specification](smp/broadcast/)
-   [Schema](src/specbook-format-schema.d/)

### Generation

```bash
$ specbook export -v \
    -b smp/broadcast \
    -o smp/broadcast.html \
    -o smp/broadcast.pdf
```

### HTML Rendering

![screenshot-broadcast-light](etc/screenshot-broadcast-light.png)
![screenshot-broadcast-dark](etc/screenshot-broadcast-dark.png)

### PDF Rendering

![screenshot-broadcast-print](etc/screenshot-broadcast-print.png)

Example: Project Management
---------------------------

Check out the *project management handbook* of the Broadcast
project, based on **SpecBook**'s built-in "pm" schema, which plans the
delivery of a solution (the project charter with its objectives,
constraints, assumptions, and budget, the team, the deliverables, the
work breakdown, the project plan as a Gantt chart, the risks and
opportunities, the governance, and the change log of the issues) in a
handbook of its own beside the specification:

### Sources

-   [Specification](smp/pm/)
-   [Schema](src/specbook-format-schema.d/pm.yaml)

### Generation

```bash
$ specbook export -v \
    -c pm \
    -b smp/pm \
    -o smp/pm.html \
    -o smp/pm.pdf
```

See Also
--------

- [Gradia](https://github.com/rse/gradia)
- [ASE](https://ase.tools)

Support
-------

**SpecBook** is developed in the experience context of industrial Software
Engineering at the [*msg group*](https://www.msg.group) and in the
educational context of the *Software Engineering Academy (SEA)*. **SpecBook**
development is supported by *msg Research* and the *Software Engineering
Academy (SEA)*.

License
-------

Copyright &copy; 2026 [Dr. Ralf S. Engelschall](http://engelschall.com/)<br/>
Licensed under [Apache 2.0](https://spdx.org/licenses/Apache-2.0)

