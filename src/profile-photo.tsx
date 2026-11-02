import { useEffect, useRef, useState } from "react";
import { useApp } from "./state";
import { usePhoto, academicIdentity } from "./photo-store";
import { decodeImage, paintCrop, canvasBlob } from "./image-utils";
export function Avatar({ large = false }: { large?: boolean }) {
  const { data, t } = useApp();
  const { profilePhoto } = usePhoto();
  return (
    <span className={"avatar " + (large ? "big-avatar" : "")}>
      {profilePhoto ? (
        <img src={profilePhoto} alt={t("personalPhoto")} />
      ) : (
        data.profile.name.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}
export function OfficialPhoto() {
  const { t } = useApp();
  return (
    <div className="official-photo">
      <div aria-hidden="true">▧</div>
      <p>
        {academicIdentity.officialPhoto === null
          ? t("officialMissing")
          : t("officialLabel")}
      </p>
      <small>{t("officialLabel")}</small>
    </div>
  );
}
export function ProfilePhoto() {
  const { t } = useApp();
  const { profilePhoto, savePhoto, photoError } = usePhoto();
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null),
    [x, setX] = useState(50),
    [y, setY] = useState(50),
    [zoom, setZoom] = useState(1),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState<
      "photoError" | "storageError" | "photoSaved" | ""
    >("");
  const canvas = useRef<HTMLCanvasElement>(null),
    input = useRef<HTMLInputElement>(null),
    generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  useEffect(() => () => bitmap?.close(), [bitmap]);
  useEffect(() => {
    if (bitmap && canvas.current)
      paintCrop(canvas.current, bitmap, x, y, zoom, 256);
  }, [bitmap, x, y, zoom]);
  const choose = async (file?: File) => {
    if (!file) return;
    const id = ++generation.current;
    setBusy(true);
    setMessage("");
    try {
      const image = await decodeImage(file);
      if (id !== generation.current) {
        image.close();
        return;
      }
      setBitmap(image);
      setX(50);
      setY(50);
      setZoom(1);
    } catch {
      if (id === generation.current) setMessage("photoError");
    } finally {
      if (id === generation.current) setBusy(false);
    }
  };
  const save = async () => {
    if (!bitmap) return;
    setBusy(true);
    setMessage("");
    try {
      const c = document.createElement("canvas");
      paintCrop(c, bitmap, x, y, zoom);
      await savePhoto(await canvasBlob(c));
      setBitmap(null);
      setMessage("photoSaved");
    } catch {
      setMessage("storageError");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="photo-settings">
      <Avatar large />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          void choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="photo-actions">
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {t("photoChange")}
        </button>
        {profilePhoto && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await savePhoto(null);
                setMessage("photoSaved");
              } catch {
                setMessage("storageError");
              } finally {
                setBusy(false);
              }
            }}
          >
            {t("photoRemove")}
          </button>
        )}
      </div>
      {bitmap && (
        <div className="crop-panel">
          <h3>{t("crop")}</h3>
          <canvas ref={canvas} aria-label={t("preview")} role="img" />
          {(
            [
              [t("horizontal"), x, setX, 0, 100],
              [t("vertical"), y, setY, 0, 100],
              [t("zoom"), zoom, setZoom, 1, 3],
            ] as const
          ).map(([label, value, set, min, max]) => (
            <label key={label}>
              {label}
              <input
                type="range"
                min={min}
                max={max}
                step={0.05}
                value={value}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
          ))}
          <div className="photo-actions">
            <button type="button" disabled={busy} onClick={save}>
              {t("save")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setBitmap(null);
                setMessage("");
              }}
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      )}
      <p className="photo-note">{t("photoNote")}</p>
      {busy && <p role="status">{t("processing")}</p>}
      {(message || photoError) && (
        <p role="status">{t(message || "storageError")}</p>
      )}
    </section>
  );
}
