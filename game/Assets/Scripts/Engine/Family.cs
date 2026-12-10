using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;

// Port of src/engine/family.js (F16/F19 co-op): invite codes, the weekly family quest and the co-op board.
namespace Carabuff.Engine
{
    public class Member { public string name, week, face; public int points, moves, streak; public bool gentle; }

    public static class Family
    {
        const string Letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
        public static readonly string[] Faces = { "😄", "🙂", "😐", "😴", "🤕" };

        public static string NewCode(Func<double> rand = null)
        {
            var r = new Random(); rand ??= r.NextDouble;
            return new string(Enumerable.Range(0, 6).Select(_ => Letters[(int)Math.Floor(rand() * Letters.Length)]).ToArray());
        }
        public static string CleanCode(string s) { var c = Regex.Replace((s ?? "").ToUpperInvariant(), "[^A-Z0-9]", ""); return c.Length > 6 ? c.Substring(0, 6) : c; }

        // Only this week's numbers count; stale rows show 0.
        static Member Fresh(Member m, string week) => m.week == week ? m : new Member { name = m.name, week = m.week, face = m.face, streak = m.streak, gentle = m.gentle };

        public static (int done, int goal, int pct) Quest(IEnumerable<Member> members, string week, int goal)
        {
            int done = members.Sum(m => Fresh(m, week).moves);
            return (done, goal, (int)Math.Min(100, Js.Round(done * 100.0 / Math.Max(1, goal))));
        }

        // Ranked by streak, then moves. Gentle members are listed apart, never ranked.
        public static (List<Member> ranked, List<Member> gentle) CoopBoard(IEnumerable<Member> members, string week)
        {
            var rows = members.Select(m => Fresh(m, week)).ToList();
            return (rows.Where(m => !m.gentle).OrderByDescending(m => m.streak).ThenByDescending(m => m.moves).ToList(), rows.Where(m => m.gentle).ToList());
        }
    }
}
