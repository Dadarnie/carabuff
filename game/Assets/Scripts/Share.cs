using System.Collections;
using System.IO;
using UnityEngine;
using UnityEngine.UIElements;

// Share cards (M5/M6) and files (backup, calendar) through the phone's share sheet (NativeShare plugin).
public static class Share
{
    public static void File(string path, string subject, string text = null)
    {
#if UNITY_ANDROID || UNITY_IOS
        new NativeShare().AddFile(path).SetSubject(subject).SetText(text ?? subject).Share();
#else
        Application.OpenURL("file://" + Path.GetDirectoryName(path)); // desktop/editor: show the folder
#endif
    }
    public static string Write(string name, string content) { var p = Path.Combine(Application.temporaryCachePath, name); System.IO.File.WriteAllText(p, content); return p; }

    // Grab what a UI element shows on screen and share it as a PNG.
    public static IEnumerator Element(VisualElement e, string name, string text)
    {
        yield return new WaitForEndOfFrame();
        var shot = ScreenCapture.CaptureScreenshotAsTexture();
        var root = e.panel.visualTree.layout; float k = Screen.height / root.height;
        var b = e.worldBound; int x = Mathf.Clamp((int)(b.x * k), 0, shot.width - 1), w = Mathf.Clamp((int)(b.width * k), 1, shot.width - x);
        int h = Mathf.Clamp((int)(b.height * k), 1, shot.height), y = Mathf.Clamp(shot.height - (int)((b.y + b.height) * k), 0, shot.height - h);
        var crop = new Texture2D(w, h, TextureFormat.RGB24, false); crop.SetPixels(shot.GetPixels(x, y, w, h)); crop.Apply();
        var path = Path.Combine(Application.temporaryCachePath, name); System.IO.File.WriteAllBytes(path, crop.EncodeToPNG());
        Object.Destroy(shot); Object.Destroy(crop);
        File(path, text);
    }
}
