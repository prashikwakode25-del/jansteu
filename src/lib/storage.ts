import { getDownloadURL, ref, uploadString } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Compresses an image File or Data URL via HTML5 Canvas so it stays under ~200KB,
 * suitable for fast AI analysis, Firebase Storage upload, and resilient fallback.
 */
export async function compressImageToDataUrl(
  input: File | string,
  maxWidth = 1024,
  quality = 0.76
): Promise<string> {
  const dataUrl =
    typeof input === 'string'
      ? input
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read image file.'));
          reader.readAsDataURL(input);
        });

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let compressed = canvas.toDataURL('image/jpeg', quality);
      // Ensure compressed payload stays comfortably under Firestore 450KB limit
      if (compressed.length > 380000) {
        compressed = canvas.toDataURL('image/jpeg', 0.55);
      }
      resolve(compressed);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Uploads an image Data URL to Firebase Storage with a 4s timeout fallback
 * to the compressed Data URL so reporting works even if Storage rules are restricted.
 */
export async function uploadIssuePhoto(
  dataUrl: string,
  storagePath: string
): Promise<string> {
  if (!dataUrl.startsWith('data:')) {
    return dataUrl;
  }
  try {
    const storageRef = ref(storage, storagePath);
    const uploadPromise = (async () => {
      await uploadString(storageRef, dataUrl, 'data_url');
      return await getDownloadURL(storageRef);
    })();
    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Storage upload timeout')), 4000)
    );
    return await Promise.race([uploadPromise, timeoutPromise]);
  } catch {
    return dataUrl;
  }
}
