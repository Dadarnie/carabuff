using System;
using System.Collections.Generic;

// One entry of the exercise library (src/data/exercises.js → Resources/Data/exercises.json).
namespace Carabuff.Engine
{
    [Serializable]
    public class Exercise
    {
        public string id, name, muscle, level, equipment, progression, unit, easier, harder, load;
        public List<string> secondary = new(), stresses = new(), place = new(), swaps = new(), how = new(), cues = new();
        public string mistake;
        public int[] repRange; public float increment = 2.5f; public int restSec = 90;
    }
    [Serializable] public class ExerciseList { public List<Exercise> items = new(); }

    // The library, filled once at start (the Unity side reads the JSON; tests read the same file).
    public static class Library
    {
        static Dictionary<string, Exercise> byId = new(); static List<Exercise> all = new();
        public static void Set(IEnumerable<Exercise> list) { all = new(list); byId = new(); foreach (var e in all) byId[e.id] = e; }
        public static Exercise Get(string id) => id != null && byId.TryGetValue(id, out var e) ? e : null;
        public static IReadOnlyList<Exercise> All => all; // library order, like EXERCISES
    }
}
