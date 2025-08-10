export async function uploadMedia(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/gallery/upload', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error('Failed to upload media');
  }

  const data = await res.json();
  if (!data.url) {
    throw new Error('Upload response missing url');
  }
  return data.url as string;
}
