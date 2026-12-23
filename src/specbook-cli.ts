#!/usr/bin/env node
/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import * as fs                     from "node:fs"
import * as path                   from "node:path"
import { Command, CommanderError } from "commander"
import chalk                       from "chalk"

import { SpecBook, renderDiagnostic, renderDiagnosticVerbose, renderVerbose, literal,
    parseOutputSpec, previewAddr, previewPort, describeFormats, describeParts,
    parseDescribeFormat, parseDescribePart, parseCompressLevel, parseVerbosity, verbosityOf,
    projectFile, omitAspects, parseFetchMode, version, renderNodes, queryFormats, parseQueryOutput,
    type VerboseSink, type VerboseLevel, type FetchMode } from "./specbook-api.js"
import { serveMcp }                from "./specbook-mcp.js"

/*  the parsed value of the verbose option: a bare flag, a level, or the
    environment default  */
type VerboseOption = { verbose: string | boolean }

/*  route verbose messages to stderr, keeping stdout reserved for the
    command outputs and the MCP protocol, and qualify every message with
    the tool name plus the scope path of the emitting command, where
    Chalk styles the output only if the terminal supports colors; the
    verbosity of the verbose option gates the messages by their level,
    so the "none" messages pass regardless of the option, as they
    report environment problems the user has to see  */
const verboseOf = (opts: VerboseOption, ...scope: string[]): VerboseSink => {
    const verbosity = parseVerbosity(opts.verbose)
    return (cmd: string, msg: string, level: VerboseLevel): void => {
        if (verbosityOf[level] <= verbosity) {
            const scopePath = [ ...scope, cmd ].map((segment) => chalk.bold(segment)).join(": ")
            process.stderr.write(`specbook: ${scopePath}: ${renderVerbose(msg, chalk.blue)}\n`)
        }
    }
}

/*  write a buffer to a standard stream, awaiting the write callback
    which only fires once the data has been flushed to the underlying
    pipe, so a subsequent "process.exit" cannot truncate the output  */
const writeStream = (stream: NodeJS.WriteStream, data: Buffer | string): Promise<void> =>
    new Promise<void>((resolve, reject) => {
        stream.write(data, (err) => {
            if (err)
                reject(err)
            else
                resolve()
        })
    })
const writeStdout = (data: Buffer | string): Promise<void> => writeStream(process.stdout, data)
const writeStderr = (data: Buffer | string): Promise<void> => writeStream(process.stderr, data)

/*  end the process silently once the consumer closed the pipe (any
    other write error is already reported through the write callback)  */
for (const stream of [ process.stdout, process.stderr ])
    stream.on("error", (err: NodeJS.ErrnoException) => {
        if (err.code === "EPIPE")
            process.exit(1)
    })

/*  write a command result to the output file or stdout  */
const writeOutput = async (output: string, data: Buffer | string,
    cmd: string, verbose: VerboseSink): Promise<void> => {
    if (output === "-")
        await writeStdout(data)
    else {
        await fs.promises.writeFile(output, data)
        verbose(cmd, `wrote "${literal(output)}" (${literal(Buffer.byteLength(data))} bytes)`, "notice")
    }
}

/*  determine an option default value, overridable via a
    corresponding SPECBOOK_<OPTION> environment variable  */
const envDefault = (name: string, fallback?: string): string | undefined => {
    const value = process.env[`SPECBOOK_${name.toUpperCase().replace(/-/g, "_")}`]
    return value !== undefined && value !== "" ? value : fallback
}

/*  determine a flag option default value, overridable via a
    corresponding SPECBOOK_<OPTION> environment variable  */
const envDefaultFlag = (name: string, fallback: boolean): boolean => {
    const value = process.env[`SPECBOOK_${name.toUpperCase().replace(/-/g, "_")}`]
    return value !== undefined ? !(/^(?:|0|false|no|off)$/i).test(value) : fallback
}

/*  provide the verbose option of all sub-commands, whose optional level
    selects the verbosity (where the environment default carries a level
    or a boolean word)  */
const withVerboseOption = (command: Command): Command => command
    .option("-v, --verbose [level]", "print verbose processing information to stderr " +
        "(0: none, 1: notices, 2: also the details like the coverage ratios, " +
        "3: also the traces like the unreferenced objects; default: 0, bare flag: 1)",
    envDefault("verbose", "0"))

