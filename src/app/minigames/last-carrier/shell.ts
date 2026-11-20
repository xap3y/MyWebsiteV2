import { basename, children, find, list, readFile, resolvePath } from "./filesystem";
import type { FindFilters } from "./filesystem";
import { createCase, home } from "./world";
import type { CaseFile } from "./world";

const help = {
    help: "help [COMMAND]            List tools or read a command's usage",
    hint: "hint [TOPIC]              Get a case nudge. Repeat for a more direct hint",
    ls: "ls [-1aAdFhlprRS] [PATH ...]\n  -a or -A shows dotfiles, -l gives details, -h/--human-readable uses readable sizes,\n  -d lists the directory itself, -R recurses, -S sorts by size,\n  -r reverses, and -F or -p marks directories with /. Try ls -lah.",
    cd: "cd [-LP] [PATH|-]         Change directory. Use - for the previous directory or omit PATH to go home",
    pwd: "pwd [-LP]                 Print the working directory",
    cat: "cat [-AbeEnstTv] [FILE ...]\n  -n numbers lines, -b numbers nonempty lines, -s squeezes blank lines,\n  -E shows line endings, -T shows tabs, and -v shows control characters.\n  -A combines -vET, -e combines -vE, and -t combines -vT.",
    grep: "grep [-cFhHilnRrvwx] [-e TEXT|TEXT] [FILE ...]\n  Match literal text. -c counts, -i ignores case, -n numbers lines,\n  -r/-R searches folders, -l lists matching files, -v inverts, -w matches words,\n  and -x matches whole lines. Use -H/-h to show/hide filenames.",
    find: "find [PATH ...] [-name 'GLOB'|-iname 'GLOB'] [-type f|d] [-mindepth N] [-maxdepth N] [-print]\n  Search recursively. Patterns support * and ?.",
    head: "head [-n N|-c N] [-qv] [FILE ...]   Read the first lines or bytes. Example: head -n5 INBOX",
    tail: "tail [-n N|-c N] [-qv] [FILE ...]   Read the last lines or bytes. Example: tail -n +2 INBOX",
    base64: "base64 [-di] [-w COLS] [FILE]       Encode Base64, or decode with -d/--decode. -w 0 disables wrapping.",
    echo: "echo [-n] [TEXT ...]                Print text. Example: echo SGk= | base64 -d",
    whoami: "whoami                     Print the local user",
    open: "open BULLETIN              Read a cached bulletin. Start with open index",
    source: "source BULLETIN            Inspect the original markup of a cached bulletin",
    tune: "tune DDD                   Set the receiver's three-digit frequency",
    note: "note TEXT                  Add a line to your field notes",
    notes: "notes                      Read your field notes",
    submit: "submit CODE                Submit the twelve-character recovery code",
    clear: "clear                      Clear the terminal screen",
    cls: "cls                        Alias for clear",
    restart: "restart                    Start a fresh case with a new code and clear notes",
} as const;

function getHints(caseFile: CaseFile) {
    return {
        start: [
            "Read INBOX in your home directory. The dispatcher's handoff is hidden from a normal listing.",
            "Run ls -a ~, then cat ~/.handoff. Find CONFIRMED in /var/log/relay.log and match this docket. Read that relay with open, then source.",
        ],
        copper: [
            "The coil log has more than one keeper. Only one keeper was working on your docket.",
            `Run grep -n KEEP /var/log/coil.log. Copy the mark on the line with docket=${caseFile.docket}.`,
        ],
        glass: [
            "Which bulletin reflects a face? Its visible page has been painted over.",
            "Use source mirror to find the proof. Pipe the file through base64 -d.",
        ],
        tide: [
            "Tide manifests live below the basin directories. Their names start with a dot.",
            "Run find /mnt/tide -name '.hold-*', then cat the path you find. Use the mark beside LOW.",
        ],
        wire: [
            "Open the service bulletin and read the receiver's configuration. The three parts of the frequency are ranked in the bulletin.",
            "Count ON in the lamps section. A needle has an eye and draws thread. Use the NEEDLE preset, then count BROKEN in the seals section.",
        ],
        order: [
            "Read /etc/relay/shift.ledger. Each description is the name of one of your four marks.",
            "Green metal is COPPER, the pane is GLASS, the rising sea is TIDE, and the spliceable line is WIRE. Join the marks in the ledger's order and submit the result.",
        ],
    };
}

