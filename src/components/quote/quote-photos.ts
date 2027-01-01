import { photoBytes, photoError, photoSourceLimitMb } from '@/lib/quote';

export async function prepareQuotePhoto(file: File) {
  const issue = photoError(file, photoSourceLimitMb);
  if (issue) throw new Error(issue);
  if (file.size <= photoBytes) return file;

  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas indisponible');
    for (const [maxEdge, quality] of [[1600, .8], [1280, .72], [960, .65]]) {
      const ratio = Math.min(1, maxEdge / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
      if (blob?.size && blob.size <= photoBytes && blob.type === 'image/webp') {
        return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: blob.type });
      }
    }
    throw new Error('Image trop volumineuse après compression');
  } finally {
    image.close();
  }
}
