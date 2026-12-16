using System.Collections.Generic;
using Carabuff.Engine;
using UnityEngine;

// "Life" layer (src/feedback.js): tiny synthesized sounds (no audio files) and vibration. Off in Settings → Sounds / Vibration.
public static class Fx
{
    static AudioSource src; static readonly Dictionary<string, AudioClip> clips = new();
    const int Rate = 44100;
    // (frequency Hz, start s, length s, volume, wave) — same notes as feedback.js SOUNDS
    static readonly Dictionary<string, (float f, float at, float len, float vol, char w)[]> Notes = new()
    {
        ["tap"] = new[] { (880f, 0f, .04f, .05f, 't') },
        ["done"] = new[] { (660f, 0f, .07f, .1f, 's'), (990f, .06f, .1f, .1f, 's') },
        ["success"] = new[] { (523f, 0f, .1f, .11f, 's'), (659f, .09f, .1f, .11f, 's'), (784f, .18f, .18f, .11f, 's') },
        ["level"] = new[] { (523f, 0f, .22f, .12f, 't'), (659f, .09f, .22f, .12f, 't'), (784f, .18f, .22f, .12f, 't'), (1047f, .27f, .22f, .12f, 't') },
        ["error"] = new[] { (220f, 0f, .12f, .08f, 'q'), (180f, .1f, .14f, .06f, 'q') },
        ["timer"] = new[] { (880f, 0f, .12f, .12f, 's'), (880f, .2f, .12f, .12f, 's'), (1175f, .4f, .25f, .12f, 's') },
        ["pop"] = new[] { (1320f, 0f, .05f, .06f, 's') },
    };
    static readonly Dictionary<string, long[]> Buzz = new()
    {
        ["tap"] = new long[] { 0, 8 }, ["done"] = new long[] { 0, 20 }, ["success"] = new long[] { 0, 20, 40, 30 }, ["level"] = new long[] { 0, 30, 50, 30, 50, 60 },
        ["error"] = new long[] { 0, 40, 30, 40 }, ["timer"] = new long[] { 0, 80, 60, 80 }, ["pop"] = new long[] { 0, 10 },
    };

    public static void Play(string kind)
    {
        var p = Store.Db.profile;
        if (p?.sound != false) Sound(kind);
        if (p?.haptics != false && kind != "tap") Vibrate(kind); // a buzz on every tap gets tiring; the rest buzz like the web app
    }

    static void Sound(string kind)
    {
        if (!Notes.TryGetValue(kind, out var notes)) return;
        if (src == null) { var go = new GameObject("Fx"); Object.DontDestroyOnLoad(go); src = go.AddComponent<AudioSource>(); src.playOnAwake = false; }
        if (!clips.TryGetValue(kind, out var clip))
        {
            float total = 0; foreach (var n in notes) total = Mathf.Max(total, n.at + n.len + .02f);
            var data = new float[(int)(total * Rate)];
            foreach (var (f, at, len, vol, w) in notes)
                for (int i = 0, s0 = (int)(at * Rate); i < (int)(len * Rate) && s0 + i < data.Length; i++)
                {
                    float t = i / (float)Rate, ph = t * f % 1f;
                    float wave = w == 't' ? 1 - 4 * Mathf.Abs(ph - .5f) : w == 'q' ? (ph < .5f ? 1 : -1) : Mathf.Sin(2 * Mathf.PI * ph);
                    float env = t < .01f ? t / .01f : Mathf.Exp(-6.9f * (t - .01f) / Mathf.Max(.01f, len - .01f)); // ramp in, fall ~60 dB
                    data[s0 + i] += wave * vol * env;
                }
            clip = AudioClip.Create("fx_" + kind, data.Length, 1, Rate, false); clip.SetData(data, 0); clips[kind] = clip;
        }
        src.PlayOneShot(clip);
    }

    static void Vibrate(string kind)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        try
        {
            using var player = new AndroidJavaClass("com.unity3d.player.UnityPlayer");
            using var act = player.GetStatic<AndroidJavaObject>("currentActivity");
            using var vib = act.Call<AndroidJavaObject>("getSystemService", "vibrator");
            vib?.Call("vibrate", Buzz.TryGetValue(kind, out var b) ? b : new long[] { 0, 10 }, -1);
        }
        catch { Handheld.Vibrate(); } // also makes Unity add the VIBRATE permission
#endif
    }
}
