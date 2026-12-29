export const limit = 150;
export const starts = [600, 660, 780, 900];
export const clock = minutes => String(Math.floor(minutes / 60)).padStart(2, "0")
    + ":" + String(minutes % 60).padStart(2, "0");

const reading = {kind: "read", start: 540, end: 570};
const lesson = {kind: "lesson", start: 690, end: 750};
const reservation = {kind: "held", start: 780, end: 840};
const deadline = 840;

function duration(block) {
    return block.end - block.start;
}

function fit(blocks, lab) {
    if (lab.end > deadline) return "late";
    const conflict = blocks.find(block => block.start < lab.end && lab.start < block.end);
    if (conflict) return conflict.kind + "Conflict";
    if (blocks.reduce((n, block) => n + duration(block), duration(lab)) > limit) return "full";
    return "fits";
}

export function plan(done, attempt) {
    const blocks = done ? [reading, lesson] : [reading, lesson, reservation];
    let result = done ? "freed" : "waiting";
    if (attempt !== null) {
        const lab = {kind: "lab", start: attempt, end: attempt + 60};
        result = fit(blocks, lab);
        if (result === "fits") {
            blocks.push(lab);
            blocks.sort((a, b) => a.start - b.start);
        }
    }
    const used = blocks.reduce((n, block) => n + duration(block), 0);
    return {blocks, result, used};
}
