import { MAX_CHOSEN_BYTES, MAX_SIDE, MAX_STORED_BYTES } from "@/images/photo";

export const PHOTO_TYPES = "image/jpeg,image/png,image/webp";

// Tried in order until the photo is small enough: longest side, then quality.
const ATTEMPTS = [
  [MAX_SIDE, 0.85],
  [MAX_SIDE, 0.7],
  [1600, 0.7],
  [1200, 0.6],
] as const;

type Shrunk = { file: File; width: number; height: number };

/** Redraws a photo small enough to store. This also drops hidden details, like where it was taken. */
export async function shrinkPhoto(file: File): Promise<Shrunk | { problem: string }> {
  if (!PHOTO_TYPES.split(",").includes(file.type)) {
    return { problem: "Use a JPEG, PNG or WebP photo." };
  }
  if (file.size > MAX_CHOSEN_BYTES) return { problem: "Use a photo of 15 MB or less." };

  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    for (const [side, quality] of ATTEMPTS) {
      const sheet = draw(image, side);
      const blob = await encode(sheet, quality);
      if (blob && blob.size <= MAX_STORED_BYTES) {
        const { width, height } = sheet;
        return { file: new File([blob], file.name, { type: blob.type }), width, height };
      }
    }
    return { problem: "This photo has too much detail to store. Use a smaller one." };
  } catch {
    return { problem: "This photo can't be opened. The file may be damaged." };
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

function draw(image: HTMLImageElement, side: number) {
  const { naturalWidth, naturalHeight } = image;
  const scale = Math.min(1, side / Math.max(naturalWidth, naturalHeight));
  const sheet = document.createElement("canvas");
  sheet.width = Math.max(1, Math.round(naturalWidth * scale));
  sheet.height = Math.max(1, Math.round(naturalHeight * scale));
  const context = sheet.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, sheet.width, sheet.height);
  return sheet;
}

const toBlob = (sheet: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => sheet.toBlob(resolve, type, quality));

async function encode(sheet: HTMLCanvasElement, quality: number) {
  const webp = await toBlob(sheet, "image/webp", quality);
  if (webp?.type === "image/webp") return webp;

  // Safari can't write WebP. JPEG has no see-through parts, so they turn white and not black.
  const context = sheet.getContext("2d")!;
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#fff";
  context.fillRect(0, 0, sheet.width, sheet.height);
  return toBlob(sheet, "image/jpeg", quality);
}
