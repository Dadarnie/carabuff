using System.IO;
using Carabuff.Engine;
using Newtonsoft.Json;
using UnityEngine;

// The app's data (Engine.Db) saved on the phone as one JSON file, same shape as the web app's backup.
public static class Store
{
    static string Path => System.IO.Path.Combine(Application.persistentDataPath, "carabuff.json");
    static readonly JsonSerializerSettings Opts = new() { NullValueHandling = NullValueHandling.Ignore, ObjectCreationHandling = ObjectCreationHandling.Replace };
    static Db db;

    public static Db Db
    {
        get
        {
            if (db != null) return db;
            if (Library.All.Count == 0) Library.Set(JsonUtility.FromJson<ExerciseList>(Resources.Load<TextAsset>("Data/exercises").text).items);
            try { db = File.Exists(Path) ? JsonConvert.DeserializeObject<Db>(File.ReadAllText(Path), Opts) : null; }
            catch (System.Exception e) { Debug.LogWarning("Save unreadable, starting fresh: " + e.Message); File.Copy(Path, Path + ".bad", true); }
            db ??= new Db { profile = null };
            if (db.pendingPlan != null && string.CompareOrdinal(Dates.Today(), db.pendingPlan.from) >= 0) { db.plan = db.pendingPlan.plan; db.pendingPlan = null; }
            Sync(); return db;
        }
    }
    public static bool Onboarded => Db.profile?.createdAt != null;

    // Custom split days (F25) are looked up by PlanBuilder.DayFor.
    static void Sync() => PlanBuilder.Custom = db?.plan?.days ?? new System.Collections.Generic.Dictionary<string, Day>();

    public static void Save()
    {
        Sync();
        var tmp = Path + ".tmp"; // write then swap, so a crash never leaves half a file
        File.WriteAllText(tmp, JsonConvert.SerializeObject(Db, Formatting.None, Opts));
        if (File.Exists(Path)) File.Delete(Path);
        File.Move(tmp, Path);
    }

    // F12 backup: same file as the web app's (app, version, exportedAt, data), so backups move both ways.
    public static string Export() => JsonConvert.SerializeObject(new { app = "carabuff", version = 1, exportedAt = System.DateTime.UtcNow.ToString("o"), data = Db }, Formatting.Indented, Opts);
    public static void Import(string text)
    {
        Newtonsoft.Json.Linq.JObject j;
        try { j = Newtonsoft.Json.Linq.JObject.Parse(text); } catch { throw new System.Exception("This is not a Carabuff backup."); }
        if ((string)j["app"] != "carabuff" || j["data"] == null) throw new System.Exception("This is not a Carabuff backup.");
        if ((int?)j["version"] > 1) throw new System.Exception("This backup is from a newer Carabuff. Update the app first.");
        Db d;
        try { d = j["data"].ToObject<Db>(JsonSerializer.Create(Opts)); } catch { throw new System.Exception("The backup file is damaged."); }
        if (d?.profile == null || d.plan?.week == null) throw new System.Exception("The backup file is damaged.");
        db = d; Save();
    }
}
