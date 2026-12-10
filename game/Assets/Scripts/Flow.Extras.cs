using System;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;
#if UNITY_ANDROID
using UnityEngine.Android;
#endif

// M8 extras (port of Settings.jsx, FlexPoses.jsx and FormCheck.jsx): settings, reminders, calendar file, backup
// and restore, flex poses with progress photos, and the camera squat form check.
public partial class Flow
{
    public void OpenSettings() => SettingsScreen();
    void ShareElement(VisualElement e, string name, string text) => StartCoroutine(Share.Element(e, name, text));

    VisualElement Toggle(string label, string sub, bool on, Action<bool> set)
    {
        var r = Row(Card(false, true)); r.style.marginBottom = 8;
        var col = new VisualElement(); col.style.flexGrow = 1; col.style.flexShrink = 1; col.Add(Para(label, 15)); if (sub != null) col.Add(Sub(sub)); r.Add(col);
        r.Add(Pill(on ? "On" : "Off", on, () => set(!on)));
        return r;
    }

    void SettingsScreen()
    {
        var db = Store.Db; var p = db.profile; var (body, bottom) = Frame("Settings", Close);
        void Save() { Store.Save(); SettingsScreen(); }
        body.Add(LabelText("You")); body.Add(Gap(6));
        var name = p.name; body.Add(Field("Name", name, v => { p.name = v; Store.Save(); }));
        var u = Row(Card(false, true)); u.style.marginBottom = 8; var ul = Para("Units", 15); ul.style.flexGrow = 1; u.Add(ul);
        u.Add(Spaced(Pill("kg", p.units == "kg", () => { p.units = "kg"; Save(); }), 6, 0)); u.Add(Pill("lb", p.units == "lb", () => { p.units = "lb"; Save(); })); body.Add(u);
        body.Add(Toggle("Gentle mode", "Gentle moves only, longer rests.", p.gentleMode, v => { p.gentleMode = v; db.plan = PlanBuilder.Build(p); Save(); }));
        body.Add(Toggle("Quiet mode", "Swap free weights for machines where possible.", p.quietMode, v => { p.quietMode = v; Save(); }));

        body.Add(Gap(6)); body.Add(LabelText("Reminders")); body.Add(Gap(6));
        body.Add(Toggle("Workout reminders", $"On training days at {p.remindAt}.", p.reminders, v => { p.reminders = v; Reminders.Set(db, v, p.remindAt); toaster.Show(v ? "Reminders on. Kara will nudge you." : "Reminders off.", v ? ToastKind.Success : ToastKind.Info); Save(); }));
        var tr = Row(); tr.style.marginBottom = 8;
        foreach (var t in new[] { "07:00", "12:00", "18:00", "20:00" }) { var b = Pill(t, p.remindAt == t, () => { p.remindAt = t; if (p.reminders) Reminders.Set(db, true, t); Save(); }); b.style.flexGrow = 1; tr.Add(Spaced(b, 6, 0)); }
        body.Add(tr);
        body.Add(Btn("Add plan to my calendar", Kind.Soft, () => Share.File(Share.Write("carabuff-plan.ics", Ics.Build(db.plan, Dates.WeekStart(Dates.Today()), p.remindAt)), "Carabuff plan"), true));

        body.Add(Gap(10)); body.Add(LabelText("Backup")); body.Add(Gap(6));
        body.Add(Sub("Everything lives on this phone. Save a backup now and then (it works with the web app too)."));
        body.Add(Gap(6));
        body.Add(Btn("Save a backup", Kind.Soft, () => { db.lastBackup = DateTime.UtcNow.ToString("o"); Store.Save(); Share.File(Share.Write($"carabuff-backup-{Dates.Today()}.json", Store.Export()), "Carabuff backup"); }, true));
        body.Add(Gap(6));
        body.Add(Btn("Restore from copied backup", Kind.Ghost, () => Confirm(root, "Restore this backup?", "Copy the backup file's text first. It replaces everything on this phone.", "Restore", "Cancel", ok =>
        {
            if (!ok) return;
            try { Store.Import(GUIUtility.systemCopyBuffer); town.RefreshHud(); toaster.Show("Backup restored.", ToastKind.Success); SettingsScreen(); }
            catch (Exception e) { toaster.Show(e.Message, ToastKind.Warn); }
        }), true));

        body.Add(Gap(10)); body.Add(LabelText("More")); body.Add(Gap(6));
        body.Add(Btn("Flex poses and photos", Kind.Soft, FlexScreen, true)); body.Add(Gap(6));
        body.Add(Btn("Take a break", Kind.Soft, BreakScreen, true)); body.Add(Gap(6));
        body.Add(Btn("Import a plan from family", Kind.Soft, ImportScreen, true)); body.Add(Gap(6));
        body.Add(Btn("Avatar", Kind.Soft, OpenAvatar, true)); body.Add(Gap(6));
        body.Add(Btn("Squat form check (camera)", Kind.Soft, FormCheckScreen, true));
        body.Add(Gap(10)); body.Add(Sub("Carabuff gives general guidance, not medical advice."));
    }