/*  provide the repeatable schema configuration option, whose files,
    glob patterns, or remote references are merged in order (with "std",
    "meta", and "pm" naming the bundled ones), and determine its value, where
    an absent one is left to the API, which resolves it through the
    environment variable SPECBOOK_CONFIG and the project configuration file  */
const withConfigOption = (command: Command, fallback: string): Command => command
    .option("-c, --config <yaml-file>", "YAML schema configuration file, glob pattern, or remote reference " +
        "(\"npm:<pkg>[@<range>][/<path>]\", \"github:<user>/<repo>[/<path>][#<ref>]\", " +
        "or an \"http[s]://...\" URL) " +
        "(repeatable, merged in order, \"std\" for the bundled standard schema configuration, " +
        "\"meta\" for the bundled meta one, \"pm\" for the bundled project management one; " +
        `default: SPECBOOK_CONFIG, else the "config" entry of "${projectFile}", else ${fallback})`,
    (value: string, previous: string[]) => previous.concat(value), new Array<string>())
const configOf = (opts: { config: string[] }): string[] | undefined =>
    opts.config.length > 0 ? opts.config : undefined

/*  provide the repeatable base directory option, whose directories or
    glob patterns jointly hold the specification, and determine its value,
    where an absent one is left to the API, which resolves it through the
    environment variable SPECBOOK_BASEDIR and the project configuration file  */
const withBasedirOption = (command: Command, fallback: string): Command => command
    .option("-b, --basedir <directory>", "base directory of the specification Markdown files, or glob pattern " +
        "(repeatable, the specification being the union of their files, the first one receiving the " +
        "artifact files of \"init\"; " +
        `default: SPECBOOK_BASEDIR, else the "basedir" entry of "${projectFile}", else ${fallback})`,
    (value: string, previous: string[]) => previous.concat(value), new Array<string>())
const basedirOf = (opts: { basedir: string[] }): string[] | undefined =>
    opts.basedir.length > 0 ? opts.basedir : undefined

/*  provide the fetch option, which selects when the remote references
    are fetched through the network, and determine its value  */
const withFetchOption = (command: Command): Command => command
    .option("-F, --fetch <mode>", "when to fetch the remote references through the network (\"never\": " +
        "the download cache only, \"auto\": whenever the download cache lacks them or is no longer fresh, " +
        "\"always\": ignoring the download cache; default: auto)", envDefault("fetch", "auto"))
const fetchOf = (opts: { fetch: string }): FetchMode =>
    parseFetchMode(opts.fetch)

/*  provide the common options of the specification processing sub-commands,
    for which the YAML schema configuration falls back onto the standard one  */
const withCommonOptions = (command: Command): Command =>
    withFetchOption(withBasedirOption(withConfigOption(withVerboseOption(command),
        "the bundled standard schema configuration"), "\".\""))

/*  the parsed values of the common options  */
type CommonOptions = VerboseOption & { config: string[], basedir: string[], fetch: string }

/*  provide the Git exclude option of the specification *reading*
    sub-commands (not of "init", which creates artifact files instead of
    reading them), which treats an artifact file Git excludes from its
    project exactly like an absent one  */
const withGitignoreOption = (command: Command): Command => command
    .option("-g, --gitignore", "skip the artifact files excluded by the Git exclude rules " +
        "(the \".gitignore\" files, \"info/exclude\", and the global excludes file)",
    envDefaultFlag("gitignore", false))

/*  the parsed values of the common options plus the Git exclude one  */
type ProcessOptions = CommonOptions & { gitignore: boolean }

/*  provide the schema option of the exporting and querying sub-commands,
    which exports (resp. queries) the effective schema configuration itself
    (described as a specification of the bundled meta schema configuration)
    instead of the specification below the base directories  */
const withSchemaOption = (command: Command): Command => command
    .option("-S, --schema", "export the schema configuration itself as a SpecBook document " +
        "(described through the bundled meta schema configuration) instead of the specification " +
        "(the base directory is not applicable then)",
    envDefaultFlag("schema", false))

/*  provide the repeatable omit option of the HTML-rendering sub-commands,
    whose aspects are left out of the output instead of being foldable,
    and determine its value (validated by the API)  */
const withOmitOption = (command: Command): Command => command
    .option("-O, --omit <aspect>[,...]", "omit content aspects from the HTML, the PDF, and (the " +
        `diagrams) the AST outputs (repeatable): "diagram" (all) or "${omitAspects.join("\", \"")}"`,
    (value: string, previous: string[]) => previous.concat(value), new Array<string>())
