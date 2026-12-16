using UnityEngine;

// Kara reads important warnings aloud (PWA feedback.js speak). Uses Android's built-in TextToSpeech through JNI:
// on-device, no package, nothing sent anywhere. Off with Settings → "Kara speaks warnings" (profile.speech).
// In the editor or if the phone has no voice it quietly does nothing; the toast still shows.
public static class KaraVoice
{
#if UNITY_ANDROID && !UNITY_EDITOR
    static AndroidJavaObject tts; static bool ready; static string pending;
    class InitListener : AndroidJavaProxy
    {
        public InitListener() : base("android.speech.tts.TextToSpeech$OnInitListener") { }
        public void onInit(int status) { ready = status == 0; if (ready && pending != null) { Speak(pending); pending = null; } }
    }
    static void Speak(string t) { try { tts.Call<int>("setPitch", 1.1f); } catch { } try { tts.Call<int>("speak", t, 0, null, "kara"); } catch { } }
#endif

    public static void Say(string text)
    {
        if (string.IsNullOrWhiteSpace(text) || Store.Db.profile?.speech == false) return;
#if UNITY_ANDROID && !UNITY_EDITOR
        try
        {
            if (tts == null)
            {
                var act = new AndroidJavaClass("com.unity3d.player.UnityPlayer").GetStatic<AndroidJavaObject>("currentActivity");
                pending = text; tts = new AndroidJavaObject("android.speech.tts.TextToSpeech", act, new InitListener()); return;
            }
            if (ready) Speak(text); else pending = text;
        }
        catch { }
#endif
    }
}
