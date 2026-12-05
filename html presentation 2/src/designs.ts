import type { Dimensions, Piece } from "./pattern"

export type Design = {
  id: string
  title: string
  original: Blob
  photo: Blob
  fabric: Dimensions
  pieces: Piece[]
  scale: number
  updatedAt: number
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("rebear-designs", 1)
    request.onupgradeneeded = () => request.result.createObjectStore("designs", { keyPath: "id" })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error("Close other ReBear tabs and try again."))
  })
}

async function transact<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const database = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction("designs", mode)
      const request = run(transaction.objectStore("designs"))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error ?? request.error ?? new Error("Storage transaction aborted."))
    })
  } finally {
    database.close()
  }
}

export async function listDesigns(): Promise<Design[]> {
  const designs = await transact<Design[]>("readonly", store => store.getAll())
  return designs.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function saveDesign(design: Design) {
  await transact("readwrite", store => store.put(design))
}
