/**
 * Safely downloads a Blob file in the browser without premature URL revocation.
 * Appends the anchor to document.body and delays revocation to allow complete disk flushing.
 */
export function downloadBlobFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  // Allow ample time for the OS and browser download manager to finish streaming the file to disk
  setTimeout(() => {
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    URL.revokeObjectURL(url);
  }, 60000); // 60 seconds to ensure slow USB / network drives flush
}

/**
 * Safely exports an HTML5 Canvas as a real binary PNG file and triggers browser download.
 * Uses canvas.toBlob with fallback to converted binary ArrayBuffer Blob.
 */
export async function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  filename: string
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    try {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (blob && blob.size > 0) {
            downloadBlobFile(blob, filename);
            resolve();
          } else {
            fallbackFromDataUrl();
          }
        }, 'image/png');
      } else {
        fallbackFromDataUrl();
      }
    } catch (err) {
      console.warn('toBlob failed, falling back:', err);
      try {
        fallbackFromDataUrl();
      } catch (fallbackErr) {
        reject(fallbackErr);
      }
    }

    function fallbackFromDataUrl() {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const parts = dataUrl.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
        const binaryStr = atob(parts[1]);
        const len = binaryStr.length;
        const u8arr = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          u8arr[i] = binaryStr.charCodeAt(i);
        }
        const blob = new Blob([u8arr], { type: mime });
        downloadBlobFile(blob, filename);
        resolve();
      } catch (err) {
        reject(err);
      }
    }
  });
}

/**
 * Exports an HTML5 Canvas as a high-quality JPEG with a solid white background.
 * Helpful for environments or viewers that struggle with PNG transparency or network drives.
 */
export async function downloadCanvasAsJpg(
  canvas: HTMLCanvasElement,
  filename: string,
  quality = 0.98
): Promise<void> {
  const jpgCanvas = document.createElement('canvas');
  jpgCanvas.width = canvas.width;
  jpgCanvas.height = canvas.height;
  const ctx = jpgCanvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(canvas, 0, 0);
  }

  return new Promise<void>((resolve, reject) => {
    try {
      if (jpgCanvas.toBlob) {
        jpgCanvas.toBlob((blob) => {
          if (blob && blob.size > 0) {
            downloadBlobFile(blob, filename);
            resolve();
          } else {
            fallbackFromDataUrl();
          }
        }, 'image/jpeg', quality);
      } else {
        fallbackFromDataUrl();
      }
    } catch (err) {
      console.warn('JPEG toBlob failed, falling back:', err);
      try {
        fallbackFromDataUrl();
      } catch (fallbackErr) {
        reject(fallbackErr);
      }
    }

    function fallbackFromDataUrl() {
      try {
        const dataUrl = jpgCanvas.toDataURL('image/jpeg', quality);
        const parts = dataUrl.split(',');
        const binaryStr = atob(parts[1]);
        const len = binaryStr.length;
        const u8arr = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          u8arr[i] = binaryStr.charCodeAt(i);
        }
        const blob = new Blob([u8arr], { type: 'image/jpeg' });
        downloadBlobFile(blob, filename);
        resolve();
      } catch (err) {
        reject(err);
      }
    }
  });
}