const omitOf = (opts: { omit: string[] }): string[] | undefined => {
    const fallback = envDefault("omit")
    return opts.omit.length > 0 ? opts.omit : (fallback !== undefined ? [ fallback ] : undefined)
}

/*  the help, version, and usage-error output Commander produces, which
    is collected instead of written directly, as Commander writes it
    synchronously and then terminates the process, truncating a piped
    stream; the settings are established before the sub-commands are
    created, so they are inherited by all of them  */
let commanderOut = ""
let commanderErr = ""

/*  set up the command line program  */
const program = new Command()
program.name("specbook")
    .description("Markdown-based Specification Format")
    .version(version)
    .configureOutput({
        writeOut: (str: string) => { commanderOut += str },
        writeErr: (str: string) => { commanderErr += str }
    })
    .exitOverride()
    .action(() => {
        program.help()
    })

/*  the mcp command runs all other commands as MCP tools over stdio  */
withVerboseOption(program.command("mcp"))
    .description("run as MCP stdio server")
    .action(async (opts: VerboseOption) => {
        verboseOf(opts)("mcp", "starting MCP server on stdio", "notice")
        await serveMcp(verboseOf(opts, "mcp"))
    })

/*  the init command creates the configured artifact files (optionally
    with a sample object per allowed object kind) and, unless one already
    applies, the project configuration file  */
withCommonOptions(program.command("init"))
    .description("initialize the configured specification artifact files below the first base directory")
    .option("-s, --sample", "scaffold a sample object per allowed object kind into the artifact files, " +
        "with placeholder values satisfying the schema configuration",
    envDefaultFlag("sample", false))
    .action(async (opts: CommonOptions & { sample: boolean }) => {
        const specbook = new SpecBook({ verbose: verboseOf(opts) })
        const result   = await specbook.init({ config: configOf(opts), basedir: basedirOf(opts),
            fetch: fetchOf(opts), sample: opts.sample })
        await writeStdout((result.files.length > 0 ?
            `initialized artifact file(s): ${result.files.join(", ")}\n` :
            "no artifact files were created\n") +
            (result.project !== undefined ?
                `created project configuration file: ${result.project}\n` : ""))
    })

/*  the lint command reports all diagnostics and fails on any error  */
withGitignoreOption(withCommonOptions(program.command("lint")))
    .description("lint the specification Markdown files below the base directories")
    .action(async (opts: ProcessOptions) => {
        const verbose  = verboseOf(opts)
        const specbook = new SpecBook({ verbose })
        const result   = await specbook.lint({ config: configOf(opts), basedir: basedirOf(opts),
            fetch: fetchOf(opts), gitignore: opts.gitignore })
        const detailed = parseVerbosity(opts.verbose) > 0
        for (const diagnostic of result.diagnostics)
            await writeStdout(detailed ?
                renderDiagnosticVerbose(diagnostic, process.stdout.isTTY === true) :
                `${renderDiagnostic(diagnostic)}\n`)
        if (result.diagnostics.some((diagnostic) => diagnostic.severity === "error"))
            process.exitCode = 1
        else
            verbose("lint", "specification valid", "notice")
    })

