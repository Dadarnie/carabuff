using System.IO;
using Carabuff.Engine;
using UnityEngine;
// Loads the same exercise library the app uses, once per test run.
public static class TestLib
{
    static bool loaded;
    public static void Load() { if (loaded) return; Library.Set(JsonUtility.FromJson<ExerciseList>(File.ReadAllText("Assets/Resources/Data/exercises.json")).items); loaded = true; }
}
