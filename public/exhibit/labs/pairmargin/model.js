export const maxLength = 800;
export class HistoryError extends Error {
}
export function isRoom(value) {
    return /^[a-z0-9-]{1,32}$/.test(value);
}
export function isParagraph(value) {
    return value === 1 || value === 2 || value === 3 || value === 4;
}
function isId(value) {
    return typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);
}
export function parseRevisions(data) {
    if (!Array.isArray(data))
        throw new HistoryError("Expected a list of revisions.");
    return data.map((value) => {
        if (typeof value !== "object" || !value ||
            !("id" in value) || !isId(value.id) ||
            !("note" in value) || !isId(value.note) ||
            !("paragraph" in value) || !isParagraph(value.paragraph) ||
            !("author" in value) || (value.author !== "Mira" && value.author !== "Sol") ||
            !("text" in value) || typeof value.text !== "string" ||
            value.text.trim() === "" || value.text.length > maxLength ||
            !("parents" in value) || !Array.isArray(value.parents) ||
            !value.parents.every(isId) || new Set(value.parents).size !== value.parents.length) {
            throw new HistoryError("Invalid revision.");
        }
        const { id, note, paragraph, author, text, parents } = value;
        return { id, note, paragraph, author, text, parents: [...parents].sort() };
    });
}
export function combine(stored, incoming) {
    const byId = new Map();
    for (const revision of [...stored, ...incoming]) {
        const other = byId.get(revision.id);
        if (other && (other.note !== revision.note || other.paragraph !== revision.paragraph ||
            other.author !== revision.author || other.text !== revision.text ||
            other.parents.length !== revision.parents.length ||
            other.parents.some((id, i) => revision.parents[i] !== id))) {
            throw new HistoryError("The same revision ID has different contents.");
        }
        byId.set(revision.id, revision);
    }
    const dependents = new Map();
    const pending = new Map();
    const ready = [];
    for (const revision of [...byId.values()].sort((a, b) => a.id.localeCompare(b.id))) {
        const { id, note, paragraph, parents } = revision;
        if ((id === note) !== (parents.length === 0))
            throw new HistoryError("Invalid note root.");
        if (!parents.length)
            ready.push(revision);
        pending.set(id, parents.length);
        for (const parent of parents) {
            const previous = byId.get(parent);
            if (!previous || previous.note !== note || previous.paragraph !== paragraph) {
                throw new HistoryError("Missing parent or mismatched note.");
            }
            const children = dependents.get(parent) ?? [];
            children.push(id);
            dependents.set(parent, children);
        }
    }
    for (const { id } of ready) {
        for (const child of dependents.get(id) ?? []) {
            const count = (pending.get(child) ?? 0) - 1;
            pending.set(child, count);
            const next = byId.get(child);
            if (count === 0 && next)
                ready.push(next);
        }
    }
    if (ready.length !== byId.size)
        throw new HistoryError("Revision cycle.");
    return ready;
}
export function currentNotes(history) {
    const superseded = new Set(history.flatMap(version => version.parents));
    const notes = new Map();
    for (const version of history) {
        const heads = notes.get(version.note) ?? [];
        if (!superseded.has(version.id))
            heads.push(version);
        notes.set(version.note, heads);
    }
    return notes;
}
const samples = [
    { id: "c2aa69fd-c32e-4339-bb57-e252a73fcfc1", paragraph: 1, author: "Sol",
        text: "Could we model this with a lamp and a tennis ball? The lamp would be the Sun." },
    { id: "cfea0620-450d-404d-a4af-adbd506ada17", paragraph: 3, author: "Mira",
        text: "A quarter of a cycle is about a week. We could check the Moon again next Tuesday." }
];
export const moonNotes = parseRevisions(samples.map(v => ({ ...v, note: v.id, parents: [] })));