    // ---- flex poses + progress photos ----
    DemoStage stage;
    class FlexPose { public string id, name, view; public bool core; public string[] tips; }
    void FlexScreen()
    {
        var (body, bottom) = Frame("Flex poses", SettingsScreen);
        var poses = JsonConvert.DeserializeObject<FlexList>(Resources.Load<TextAsset>("Data/flex").text).items;
        body.Add(Sub("Same poses, same spot, same light every few weeks. Photos stay on this phone.")); body.Add(Gap(8));
        foreach (var f in poses)
        {
            var c = Card(!f.core, true); c.style.marginBottom = 8;
            var r = Row(); var n = Para(f.name, 15); n.style.flexGrow = 1; r.Add(n); r.Add(Chip(f.view)); c.Add(r);
            foreach (var t in f.tips) c.Add(Sub("• " + t));
            var see = Btn("See Kara do it", Kind.Ghost, () => ShowFlex(f), true); see.style.alignSelf = Align.FlexStart; c.Add(see);
            body.Add(c);
        }
        bottom.Add(Btn("Take a progress photo", Kind.Primary, () => CameraScreen(photo: true)));
    }
    class FlexList { public FlexPose[] items; }
    void ShowDemo(string id, string title)
    {
        stage ??= DemoStage.Create(); stage.Show(id);
        var sh = MakeSheet(root, title);
        var img = new VisualElement(); img.style.width = img.style.height = 320; img.style.alignSelf = Align.Center; Radius(img, 20);
        img.style.backgroundImage = Background.FromRenderTexture(stage.Texture); sh.body.Add(img);
        sh.onClose = () => { stage.Hide(); root.Remove(sh.wrap); }; sh.Open();
    }
    void ShowFlex(FlexPose f)
    {
        stage ??= DemoStage.Create(); stage.ShowPattern("flex_" + f.id);
        var sh = MakeSheet(root, f.name);
        var img = new VisualElement(); img.style.width = img.style.height = 320; img.style.alignSelf = Align.Center; Radius(img, 20);
        img.style.backgroundImage = Background.FromRenderTexture(stage.Texture); sh.body.Add(img);
        foreach (var t in f.tips) sh.body.Add(Sub("• " + t));
        sh.onClose = () => { stage.Hide(); root.Remove(sh.wrap); }; sh.Open();
    }

    // ---- camera: progress photo or squat form check ----
    WebCamTexture webcam; RenderTexture camRT; PoseRunner pose; RepTracker reps; Label formReps, formTips; bool formMode; float poseEvery;

    void FormCheckScreen() => CameraScreen(photo: false);

    void CameraScreen(bool photo)
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission(Permission.Camera)) Permission.RequestUserPermission(Permission.Camera);
#endif
        StopCamera(); formMode = !photo;
        var devices = WebCamTexture.devices; if (devices.Length == 0) { toaster.Show("No camera found.", ToastKind.Warn); return; }
        var dev = devices.FirstOrDefault(d => d.isFrontFacing).name ?? devices[0].name;
        webcam = new WebCamTexture(dev, 640, 480, 30); webcam.Play();
        camRT = new RenderTexture(480, 480, 0);
        var (body, bottom) = Frame(photo ? "Progress photo" : "Squat form check", () => { StopCamera(); if (photo) FlexScreen(); else SettingsScreen(); });
        var view = new VisualElement(); view.style.width = new Length(100, LengthUnit.Percent); view.style.height = 340; Radius(view, 20);
        view.style.backgroundImage = Background.FromRenderTexture(camRT); body.Add(view); body.Add(Gap(8));
        if (photo)
        {
            body.Add(Sub("Stand in the middle, same pose and light as last time."));
            bottom.Add(Btn("Take photo", Kind.Primary, () =>
            {
                var tex = new Texture2D(camRT.width, camRT.height, TextureFormat.RGB24, false); var prev = RenderTexture.active; RenderTexture.active = camRT;
                tex.ReadPixels(new Rect(0, 0, camRT.width, camRT.height), 0, 0); tex.Apply(); RenderTexture.active = prev;
                var dir = System.IO.Path.Combine(Application.persistentDataPath, "photos"); System.IO.Directory.CreateDirectory(dir);
                System.IO.File.WriteAllBytes(System.IO.Path.Combine(dir, $"{DateTime.Now:yyyy-MM-dd_HHmmss}.png"), tex.EncodeToPNG()); Destroy(tex);
                Store.Db.photoLog.Add(new DateEntry { date = Dates.Today() }); Store.Save();
                toaster.Show("Photo saved on this phone.", ToastKind.Success);
            }));
            return;
        }
        body.Add(Sub("Prop the phone up, step back so your whole body is in the middle, then squat. Form tips only, not medical advice."));
        formReps = Game("0 reps", 28); formTips = Sub("Waiting for you…"); body.Add(formReps); body.Add(formTips);
        try { pose = new PoseRunner(); } catch (Exception e) { formTips.text = "Form check can't start on this phone: " + e.Message; }
        reps = new RepTracker();
        bottom.Add(Btn("Done", Kind.Primary, () => { StopCamera(); SettingsScreen(); }));
    }

    void LateUpdate()
    {
        if (webcam == null || !webcam.isPlaying || webcam.width < 32) return;
        float s = Mathf.Min(webcam.width, webcam.height);
        Graphics.Blit(webcam, camRT, new Vector2(s / webcam.width, s / webcam.height), new Vector2((1 - s / webcam.width) / 2, (1 - s / webcam.height) / 2));
        if (!formMode || pose == null || (poseEvery -= Time.deltaTime) > 0) return;
        poseEvery = 1 / 15f; // about 15 checks a second
        var p = pose.Run(webcam);
        if (p == null) { formTips.text = "Step into the middle so Kara can see all of you."; return; }
        int before = reps.reps; FormRules.Step(reps, p, (long)(Time.time * 1000));
        if (reps.reps != before)
        {
            formReps.text = $"{reps.reps} reps";
            formTips.text = reps.lastTips.Count == 0 ? "Great rep!" : string.Join("\n", reps.lastTips);
        }
    }
    void StopCamera()
    {
        if (webcam != null) { webcam.Stop(); Destroy(webcam); webcam = null; }
        pose?.Dispose(); pose = null; if (camRT) { camRT.Release(); camRT = null; }
    }
}
