import { t, zh } from "../locale.js";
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
const intro = {
    title: element("#prompt").textContent,
    hint: element("#hint").textContent,
    button: next.textContent
};
const otherTab = element("#other-tab");
const notice = element("#notice");
const switches = ["Mira", "Sol"].map(name => ({
    name, button: element(`.readers [data-author="${name}"]`)
}));
function readerLink(reader) {
    const params = new URLSearchParams(location.search);
    params.set("reader", reader);
    return "?" + params;
}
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
        element(".locality").textContent = t("This tab only", "仅限此标签页");
        element("#temporary").hidden = false;
        element("#scope-help").textContent = t(
            "Both readers share this tab until you reload or close it.",
            "两位读者都在本标签页内操作，刷新或关闭后修改会丢失。"
        );
        element("#warning").textContent = t(
            "This replaces the edits in this tab with the two original sample notes.",
            "这会清除本标签页中的修改，恢复最初的两条示例笔记。"
        );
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
        refresh().catch(() => showError(t(
            "Cannot read your latest edits. Check site storage and reload.",
            "无法读取最新修改。请检查浏览器的存储权限，再刷新页面。"
        )));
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
                ? t("This notebook was reset in another tab. Check the new copies before trying again.", "笔记本已在另一个标签页中重置。请核对新副本后再试。")
                : t("Could not update the notebook. Check site storage and try again.", "笔记本更新失败。请检查浏览器的存储权限后重试。"));
            return false;
        }
    }
    function choose(name) {
        reader = name;
        history.replaceState(null, "", readerLink(reader));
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
            const hint = t(
                "Bring the copies together. If both readers edited the same note, you’ll see both versions.",
                "恢复同步后，如果两位读者改了同一条笔记，你就能看到两个版本。"
            );
            setLesson("apart", t("Your copies have changes", "两份笔记有改动"), hint,
                t("Compare edits", "对比修改"), () => run({ type: "resume" }));
            return;
        }
        const label = miraOnly.length || solOnly.length
            ? t(`Now edit the same note as ${target}, then resume sync to see both versions.`, `再以 ${target} 的身份修改同一条笔记，然后恢复同步，就能看到两个版本。`)
            : t("Edit a note as one reader. Switch to the other reader and change that same note.", "先用一位读者的身份修改笔记，再切换到另一位读者，修改同一条笔记。");
        setLesson("apart", t("Sync is paused", "同步已暂停"), label, t(`Edit as ${target}`, `以 ${target} 的身份编辑`), () => {
            choose(target);
            view.editNote(current.paragraph, heads);
        });
    }
    function guideConnected(notes) {
        const conflict = [...notes.values()].find(versions => versions.length > 1);
        if (conflict?.[0]) {
            const { paragraph } = conflict[0];
            const title = new Set(conflict.map(v => v.author)).size > 1
                ? t("Two readers edited the same note", "两位读者改了同一条笔记")
                : t("One note has competing edits", "同一条笔记有不同版本");
            const hint = t(
                "Review the versions, then choose one or combine them. You can still read both in History.",
                "对比后，可以选一个版本，也可以合并。历史记录会保留两份原稿。"
            );
            setLesson("apart", title, hint, t("Review versions", "对比版本"), () => view.editNote(paragraph, conflict));
            return;
        }
        const history = state.copies[reader];
        const merged = history.find(v => v.parents.length > 1);
        const sampleEdit = history.find(v => v.note === moonNotes[0]?.id && v.id !== v.note);
        const edited = merged ?? sampleEdit;
        if (edited) {
            const { note } = edited;
            const title = merged ? t("One note again", "笔记已合并") : t("Your edit is in both copies", "修改已同步");
            const hint = t(
                "Open the note’s history to read earlier versions. Pause sync to try another edit together.",
                "在历史记录中可以查看旧版本。想再试一次，可以暂停同步，分别编辑。"
            );
            setLesson("joined", title, hint, t("Show history", "查看历史记录"), () => showHistory(note));
            return;
        }
        setLesson("open", intro.title, intro.hint, intro.button, async () => {
            const drafts = zh ? {
                Mira: "我伸直手臂举着网球，慢慢转身。",
                Sol: "我们把灯固定好，每转一点，就画下球上被照亮的部分。"
            } : undefined;
            if (!await run({ type: "example", drafts }))
                return;
            const split = [...currentNotes(state.copies[reader]).values()].find(versions => versions.length > 1);
            if (split?.[0])
                view.editNote(split[0].paragraph, split);
        });
    }
    function paint() {
        const notes = view.render(state.copies[reader]);
        const partner = reader === "Mira" ? "Sol" : "Mira";
        otherTab.textContent = t(`Open ${partner} in a new tab`, `在新标签页中扮演 ${partner}`);
        otherTab.href = readerLink(partner);
        for (const { name, button } of switches)
            button.setAttribute("aria-pressed", String(name === reader));
        sync.textContent = state.paused ? t("Resume sync", "恢复同步") : t("Pause sync", "暂停同步");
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
start()
    .catch(() => showError(t(
        "Cannot open this notebook. Check site storage and reload. Your saved notes were left untouched.",
        "无法打开笔记本。请检查浏览器的存储权限，再刷新页面。已保存的笔记没有改动。"
    )))
    .finally(() => {
        document.querySelector("main").dataset.demoReady = "";
    });
