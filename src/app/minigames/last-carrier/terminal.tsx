"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { boot, bootMessage, complete, runCommand } from "./shell";
import type { ShellState } from "./shell";
import { home } from "./world";
import styles from "./terminal.module.css";

type LogEntry = {
    id: number;
    prompt?: string;
    command?: string;
    text: string;
    tone?: "error" | "success";
};

function promptFor(cwd: string) {
    if (cwd === home || cwd.startsWith(home + "/")) {
        return `operator@relay:~${cwd.slice(home.length)}$`;
    }

    return `operator@relay:${cwd}$`;
}

export default function CarrierTerminal() {
    const [shell, setShell] = useState<ShellState | null>(null);
    const [input, setInput] = useState("");
    const [entries, setEntries] = useState<LogEntry[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    const submitRef = useRef<HTMLButtonElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);
    const initialized = useRef(false);
    const nextId = useRef(1);
    const history = useRef<string[]>([]);
    const historyIndex = useRef<number | null>(null);
    const draft = useRef("");
    const lastCompletion = useRef("");
    const completionCursor = useRef<number | null>(null);

    const ready = shell !== null;
    const prompt = promptFor(shell?.cwd ?? home);

    useEffect(() => {
        if (!initialized.current) {
            initialized.current = true;
            setShell(boot());
            setEntries([{ id: 0, text: bootMessage }]);
        }
    }, []);

    useEffect(() => {
        if (ready && window.matchMedia("(pointer: fine)").matches && document.activeElement === document.body) {
            inputRef.current?.focus({ preventScroll: true });
        }
    }, [ready]);

    useEffect(() => {
        const screen = screenRef.current;

        if (screen) {
            screen.scrollTop = screen.scrollHeight;
        }
    }, [entries]);

    useLayoutEffect(() => {
        const cursor = completionCursor.current;

        if (cursor !== null) {
            inputRef.current?.setSelectionRange(cursor, cursor);
            completionCursor.current = null;
        }
    }, [input]);

    function append(entry: Omit<LogEntry, "id">) {
        const id = nextId.current++;
        setEntries((previous) => [...previous.slice(-149), { ...entry, id }]);
    }

    function execute(rawInput: string) {
        const command = rawInput.trim();

        if (!shell || !command) {
            return;
        }

        const result = runCommand(shell, command);
        setShell(result.state);
        historyIndex.current = null;
        lastCompletion.current = "";

        if (result.restart) {
            history.current = [];
            setEntries([{ id: nextId.current++, text: result.text }]);
            setInput("");
            return;
        }

        if (history.current.at(-1) !== command) {
            history.current = [...history.current.slice(-99), command];
        }

        if (result.clear) {
            setEntries([]);
        } else {
            append({ command, prompt, text: result.text, tone: result.tone });
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        execute(input);
        setInput("");
    }

    function handleKey(event: KeyboardEvent<HTMLInputElement>) {
        if (!shell || event.nativeEvent.isComposing) {
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            submitRef.current?.focus();
            return;
        }

        if (event.key === "Tab" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
            event.preventDefault();
            const cursor = event.currentTarget.selectionStart ?? input.length;
            const completion = complete(shell, input, cursor);

            if (!completion) {
                return;
            }

            if (completion.input !== input) {
                completionCursor.current = completion.cursor;
                lastCompletion.current = "";
                setInput(completion.input);
                return;
            }

            const completionKey = `${cursor}:${input}`;

            if (completion.matches.length && lastCompletion.current !== completionKey) {
                lastCompletion.current = completionKey;
                append({ prompt, command: input, text: completion.matches.join("  ") });
            }

            return;
        }

        const commands = history.current;

        if (event.key === "ArrowUp" && commands.length) {
            event.preventDefault();

            if (historyIndex.current === null) {
                draft.current = input;
            }

            const index = Math.max(0, (historyIndex.current ?? commands.length) - 1);
            historyIndex.current = index;
            setInput(commands[index]);
        } else if (event.key === "ArrowDown" && historyIndex.current !== null) {
            event.preventDefault();
            const index = historyIndex.current + 1;
            historyIndex.current = index < commands.length ? index : null;
            setInput(commands[index] ?? draft.current);
        }
    }

    return (
        <main className={styles.game}>
            <section className={styles.terminal} aria-labelledby="carrier-title">
                <header className={styles.titlebar}>
                    <h1 id="carrier-title">Last Carrier</h1>
                    <div className={styles.tools}>
                        <button type="button" disabled={!ready} onClick={() => execute("help")}>Help</button>
                        <button type="button" disabled={!ready} onClick={() => execute("hint")}>Hint</button>
                    </div>
                </header>

                <div className={styles.screen} ref={screenRef}>
                    <div role="log" tabIndex={0} aria-label="Terminal output">
                        {!ready && <p>Mounting local archive…</p>}
                        {entries.map((entry) => (
                            <div key={entry.id} className={styles.entry}>
                                {entry.prompt && (
                                    <p><span className={styles.prompt}>{entry.prompt}</span>{" "}{entry.command}</p>
                                )}
                                {entry.text && (
                                    <pre className={entry.tone ? styles[entry.tone] : undefined}>{entry.text}</pre>
                                )}
                            </div>
                        ))}
                    </div>

                    <form className={styles.commandLine} onSubmit={submit}>
                        <label className="sr-only" htmlFor="carrier-command">Terminal command</label>
                        <span className={styles.prompt} aria-hidden="true">{prompt}</span>
                        <input
                            id="carrier-command"
                            ref={inputRef}
                            type="text"
                            aria-describedby="carrier-keys"
                            value={input}
                            disabled={!ready}
                            onChange={(event) => {
                                lastCompletion.current = "";
                                setInput(event.target.value);
                            }}
                            onKeyDown={handleKey}
                            autoComplete="off"
                            autoCapitalize="none"
                            enterKeyHint="go"
                            spellCheck={false}
                            maxLength={512}
                        />
                        <button ref={submitRef} className={styles.submit} type="submit" disabled={!ready}>Run</button>
                    </form>
                </div>

                <footer className={styles.statusbar}>
                    <span id="carrier-keys">Tab completes · ↑/↓ history · Esc leaves prompt</span>
                    {shell && (
                        <span role="status">
                            {shell.won ? "Flag captured" : `Docket ${shell.caseFile.docket}`}
                        </span>
                    )}
                </footer>
            </section>
        </main>
    );
}
