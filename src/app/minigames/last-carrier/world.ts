export const home = "/home/operator";

export type FileEntry =
    | { kind: "directory" }
    | { kind: "file"; text: string };

export type Bulletin = {
    body: string;
    source: string;
};

export type CaseFile = {
    docket: string;
    files: ReadonlyMap<string, FileEntry>;
    bulletins: ReadonlyMap<string, Bulletin>;
    frequency: string;
    wire: string;
    code: string;
};

const fragmentNames = ["COPPER", "GLASS", "TIDE", "WIRE"] as const;

const ledgerClues = {
    COPPER: "The metal that turns green with age.",
    GLASS: "The pane that gives you back your face.",
    TIDE: "The sea that rises and falls.",
    WIRE: "The line you can cut and splice.",
};

const relays = ["causeway", "lantern", "switchyard"];
const basins = ["north-lock", "east-weir", "sluice-four"];
const lampNames = ["INTAKE", "COIL", "RETURN", "DIAL", "BYPASS", "SHORE"];
const presets = ["BELL", "NEEDLE", "KEY"];

function randomIndex(length: number) {
    const [sample] = crypto.getRandomValues(new Uint32Array(1));
    return sample % length;
}

function hex(length: number) {
    const bytes = crypto.getRandomValues(new Uint8Array(Math.ceil(length / 2)));

    return Array.from(bytes, (byte) => (
        byte.toString(16).padStart(2, "0")
    )).join("").slice(0, length).toUpperCase();
}

function shuffle<T>(values: readonly T[]) {
    const result = [...values];

    for (let index = result.length - 1; index > 0; index--) {
        const swap = randomIndex(index + 1);
        [result[index], result[swap]] = [result[swap], result[index]];
    }

    return result;
}

function createFileSystem(contents: Record<string, string>) {
    const entries = new Map<string, FileEntry>([["/", { kind: "directory" }]]);

    for (const [path, text] of Object.entries(contents)) {
        const parts = path.split("/").slice(1);

        for (let end = 1; end < parts.length; end++) {
            const directory = "/" + parts.slice(0, end).join("/");
            entries.set(directory, { kind: "directory" });
        }

        entries.set(path, { kind: "file", text: text + "\n" });
    }

    return entries;
}

