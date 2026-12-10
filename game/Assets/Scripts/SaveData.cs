using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

// Local save (game-plan.md §6): one JSON file in the app's private folder.
[Serializable] public class Placed { public string id; public int x, y, level = 1; public long readyAtUnix; }

[Serializable]
public class SaveData
{
    public Bank bank = new();
    public List<Placed> buildings = new();
    public string ironDay = ""; public int ironToday;
    public int xp; public List<string> workoutDays = new();
    public int Level => 1 + xp / 200; public int XpInLevel => xp % 200;
    public int Streak { get { int n = 0; var d = DateTime.Now.Date; if (!workoutDays.Contains(d.ToString("yyyy-MM-dd"))) d = d.AddDays(-1); while (workoutDays.Contains(d.ToString("yyyy-MM-dd"))) { n++; d = d.AddDays(-1); } return n; } }

    static string PathOf => System.IO.Path.Combine(Application.persistentDataPath, "gym.json"); // gym.json: the old town save is ignored

    public static SaveData Load()
    {
        try { if (File.Exists(PathOf)) return JsonUtility.FromJson<SaveData>(File.ReadAllText(PathOf)); }
        catch (Exception e) { Debug.LogWarning("Save unreadable, starting fresh: " + e.Message); }
        var s = new SaveData();
        s.buildings.Add(new Placed { id = "desk", x = 1, y = 1 });
        return s;
    }

    public void Save() => File.WriteAllText(PathOf, JsonUtility.ToJson(this, true));
}
