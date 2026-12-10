using System.IO;
using Carabuff.Engine;
using UnityEngine;
// Batch check for the M4 demos: Unity -batchmode -projectPath game -executeMethod DemoSnapshot.Run -quit  (no -nographics)
// Writes start and end poses of a few exercises to Logs/demo-*.png.
public static class DemoSnapshot
{
    public static void Run()
    {
        Library.Set(JsonUtility.FromJson<ExerciseList>(File.ReadAllText("Assets/Resources/Data/exercises.json")).items);
        var s = DemoStage.Create();
        foreach (var id in new[] { "back_squat", "bench_press", "band_row", "lat_pulldown" })
            foreach (var t in new[] { 0f, 1f }) s.Snapshot(id, t, $"Logs/demo-{id}-{t}.png");
        Object.DestroyImmediate(s.gameObject);
        Debug.Log("DemoSnapshot done");
    }
}
