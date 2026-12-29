import { currentNotes, moonNotes } from "./model.js";
import { loadNotebook, transition, StaleNotebook } from "./notebook.js";
import { attachNotebook, element } from "./reader.js";
import { openSlot } from "./store.js";
const scope = "pairmargin:demo:" + new URL("./", location.href).pathname;
const help = element("#help");
const confirmReset = element("#confirm");
const reset = element("#reset");
const next = element("#next");
const sync = element("#switch-sync");
const otherTab = element("#other-tab");
const notice = element("#notice");
const switches = ["Mira", "Sol"].map(name => ({
    name, button: element(`.readers [data-author="${name}"]`)
}));
function showError(message) {
    notice.textContent = message;
    notice.hidden = false;
}
function setLesson(stage, title, hint, button, action) {
    element("#lesson").dataset.stage = stage;
    element("#prompt").textContent = title;
    element("#hint").textContent = hint;
    next.textContent = button;
    next.onclick = action;
}
function showHistory(id) {
    const archive = element(`article[data-note="${id}"] details`);
    archive.open = true;
    archive.querySelector("summary")?.focus();
    archive.scrollIntoView({ block: "center" });
}
async function storage() {
    try {
        if ("indexedDB" in window) {
            const commit = await openSlot(scope, "moon", loadNotebook);
            return { commit, initial: await commit(current => current), temporary: false };
        }
    }
    catch (error) {
        if (!(error instanceof DOMException))
            throw error;
    }
    let memory = loadNotebook(undefined);
    const commit = async (update) => {
        memory = update(memory);
        return memory;
    };
    return { commit, initial: memory, temporary: true };
}
async function start() {
    const { commit, initial, temporary } = await storage();
    const channel = !temporary && "BroadcastChannel" in window ? new BroadcastChannel(scope) : undefined;
    let reader = new URLSearchParams(location.search).get("reader") === "Sol" ? "Sol" : "Mira";
    let state = initial;
    const view = attachNotebook(() => reader, version => change({ type: "save", version }));
    if (temporary) {
        element(".locality").textContent = "This tab only";
        element("#temporary").hidden = false;
        element("#scope-help").textContent = "Both readers share this tab until you reload or close it.";
        element("#warning").textContent = "This replaces the edits in this tab with the two original sample notes.";
        otherTab.hidden = true;
    }
    async function refresh() {
        const current = await commit(stored => stored);
        if (state.generation !== current.generation) {
            view.expireDraft();
            confirmReset.close();
        }
        state = current;
        paint();
    }
    function reloadFromStorage() {
        refresh().catch(() => showError("Cannot read your latest edits. Check site storage and reload."));
    }
    async function change(action) {
        const generation = state.generation;
        try {
            state = await commit(current => transition(current, generation, action));
            notice.hidden = true;
            paint();
            channel?.postMessage("changed");
        }
        catch (error) {
            if (error instanceof StaleNotebook)
                await refresh();
            throw error;
        }
    }
    async function run(action) {
        try {
            await change(action);
            return true;
        }
        catch (error) {
            showError(error instanceof StaleNotebook
                ? "This notebook was reset in another tab. Check the new copies before trying again."
                : "Could not update the notebook. Check site storage and try again.");
            return false;
        }
    }
    function choose(name) {
        reader = name;
        history.replaceState(null, "", "?reader=" + reader);
        paint();
    }
    function guideOffline() {
        const { Mira, Sol } = state.copies;
        const difference = (a, b) => {
            const known = new Set(b.map(v => v.id));
            return a.filter(v => !known.has(v.id));
        };
        const miraOnly = difference(Mira, Sol);
        const solOnly = difference(Sol, Mira);
        const target = miraOnly.length ? "Sol" : solOnly.length ? "Mira" : reader;
        const original = miraOnly.at(-1) ?? solOnly.at(-1) ?? moonNotes[0];
        const heads = original && currentNotes(state.copies[target]).get(original.note);
        const current = heads?.[0];
        if ((miraOnly.length && solOnly.length) || !current || !heads) {
            setLesson("apart", "Your copies have changes", "Bring the copies together. If both readers edited the same note, you’ll see both versions.", "Compare edits", () => run({ type: "resume" }));
            return;
        }
        const label = miraOnly.length || solOnly.length
            ? `Now edit the same note as ${target}, then resume sync to see both versions.`
            : "Edit a note as one reader. Switch to the other reader and change that same note.";
        setLesson("apart", "Sync is paused", label, `Edit as ${target}`, () => {
            choose(target);
            view.editNote(current.paragraph, heads);
        });
    }
    function guideConnected(notes) {
        const conflict = [...notes.values()].find(versions => versions.length > 1);
        if (conflict?.[0]) {
            const { paragraph } = conflict[0];
            const title = new Set(conflict.map(v => v.author)).size > 1 ? "Two readers edited the same note" : "One note has competing edits";
            setLesson("apart", title, "Review the versions, then choose one or combine them. You can still read both in History.", "Review versions", () => view.editNote(paragraph, conflict));
            return;
        }
        const history = state.copies[reader];
        const merged = history.find(v => v.parents.length > 1);
        const sampleEdit = history.find(v => v.note === moonNotes[0]?.id && v.id !== v.note);
        const edited = merged ?? sampleEdit;
        if (edited) {
            const { note } = edited;
            setLesson("joined", merged ? "One note again" : "Your edit is in both copies", "Open the note’s history to read earlier versions. Pause sync to try another edit together.", "Show history", () => showHistory(note));
            return;
        }
        setLesson("open", "One note, two readers", "Replay two offline edits in this browser, then merge Mira’s and Sol’s ideas.", "Try a conflict", async () => {
            if (!await run({ type: "example" }))
                return;
            const split = [...currentNotes(state.copies[reader]).values()].find(versions => versions.length > 1);
            if (split?.[0])
                view.editNote(split[0].paragraph, split);
        });
    }
    function paint() {
        const notes = view.render(state.copies[reader]);
        const partner = reader === "Mira" ? "Sol" : "Mira";
        otherTab.textContent = `Open ${partner} in a new tab`;
        otherTab.href = "?reader=" + partner;
        for (const { name, button } of switches)
            button.setAttribute("aria-pressed", String(name === reader));
        sync.textContent = state.paused ? "Resume sync" : "Pause sync";
        sync.classList.toggle("paused", state.paused);
        if (state.paused)
            guideOffline();
        else
            guideConnected(notes);
    }
    for (const { name, button } of switches) {
        button.onclick = () => choose(name);
        button.disabled = false;
    }
    sync.onclick = () => run({ type: state.paused ? "resume" : "pause" });
    reset.onclick = () => confirmReset.showModal();
    element("#keep").onclick = () => confirmReset.close();
    element("#restore").onclick = async () => {
        confirmReset.close();
        if (await run({ type: "reset" })) {
            choose("Mira");
            next.focus();
        }
    };
    element("#guide").onclick = () => help.showModal();
    reset.disabled = sync.disabled = next.disabled = false;
    if (channel)
        channel.onmessage = reloadFromStorage;
    if (!temporary) {
        window.addEventListener("focus", reloadFromStorage);
        window.addEventListener("pageshow", reloadFromStorage);
    }
    paint();
}
start().catch(() => showError("Cannot open this notebook. Check site storage and reload. Your saved notes were left untouched."));
