import { combine, parseRevisions } from "./model.js";
export async function openSlot(name, key, decode) {
    const db = await new Promise((resolve, reject) => {
        const open = indexedDB.open(name, 1);
        open.onupgradeneeded = () => open.result.createObjectStore("books");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => resolve(open.result);
    });
    db.onversionchange = () => db.close();
    return (update) => new Promise((saved, failed) => {
        const tx = db.transaction("books", "readwrite");
        const books = tx.objectStore("books");
        const read = books.get(key);
        tx.onabort = () => failed(tx.error);
        read.onsuccess = () => {
            try {
                const current = decode(read.result);
                const next = update(current);
                if (current !== next || read.result === undefined)
                    books.put(next, key);
                tx.oncomplete = () => saved(next);
            }
            catch (error) {
                tx.abort();
                failed(error);
            }
        };
    });
}
export async function openBook(replica) {
    const commit = await openSlot("pairmargin", replica, data => parseRevisions(data ?? []));
    return (changes) => commit(stored => {
        const merged = combine(stored, changes);
        return merged.length === stored.length ? stored : merged;
    });
}