/*  the export command parses the input once and writes every output  */
withSchemaOption(withOmitOption(withGitignoreOption(withCommonOptions(program.command("export")))))
    .description("export the specification Markdown files below the base directories " +
        "(or the schema configuration itself) as JSON, JSON5, YAML, TOON, HTML, PDF, or normalized Markdown")
    .option("-w, --watch", "keep the outputs in sync by re-exporting on every source change",
        envDefaultFlag("watch", false))
    .option("-o, --output [<format>:]<output-file>",
        "output file (\"-\" for stdout, repeatable), with the format inferred " +
        "from the filename extension unless explicitly prefixed",
        (value: string, previous: string[]) => previous.concat(value), new Array<string>())
    .action(async (opts: ProcessOptions & { output: string[], watch: boolean, omit: string[], schema: boolean }) => {
        const verbose  = verboseOf(opts)
        const specbook = new SpecBook({ verbose })
        const fallback = envDefault("output")
        const given    = opts.output.length > 0 ? opts.output : (fallback !== undefined ? [ fallback ] : [])
        if (given.length === 0)
            throw new Error("the export requires at least one output " +
                "(use option \"-o [<format>:]<output-file>\", with \"-\" for stdout)")
        const outputs = given.map(parseOutputSpec)

        /*  a re-export has to land somewhere it can be picked up again,
            which a one-shot stdout stream cannot provide  */
        if (opts.watch && outputs.some(({ output }) => output === "-"))
            throw new Error("the watch mode requires regular output files " +
                "(\"-\" for stdout is not supported)")

        /*  parse the input once and export each distinct format once, the
            normalized Markdown once per output directory, as its image
            references are re-based onto it (but never for stdout)  */
        const rebaseOf = ({ format, output }: { format: string, output: string }) =>
            format === "md" && output !== "-" ? path.dirname(path.resolve(output)) : undefined
        const keyOf    = (spec: { format: string, output: string }) =>
            `${spec.format}:${rebaseOf(spec) ?? ""}`
        const distinct = outputs.filter((spec, i) =>
            outputs.findIndex((other) => keyOf(other) === keyOf(spec)) === i)
        const write    = async (buffers: Buffer[]) => {
            for (const spec of outputs)
                await writeOutput(spec.output, buffers[distinct.findIndex((other) =>
                    keyOf(other) === keyOf(spec))], "export", verbose)
        }
        const formats  = distinct.map(({ format }) => format)
        const rebase   = distinct.map(rebaseOf)
        if (opts.watch)
            await specbook.watch({ config: configOf(opts), basedir: basedirOf(opts), fetch: fetchOf(opts),
                formats, rebase, omit: omitOf(opts), gitignore: opts.gitignore, schema: opts.schema,
                outputs: outputs.map(({ output }) => output), onExport: write })
        else
            await write(await specbook.export({ config: configOf(opts), basedir: basedirOf(opts), fetch: fetchOf(opts),
                formats, rebase, omit: omitOf(opts), gitignore: opts.gitignore, schema: opts.schema }))
    })

/*  the preview command serves the HTML export live in the browser  */
withSchemaOption(withOmitOption(withGitignoreOption(withCommonOptions(program.command("preview")))))
    .description("serve the HTML export of the specification Markdown files below the base " +
        "directories (or of the schema configuration itself) as a live preview, re-exported and " +
        "reloaded on every source change")
    .option("-a, --addr <ip-addr>",  "IP address to listen on", envDefault("addr", previewAddr))
    .option("-p, --port <tcp-port>", "TCP port to listen on",   envDefault("port", String(previewPort)))
    .action(async (opts: ProcessOptions & { addr: string, port: string, omit: string[], schema: boolean }) => {
        const port = (/^\d+$/).test(opts.port) ? Number(opts.port) : NaN
        if (!Number.isInteger(port) || port < 1 || port > 65535)
            throw new Error(`invalid TCP port "${opts.port}"`)
        const specbook = new SpecBook({ verbose: verboseOf(opts) })
        await specbook.preview({ config: configOf(opts), basedir: basedirOf(opts), fetch: fetchOf(opts),
            addr: opts.addr, port, omit: omitOf(opts), gitignore: opts.gitignore, schema: opts.schema })
    })

/*  the query command loads the specification and writes the
    nodes an ASTq selector matches as JSON, JSON5, YAML, or TOON  */
withSchemaOption(withGitignoreOption(withCommonOptions(program.command("query"))))
    .description("query the specification Markdown files below the base directories " +
        "(or the schema configuration itself) with an ASTq selector, writing the matched nodes " +
        "as JSON, JSON5, YAML, or TOON")
    .argument("<selector>", "the ASTq selector of the nodes to write")
    .option("-P, --param <name>=<value>", "value of a \"{name}\" parameter of the selector (repeatable)",
        (value: string, previous: string[]) => previous.concat(value), new Array<string>())
    .option("-f, --format <format>", `output format (${queryFormats.join(", ")}; ` +
        "default: inferred from the output file like for \"export\", else json)", envDefault("format"))
    .option("-o, --output [<format>:]<output-file>", "output file (\"-\" for stdout)",
        envDefault("output", "-"))
    .action(async (selector: string, opts: ProcessOptions & { param: string[], schema: boolean,
        format?: string, output: string }) => {
        const verbose  = verboseOf(opts)
        const output   = parseQueryOutput(opts.output, opts.format)
        const fallback = envDefault("param")
        const given    = opts.param.length > 0 ? opts.param : (fallback !== undefined ? [ fallback ] : [])
        const params: Record<string, string> = {}
        for (const param of given) {
            const m = (/^([^=]+)=(.*)$/s).exec(param)
            if (m === null)
                throw new Error(`invalid query parameter "${param}" (expected "<name>=<value>")`)
            params[m[1]] = m[2]
        }
        const specbook = new SpecBook({ verbose })
        const document = await specbook.load({ config: configOf(opts), basedir: basedirOf(opts),
            fetch: fetchOf(opts), gitignore: opts.gitignore, schema: opts.schema })
        await writeOutput(output.output, renderNodes(document.query(selector, params), output.format),
            "query", verbose)
    })

