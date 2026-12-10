using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Newtonsoft.Json.Linq;

// Port of src/engine/avatar.js (G1 muscle sizes from real training) and leaders.js (F19 share-code leaderboard).
namespace Carabuff.Engine
{
    public record MuscleSize(double size, int level, double weekly, double best);

    public static class Avatar
    {
        public static readonly string[] Groups = { "legs", "back", "chest", "shoulders", "arms", "core" };
        public const double Full = 16;
        static Dictionary<string, double> Window(List<Session> sessions, string end)
        {
            var start = Dates.AddDays(end, -27);
            var inWin = sessions.Where(s => string.CompareOrdinal(s.date, start) >= 0 && string.CompareOrdinal(s.date, end) <= 0).ToList();
            var sets = Coach.WeeklySets(inWin).ToDictionary(r => r.muscle, r => r.sets);
            return Groups.ToDictionary(g => g, g => sets.GetValueOrDefault(g) / 4);
        }
        static double SizeOf(double avg) => Math.Min(1, avg / Full);
        public static Dictionary<string, MuscleSize> Sizes(List<Session> sessions, string today)
        {
            var now = Window(sessions, today); var best = Groups.ToDictionary(g => g, _ => 0.0);
            foreach (var s in sessions) { if (string.CompareOrdinal(s.date, today) > 0) continue; var w = Window(sessions, s.date); foreach (var g in Groups) best[g] = Math.Max(best[g], SizeOf(w[g])); }
            return Groups.ToDictionary(g => g, g => { var size = Math.Max(SizeOf(now[g]), best[g] / 2); return new MuscleSize(size, (int)Js.Round(size * 10), Js.Round(now[g] * 10) / 10, best[g]); });
        }
    }

    public static class Leaders
    {
        public static (int points, int days) WeekPoints(Db db, string weekStart, string today)
        {
            bool In(string d) => string.CompareOrdinal(d, weekStart) >= 0 && string.CompareOrdinal(d, today) <= 0;
            var days = db.sessions.Select(x => x.date).Concat(db.missions.Select(x => x.date)).Concat(db.cardio.Select(x => x.date)).Where(In).Distinct().Count();
            int pts = db.sessions.Count(s => In(s.date)) * Xp.SessionXp + db.missions.Count(m => In(m.date)) * Xp.MissionXp
                + db.cardio.Select(c => c.date).Where(In).Distinct().Count() * Xp.CardioXp + db.checkins.Select(c => c.date).Where(In).Distinct().Count() * Xp.Checkin
                + Xp.PrEvents(db.sessions).Count(p => In(p.date)) * Xp.Pr;
            return (pts, days);
        }
        public static string MyCode(Friend me)
        {
            var o = new JObject { ["v"] = 1, ["id"] = me.id, ["n"] = (me.name ?? "Me")[..Math.Min(20, (me.name ?? "Me").Length)], ["w"] = me.week, ["p"] = me.points, ["d"] = me.days, ["s"] = me.streak, ["l"] = me.level, ["a"] = me.avatar ?? "man" };
            return "CB1." + Convert.ToBase64String(Encoding.UTF8.GetBytes(o.ToString(Newtonsoft.Json.Formatting.None))).TrimEnd('=');
        }
        public static Friend ParseCode(string code)
        {
            var raw = new string((code ?? "").Where(c => !char.IsWhiteSpace(c)).ToArray());
            if (!raw.StartsWith("CB1.")) throw new Exception("That isn’t a Carabuff code. It starts with CB1.");
            JObject o;
            try { var b = raw[4..]; b += new string('=', (4 - b.Length % 4) % 4); o = JObject.Parse(Encoding.UTF8.GetString(Convert.FromBase64String(b))); }
            catch { throw new Exception("That code looks damaged. Ask your friend to copy it again."); }
            if ((int?)o["v"] != 1 || o["id"] == null || o["p"]?.Type is not (JTokenType.Integer or JTokenType.Float) || !System.Text.RegularExpressions.Regex.IsMatch((string)o["w"] ?? "", @"^\d{4}-\d{2}-\d{2}$"))
                throw new Exception("That code looks damaged. Ask your friend to copy it again.");
            var n = (string)o["n"] ?? "Friend";
            return new Friend { id = (string)o["id"], name = n[..Math.Min(20, n.Length)], week = (string)o["w"], points = Math.Max(0, Math.Min(5000, (int)(double)o["p"])), days = Math.Min(7, (int?)o["d"] ?? 0), streak = (int?)o["s"] ?? 0, level = (int?)o["l"] ?? 1, avatar = (string)o["a"] == "woman" ? "woman" : "man" };
        }
        public static (List<(Friend f, bool you, int rank)> ranked, List<Friend> stale) Board(Friend me, IEnumerable<Friend> friends, string week)
        {
            var latest = friends.GroupBy(f => f.id).Select(g => g.OrderByDescending(f => f.week, StringComparer.Ordinal).First()).ToList();
            var all = new[] { (f: me, you: true) }.Concat(latest.Where(f => f.week == week).Select(f => (f, you: false))).OrderByDescending(x => x.f.points).ThenByDescending(x => x.f.days).ToList();
            return (all.Select((x, i) => (x.f, x.you, i + 1)).ToList(), latest.Where(f => f.week != week).ToList());
        }
    }
}
