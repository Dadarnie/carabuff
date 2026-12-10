using System;
using System.Collections.Generic;

// The four resources from game-plan.md §3. Plain C#, no Unity types, so the rules can be tested on their own.
public enum Res { Iron, Energy, Gems, Coins }

[Serializable]
public class Bank
{
    public int iron, energy, gems, coins;

    public int Get(Res r) => r switch { Res.Iron => iron, Res.Energy => energy, Res.Gems => gems, _ => coins };

    public void Add(Res r, int n)
    {
        switch (r) { case Res.Iron: iron += n; break; case Res.Energy: energy += n; break; case Res.Gems: gems += n; break; default: coins += n; break; }
    }

    public bool CanPay(Dictionary<Res, int> cost) { foreach (var c in cost) if (Get(c.Key) < c.Value) return false; return true; }

    public bool Pay(Dictionary<Res, int> cost)
    {
        if (!CanPay(cost)) return false;
        foreach (var c in cost) Add(c.Key, -c.Value);
        return true;
    }
}