/*  the describe command also describes the generic SpecBook models and
    formats alone, so its YAML schema configuration stays optional  */
withFetchOption(withBasedirOption(withConfigOption(withVerboseOption(program.command("describe")),
    "the bundled standard schema configuration, embedded"), "none"))
    .description("describe the SpecBook models and formats as Markdown")
    .option("-e, --embed", "embed the given YAML schema configuration instead of just referencing it",
        envDefaultFlag("embed", false))
    .option("-z, --compress [level]", "compression level of the emitted YAML schema configuration " +
        "(0: verbatim, 1: re-emitted with 2-space indentation and without comments, " +
        "2: also without \"refs\", \"badge\", \"multiple\", \"diagram\", and \"format\" fields, " +
        "3: also without \"desc\" fields; default and bare flag: 1)", envDefault("compress", "1"))
    .option("-f, --format <format>", `output format (${describeFormats.join(", ")})`,
        envDefault("format", "md"))
    .option("-p, --part <part>", `document part (${describeParts.join(", ")})`,
        envDefault("part", "all"))
    .option("-o, --output <markdown-file>", "output file (\"-\" for stdout)", envDefault("output", "-"))
    .action(async (opts: CommonOptions & { embed: boolean, compress: string | boolean,
        format: string, part: string, output: string }) => {
        const verbose  = verboseOf(opts)
        const specbook = new SpecBook({ verbose })
        const text     = await specbook.describe({ config: configOf(opts), basedir: basedirOf(opts),
            fetch: fetchOf(opts), embed: opts.embed, compress: parseCompressLevel(opts.compress),
            format: parseDescribeFormat(opts.format), part: parseDescribePart(opts.part) })
        await writeOutput(opts.output, text, "describe", verbose)
    })

/*  the search command finds the bundled schema configurations
    and the shareable ones of the npm registry and GitHub  */
withFetchOption(withVerboseOption(program.command("search")))
    .description("search the bundled schema configurations, the npm registry, " +
        "and GitHub for shareable schema configurations")
    .argument("[term...]", "the words a matching schema configuration has to carry")
    .action(async (term: string[], opts: VerboseOption & { fetch: string }) => {
        const specbook = new SpecBook({ verbose: verboseOf(opts) })
        const hits     = await specbook.search({ term: term.join(" "), fetch: fetchOf(opts) })
        if (hits.length === 0)
            await writeStdout("no matching schema configurations found\n")
        const width = Math.max(0, ...hits.map((hit) => hit.ref.length))
        for (const hit of hits)
            await writeStdout((`${hit.ref.padEnd(width)}  ` +
                `${(hit.version ?? "").padEnd(8)}  ${hit.description ?? ""}`).trimEnd() + "\n")
    })

/*  run the command line program  */
try {
    await program.parseAsync()
}
catch (err) {
    /*  Commander requested the termination (help, version, or a usage
        error), so flush its own already rendered output and adopt its
        exit code instead of reporting the control-flow error  */
    if (err instanceof CommanderError) {
        await writeStdout(commanderOut)
        await writeStderr(commanderErr)
        process.exit(err.exitCode)
    }

    /*  include the cause chain, as e.g. fetch failures
        carry the underlying error only in the cause  */
    let msg = err instanceof Error ? err.message : String(err)
    for (let cause = err instanceof Error ? err.cause : undefined;
        cause instanceof Error;
        cause = cause.cause)
        msg += `: ${cause.message}`
    await writeStderr(`specbook: ${chalk.red("ERROR:")} ${renderVerbose(msg, chalk.blue)}\n`)
    process.exit(1)
}