type HintTopic = keyof ReturnType<typeof getHints>;

export type ShellState = {
    caseFile: CaseFile;
    cwd: string;
    previousCwd?: string;
    notes: string[];
    hints: Partial<Record<HintTopic, number>>;
    won: boolean;
};

type CommandResult = {
    state: ShellState;
    text: string;
    tone?: "error" | "success";
    clear?: boolean;
    restart?: boolean;
};

export const bootMessage = [
    "carrier-os / recovery console",
    "02:17 UTC  Last relay offline. Local archive mounted.",
    "",
    "You have one unread dispatch. Run ls, then cat INBOX.",
    "Use help for commands or hint for a lead.",
].join("\n");

export function boot(): ShellState {
    return {
        caseFile: createCase(),
        cwd: home,
        notes: [],
        hints: {},
        won: false,
    };
}

function parse(input: string) {
    const stages: string[][] = [[]];
    let word = "";
    let started = false;
    let expandHome = false;
    let quote: "'" | '"' | undefined;
    let escaped = false;

    function finishWord() {
        if (started) {
            const expanded = expandHome && (word === "~" || word.startsWith("~/")) ? home + word.slice(1) : word;
            stages[stages.length - 1].push(expanded);
        }

        word = "";
        started = false;
        expandHome = false;
    }

    for (const character of input) {
        if (escaped) {
            word += character;
            escaped = false;
        } else if (character === "\\" && quote !== "'") {
            started = true;
            escaped = true;
        } else if (quote) {
            if (character === quote) {
                quote = undefined;
            } else {
                word += character;
            }
        } else if (character === "'" || character === '"') {
            started = true;
            quote = character;
        } else if (/\s/.test(character) || character === "|") {
            finishWord();

            if (character === "|") {
                stages.push([]);
            }
        } else {
            if (!started && character === "~") {
                expandHome = true;
            }

            started = true;
            word += character;
        }
    }

    if (quote || escaped) {
        throw new Error("shell: Unclosed quote or escape");
    }

    finishWord();

    if (stages.some((stage) => !stage.length)) {
        throw new Error("shell: Expected a command on both sides of the pipe");
    }

    return stages;
}

function parseOptions(
    args: string[],
    allowed: string,
    usage: string,
    long: Readonly<Record<string, string>> = {},
    takesValue = "",
) {
    const flags = new Set<string>();
    const values = new Map<string, string>();
    const operands: string[] = [];

    for (let index = 0; index < args.length; index++) {
        const option = args[index];

        if (option === "--") {
            operands.push(...args.slice(index + 1));
            break;
        }

        if (!option.startsWith("-") || option === "-") {
            operands.push(option);
            continue;
        }

        const isLong = option.startsWith("--");
        const equal = isLong ? option.indexOf("=") : -1;
        const name = equal === -1 ? option : option.slice(0, equal);
        const group = isLong && Object.hasOwn(long, name) ? long[name] : isLong ? "" : option.slice(1);

        if (!group || (equal !== -1 && !takesValue.includes(group))) {
            throw new Error(`Unsupported option: ${option}\n${usage}`);
        }

        for (let position = 0; position < group.length; position++) {
            const flag = group[position];

            if (!allowed.includes(flag)) {
                throw new Error(`Unsupported option: ${option}\n${usage}`);
            }

            flags.delete(flag);
            flags.add(flag);

            if (takesValue.includes(flag)) {
                const attached = group.slice(position + 1);
                const value = equal !== -1 ? option.slice(equal + 1) : attached || args[++index];

                if (value === undefined) {
                    throw new Error(`Option ${name} needs an argument\n${usage}`);
                }

                values.delete(flag);
                values.set(flag, value);
                break;
            }
        }
    }

    return { flags, values, operands };
}

function readInput(state: ShellState, path: string, stdin?: string) {
    if (path === "-") {
        if (stdin === undefined) {
            throw new Error("Provide a file or pipe text into this command.");
        }

        return stdin;
    }

    return readFile(state.caseFile.files, state.cwd, path);
}

function lines(text: string) {
    return text ? text.replace(/\n$/, "").split("\n") : [];
}

type Tool = (state: ShellState, args: string[], stdin?: string) => string;

