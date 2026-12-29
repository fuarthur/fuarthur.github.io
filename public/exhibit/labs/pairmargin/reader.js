import { currentNotes, isParagraph, maxLength } from "./model.js";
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
        errorText.textContent = "This notebook was reset in another tab. Copy your draft before closing it.";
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
        note.setAttribute("aria-label", split ? "Note with competing versions" : `${first.author}’s note`);
        note.dataset.note = first.note;
        note.tabIndex = -1;
        if (split) {
            note.className = "split";
            note.append(make("strong", `${heads.length} versions to review`));
        }
        else {
            note.dataset.author = first.author;
        }
        for (const version of heads) {
            const card = make("div", "", "version");
            card.append(attribution(version), make("p", version.text));
            note.append(card);
        }
        const actions = make("div", "", "note-actions");
        const edit = make("button", split ? "Resolve" : "Edit");
        edit.onclick = () => editNote(first.paragraph, heads);
        actions.append(edit);
        const earlier = history.filter(v => v.note === first.note && !heads.includes(v));
        if (earlier.length) {
            const archive = make("details");
            archive.append(make("summary", `History (${earlier.length})`));
            for (const version of earlier.reverse()) {
                const by = attribution(version);
                const kind = !version.parents.length ? "Original" : version.parents.length > 1 ? "Merged" : "Edit";
                by.append(make("span", kind, "kind"));
                archive.append(by, make("p", version.text));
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
        count.textContent = `${notes.size} ${notes.size === 1 ? "note" : "notes"}`;
        if (conflicts.length)
            count.textContent += ` · ${conflicts.length} to resolve`;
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
            const add = make("button", "Add note", "add");
            add.setAttribute("aria-label", "Add note");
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
        element("#edit-title").textContent = split ? "Resolve versions" : parent ? "Edit note" : "Add note";
        const section = sections.item(paragraph - 1);
        element(".source").textContent = `${author} · Paragraph ${paragraph} · ${section.querySelector("h2")?.textContent}`;
        const choices = element("#versions");
        choices.replaceChildren();
        if (split) {
            choices.append(make("p", "Pick one version or write a combined note. All versions stay in history."));
            const combined = heads.map(version => version.text).join("\n\n");
            if (combined.length <= maxLength) {
                const both = make("button", heads.length === 2 ? "Combine both" : "Combine all");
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
                choices.append(make("p", "These versions together exceed 800 characters. Write a shorter note below."));
            }
            const authors = new Set(heads.map(v => v.author));
            for (const [index, version] of heads.entries()) {
                const label = authors.size === heads.length ? `Use ${version.author}’s text` : `Use version ${index + 1}`;
                const keep = make("button", label);
                keep.type = "button";
                keep.onclick = () => {
                    if (invalidated || draft.readOnly)
                        return;
                    draft.value = version.text;
                    updateDraft();
                    draft.focus();
                };
                const row = make("div");
                row.append(attribution(version), make("p", version.text), keep);
                choices.append(row);
            }
        }
        draft.value = split ? "" : parent?.text ?? "";
        element("#draft-label").textContent = split ? "Final note" : "Your note";
        save.textContent = split ? "Save resolution" : "Save note";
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
            errorText.textContent = "Cannot save in this browser. Copy your text and check site storage.";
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
