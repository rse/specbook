/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import * as fs                       from "node:fs"
import * as path                     from "node:path"

/*  Chokidar is aliased in "package.json", as Nunjucks declares the
    (unused) Chokidar 3 as an optional peer dependency and the current
    Chokidar under its plain name would raise a peer warning on install  */
import { watch }                     from "chokidar5"
import { minify }                    from "@swc/html"

import type { Spec }                 from "./specbook-format-spec.js"
import type { Schema }               from "./specbook-format-schema.js"
import { documentTitle, documentLogo, documentCharset, documentThemeTone, subsetStylesheet,
    documentPaperSize, paperStylesheet, charsetCodepoints, parseOmit, omitAspects, type ExportOptions }
    from "./specbook-export-common.js"
import { themeColors, themeToneDefault, themeStylesheet, themeMapping }
    from "./specbook-theme.js"
import { renderAst, type AstFormat } from "./specbook-export-ast.js"
import { renderMarkdown, type MarkdownRebase }
    from "./specbook-export-md.js"
import { renderHtml, htmlOutline, titlePageObject }
    from "./specbook-export-html.js"
import { optimizeImages }            from "./specbook-export-image.js"
import { htmlToPdf, requireBrowser } from "./specbook-export-pdf.js"
import { literal, type Verbose }     from "./specbook-verbose.js"
import { specFiles }                 from "./specbook-files.js"

/*  re-export the browser pre-check of the PDF renderer, so the API
    facade reaches the renderers through this command module only  */
export { requireBrowser }

/*  re-export the omit aspects of the renderers for the very same reason  */
export { parseOmit, omitAspects, type ExportOptions }

/*  the supported export formats  */
export const formats = [ "json", "json5", "yaml", "toon", "html", "pdf", "md" ] as const
export type ExportFormat = typeof formats[number]

/*  the format names and filename extensions mapping onto the export formats  */
const extensions = new Map<string, ExportFormat>([
    [ "json",  "json"  ],
    [ "json5", "json5" ],
    [ "yaml",  "yaml"  ], [ "yml",      "yaml" ],
    [ "toon",  "toon"  ],
    [ "html",  "html"  ], [ "htm",      "html" ],
    [ "pdf",   "pdf"   ],
    [ "md",    "md"    ], [ "markdown", "md"   ]
])

/*  parse an output specification "[<format>:]<filename>", inferring the
    format from the filename extension when not explicitly given
    (plain "-" for stdout defaults to JSON)  */
export const parseOutputSpec = (spec: string): { format: ExportFormat, output: string } => {
    /*  a single-character prefix is never a format name, so a Windows
        drive letter still falls through to the extension inference  */
    const prefixed = spec.match(/^([a-zA-Z0-9]{2,}):(.+)$/)
    if (prefixed !== null) {
        const explicit = extensions.get(prefixed[1].toLowerCase())
        if (explicit === undefined)
            throw new Error(`unknown export format "${prefixed[1]}" in output "${spec}" ` +
                `(supported: ${Array.from(extensions.keys()).join(", ")})`)
        return { format: explicit, output: prefixed[2] }
    }
    if (spec === "-")
        return { format: "json", output: spec }
    const ext    = spec.match(/\.([a-zA-Z0-9]+)$/)
    const format = ext !== null ? extensions.get(ext[1].toLowerCase()) : undefined
    if (format !== undefined)
        return { format, output: spec }
    throw new Error(`unable to infer export format from output "${spec}" ` +
        "(use an explicit \"<format>:<filename>\" specification)")
}

/*  the quiet period the observed files have to stay silent for before a
    burst of changes is coalesced into a single re-export  */
const watchDelay = 1000

/*  the interval of the safety-net scan, which catches the changes the
    file-system watcher missed: a watcher can die unnoticed -- macOS
    tears down its FSEvents streams across a sleep/wake cycle -- and
    would then leave the export stale for the rest of the process life  */
const scanDelay = 30 * 1000

