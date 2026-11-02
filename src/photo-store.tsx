import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
const DB = "mybestpa-media",
  KEY = "personal";
export async function photoStorage(
  action: "get" | "put" | "delete",
  blob?: Blob,
): Promise<Blob | null> {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(Error("storageError"));
      return;
    }
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("photos");
    open.onerror = () => reject(Error("storageError"));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(
          "photos",
          action === "get" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("photos");
      const req =
        action === "get"
          ? store.get(KEY)
          : action === "put"
            ? store.put(blob, KEY)
            : store.delete(KEY);
      let result: Blob | null = null;
      req.onsuccess = () => {
        if (
          req.result instanceof Blob &&
          ["image/jpeg", "image/png", "image/webp"].includes(req.result.type) &&
          req.result.size < 1024 * 1024
        )
          result = req.result;
      };
      tx.oncomplete = () => {
        db.close();
        resolve(result);
      };
      tx.onerror = () => {
        db.close();
        reject(Error("storageError"));
      };
      tx.onabort = () => {
        db.close();
        reject(Error("storageError"));
      };
    };
  });
}
type PhotoState = {
  profilePhoto: string;
  savePhoto: (blob: Blob | null) => Promise<void>;
  photoError: boolean;
};
const PhotoContext = createContext<PhotoState>({
  profilePhoto: "",
  savePhoto: async () => {
    throw Error("storageError");
  },
  photoError: false,
});
export function PhotoProvider({ children }: { children: ReactNode }) {
  const [blob, setBlob] = useState<Blob | null>(null),
    [url, setUrl] = useState(""),
    [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    photoStorage("get")
      .then((v) => {
        if (live) setBlob(v);
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!blob) {
      setUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);
  const savePhoto = async (value: Blob | null) => {
    try {
      await photoStorage(value ? "put" : "delete", value || undefined);
      setBlob(value);
      setError(false);
    } catch (e) {
      setError(true);
      throw e;
    }
  };
  return (
    <PhotoContext.Provider
      value={{ profilePhoto: url, savePhoto, photoError: error }}
    >
      {children}
    </PhotoContext.Provider>
  );
}
export const usePhoto = () => useContext(PhotoContext);
// No personal-photo fallback is allowed for official academic documents.
export const academicIdentity: { readonly officialPhoto: null } = {
  officialPhoto: null,
};
