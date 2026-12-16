using Carabuff.Engine;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using NUnit.Framework;

// F12: a web-app backup keeps everything through Unity (screener, units, own exercises, and web-only data).
public class BackupTests
{
    static readonly JsonSerializerSettings Opts = new() { NullValueHandling = NullValueHandling.Ignore, ObjectCreationHandling = ObjectCreationHandling.Replace };
    [Test] public void WebBackupRoundTrips()
    {
        var web = @"{""profile"":{""units"":""lb"",""dist"":""mi"",""advanced"":true,""remindTime"":""07:00"",""haptics"":false,""plates"":{""lb"":[45,25,10]},
            ""screener"":{""joint"":true,""teen"":true},""mystery"":1},""customExercises"":[{""id"":""my_x"",""name"":""Band thing"",""muscle"":""back"",""like"":""bench_press""}],
            ""badges"":[{""id"":""m7"",""earnedAt"":""2026-01-01""}]}";
        var d = JsonConvert.DeserializeObject<Db>(web, Opts);
        Assert.AreEqual("07:00", d.profile.remindAt); Assert.IsTrue(Safety.Yes(d.profile.screener, "teen")); Assert.AreEqual(false, d.profile.haptics);
        Assert.AreEqual("my_x", d.customExercises[0].id);
        var back = JObject.Parse(JsonConvert.SerializeObject(d, Opts));
        Assert.AreEqual("m7", (string)back["badges"][0]["id"]); Assert.AreEqual(1, (int)back["profile"]["mystery"]);
        Assert.AreEqual("07:00", (string)back["profile"]["remindTime"]); Assert.AreEqual("mi", (string)back["profile"]["dist"]);
        Assert.AreEqual(45, (double)back["profile"]["plates"]["lb"][0]);
        Assert.IsTrue(JsonConvert.DeserializeObject<Db>(@"{""profile"":{""remindAt"":""12:00""}}", Opts).profile.remindAt == "12:00");
    }
    [Test] public void OwnExerciseJoinsLibrary()
    {
        TestLib.Load();
        Library.RegisterCustom(new System.Collections.Generic.List<CustomExercise> { new CustomExercise { id = "my_y", name = "Band fly", muscle = "chest", like = "bench_press" }, new CustomExercise { id = "my_z", name = "Odd", unsure = true } });
        Assert.AreEqual("bench_press", Library.Get("my_y").demoOf); CollectionAssert.AreEqual(Library.Get("bench_press").how, Library.Get("my_y").how);
        Assert.AreEqual(5, Library.Get("my_z").stresses.Count);
        Library.RegisterCustom(null); Assert.IsNull(Library.Get("my_y"));
    }
    [Test] public void ExtrasCanNeedGentle()
    {
        var s = new System.Collections.Generic.Dictionary<string, bool> { ["teen"] = true };
        Assert.IsFalse(Safety.NeedsGentle(s)); s["injury"] = true; Assert.IsTrue(Safety.NeedsGentle(s));
    }
}
