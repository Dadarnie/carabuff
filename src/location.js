// Location for GPS cardio. Foreground only (2026-12-10, 13+ audience): tracking runs only while the
// walk/run screen is open and the app is on screen. No background location, no tracking service.
// Leaving the app pauses the watch; coming back resumes it.

// Start watching. onFix({ lat, lng, t, acc, alt }), onError(code). Returns a stop() function.
export async function watchLocation(onFix, onError) {
  if (!navigator.geolocation) { onError('unsupported'); return () => {}; }
  let id = null;
  const on = () => {
    if (id != null) return;
    id = navigator.geolocation.watchPosition(
      (p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, t: p.timestamp, acc: p.coords.accuracy, alt: p.coords.altitude ?? null }),
      (e) => onError(e.code === 1 ? 'denied' : 'error'),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
    );
  };
  const off = () => { if (id != null) navigator.geolocation.clearWatch(id); id = null; };
  const vis = () => (document.hidden ? off() : on());
  document.addEventListener('visibilitychange', vis);
  if (!document.hidden) on();
  return () => { document.removeEventListener('visibilitychange', vis); off(); };
}
