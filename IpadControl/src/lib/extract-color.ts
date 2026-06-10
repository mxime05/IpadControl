/**
 * Extract the dominant non-transparent color from an image data URL.
 * Returns a hex string like "#3E5BFF", or null on failure.
 */
export async function extractDominantColor(dataUrl: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const alpha = data[i + 3];
          if (alpha < 128) continue; // skip transparent
          const cr = data[i], cg = data[i + 1], cb = data[i + 2];
          // skip near-white and near-black so the accent is meaningful
          const max = Math.max(cr, cg, cb);
          const min = Math.min(cr, cg, cb);
          if (max > 240 && min > 240) continue;
          if (max < 20) continue;
          r += cr; g += cg; b += cb; count++;
        }
        if (!count) return resolve(null);
        const toHex = (n: number) => Math.round(n / count).toString(16).padStart(2, "0").toUpperCase();
        resolve(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}