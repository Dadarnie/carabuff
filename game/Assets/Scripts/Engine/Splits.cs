using System.Collections.Generic;
using System.Linq;

// Port of src/data/splits.js and src/data/ladders.js (F2 splits, F23 ladders).
namespace Carabuff.Engine
{
    public class DayItem { public string id; public int sets; public string ladderId; public int[] reps; public int? restSec; } // reps/restSec: the split builder's own picks (F25)
    public class Day { public string name, title, type; public List<DayItem> items = new(); }
    public record SplitDef(string name, int[] slots, string[] days);
    public record LadderDef(string id, string name, string[] steps);

    public static class Splits
    {
        static Day D(string name, string title, params (string id, int sets)[] items) => new() { name = name, title = title, items = items.Select(i => new DayItem { id = i.id, sets = i.sets }).ToList() };

        public static Day GentleDay => D("Gentle full body", null, ("chair_sit_to_stand", 1), ("wall_push_up", 1), ("band_row", 1), ("band_overhead_press", 1), ("heel_raise", 1), ("single_leg_stand", 1));

        public static readonly Dictionary<string, Day> Days = new()
        {
            ["full_a"] = D("Full body A", "Full body", ("back_squat", 3), ("bench_press", 3), ("barbell_row", 3), ("overhead_press", 3), ("romanian_deadlift", 2), ("db_curl", 2)),
            ["full_b"] = D("Full body B", "Full body", ("leg_press", 3), ("db_bench_neutral", 3), ("lat_pulldown", 3), ("lateral_raise", 3), ("hip_thrust", 3), ("triceps_pushdown", 2)),
            ["upper_a"] = D("Upper A", "Upper day", ("bench_press", 4), ("barbell_row", 3), ("overhead_press", 3), ("lat_pulldown", 3), ("db_curl", 2)),
            ["upper_b"] = D("Upper B", "Upper day", ("db_bench_neutral", 3), ("seated_cable_row", 3), ("landmine_press", 3), ("chest_press_machine", 3), ("lateral_raise", 3), ("triceps_pushdown", 2)),
            ["lower_a"] = D("Lower A", "Leg day", ("back_squat", 3), ("romanian_deadlift", 3), ("leg_press", 2), ("leg_curl", 2), ("heel_raise", 2)),
            ["lower_b"] = D("Lower B", "Leg day", ("deadlift", 3), ("leg_press", 2), ("hip_thrust", 3), ("lunge", 2), ("single_leg_heel_raise", 2)),
            ["push"] = D("Push", "Push day", ("bench_press", 4), ("overhead_press", 3), ("db_bench_neutral", 3), ("lateral_raise", 3), ("triceps_pushdown", 3)),
            ["pull"] = D("Pull", "Pull day", ("barbell_row", 3), ("lat_pulldown", 3), ("seated_cable_row", 3), ("chest_supported_row", 2), ("db_curl", 2)),
            ["legs"] = D("Legs", "Leg day", ("back_squat", 3), ("romanian_deadlift", 2), ("leg_press", 2), ("leg_curl", 2), ("heel_raise", 2)),
        };

        public static readonly Dictionary<int, SplitDef> ByDays = new()
        {
            [2] = new("Full body, 2 days", new[] { 0, 3 }, new[] { "full_a", "full_b" }),
            [3] = new("Full body, 3 days", new[] { 0, 2, 4 }, new[] { "full_a", "full_b", "full_a" }),
            [4] = new("Upper / lower, 4 days", new[] { 0, 1, 3, 4 }, new[] { "upper_a", "lower_a", "upper_b", "lower_b" }),
            [5] = new("Push / pull / legs + upper / lower", new[] { 0, 1, 2, 4, 5 }, new[] { "push", "pull", "legs", "upper_a", "lower_b" }),
            [6] = new("Push / pull / legs, 6 days", new[] { 0, 1, 2, 3, 4, 5 }, new[] { "push", "pull", "legs", "push", "pull", "legs" }),
        };

