using System.Collections.Generic;

// The G-0 list. The base is Kara's gym (inside): you build equipment instead of houses. Only the squat rack is buildable in G-0.
public class BuildingDef
{
    public string id, name; public int size; public UnityEngine.Color color;
    public Dictionary<Res, int> cost; public int buildSeconds;
}

public static class BuildingDefs
{
    public static readonly List<BuildingDef> All = new()
    {
        new() { id = "desk", name = "Front Desk", size = 3, color = new(0.78f, 1f, 0f), cost = new() { { Res.Iron, 0 } }, buildSeconds = 0 },
        new() { id = "rack", name = "Squat Rack", size = 2, color = new(0.2f, 0.25f, 0.42f), cost = new() { { Res.Iron, 50 } }, buildSeconds = 30 },
    };
    public static BuildingDef Get(string id) => All.Find(b => b.id == id);
}
