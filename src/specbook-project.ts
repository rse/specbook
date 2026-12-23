/*
**  Specification Book (SpecBook)
**  Copyright (c) 2026 Dr. Ralf S. Engelschall <rse@engelschall.com>
**  Licensed under Apache 2.0 <https://spdx.org/licenses/Apache-2.0>
*/

import * as fs                                  from "node:fs"
import * as path                                from "node:path"
import { parseDocument, stringify, LineCounter } from "yaml"
import * as v                                   from "valibot"

import { lineColOfPath }                        from "./specbook-config.js"
import { renderDiagnostic, type Diagnostic }    from "./specbook-diagnostic.js"

/*  the name of the YAML project configuration file  */
export const projectFile = ".specbook.yaml"

/*  whether a schema configuration pattern is a remote reference
    (resolved by the remote module) instead of a local path: the literals
    "std", "meta", and "pm" (the bundled standard, meta, and project
    management schema configurations), an "npm:" or "github:" reference,
    or an "http:" or "https:" URL  */
export const isRemote = (value: string): boolean =>
    value === "std" || value === "meta" || value === "pm" || (/^(?:npm|github):|^https?:\/\//).test(value)

/*  the schema of the YAML project configuration: the files or glob
    patterns of the YAML schema configuration and the directories or
    glob patterns of the base directories of the specification
    Markdown files, each a single one or a list of them  */
const ProjectPatterns = v.optional(v.union([ v.pipe(v.string(), v.minLength(1)),
    v.pipe(v.array(v.pipe(v.string(), v.minLength(1))), v.minLength(1)) ]))
const ProjectEntries = v.strictObject({
    config:  ProjectPatterns,
    basedir: ProjectPatterns
}, (issue) =>
    issue.expected === "never" ? "unknown project configuration entry" :
        "expected a map of project configuration entries")

/*  the loaded project configuration, with all paths already absolute  */
export interface Project {
    file:     string
    config?:  string[]
    basedir?: string[]
}

/*  whether a path names an existing regular file, where an
    inaccessible one (not just an absent one) counts as absent  */
const isFile = (file: string): boolean => {
    try {
        return fs.statSync(file, { throwIfNoEntry: false })?.isFile() === true
    }
    catch {
        return false
    }
}

/*  find the project configuration file in the closest ancestor-or-self
    of the directory (up to the filesystem root, as the file can reside
    even above a nested Git working tree)  */
const findProject = (dir: string): string | undefined => {
    let current = path.resolve(dir)
    for (;;) {
        const file = path.join(current, projectFile)
        if (isFile(file))
            return file
        const parent = path.dirname(current)
        if (parent === current)
            return undefined
        current = parent
    }
}

/*  read the project configuration file, reporting an unreadable file
    as a positioned diagnostic instead of a raw I/O error  */
const readProject = (file: string): string => {
    try {
        return fs.readFileSync(file, "utf8")
    }
    catch (err) {
        throw new Error("invalid project configuration:\n" + renderDiagnostic({
            file, line: 1, column: 1, severity: "error",
            message: "cannot read project configuration file: " +
                (err instanceof Error ? err.message : String(err))
        }), { cause: err })
    }
}

/*  find, load, and validate the project configuration, failing on any
    problem, where its relative paths resolve against the directory of
    the file itself (and not against the perhaps deeper directory the
    search started at)  */
export const loadProject = (dir: string): Project | undefined => {
    const file = findProject(dir)
    return file !== undefined ? loadProjectFile(file) : undefined
}

/*  load and validate a particular project configuration file, failing
    on any problem, where its relative paths resolve against the
    directory of the file and the remote references (the literal "std"
    included) stay as they are  */
export const loadProjectFile = (file: string): Project => {
    /*  parse the YAML, reporting its syntax errors as positioned diagnostics  */
    const diagnostics = new Array<Diagnostic>()
    const lines       = new LineCounter()
    const yaml        = readProject(file)
    const doc         = parseDocument(yaml, { lineCounter: lines })
    for (const err of doc.errors)
        diagnostics.push({
            file,
            line:     err.linePos?.[0].line ?? 1,
            column:   err.linePos?.[0].col  ?? 1,
            severity: "error",
            message:  "invalid YAML syntax: " + err.message.replace(/ at line \d+, column \d+(?::\n[\s\S]*)?$/, "")
        })

    /*  convert the YAML (an unresolvable alias is noticed here only), where
        an empty or comment-only file carries no entries at all  */
    let raw: unknown = {}
    if (doc.errors.length === 0) {
        try {
            raw = doc.toJS() ?? {}
        }
        catch (err) {
            diagnostics.push({ file, line: 1, column: 1, severity: "error",
                message: "invalid YAML content: " + (err instanceof Error ? err.message : String(err)) })
        }
    }
    const result = v.safeParse(ProjectEntries, raw)
    if (!result.success)
        for (const issue of result.issues) {
            const keys  = (issue.path ?? []).map((item) => item.key as string | number)
            const where = keys.length > 0 ? `${keys.join(".")}: ` : ""
            diagnostics.push({ file, ...lineColOfPath(doc, lines, keys), severity: "error",
                message: `invalid project configuration: ${where}${issue.message}` })
        }
    /*  (the second condition just narrows the result type below)  */
    if (diagnostics.length > 0 || !result.success)
        throw new Error("invalid project configuration:\n" +
            diagnostics.map(renderDiagnostic).join("\n"))

    /*  resolve the relative paths against the directory of the file  */
    const base     = path.dirname(file)
    const { config, basedir } = result.output
    const patterns = typeof config  === "string" ? [ config ]  : config
    const basedirs = typeof basedir === "string" ? [ basedir ] : basedir
    return {
        file,
        config:  patterns?.map((pattern) => isRemote(pattern) ? pattern : path.resolve(base, pattern)),
        basedir: basedirs?.map((pattern) => path.resolve(base, pattern))
    }
}

/*  write a new project configuration file into the directory, with the
    schema configuration patterns and the base directory patterns given
    relative to it, never overwriting an existing file  */
export const writeProject = (dir: string, config: string[], basedir: string[]): string => {
    const file = path.join(dir, projectFile)
    const text = stringify({ config: config.length === 1 ? config[0] : config,
        basedir: basedir.length === 1 ? basedir[0] : basedir })
    fs.writeFileSync(file, text, { encoding: "utf8", flag: "wx" })
    return file
}