/*  take the modification time snapshot of the observed files, where an
    absent file (a still missing artifact) is remembered as absent, too,
    so its creation and removal are noticed like a modification, while a
    directory is represented by the number of its specification files,
    as its own modification time also changes with every unrelated file
    created in it (like an editor swap file)  */
const snapshot = (files: string[]): Map<string, number> => {
    const times = new Map<string, number>()
    for (const file of files) {
        try {
            const stats = fs.statSync(file)
            times.set(file, stats.isDirectory() ? specFiles([ file ]).length : stats.mtimeMs)
        }
        catch {
            times.set(file, 0)
        }
    }
    return times
}

/*  keep a specification export in sync with its sources, where "run"
    performs one export and returns the files to observe: the initial
    export is performed up-front and every observed change triggers a
    re-export once the sources fell silent again. The observed set is
    re-synchronized after every run, as an edit can add or drop an
    embedded asset. The returned promise settles once the initial export
    is done, while the active watcher and the safety-net scan keep the
    process alive afterwards  */
export const watchSpecification = async (
    run:     () => Promise<string[]>,
    verbose: Verbose
): Promise<void> => {
    /*  perform the regular export before entering the observe loop  */
    const started = Date.now()
    let observed  = await run()
    let times     = snapshot(observed)

    /*  the observed set carries the base directories as a whole (so the
        added and removed specification files are noticed, too), below
        which only the Markdown files and the explicitly observed files
        count, as any other file written into them (like an export output)
        would re-trigger the export endlessly, and whose "."-prefixed
        directories (like ".git") the specification never spans  */
    const watcher = watch(observed, { ignoreInitial: true,
        ignored: (file, stats) => stats !== undefined && !observed.includes(file)
            && (stats.isDirectory() ? path.basename(file).startsWith(".") : !file.endsWith(".md")) })
    verbose(`observing ${literal(observed.length)} specification file(s) for changes`)

    /*  report the failures of the observation itself, as an unhandled
        "error" event would otherwise terminate the process  */
    watcher.on("error", (err: unknown) => {
        verbose("observing failed: " +
            (err instanceof Error ? err.message : String(err)), "none")
    })

    /*  perform a re-export and re-synchronize the observed files (the
        observed set is replaced before the watcher is fed, as its filter
        above consults it, and the snapshot is taken up-front, too, so the
        scan does not take the change of a failed re-export for a missed one)  */
    const cycle = async () => {
        times = snapshot(observed)
        const files    = await run()
        const previous = observed
        observed = files
        times    = snapshot(files)

        /*  a vanished Markdown file is still covered by its base directory,
            while unwatching it would also ignore its later re-creation  */
        watcher.unwatch(previous.filter((file) => !files.includes(file) && !file.endsWith(".md")))
        watcher.add(files.filter((file) => !previous.includes(file)))
    }

    /*  restart the quiet period on every change, so a burst collapses
        into a single re-export, and chain the runs onto each other, so a
        change arriving during a run cannot start a concurrent one (the
        chained catch keeps an unexpected failure from breaking the chain
        and hence silently ending the observe loop)  */
    let chain   = Promise.resolve()
    let pending = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const schedule = () => {
        if (timer !== undefined)
            clearTimeout(timer)
        timer = setTimeout(() => {
            timer = undefined
            pending += 1
            chain = chain.then(cycle).catch((err: unknown) => {
                verbose("re-export failed: " +
                    (err instanceof Error ? err.message : String(err)), "none")
            }).finally(() => { pending -= 1 })
        }, watchDelay)
    }

    watcher.on("all", schedule)

    /*  a change during the initial export escaped both the not yet
        established watcher and the snapshot taken after it, so its
        modification time alone reveals it  */
    if (Array.from(times.values()).some((time) => time > started))
        schedule()

    /*  compare the modification times regularly, so a change the
        watcher never reported still reaches the export, and re-establish
        the watchers on such a miss, as a watcher which lost a file never
        regains it on its own and the following changes would be caught
        by the scan only  */
    setInterval(() => {
        /*  a pending or running re-export legitimately lags behind  */
        if (timer !== undefined || pending > 0)
            return
        for (const [ file, time ] of snapshot(observed))
            if (times.get(file) !== time) {
                verbose(`observing missed the change of "${literal(file)}" ` +
                    "-- re-establishing the file observation", "none")
                watcher.unwatch(observed)
                watcher.add(observed)
                schedule()
                break
            }
    }, scanDelay)
}