function readEnd(command: "head" | "tail"): Tool {
    return (state, args, stdin) => {
        const normalized = /^-\d+$/.test(args[0] ?? "") ? ["-n", args[0].slice(1), ...args.slice(1)] : args;
        const { flags, values, operands } = parseOptions(normalized, "cnqv", help[command], {
            "--bytes": "c", "--lines": "n", "--quiet": "q", "--silent": "q", "--verbose": "v",
        }, "cn");
        const [unit, number] = [...values].at(-1) ?? ["n", "10"];
        const count = Number(number);

        if (!/^[+-]?\d+$/.test(number) || !Number.isSafeInteger(count)) {
            throw new Error(help[command]);
        }

        const targets = operands.length ? operands : ["-"];
        const headerFlag = [...flags].reverse().find((flag) => flag === "q" || flag === "v");
        const showHeaders = headerFlag === "v" || (headerFlag !== "q" && targets.length > 1);

        return targets.map((path) => {
            const text = readInput(state, path, stdin);
            const rows = unit === "c" ? new TextEncoder().encode(text) : text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
            let from = 0;
            let to = rows.length;

            if (command === "head") {
                to = number.startsWith("-") ? Math.max(0, rows.length + count) : count;
            } else {
                from = number.startsWith("+") ? Math.max(0, count - 1) : Math.max(0, rows.length - Math.abs(count));
            }

            const selected = rows.slice(from, to);
            const content = selected instanceof Uint8Array ? new TextDecoder().decode(selected) : selected.join("");
            return showHeaders ? `==> ${path === "-" ? "standard input" : path} <==\n${content}` : content;
        }).join(showHeaders ? "\n" : "");
    };
}

const concatenate: Tool = (state, args, stdin) => {
    const { flags, operands } = parseOptions(args, "AbeEnstTv", help.cat, {
        "--show-all": "A", "--number-nonblank": "b", "--show-ends": "E", "--number": "n",
        "--squeeze-blank": "s", "--show-tabs": "T", "--show-nonprinting": "v",
    });
    const targets = operands.length ? operands : ["-"];
    const text = targets.map((path) => readInput(state, path, stdin)).join("");

    if (!flags.size) {
        return text;
    }

    const showEnds = flags.has("E") || flags.has("A") || flags.has("e");
    const showTabs = flags.has("T") || flags.has("A") || flags.has("t");
    const showControls = flags.has("v") || flags.has("A") || flags.has("e") || flags.has("t");
    let number = 0;
    let previousBlank = false;

    return (text.match(/[^\n]*\n|[^\n]+$/g) ?? []).map((row) => {
        const ended = row.endsWith("\n");
        const blank = row === "\n";
        const squeeze = flags.has("s") && blank && previousBlank;
        previousBlank = blank;

        if (squeeze) {
            return "";
        }

        let content = ended ? row.slice(0, -1) : row;

        if (showControls) {
            content = content.replace(/[\x00-\x08\x0b-\x1f\x7f]/g, (character) => (
                character === "\x7f" ? "^?" : "^" + String.fromCharCode(character.charCodeAt(0) + 64)
            ));
        }

        if (showTabs) {
            content = content.replaceAll("\t", "^I");
        }

        const numbered = flags.has("b") ? !blank : flags.has("n");
        const prefix = numbered ? String(++number).padStart(6) + "\t" : "";
        return prefix + content + (ended && showEnds ? "$" : "") + (ended ? "\n" : "");
    }).join("");
};

function findInCase(state: ShellState, args: string[]) {
    const paths: string[] = [];
    const filters: FindFilters = {};
    let index = 0;

    while (index < args.length && !args[index].startsWith("-")) {
        paths.push(args[index++]);
    }

    while (index < args.length) {
        const option = args[index++];

        if (option === "-print") {
            continue;
        }

        const value = args[index++];

        if ((option === "-name" || option === "-iname") && value !== undefined) {
            filters.pattern = value;
            filters.ignoreCase = option === "-iname";
        } else if (option === "-type" && (value === "f" || value === "d")) {
            filters.kind = value === "f" ? "file" : "directory";
        } else if ((option === "-mindepth" || option === "-maxdepth") && /^\d+$/.test(value ?? "")) {
            filters[option === "-mindepth" ? "minDepth" : "maxDepth"] = Number(value);
        } else {
            throw new Error(`Invalid find argument: ${option}\n${help.find}`);
        }
    }

    return (paths.length ? paths : ["."]).flatMap((path) => (
        find(state.caseFile.files, state.cwd, path, filters)
    )).join("\n");
}

