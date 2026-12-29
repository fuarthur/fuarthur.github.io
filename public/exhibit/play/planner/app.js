import {clock, limit, plan, starts} from "./day.js";

const chinese = new URLSearchParams(location.search).get("lang") === "zh";
const copy = chinese ? {
    title: "给实验腾出一小时",
    goal: "90 分钟的阅读只用了 30 分钟。实验要做一小时，最晚 14:00 结束。怎么排？",
    reset: "重置",
    total: n => "当天用时 " + n + " / " + limit + " 分钟",
    unit: "每节车厢 30 分钟",
    read: "已读",
    lesson: "上课",
    held: "阅读预留",
    lab: "实验",
    free: "空出",
    minutes: n => n + " 分钟",
    done: "标记阅读已完成",
    start: "实验开始时间",
    waiting: "日程已满。13:00 还为阅读预留了一小时。",
    freed: "空出了 60 分钟。阅读花的 30 分钟仍计入当天用时。",
    full: "10:00 有空，但已达到当天上限。试试标记阅读已完成。",
    late: "15:00 开始就赶不上 14:00 的截止时间了。",
    lessonConflict: "11:00 开始实验，做到一半就得去上 11:30 的课。",
    heldConflict: "13:00 还留给了阅读。先标记阅读已完成吧。",
    fits: time => time + " 正合适！刚好用满 150 分钟。还有一个时间也能排。",
    bonus: "两种排法都找到了！10:00 或 13:00 都行。车头还多了一只猫。",
    scope: "按 Canvas Planning Calendar 的规则模拟一天，未连接 Canvas。"
} : {
    title: "Make room for lab",
    goal: "Your 90-minute reading took 30. Can you fit in an hour of lab work by 14:00?",
    reset: "Reset",
    total: n => "Day total " + n + " / " + limit + " min",
    unit: "30 min per car",
    read: "Read",
    lesson: "Class",
    held: "Reserved",
    lab: "Lab",
    free: "Free",
    minutes: n => n + " min",
    done: "Mark reading done",
    start: "Lab start",
    waiting: "Your day is full. The planner still holds an hour for reading at 13:00.",
    freed: "You freed 60 minutes. The 30 you spent reading still count.",
    full: "10:00 is open, but you’re at the daily limit. Mark the reading done.",
    late: "A 15:00 start misses the 14:00 deadline.",
    lessonConflict: "Class starts at 11:30, halfway through that lab.",
    heldConflict: "13:00 is still set aside for reading. Mark the reading done first.",
    fits: time => time + " fits! That’s exactly 150 minutes. Another start works too.",
    bonus: "You found both starts, 10:00 and 13:00! A kitten hopped aboard.",
    scope: "A sample day using Canvas Planning Calendar rules. No Canvas connection."
};

const done = document.querySelector("#done");
const times = document.querySelector("#times");
const message = document.querySelector("#message");
const cars = document.querySelectorAll("#cars use");
const scene = document.querySelector(".scene");
const key = document.querySelector("#key");
const total = document.querySelector("#total");
const solutions = new Set();
let finished = false;
let attempt = null;

function showCars(groups) {
    const labels = [];
    let i = 0;
    for (const group of groups) {
        const count = group.minutes / 30;
        for (let n = 0; n < count; n++) {
            const car = cars[i++];
            const href = "#car-" + group.kind;
            if (car.getAttribute("href") !== href) {
                car.setAttribute("href", href);
                if (!document.documentElement.hasAttribute("data-campus-still") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    car.animate([{transform: "translateY(-6px)"}, {transform: "translateY(0)"}],
                        {duration: 280, easing: "cubic-bezier(.3,.9,.6,1.45)"});
                }
            }
        }
        const label = document.createElement("div");
        label.className = group.kind;
        const name = document.createElement("strong");
        name.textContent = copy[group.kind];
        const detail = document.createElement("span");
        detail.textContent = group.kind === "read" || group.kind === "free"
            ? copy.minutes(group.minutes)
            : clock(group.start) + "–" + clock(group.end);
        label.append(name, detail);
        labels.push(label);
    }
    key.replaceChildren(...labels);
}

function render() {
    const {blocks, used, result} = plan(finished, attempt);
    const groups = blocks.map(b => ({...b, minutes: b.end - b.start}));
    if (used < limit) groups.push({kind: "free", minutes: limit - used});
    showCars(groups);
    done.setAttribute("aria-pressed", finished);
    total.textContent = copy.total(used);
    for (const button of times.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", Number(button.value) === attempt);
    }
    const success = result === "fits";
    if (success) solutions.add(attempt);
    scene.classList.toggle("solved", success);
    scene.classList.toggle("bonus", solutions.size === 2);
    message.dataset.kind = success ? "success" : attempt === null ? "tip" : "conflict";
    if (success) message.textContent = solutions.size === 2 ? copy.bonus : copy.fits(clock(attempt));
    else message.textContent = copy[result];
}

document.documentElement.lang = chinese ? "zh-CN" : "en";
document.title = copy.title;
for (const element of document.querySelectorAll("[data-copy]")) {
    element.textContent = copy[element.dataset.copy];
}
for (const start of starts) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = clock(start);
    button.value = start;
    button.addEventListener("click", () => {
        attempt = attempt === start ? null : start;
        render();
    });
    times.append(button);
}
done.addEventListener("click", () => {
    finished = !finished;
    render();
});
document.querySelector("#reset").addEventListener("click", () => {
    finished = false;
    solutions.clear();
    attempt = null;
    render();
});
render();
document.querySelector('main').setAttribute('data-demo-ready', '');
