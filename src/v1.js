// Held out of v1 (2026-12-10): both need a server or send data off the phone, which breaks
// "no server, nothing leaves the phone" for a 13+ audience. The code stays as the reference.
// If they come back, they must be explicit opt-in, off by default, with clear consent.
export const FAMILY = false;   // F16/F19/G5 family mode (Supabase). Revisit the offline QR/file-share approach instead.
export const AI_COACH = false; // F21 AI coach (api.anthropic.com). The built-in plan check stays.
