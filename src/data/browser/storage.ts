import type { FontAsset } from "../models";
import type { SavedSettings } from "../../state/persistence";

type FontRecord = Omit<FontAsset, "sfnt">;

let database: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (!database) {
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("borno-font-preview", 1);
      request.onupgradeneeded = () => {
        const fonts = request.result.createObjectStore("fonts", { autoIncrement: true });
        fonts.createIndex("id", "id", { unique: true });
        request.result.createObjectStore("settings");
        request.result.createObjectStore("preferences");
        request.result.createObjectStore("cache");
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => {
          request.result.close();
          database = undefined;
        };
        resolve(request.result);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Browser storage upgrade is blocked by another tab."));
    }).catch((error: unknown) => {
      database = undefined;
      throw error;
    });
  }
  return database;
}

async function transaction<T>(
  stores: string[], mode: IDBTransactionMode, operation: (tx: IDBTransaction) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const request = operation(tx);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error ?? new Error("Browser storage transaction was aborted."));
    tx.onerror = () => reject(tx.error ?? new Error("Browser storage transaction failed."));
  });
}

export async function saveFont(font: FontAsset): Promise<void> {
  const { sfnt: _sfnt, ...record } = font;
  await transaction(["fonts"], "readwrite", (tx) => tx.objectStore("fonts").add(record));
}

export async function listFonts(): Promise<FontRecord[]> {
  return transaction(["fonts"], "readonly", (tx) => tx.objectStore("fonts").getAll());
}

export async function deleteFont(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(["fonts", "settings", "cache"], "readwrite");
    const fonts = tx.objectStore("fonts");
    const key = fonts.index("id").getKey(id);
    key.onsuccess = () => {
      if (key.result !== undefined) fonts.delete(key.result);
      tx.objectStore("settings").delete(id);
      tx.objectStore("cache").delete(id);
    };
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("Browser storage transaction was aborted."));
    tx.onerror = () => reject(tx.error ?? new Error("Browser storage transaction failed."));
  });
}

export async function saveSettings(id: string, settings: SavedSettings): Promise<void> {
  if (new TextEncoder().encode(JSON.stringify(settings)).length > 4 * 1024 * 1024)
    throw new Error("Font settings/text exceed the 4 MiB limit");
  await transaction(["settings"], "readwrite", (tx) => tx.objectStore("settings").put(settings, id));
}

export async function loadSettings(id: string): Promise<SavedSettings | null> {
  return (await transaction<SavedSettings | undefined>(["settings"], "readonly",
    (tx) => tx.objectStore("settings").get(id))) ?? null;
}

export async function savePreferences(value: string): Promise<void> {
  await transaction(["preferences"], "readwrite", (tx) => tx.objectStore("preferences").put(value, "app"));
}

export async function loadPreferences(): Promise<string | null> {
  return (await transaction<string | undefined>(["preferences"], "readonly",
    (tx) => tx.objectStore("preferences").get("app"))) ?? null;
}

export async function getCache(id: string): Promise<Uint8Array<ArrayBuffer> | undefined> {
  return transaction(["cache"], "readonly", (tx) => tx.objectStore("cache").get(id));
}

export async function putCache(id: string, bytes: Uint8Array<ArrayBuffer>): Promise<void> {
  await transaction(["cache"], "readwrite", (tx) => tx.objectStore("cache").put(bytes, id));
}

export async function clearCache(): Promise<void> {
  await transaction(["cache"], "readwrite", (tx) => tx.objectStore("cache").clear());
}
