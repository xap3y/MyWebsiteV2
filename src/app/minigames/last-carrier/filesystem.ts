import { home } from "./world";
import type { CaseFile, FileEntry } from "./world";

export function basename(path: string) {
    return path === "/" ? path : path.slice(path.lastIndexOf("/") + 1);
}

export function resolvePath(files: CaseFile["files"], cwd: string, input: string) {
    if (!input) {
        throw new Error("Empty path");
    }

    const expanded = input === "~" || input.startsWith("~/")
        ? home + input.slice(1)
        : input;
    const parts = expanded.startsWith("/") ? [] : cwd.split("/").filter(Boolean);
    const segments = expanded.split("/");

    for (const [index, segment] of segments.entries()) {
        if (!segment || segment === ".") {
            continue;
        }

        if (segment === "..") {
            parts.pop();
            continue;
        }

        parts.push(segment);
        const path = "/" + parts.join("/");
        const entry = files.get(path);

        if (!entry) {
            throw new Error(`${input}: No such file or directory`);
        }

        if (index < segments.length - 1 && entry.kind !== "directory") {
            throw new Error(`${input}: Not a directory`);
        }
    }

    return "/" + parts.join("/");
}

export function children(files: CaseFile["files"], directory: string) {
    const prefix = directory === "/" ? "/" : directory + "/";

    return [...files.entries()]
        .filter(([path]) => path.startsWith(prefix) && path !== directory && !path.slice(prefix.length).includes("/"))
        .sort(([left], [right]) => left.localeCompare(right));
}

export function readFile(files: CaseFile["files"], cwd: string, input: string) {
    const path = resolvePath(files, cwd, input);
    const entry = files.get(path);

    if (entry?.kind !== "file") {
        throw new Error(`${input}: Is a directory`);
    }

    return entry.text;
}

function entrySize(entry: FileEntry) {
    return entry.kind === "directory" ? 0 : new TextEncoder().encode(entry.text).length;
}

function formatSize(bytes: number, humanReadable: boolean) {
    const units = ["", "K", "M", "G", "T"];
    let unit = 0;

    while (humanReadable && bytes >= 1024 && unit < units.length - 1) {
        bytes /= 1024;
        unit++;
    }

    const size = unit > 0 && bytes < 10
        ? (Math.ceil(bytes * 10) / 10).toFixed(1)
        : String(Math.ceil(bytes));
    return `${size}${units[unit]}`;
}

function displayEntry(name: string, entry: FileEntry, flags: Set<string>) {
    const directory = entry.kind === "directory";
    const label = directory && (flags.has("F") || flags.has("p")) && !name.endsWith("/") ? `${name}/` : name;

    if (!flags.has("l")) {
        return label;
    }

    const permissions = directory ? "dr-xr-xr-x" : "-r--r--r--";
    const size = formatSize(entrySize(entry), flags.has("h"));

    return `${permissions}  operator  ${size.padStart(5)}  ${label}`;
}

export function list(files: CaseFile["files"], cwd: string, operands: string[], flags: Set<string>) {
    const targets = operands.length ? operands : ["."];
    const showHidden = flags.has("a") || flags.has("A");

    function listDirectory(path: string, label: string) {
        const entries = children(files, path).filter(([name]) => showHidden || !basename(name).startsWith("."));

        if (flags.has("S")) {
            entries.sort(([, left], [, right]) => entrySize(right) - entrySize(left));
        }

        const directory = files.get(path)!;
        const rows = entries.map(([name, child]) => displayEntry(basename(name), child, flags));
        if (flags.has("a")) {
            rows.unshift(displayEntry(".", directory, flags), displayEntry("..", directory, flags));
        }

        if (flags.has("r")) {
            entries.reverse();
            rows.reverse();
        }

        if (targets.length > 1 || flags.has("R")) {
            rows.unshift(`${label}:`);
        }

        const sections = [rows.join("\n")];

        if (flags.has("R")) {
            const prefix = label.endsWith("/") ? label : `${label}/`;

            for (const [name, child] of entries) {
                if (child.kind === "directory") {
                    sections.push(listDirectory(name, prefix + basename(name)));
                }
            }
        }

        return sections.join("\n\n");
    }

    return targets.map((operand) => {
        const path = resolvePath(files, cwd, operand);
        const entry = files.get(path)!;

        return entry.kind === "file" || flags.has("d")
            ? displayEntry(operand, entry, flags)
            : listDirectory(path, operand);
    }).join("\n\n");
}

function matchesName(name: string, pattern: string) {
    let matches = Array<boolean>(name.length + 1).fill(false);
    matches[0] = true;

    for (const character of pattern) {
        const next = Array<boolean>(name.length + 1).fill(false);
        next[0] = character === "*" && matches[0];

        for (let index = 1; index <= name.length; index++) {
            next[index] = character === "*"
                ? matches[index] || next[index - 1]
                : matches[index - 1] && (character === "?" || character === name[index - 1]);
        }

        matches = next;
    }

    return matches[name.length];
}

export type FindFilters = {
    pattern?: string;
    ignoreCase?: boolean;
    kind?: FileEntry["kind"];
    minDepth?: number;
    maxDepth?: number;
};

export function find(files: CaseFile["files"], cwd: string, start: string, filters: FindFilters = {}) {
    const root = resolvePath(files, cwd, start);
    const prefix = root === "/" ? "/" : root + "/";
    const displayRoot = start === "/" ? "" : start.replace(/\/+$/, "");
    const { pattern, ignoreCase, kind, minDepth = 0, maxDepth = Infinity } = filters;

    return [...files.entries()]
        .filter(([path, entry]) => {
            if ((path !== root && !path.startsWith(prefix)) || (kind && entry.kind !== kind)) {
                return false;
            }

            const depth = path === root ? 0 : path.slice(prefix.length).split("/").length;
            const name = basename(path);
            return depth >= minDepth && depth <= maxDepth && (
                pattern === undefined || (ignoreCase
                    ? matchesName(name.toLowerCase(), pattern.toLowerCase())
                    : matchesName(name, pattern))
            );
        })
        .map(([path]) => path === root ? start : `${displayRoot}/${path.slice(prefix.length)}`)
        .sort();
}