export function createCase(): CaseFile {
    const docket = hex(6);
    const oldDocket = docket === "0042FE" ? "0042FF" : "0042FE";
    const [relay, cancelled, test] = shuffle(relays);
    const archive = `/srv/relay/spool-${hex(4).toLowerCase()}/intake.txt`;
    const basin = basins[randomIndex(basins.length)];
    const cargo = `/mnt/tide/${basin}/records/.hold-${hex(4).toLowerCase()}`;

    const uniqueFragments = new Set<string>();

    // Keep the stale log marks and high-water cargo distinct from all four clues.
    while (uniqueFragments.size < fragmentNames.length + 3) {
        uniqueFragments.add(hex(3));
    }

    const [copper, glass, tide, wire, oldMark, droppedMark, highWaterMark] = uniqueFragments;
    const fragments = { COPPER: copper, GLASS: glass, TIDE: tide, WIRE: wire };
    const order = shuffle(fragmentNames);
    const code = order.map((name) => fragments[name]).join("");
    const litLamps = 2 + randomIndex(4);
    const brokenSeals = 1 + randomIndex(4);
    const channels = shuffle([2, 5, 7, 9]).slice(0, presets.length);
    const needleChannel = channels[presets.indexOf("NEEDLE")];
    const frequency = `${litLamps}${needleChannel}${brokenSeals}`;
    const lampReadings = shuffle(lampNames.map((name, index) => (
        `${name.padEnd(7)} ${index < litLamps ? "ON" : "OFF"}`
    ))).join("\n");
    const sealReadings = shuffle(["A", "B", "C", "D", "E"].map((name, index) => (
        `${name}  ${index < brokenSeals ? "BROKEN" : "INTACT"}`
    ))).join("\n");
    const presetReadings = presets.map((name, index) => (
        `${name.padEnd(7)} ${channels[index]}`
    )).join("\n");

    const files = createFileSystem({
        [`${home}/INBOX`]: [
            "FROM: Night dispatch",
            `SUBJECT: Unfinished transfer / ${docket}`,
            "",
            "The tower signed off at 02:14. Its microphone stayed open.",
            "Someone on the other end was waiting for us to go quiet.",
            "",
            "The last transmission survived. Recover the twelve-character code",
            "and submit it here so the recording can leave the station.",
            "I left the handoff in this directory, hidden from a normal listing.",
        ].join("\n"),
        [`${home}/.handoff`]: [
            "02:16 / I can't stay on the line.",
            "",
            "The pager kept a copy of the relay changes in /var/log/relay.log.",
            "Find the relay dispatch CONFIRMED for this docket. A later test can",
            "look like a real carrier if you only read the last line.",
            "",
            "The bulletins are cached here. Run open index for the directory.",
            "The desk scrubbed the visible links. They missed the page source.",
        ].join("\n"),
        "/var/log/relay.log": [
            `01:48 CONFIRMED relay=${cancelled} docket=${oldDocket}`,
            `02:03 CANCELLED relay=${cancelled} docket=${docket}`,
            `02:14 CONFIRMED relay=${relay} docket=${docket}`,
            `02:16 TEST      relay=${test} docket=${docket}`,
        ].join("\n"),
        [archive]: [
            `RECOVERY INTAKE / ${docket}`,
            "",
            "Four three-character marks survived in different records. Collect",
            "all four. The shift ledger determines which mark comes first.",
            "",
            "COPPER / The coil log is in /var/log/coil.log. A keeper leaves",
            "         the word KEEP. Match the docket before copying the mark.",
            "",
            "GLASS  / I give back your face and never keep it. Find my bulletin",
            "         in the index. What they painted over is in the source.",
            "",
            "TIDE   / I come and go but leave my cargo below the waterline.",
            "         Find a hidden .hold-* manifest under /mnt/tide. The",
            "         marker at low water was the only one the crew kept.",
            "",
            "WIRE   / The service bulletin gives the receiver calibration.",
            "         Set the three-digit frequency with tune to hear the mark.",
            "",
            "ORDER  / Read /etc/relay/shift.ledger before you submit the code.",
        ].join("\n"),
        "/var/log/coil.log": [
            "01:29 WARN coil running cold",
            `01:48 KEEP docket=${oldDocket} mark=${oldMark}`,
            `02:04 DROP docket=${docket} mark=${droppedMark}`,
            "02:10 INFO relay switched to battery",
            `02:14 KEEP docket=${docket} mark=${copper}`,
            "02:15 WARN return line still drawing current",
        ].join("\n"),
        "/srv/bulletins/.mirror-proof": btoa(`GLASS=${glass}\n`),
        [cargo]: [
            `CARGO HOLD / ${docket}`,
            "",
            `HIGH  ${highWaterMark}  Returned to the boat`,
            `LOW   ${tide}  Held at the gauge`,
        ].join("\n"),
        "/mnt/tide/README": "The gauges write their manifests below the basin directories.",
        "/etc/relay/receiver.conf": [
            `# Receiver check / ${docket}`,
            "",
            "[lamps]",
            lampReadings,
            "",
            "[presets]",
            presetReadings,
            "",
            "[seals]",
            sealReadings,
        ].join("\n"),
        "/etc/relay/shift.ledger": [
            `RECOVERY ORDER / ${docket}`,
            "",
            ...order.map((name, index) => `${index + 1}. ${ledgerClues[name]}`),
            "",
            "Join the four marks in that order. Submit all twelve hex characters.",
        ].join("\n"),
    });

    const bulletins = new Map<string, Bulletin>([
        ["index", {
            body: [
                "RELAY BULLETIN DIRECTORY",
                "",
                "causeway    Western relay",
                "lantern     Watch station",
                "switchyard  Freight junction",
                "mirror      Unclaimed reflections",
                "service     Receiver maintenance",
                "",
                "Use open <bulletin> to read a page.",
            ].join("\n"),
            source: "<title>Relay bulletin directory</title>\n<!-- Cached mirror / index last updated 02:16 -->",
        }],
        ["mirror", {
            body: "MIRROR CABINET\n\nA clean pane looks empty from this side.\nThey painted over the proof after the call.",
            source: [
                "<title>Mirror cabinet</title>",
                "<p>They painted over the proof after the call.</p>",
                "<!-- glass proof: /srv/bulletins/.mirror-proof -->",
                "<!-- encoding: base64 -->",
            ].join("\n"),
        }],
        ["service", {
            body: [
                "RECEIVER MAINTENANCE / TUNING ORDER",
                "",
                "Compare these instructions with /etc/relay/receiver.conf.",
                "",
                "1. Count the lamps that are ON.",
                "2. Use the number of the preset named for the thing with an eye",
                "   that draws thread but cannot see.",
                "3. Count the seals that are BROKEN.",
                "",
                "Enter tune followed by those three digits, with no spaces between them.",
            ].join("\n"),
            source: "<title>Receiver maintenance</title>\n<!-- See /etc/relay/receiver.conf for the current rack readings. -->",
        }],
    ]);

    for (const name of relays) {
        const confirmed = name === relay;
        const title = `${name.toUpperCase()} RELAY`;

        bulletins.set(name, {
            body: confirmed
                ? `${title}\n\nNight dispatch signed the transfer. The archive link was removed at shift change.`
                : `${title}\n\nLocal cache only. No confirmed transfer for this docket.`,
            source: confirmed
                ? `<title>${title}</title>\n<!-- docket: ${docket} -->\n<!-- recovery intake: ${archive} -->`
                : `<title>${title}</title>\n<!-- No recovery intake on this relay. -->`,
        });
    }

    return { docket, files, bulletins, frequency, wire, code };
}
