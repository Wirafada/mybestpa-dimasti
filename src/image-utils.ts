export const FILE_LIMIT = 5 * 1024 * 1024;
export function imageType(bytes: Uint8Array) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return "image/jpeg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b))
    return "image/png";
  if (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  )
    return "image/webp";
  return "";
}
export async function decodeImage(file: File) {
  if (
    file.size > FILE_LIMIT ||
    !file.size ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error("photoError");
  const detected = imageType(
    new Uint8Array(await file.slice(0, 16).arrayBuffer()),
  );
  if (detected !== file.type) throw Error("photoError");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("photoError");
  }
  if (
    !bitmap.width ||
    !bitmap.height ||
    bitmap.width * bitmap.height > 40_000_000
  ) {
    bitmap.close();
    throw Error("photoError");
  }
  return bitmap;
}
export function cropRect(
  w: number,
  h: number,
  x: number,
  y: number,
  zoom: number,
) {
  const side = Math.min(w, h) / Math.max(1, Math.min(3, zoom));
  return {
    sx: ((w - side) * Math.max(0, Math.min(100, x))) / 100,
    sy: ((h - side) * Math.max(0, Math.min(100, y))) / 100,
    side,
  };
}
export function paintCrop(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  x: number,
  y: number,
  zoom: number,
  size = 512,
) {
  canvas.width = size;
  canvas.height = size;
  const { sx, sy, side } = cropRect(bitmap.width, bitmap.height, x, y, zoom);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("photoError");
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
}
export const canvasBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("photoError"))),
      "image/webp",
      0.85,
    ),
  );
export async function compressImage(file: File) {
  const b = await decodeImage(file);
  try {
    const c = document.createElement("canvas"),
      scale = Math.min(1, 1280 / Math.max(b.width, b.height));
    c.width = Math.round(b.width * scale);
    c.height = Math.round(b.height * scale);
    const ctx = c.getContext("2d");
    if (!ctx) throw Error("photoError");
    ctx.drawImage(b, 0, 0, c.width, c.height);
    return await canvasBlob(c);
  } finally {
    b.close();
  }
}