/*  render a specification into the requested format, where "options"
    carries the rendering options of the HTML, PDF, and AST formats and
    "rebase" re-bases the image references of the normalized Markdown  */
const renderFormat = async (
    specification:   Spec,
    format:          ExportFormat,
    verbose:         Verbose,
    config?:         Schema,
    options:         ExportOptions = {},
    rebase?:         MarkdownRebase
): Promise<Buffer> => {
    if (format === "json" || format === "json5" || format === "yaml" || format === "toon")
        return renderAst(specification, format satisfies AstFormat, config, verbose, options.omit)
    else if (format === "md")
        return Buffer.from(await renderMarkdown(specification, config, rebase, verbose), "utf8")

    /*  the HTML-based formats share the stylesheet, with the embedded
        fonts subsetted to the CHARSET of the specification (if any)  */
    const charset = documentCharset(specification)
    if (charset !== undefined && charsetCodepoints(charset) !== undefined)
        verbose(`subsetting embedded fonts to charset "${literal(charset)}"`)

    /*  the theme tone (THEME-TONE) drives the layer-1 color spread
        variables and the PDF decoration colors  */
    const tone = documentThemeTone(specification) ?? themeToneDefault
    verbose(`generating theme color spreads (tone "${literal(tone)}")`)
    const colors = themeColors(tone)

    /*  the paper size (PAPER-SIZE) drives the PDF page setup and the
        print-time height constraint of the diagrams  */
    const paper  = documentPaperSize(specification)
    const css    = themeStylesheet(colors) + await subsetStylesheet(charset) + paperStylesheet(paper)
    if (format === "html") {
        /*  compress the rendered HTML (whitespace, comments, and inline CSS/JS)  */
        const html     = await renderHtml(specification, config, undefined, css, options, verbose)
        const minified = await minify(Buffer.from(html, "utf8"), {
            collapseWhitespaces: "smart",
            removeComments:      true,
            minifyCss:           true,
            minifyJs:            true
        })
        return Buffer.from(minified.code, "utf8")
    }
    else {
        /*  the PDF export (like print in general) always uses the light
            theme, so its decoration colors are the light mapping, too  */
        const pass = (tocPages?: Map<string, number>) =>
            renderHtml(specification, config, tocPages, css, { omit: options.omit }, verbose, true)

        /*  the page decoration shows the logo like the title page does,
            i.e., with a PDF page converted into an image  */
        const images = await optimizeImages(specification, true, verbose)
        return htmlToPdf(pass,
            { ...documentTitle(specification), logo: documentLogo(specification, images) },
            htmlOutline(specification, config), titlePageObject(specification) !== undefined,
            verbose, css, themeMapping(colors, "light"), paper)
    }
}

/*  export a specification into the requested format (see "renderFormat"),
    reporting the duration of the rendering in the verbose output  */
export const exportSpecification = async (
    specification:   Spec,
    format:          ExportFormat,
    verbose:         Verbose,
    config?:         Schema,
    options:         ExportOptions = {},
    rebase?:         MarkdownRebase
): Promise<Buffer> => {
    if (!formats.includes(format))
        throw new Error(`unknown export format "${format}"`)
    verbose(`exporting specification as "${literal(format)}"`)
    const started = performance.now()
    const buffer  = await renderFormat(specification, format, verbose, config, options, rebase)
    const seconds = ((performance.now() - started) / 1000).toFixed(3)
    verbose(`exported specification as "${literal(format)}" in ${literal(seconds)}s`)
    return buffer
}