const tools = new Map<string, Tool>([
    ["pwd", (state, args) => {
        const { operands } = parseOptions(args, "LP", help.pwd);

        if (operands.length) {
            throw new Error(help.pwd);
        }

        return state.cwd;
    }],
    ["whoami", (_state, args) => {
        if (args.length) {
            throw new Error(help.whoami);
        }

        return "operator";
    }],
    ["echo", (_state, args) => {
        const noNewline = args[0] === "-n";
        return (noNewline ? args.slice(1) : args).join(" ") + (noNewline ? "" : "\n");
    }],
    ["ls", (state, args) => {
        const { flags, operands } = parseOptions(args, "1aAdFhlprRS", help.ls, {
            "--all": "a", "--almost-all": "A", "--classify": "F", "--directory": "d",
            "--human-readable": "h", "--recursive": "R", "--reverse": "r",
        });
        return list(state.caseFile.files, state.cwd, operands, flags);
    }],
    ["cat", concatenate],
    ["grep", (state, args, stdin) => {
        const { flags, values, operands } = parseOptions(args, "cFehHilnRrvwx", help.grep, {
            "--count": "c", "--fixed-strings": "F", "--regexp": "e", "--no-filename": "h",
            "--with-filename": "H", "--ignore-case": "i", "--files-with-matches": "l", "--line-number": "n",
            "--recursive": "r", "--dereference-recursive": "R", "--invert-match": "v", "--word-regexp": "w",
            "--line-regexp": "x",
        }, "e");
        const text = values.get("e") ?? operands.shift();

        if (text === undefined) {
            throw new Error(help.grep);
        }

        const ignoreCase = flags.has("i");
        const needle = ignoreCase ? text.toLowerCase() : text;
        const recursive = flags.has("r") || flags.has("R");
        const defaults = recursive && stdin === undefined ? ["."] : ["-"];
        const targets = operands.length ? operands : defaults;
        const paths = recursive ? targets.flatMap((path) => (
            path === "-" ? [path] : find(state.caseFile.files, state.cwd, path, { kind: "file" })
        )) : targets;
        const showFilename = flags.has("H") || (!flags.has("h") && (recursive || paths.length > 1));
        const wholeWord = flags.has("w");

        function matchesText(content: string) {
            if (flags.has("x")) {
                return content === needle;
            }

            if (!wholeWord) {
                return content.includes(needle);
            }

            if (!needle) {
                return content.length === 0;
            }

            let start = content.indexOf(needle);

            while (start !== -1) {
                if (!/\w/.test(content[start - 1] ?? "") && !/\w/.test(content[start + needle.length] ?? "")) {
                    return true;
                }

                start = content.indexOf(needle, start + 1);
            }

            return false;
        }

        return paths.flatMap((path) => {
            const label = path === "-" ? "(standard input)" : path;
            const prefix = showFilename ? `${label}:` : "";
            const matches = lines(readInput(state, path, stdin)).flatMap((line, index) => {
                const content = ignoreCase ? line.toLowerCase() : line;
                const matched = matchesText(content) !== flags.has("v");
                const number = flags.has("n") ? `${index + 1}:` : "";

                return matched ? [`${prefix}${number}${line}`] : [];
            });

            if (flags.has("l")) {
                return matches.length ? [label] : [];
            }

            return flags.has("c") ? [`${prefix}${matches.length}`] : matches;
        }).join("\n");
    }],
    ["find", findInCase],
    ["head", readEnd("head")],
    ["tail", readEnd("tail")],
    ["base64", (state, args, stdin) => {
        const { flags, values, operands } = parseOptions(args, "diw", help.base64, {
            "--decode": "d", "--ignore-garbage": "i", "--wrap": "w",
        }, "w");
        const width = values.get("w") ?? "76";

        if (operands.length > 1 || !/^\d+$/.test(width) || !Number.isSafeInteger(Number(width))) {
            throw new Error(help.base64);
        }

        const text = readInput(state, operands[0] ?? "-", stdin);

        if (!flags.has("d")) {
            const bytes = new TextEncoder().encode(text);
            const encoded = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
            const columns = Number(width);

            if (!columns || !encoded) {
                return encoded;
            }

            const wrapped = [];

            for (let start = 0; start < encoded.length; start += columns) {
                wrapped.push(encoded.slice(start, start + columns));
            }

            return wrapped.join("\n") + "\n";
        }

        try {
            const encoded = flags.has("i") ? text.replace(/[^A-Za-z0-9+/=]/g, "") : text.replace(/[\r\n]/g, "");

            if (/[^A-Za-z0-9+/=]/.test(encoded)) {
                throw new Error("Invalid Base64 character");
            }

            const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
            return new TextDecoder().decode(bytes);
        } catch {
            throw new Error("base64: Invalid input");
        }
    }],
    ...(["open", "source"] as const).map((command): [string, Tool] => [command, (state, args) => {
        if (args.length !== 1) {
            throw new Error(help[command]);
        }

        const page = state.caseFile.bulletins.get(args[0]);

        if (!page) {
            throw new Error(`${args[0]}: Bulletin is not in the local cache. Try open index.`);
        }

        return command === "source" ? page.source : page.body;
    }]),
]);

