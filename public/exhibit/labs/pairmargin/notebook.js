import { combine, HistoryError, moonNotes, parseRevisions } from "./model.js";
export class StaleNotebook extends Error {
}
function connected(generation, history) {
    return { generation, paused: false, copies: { Mira: history, Sol: history } };
}
function readCopy(input) {
    const history = combine([], parseRevisions(input));
    if (!moonNotes.every(note => history.some(v => v.id === note.id && v.paragraph === note.paragraph))) {
        throw new HistoryError("Incomplete notebook.");
    }
    return history;
}
export function loadNotebook(data) {
    if (data === undefined)
        return connected(crypto.randomUUID(), moonNotes);
    if (typeof data !== "object" || !data ||
        !("generation" in data) || typeof data.generation !== "string" ||
        !("paused" in data) || typeof data.paused !== "boolean" ||
        !("copies" in data) || !data.copies || typeof data.copies !== "object" ||
        !("Mira" in data.copies) || !("Sol" in data.copies)) {
        throw new HistoryError("Invalid notebook.");
    }
    const Mira = readCopy(data.copies.Mira);
    if (!data.paused && data.copies.Mira === data.copies.Sol)
        return connected(data.generation, Mira);
    const Sol = readCopy(data.copies.Sol);
    if (!data.paused)
        return connected(data.generation, combine(Mira, Sol));
    return { generation: data.generation, paused: true, copies: { Mira, Sol } };
}
function save(state, version) {
    const history = combine(state.copies[version.author], parseRevisions([version]));
    if (!state.paused)
        return connected(state.generation, history);
    return { ...state, copies: { ...state.copies, [version.author]: history } };
}
function resume({ generation, copies }) {
    return connected(generation, combine(copies.Mira, copies.Sol));
}
function example(state, drafts) {
    const source = moonNotes[0];
    if (!source || state.paused || state.copies.Mira.some(r => r.note === source.id && r.id !== source.id)) {
        return state;
    }
    const draft = { ...source, parents: [source.id] };
    const mira = save({ ...state, paused: true }, {
        ...draft, id: crypto.randomUUID(), author: "Mira",
        text: drafts?.Mira ?? "I’ll hold a tennis ball at arm’s length and turn slowly."
    });
    const both = save(mira, {
        ...draft, id: crypto.randomUUID(), author: "Sol",
        text: drafts?.Sol ?? "Let’s keep the lamp still and sketch the bright part of the ball at each turn."
    });
    return resume(both);
}
export function transition(state, generation, action) {
    if (generation !== state.generation)
        throw new StaleNotebook();
    switch (action.type) {
        case "save": return save(state, action.version);
        case "pause": return state.paused ? state : { ...state, paused: true };
        case "resume": return state.paused ? resume(state) : state;
        case "example": return example(state, action.drafts);
        case "reset": return connected(crypto.randomUUID(), moonNotes);
    }
}
