using System;
using System.Collections.Generic;

// Workout → resources (game-plan.md §3). G-0 keeps it simple; the full v1 rules engine gets ported in G-1.
[Serializable]
public class LoggedSet { public string exercise; public int reps; public float weightKg; public bool isPR; }

public static class WorkoutRewards
{
    public const int DailyIronCap = 300;   // over-training never pays more (game-plan.md §8)

    // Iron: 10 per set plus a little for volume; a PR set doubles. Energy: 5 per cardio minute. Coins: 20 for showing up.
    public static Dictionary<Res, int> For(List<LoggedSet> sets, int cardioMinutes, int ironEarnedToday)
    {
        int iron = 0;
        foreach (var s in sets)
        {
            int v = 10 + (int)Math.Min(20, s.reps * Math.Max(1f, s.weightKg) / 50f);
            iron += s.isPR ? v * 2 : v;
        }
        iron = Math.Max(0, Math.Min(iron, DailyIronCap - ironEarnedToday));
        return new Dictionary<Res, int> { { Res.Iron, iron }, { Res.Energy, cardioMinutes * 5 }, { Res.Coins, sets.Count > 0 || cardioMinutes > 0 ? 20 : 0 } };
    }
}
