// F29 progress photos: stored only on this phone, one localStorage key per photo (JPEG data URL, about 60–120 KB).
// The log of which pose was shot when lives in db.photoLog; the pictures themselves are not in the JSON backup
// (too big), which Settings says. ponytail: localStorage caps around 5–10 MB (~50 photos); move to IndexedDB if needed.
const KEY = (id) => 'carabuff:photo:' + id;

export function savePhoto(id, dataUrl) {
  try { localStorage.setItem(KEY(id), dataUrl); return true; } catch { return false; }
}
export const loadPhoto = (id) => { try { return localStorage.getItem(KEY(id)); } catch { return null; } };
export const deletePhoto = (id) => { try { localStorage.removeItem(KEY(id)); } catch { /* ignore */ } };

// Shrink a video frame or image to at most `max` px on the long side, as JPEG.
export function toJpeg(source, w, h, max = 720) {
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}