function runTool(state: ShellState, [command, ...args]: string[], stdin?: string) {
    const tool = tools.get(command);

    if (!tool) {
        if (Object.hasOwn(help, command)) {
            throw new Error(`${command}: This command cannot be used in a pipe`);
        }

        throw new Error(`${command}: Command not found. Type help to list the available tools.`);
    }

    return args.length === 1 && args[0] === "--help" ? help[command as keyof typeof help] : tool(state, args, stdin);
}

export function runCommand(state: ShellState, input: string): CommandResult {
    try {
        const stages = parse(input.trim());

        if (stages.length > 1) {
            let stdin: string | undefined;

            for (const stage of stages) {
                stdin = runTool(state, stage, stdin);
            }

            return { state, text: stdin ?? "" };
        }

        const [command, ...args] = stages[0];
        const usage = Object.hasOwn(help, command) ? help[command as keyof typeof help] : undefined;

        if (usage && args.length === 1 && args[0] === "--help") {
            return { state, text: usage };
        }

        switch (command) {
            case "help": {
                if (args.length > 1) {
                    throw new Error(help.help);
                }

                if (!args.length) {
                    return {
                        state,
                        text: [
                            "OBJECTIVE: Read INBOX, recover four marks, and submit the code.",
                            "Use Tab to complete commands and paths. Use ↑ and ↓ for history.",
                            "Use Esc or Shift+Tab to leave the prompt.",
                            "Use | to pass output between tools. Example: cat INBOX | grep dispatch",
                            "",
                            "Use help COMMAND or COMMAND --help for usage and available options.",
                            "",
                            ...Object.values(help).map((entry) => entry.split("\n", 1)[0]),
                        ].join("\n"),
                    };
                }

                const name = args[0];

                if (!Object.hasOwn(help, name)) {
                    throw new Error(`help: Unknown command ${name}`);
                }

                return { state, text: help[name as keyof typeof help] };
            }
            case "hint": {
                if (args.length > 1) {
                    throw new Error(help.hint);
                }

                const hints = getHints(state.caseFile);
                const topic = (args[0] ?? "start").toLowerCase() as HintTopic;

                if (!Object.hasOwn(hints, topic)) {
                    return { state, text: `Topics: ${Object.keys(hints).join(", ")}. Try hint start.` };
                }

                const step = Math.min(state.hints[topic] ?? 0, hints[topic].length - 1);
                const next = { ...state, hints: { ...state.hints, [topic]: step + 1 } };
                const otherTopics = step === 0 ? `\nHint topics: ${Object.keys(hints).join(", ")}.` : "";
                return { state: next, text: hints[topic][step] + otherTopics };
            }
            case "cd": {
                const { operands } = parseOptions(args, "LP", help.cd);

                if (operands.length > 1) {
                    throw new Error(help.cd);
                }

                const path = operands[0] ?? home;

                if (path === "-" && !state.previousCwd) {
                    throw new Error("cd: No previous directory");
                }

                const cwd = resolvePath(state.caseFile.files, state.cwd, path === "-" ? state.previousCwd! : path);

                if (state.caseFile.files.get(cwd)?.kind !== "directory") {
                    throw new Error(`${path}: Not a directory`);
                }

                return { state: { ...state, cwd, previousCwd: state.cwd }, text: path === "-" ? cwd : "" };
            }
            case "tune": {
                if (args.length !== 1 || !/^\d{3}$/.test(args[0])) {
                    throw new Error(help.tune);
                }

                if (args[0] !== state.caseFile.frequency) {
                    return { state, text: "Only static. Check the tuning order in the service bulletin.", tone: "error" };
                }

                return {
                    state,
                    text: `CARRIER LOCKED\nAn open microphone says: "Tell them I'm still here."\n\nWIRE=${state.caseFile.wire}`,
                };
            }
            case "note": {
                const note = args.join(" ").trim();

                if (!note) {
                    throw new Error(help.note);
                }

                return { state: { ...state, notes: [...state.notes, note] }, text: "Note saved." };
            }
            case "notes":
                if (args.length) {
                    throw new Error(help.notes);
                }

                return { state, text: state.notes.join("\n") || "Your field notes are empty." };
            case "submit": {
                if (state.won) {
                    return { state, text: "The recording is already safely outside the station." };
                }

                const code = args.join("").replaceAll("-", "").toUpperCase();

                if (!/^[0-9A-F]{12}$/.test(code)) {
                    throw new Error(help.submit);
                }

                if (code !== state.caseFile.code) {
                    return { state, text: "Code rejected. Check your four marks and the shift ledger order.", tone: "error" };
                }

                return {
                    state: { ...state, won: true },
                    text: `TRANSFER COMPLETE\nThe recording is out. You can take your hands off the keys.\n\nFLAG{last-carrier_${code.toLowerCase()}}`,
                    tone: "success",
                };
            }
            case "clear":
            case "cls":
                if (args.length) {
                    throw new Error(help.clear);
                }

                return { state, text: "", clear: true };
            case "restart":
                if (args.length) {
                    throw new Error(help.restart);
                }

                return { state: boot(), text: bootMessage, restart: true };
            default:
                return { state, text: runTool(state, stages[0]) };
        }
    } catch (error) {
        return { state, text: error instanceof Error ? error.message : "Terminal error", tone: "error" };
    }
}

