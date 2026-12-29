import { t, zh } from "../locale.js";
import { currentNotes, isParagraph, maxLength, moonNotes } from "./model.js";
const sampleNotes = [
    "用一盏灯和一个网球来模拟月相怎么样？灯就代表太阳。",
    "一个周期的四分之一大约是一周。下周二我们可以再看看月亮。"
];
function noteText(version) {
    if (!zh) return version.text;
    const sample = moonNotes.findIndex(note => note.id === version.id && note.text === version.text);
    return sampleNotes[sample] ?? version.text;
}
export function element(selector) {
    const item = document.querySelector(selector);
    if (!item)
        throw new Error(`Missing page element ${selector}`);
    return item;
}
function make(tag, text = "", className = "") {
    const item = document.createElement(tag);
    item.textContent = text;
    item.className = className;
    return item;
}
export function attachNotebook(reader, onSave) {
    const editor = element("#editor");
    const draft = element("#draft");
    const save = element("#save");
    const errorText = element("#edit-error");
    const changed = element("#changed");
    let editing;
    let invalidated = false;
    function expireDraft() {
        if (!editor.open)
            return;
        invalidated = true;
        changed.hidden = true;
        for (const button of editor.querySelectorAll("#versions button"))
            button.disabled = true;
        errorText.textContent = t(
            "This notebook was reset in another tab. Copy your draft before closing it.",
            "笔记本已在另一个标签页中重置。关闭前请先复制草稿。"
        );
        errorText.hidden = false;
        updateDraft();
    }
    function attribution(version) {
        const name = make("strong", version.author, "by");
        name.dataset.author = version.author;
        return name;
    }
    function renderNote(heads, history) {
        const note = make("article");
        const first = heads[0];
        if (!first)
            return note;
        const split = heads.length > 1;
        note.setAttribute("aria-label", split
            ? t("Note with competing versions", "有多个版本的笔记")
            : t(`${first.author}’s note`, `${first.author} 的笔记`));
        note.dataset.note = first.note;
        note.tabIndex = -1;
        if (split) {
            note.className = "split";
            note.append(make("strong", t(`${heads.length} versions to review`, `有 ${heads.length} 个版本待确认`)));
        }
        else {
            note.dataset.author = first.author;
        }
        for (const version of heads) {
            const card = make("div", "", "version");
            card.append(attribution(version), make("p", noteText(version)));
            note.append(card);
        }
        const actions = make("div", "", "note-actions");
        const edit = make("button", split ? t("Resolve", "处理冲突") : t("Edit", "编辑"));
        edit.onclick = () => editNote(first.paragraph, heads);
        actions.append(edit);
        const earlier = history.filter(v => v.note === first.note && !heads.includes(v));
        if (earlier.length) {
            const archive = make("details");
            archive.append(make("summary", t(`History (${earlier.length})`, `历史记录（${earlier.length}）`)));
            for (const version of earlier.reverse()) {
                const by = attribution(version);
                const kind = !version.parents.length ? t("Original", "原稿")
                    : version.parents.length > 1 ? t("Merged", "已合并") : t("Edit", "编辑");
                by.append(make("span", kind, "kind"));
                archive.append(by, make("p", noteText(version)));
            }
            actions.append(archive);
        }
        note.append(actions);
        return note;
    }
    const sections = document.querySelectorAll("#passage section");
    function render(history) {
        const notes = currentNotes(history);
        const heads = editing?.heads;
        const original = heads?.[0];
        if (editor.open && !invalidated && !draft.readOnly && heads && original) {
            const latest = notes.get(original.note);
            changed.hidden = latest?.length === heads.length && latest.every((v, i) => v.id === heads[i]?.id);
        }
        const count = element("#count");
        const conflicts = [...notes.values()].filter(heads => heads.length > 1);
        count.textContent = t(`${notes.size} ${notes.size === 1 ? "note" : "notes"}`, `${notes.size} 条笔记`);
        if (conflicts.length)
            count.textContent += t(` · ${conflicts.length} to resolve`, ` · ${conflicts.length} 条待处理`);
        count.href = conflicts.length ? "#unresolved" : "#passage";
        sections.forEach((section, index) => {
            const paragraph = index + 1;
            if (!isParagraph(paragraph))
                throw new Error("Unexpected passage.");
            const aside = section.querySelector("aside");
            if (!aside)
                throw new Error("Missing margin.");
            const versions = history.filter(r => r.paragraph === paragraph);
            const key = versions.map(r => r.id).join(",");
            if (aside.dataset.versions === key)
                return;
            aside.dataset.versions = key;
            aside.replaceChildren();
            section.classList.toggle("annotated", versions.length > 0);
            for (const heads of notes.values()) {
                if (heads[0]?.paragraph !== paragraph)
                    continue;
                aside.append(renderNote(heads, versions));
            }
            const add = make("button", t("Add note", "添加笔记"), "add");
            add.setAttribute("aria-label", add.textContent);
            add.onclick = () => editNote(paragraph, []);
            aside.append(add);
        });
        document.querySelector("#unresolved")?.removeAttribute("id");
        const firstSplit = document.querySelector("article.split");
        if (firstSplit)
            firstSplit.id = "unresolved";
        return notes;
    }
    function updateDraft() {
        element("#remaining").textContent = `${draft.value.length} / ${maxLength}`;
        save.disabled = invalidated || !draft.value.trim();
    }
    draft.maxLength = maxLength;
    draft.oninput = updateDraft;
    element("#cancel").onclick = () => editor.close();
    function editNote(paragraph, heads) {
        const split = heads.length > 1;
        const parent = heads[0];
        const author = reader();
        editing = { paragraph, heads, author };
        invalidated = false;
        changed.hidden = true;
        element("#edit-title").textContent = split ? t("Resolve versions", "处理版本冲突")
            : parent ? t("Edit note", "编辑笔记") : t("Add note", "添加笔记");
        const section = sections.item(paragraph - 1);
        const paragraphLabel = t(`Paragraph ${paragraph}`, `第 ${paragraph} 段`);
        element(".source").textContent = `${author} · ${paragraphLabel} · ${section.querySelector("h2")?.textContent}`;
        const choices = element("#versions");
        choices.replaceChildren();
        if (split) {
            choices.append(make("p", t(
                "Pick one version or write a combined note. All versions stay in history.",
                "选择一个版本，或合并成一条笔记。历史记录会保留所有版本。"
            )));
            const combined = heads.map(noteText).join("\n\n");
            if (combined.length <= maxLength) {
                const both = make("button", heads.length === 2 ? t("Combine both", "合并两版") : t("Combine all", "全部合并"));
                both.type = "button";
                both.onclick = () => {
                    if (invalidated || draft.readOnly)
                        return;
                    draft.value = combined;
                    updateDraft();
                    draft.focus();
                };
                choices.append(both);
            }
            else {
                choices.append(make("p", t(
                    "These versions together exceed 800 characters. Write a shorter note below.",
                    "合并后会超过 800 个字符，请在下方精简内容。"
                )));
            }
            const authors = new Set(heads.map(v => v.author));
            for (const [index, version] of heads.entries()) {
                const label = authors.size === heads.length
                    ? t(`Use ${version.author}’s text`, `采用 ${version.author} 的版本`)
                    : t(`Use version ${index + 1}`, `采用第 ${index + 1} 版`);
                const keep = make("button", label);
                keep.type = "button";
                keep.onclick = () => {
                    if (invalidated || draft.readOnly)
                        return;
                    draft.value = noteText(version);
                    updateDraft();
                    draft.focus();
                };
                const row = make("div");
                row.append(attribution(version), make("p", noteText(version)), keep);
                choices.append(row);
            }
        }
        draft.value = parent && !split ? noteText(parent) : "";
        element("#draft-label").textContent = split ? t("Final note", "最终笔记") : t("Your note", "你的笔记");
        save.textContent = split ? t("Save resolution", "保存合并结果") : t("Save note", "保存笔记");
        errorText.hidden = true;
        updateDraft();
        draft.autofocus = !split;
        editor.showModal();
        if (split)
            element("#edit-title").focus();
        else
            draft.focus();
    }
    editor.oncancel = event => {
        if (draft.readOnly)
            event.preventDefault();
    };
    element("#edit-form").onsubmit = async (event) => {
        event.preventDefault();
        if (!editing || invalidated || draft.readOnly || !draft.value.trim())
            return;
        const { paragraph, heads, author } = editing;
        const id = crypto.randomUUID();
        const note = heads[0]?.note ?? id;
        const cancel = element("#cancel");
        save.disabled = true;
        cancel.disabled = true;
        draft.readOnly = true;
        try {
            await onSave({
                id, note, paragraph, author, text: draft.value.trim(),
                parents: heads.map(version => version.id)
            });
            editor.close();
            document.querySelector(`article[data-note="${note}"]`)?.focus();
        }
        catch {
            if (invalidated)
                return;
            errorText.textContent = t(
                "Cannot save in this browser. Copy your text and check site storage.",
                "保存失败。请先复制内容，再检查浏览器的存储权限。"
            );
            errorText.hidden = false;
        }
        finally {
            draft.readOnly = false;
            cancel.disabled = false;
            updateDraft();
        }
    };
    return { render, editNote, expireDraft };
}
