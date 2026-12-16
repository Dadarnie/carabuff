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
        public bool custom, unsure; public string demoOf; // F9 own exercises (demoOf = the "Like…" move's demo)
    }
    [Serializable] public class ExerciseList { public List<Exercise> items = new(); }

    // The library, filled once at start (the Unity side reads the JSON; tests read the same file).
    public static class Library
    {
        static Dictionary<string, Exercise> byId = new(); static List<Exercise> all = new();
        public static void Set(IEnumerable<Exercise> list) { all = new(list); byId = new(); foreach (var e in all) byId[e.id] = e; }
        public static Exercise Get(string id) => id != null && byId.TryGetValue(id, out var e) ? e : null;
        public static IReadOnlyList<Exercise> All => all; // library order, like EXERCISES
        public static readonly string[] Joints = { "knee", "back", "shoulder", "wrist", "neck" };

        // F9: your own exercises join the library (src/data/exercises.js registerCustom). Safe to call again: old ones are replaced.
        public static void RegisterCustom(IEnumerable<CustomExercise> list)
        {
            all.RemoveAll(e => e.custom); foreach (var k in new List<string>(byId.Keys)) if (byId[k].custom) byId.Remove(k);
            foreach (var c in list ?? new List<CustomExercise>())
            {
                if (c?.id == null || byId.ContainsKey(c.id)) continue;
                var like = Get(c.like);
                var e = new Exercise
                {
                    id = c.id, name = c.name, muscle = c.muscle ?? like?.muscle ?? "core", secondary = c.secondary ?? like?.secondary ?? new(),
                    stresses = c.unsure ? new List<string>(Joints) : c.stresses ?? new(), equipment = c.equipment ?? like?.equipment ?? "bodyweight", load = c.load,
                    place = c.place?.Count > 0 ? c.place : new List<string> { "gym", "home" }, repRange = c.repRange ?? new[] { 8, 12 }, restSec = c.restSec ?? 90,
                    unit = c.load == "timed" ? "s" : "reps", increment = 2.5f, progression = "double", custom = true, unsure = c.unsure, demoOf = c.like, level = c.gentle ? "gentle" : "normal",
                    how = c.steps?.Count > 0 ? c.steps : like?.how ?? new List<string> { "Set up.", "Do the move with control.", "Return to the start." },
                    cues = like?.cues ?? new(), mistake = like?.mistake ?? "",
                };
                all.Add(e); byId[e.id] = e;
            }
        }
    }
}