export function complete(state: ShellState, input: string, cursor = input.length) {
    const beforeCursor = input.slice(0, cursor);
    const start = beforeCursor.lastIndexOf("|") + 1;
    const stage = beforeCursor.slice(start).trimStart();
    const token = stage.match(/\S*$/)?.[0] ?? "";
    const quote = token.startsWith("'") || token.startsWith('"') ? token[0] : "";
    const word = token.slice(quote.length);
    const command = stage.split(/\s+/, 1)[0];
    let choices: string[];

    if (!/\s/.test(stage) || command === "help") {
        choices = Object.keys(help);
    } else if (command === "open" || command === "source") {
        choices = [...state.caseFile.bulletins.keys()];
    } else if (command === "hint") {
        choices = Object.keys(getHints(state.caseFile));
    } else if (word === "~") {
        choices = ["~/"];
    } else {
        const slash = word.lastIndexOf("/");
        const prefix = word.slice(0, slash + 1);

        try {
            const directory = resolvePath(state.caseFile.files, state.cwd, prefix || ".");
            const showHidden = word.slice(prefix.length).startsWith(".");
            choices = children(state.caseFile.files, directory)
                .filter(([, entry]) => command !== "cd" || entry.kind === "directory")
                .map(([path, entry]) => `${prefix}${basename(path)}${entry.kind === "directory" ? "/" : ""}`)
                .filter((choice) => showHidden || !choice.slice(prefix.length).startsWith("."));
        } catch {
            return null;
        }
    }

    const matches = choices.filter((choice) => choice.startsWith(word)).sort();

    if (!matches.length) {
        return null;
    }

    const first = matches[0];
    const last = matches[matches.length - 1];
    let sharedLength = 0;

    while (sharedLength < first.length && first[sharedLength] === last[sharedLength]) {
        sharedLength++;
    }

    if (matches.length > 1 && sharedLength <= word.length) {
        return { input, cursor, matches };
    }

    const beforeToken = beforeCursor.slice(0, cursor - token.length);
    const afterToken = input.slice(cursor).replace(/^[^\s|]*/, "");
    const value = first.slice(0, sharedLength);
    const completeWord = matches.length === 1 && !value.endsWith("/");
    const space = completeWord && !/^\s/.test(afterToken) ? " " : "";
    const replacement = beforeToken + quote + value + (completeWord ? quote : "") + space;

    return { input: replacement + afterToken, cursor: replacement.length, matches: [] };
}
