// Location for GPS cardio. On the phone (APK) it uses the background-geolocation plugin, which keeps
// tracking with the screen off and shows an ongoing "Tracking your run" notification. In the browser
// it falls back to navigator.geolocation (screen must stay on).
import { Capacitor, registerPlugin } from '@capacitor/core';

const BG = registerPlugin('BackgroundGeolocation');
const native = () => { try { return Capacitor.isNativePlatform(); } catch { return false; } };

// Start watching. onFix({ lat, lng, t, acc, alt }), onError(code). Returns a stop() function.
export async function watchLocation(onFix, onError, label = 'workout') {
  if (native()) {
    const id = await BG.addWatcher({
      backgroundTitle: `Tracking your ${label}`,
      backgroundMessage: 'Kara is counting every metre. Open the app to pause or finish.',
      requestPermissions: true, stale: false, distanceFilter: 3,
    }, (loc, err) => {
      if (err) { onError(err.code === 'NOT_AUTHORIZED' ? 'denied' : 'error'); return; }
      if (loc) onFix({ lat: loc.latitude, lng: loc.longitude, t: loc.time || Date.now(), acc: loc.accuracy, alt: loc.altitude ?? null });
    });
    // Also listen in the WebView: covers phones without Google Play location (the plugin needs it).
    // Duplicate fixes are dropped by addFix (same spot / same time).
    const web = navigator.geolocation?.watchPosition((p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, t: p.timestamp, acc: p.coords.accuracy, alt: p.coords.altitude ?? null }), () => {}, { enableHighAccuracy: true, maximumAge: 0 });
    return () => { BG.removeWatcher({ id }).catch(() => {}); if (web != null) navigator.geolocation.clearWatch(web); };
  }
  if (!navigator.geolocation) { onError('unsupported'); return () => {}; }
  const id = navigator.geolocation.watchPosition(
    (p) => onFix({ lat: p.coords.latitude, lng: p.coords.longitude, t: p.timestamp, acc: p.coords.accuracy, alt: p.coords.altitude ?? null }),
    (e) => onError(e.code === 1 ? 'denied' : 'error'),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 },
  );
  return () => navigator.geolocation.clearWatch(id);
}

export const openLocationSettings = () => (native() ? BG.openSettings().catch(() => {}) : undefined);
