using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/adapt.js (F4): the adaptive workout. Plain rules, no AI.
namespace Carabuff.Engine
{
    public class WorkoutRow { public string id, name, swappedFrom, why; public int sets, restSec; public int[] repRange; }
    public class AdaptedWorkout { public bool rest, optionalExtraSet; public List<WorkoutRow> exercises = new(); public List<string> notes = new(); }

    public static class Adapt
    {
        static readonly string[] FreeWeights = { "barbell", "dumbbell" };

        public static AdaptedWorkout Workout(Day day, Checkin checkin = null, Profile profile = null, string place = "gym", IReadOnlyList<Exercise> library = null)
        {
            checkin ??= new Checkin(); profile ??= new Profile(); library ??= Library.All;
            var byId = library.ToDictionary(e => e.id);
            var pain = checkin.pain ?? new Dictionary<string, string>();
            var sharp = pain.Where(p => p.Value == "sharp").Select(p => p.Key).ToList();
            if (sharp.Count > 0) return new AdaptedWorkout { rest = true, notes = { $"Sharp {string.Join(", ", sharp)} pain: rest today. See a doctor if it persists." } };

            var sore = pain.Where(p => p.Value == "mild").Select(p => p.Key).ToList();
            bool lowEnergy = checkin.energy == "low" || (checkin.mood != null && checkin.mood <= 2);
            var w = new AdaptedWorkout();
            if (lowEnergy) w.notes.Add("Low energy: fewer sets today. Showing up still counts.");

            bool Fits(Exercise e) => !e.stresses.Any(sore.Contains) && (!profile.gentleMode || e.level == "gentle") && e.place.Contains(place);
            var used = new HashSet<string>(day.items.Select(i => i.id)); // never swap into a move the day already has
            foreach (var item in day.items)
            {
                var orig = byId[item.id]; var pick = orig; string reason = null;
                List<Exercise> Candidates() => orig.swaps.Select(id => byId.TryGetValue(id, out var x) ? x : null).Concat(library.Where(e => e.muscle == orig.muscle))
                    .Where(e => e != null && e.id != orig.id && !used.Contains(e.id) && Fits(e)).ToList();

                if (!Fits(orig))
                {
                    var causes = orig.stresses.Where(sore.Contains).ToList();
                    if (profile.gentleMode && orig.level != "gentle") causes.Add("gentle mode");
                    if (!orig.place.Contains(place)) causes.Add(place);
                    pick = Candidates().FirstOrDefault(); reason = string.Join(", ", causes);
                    if (pick == null)
                    {
                        // No safe swap: a mildly sore joint is still trained, just lighter. Anything else is dropped.
                        if (!profile.gentleMode && orig.place.Contains(place)) w.exercises.Add(Row(orig, Math.Max(1, item.sets - 1), null, $"Lighter today ({reason})"));
                        else w.notes.Add($"{orig.name} skipped today ({reason}).");
                        continue;
                    }
                }
                else if (profile.quietMode && FreeWeights.Contains(orig.equipment))
                {
                    var machine = Candidates().FirstOrDefault(e => e.equipment == "machine");
                    if (machine != null) { pick = machine; reason = "quiet mode"; }
                }
                used.Add(pick.id);
                int sets = lowEnergy ? Math.Max(1, (int)Js.Round(item.sets * 0.7)) : item.sets;
                int rest = profile.gentleMode ? (int)Js.Round(pick.restSec * 1.5) : pick.restSec;
                if (pick == orig && item.restSec is int own) rest = profile.gentleMode ? (int)Js.Round(own * 1.5) : own; // the split's own rest
                var row = Row(pick, sets, pick == orig ? null : orig, reason != null && pick != orig ? $"{orig.name} swapped for {pick.name} ({reason})" : null, rest);
                if (pick == orig && item.reps is { Length: 2 }) row.repRange = item.reps;
                w.exercises.Add(row);
            }
            w.optionalExtraSet = checkin.energy == "high" && !lowEnergy;
            return w;
        }

        static WorkoutRow Row(Exercise e, int sets, Exercise from, string why, int? restSec = null) =>
            new() { id = e.id, name = e.name, sets = sets, repRange = e.repRange, restSec = restSec ?? e.restSec, swappedFrom = from?.id, why = why };
    }
}