        public static readonly LadderDef[] HomeLadders =
        {
            new("home_squat", "Squat", new[] { "chair_sit_to_stand", "bodyweight_squat", "split_squat", "bulgarian_split_squat" }),
            new("home_push", "Push", new[] { "wall_push_up", "incline_push_up", "knee_push_up", "push_up" }),
            new("home_hinge", "Hinge", new[] { "glute_bridge", "single_leg_glute_bridge", "backpack_hip_thrust" }),
            new("home_pull", "Pull", new[] { "band_row", "towel_door_row", "inverted_row" }),
            new("home_core", "Core", new[] { "dead_bug", "plank", "side_plank" }),
            new("home_balance", "Balance and carry", new[] { "single_leg_stand", "backpack_carry" }),
        };
        public static readonly LadderDef[] CaliLadders =
        {
            new("cali_push", "Push", new[] { "incline_push_up", "push_up", "diamond_push_up", "archer_push_up", "one_arm_push_up" }),
            new("cali_pull", "Pull", new[] { "dead_hang", "scapular_pull", "negative_pull_up", "band_assisted_pull_up", "pull_up", "chest_to_bar", "muscle_up" }),
            new("cali_dip", "Dip", new[] { "bench_dip", "support_hold", "negative_dip", "dips" }),
            new("cali_legs", "Legs", new[] { "bodyweight_squat", "split_squat", "bulgarian_split_squat", "shrimp_squat", "pistol_squat" }),
            new("cali_core", "Core", new[] { "plank", "hollow_hold", "tuck_l_sit", "l_sit" }),
            new("cali_handstand", "Handstand", new[] { "wall_plank", "wall_walk", "wall_handstand", "freestanding_handstand" }),
        };
        public static IEnumerable<LadderDef> AllLadders => HomeLadders.Concat(CaliLadders);

        // Easier / harder variant: the ladder neighbours first, then the exercise's own fields.
        public static (string easier, string harder) Variants(string id)
        {
            string easier = null, harder = null;
            foreach (var l in AllLadders)
            {
                int i = System.Array.IndexOf(l.steps, id); if (i < 0) continue;
                easier ??= i > 0 ? l.steps[i - 1] : null; harder ??= i + 1 < l.steps.Length ? l.steps[i + 1] : null;
            }
            var e = Library.Get(id);
            return (easier ?? e?.easier, harder ?? e?.harder);
        }
    }

    // Port of src/engine/ladder.js: a step unlocks after the top of its rep range in every set, 2 sessions in a row.
    public record LadderProgress(int index, string exerciseId, int streak, List<(string id, string date)> unlockedAt, int toGo);
    public static class Ladder
    {
        public static LadderProgress Step(LadderDef ladder, IEnumerable<Session> oldestFirst)
        {
            int index = 0, streak = 0; var unlocked = new List<(string, string)>();
            foreach (var s in oldestFirst)
            {
                if (index >= ladder.steps.Length - 1) break;
                var id = ladder.steps[index];
                var log = s.exercises.FirstOrDefault(e => e.id == id); if (log == null) continue;
                int top = Library.Get(id).repRange[1];
                streak = log.sets.Count > 0 && log.sets.All(x => x.reps >= top) ? streak + 1 : 0;
                if (streak >= 2) { index++; streak = 0; unlocked.Add((ladder.steps[index], s.date)); }
            }
            return new LadderProgress(index, ladder.steps[index], streak, unlocked, index < ladder.steps.Length - 1 ? 2 - streak : 0);
        }
        public static Day DayFrom(string name, IEnumerable<LadderDef> ladders, List<Session> oldestFirst, int sets = 3) =>
            new() { name = name, items = ladders.Select(l => new DayItem { id = Step(l, oldestFirst).exerciseId, sets = sets, ladderId = l.id }).ToList() };
    }
}
