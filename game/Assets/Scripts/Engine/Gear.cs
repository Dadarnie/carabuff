using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;

// Port of src/engine/gear.js (F20): gear tips when the check-in, place or grip failure calls for it, and gear per exercise.
namespace Carabuff.Engine
{
    public record GearItem(string icon, string name, string why);

    public static class Gear
    {
        public const string SeePro = "If pain continues, see a professional.";
        static readonly string[] Press = { "chest", "shoulders" };

        public static string Tip(string id, IDictionary<string, string> pain = null, string place = "gym", IEnumerable<Session> sessions = null)
        {
            var ex = Library.Get(id); if (ex == null) return null;
            pain ??= new Dictionary<string, string>();
            bool P(string j) => pain.ContainsKey(j);
            if (P("wrist") && Press.Contains(ex.muscle)) return "Wrist discomfort on presses: try wrist wraps, neutral-grip dumbbells or a machine.";
            if (P("shoulder") && ex.muscle == "shoulders") return "Shoulder pain overhead: try a landmine press, or band or cable raises.";
            if (P("knee") && ex.muscle == "legs") return "Cold or stiff knees: knee sleeves keep them warm. They don’t fix pain.";
            if ((P("wrist") || P("hand")) && ex.muscle == "back" && ex.equipment != "band") return "Hand or finger pain when gripping: try straps, or thick or neutral handles.";
            // Grip gives out before the back: missed reps on a pull 2 sessions in a row.
            if (ex.muscle == "back" && new[] { "barbell", "dumbbell", "bar", "machine" }.Contains(ex.equipment))
            {
                var h = SessionRules.HistoryFor(id, sessions ?? Enumerable.Empty<Session>()).Take(2).ToList();
                if (h.Count == 2 && h.All(l => l.sets.Any(s => s.reps < (l.target?.reps ?? 0)))) return "Grip giving out before your back? Lasso straps help; figure-8 straps for heavy pulls.";
            }
            if (place == "home" && ex.equipment == "band") return "No gym? A set of resistance bands, a chair and a wall cover a full workout.";
            return null;
        }

        // Tips about pain always end with the "see a professional" line.
        public static string WithPro(string tip) => tip != null && Regex.IsMatch(tip, "pain|discomfort|stiff", RegexOptions.IgnoreCase) ? $"{tip} {SeePro}" : tip;

        // Whole words of the id only ("machine" must not match "chin").
        static Regex W(params string[] words) => new("(^|_)(" + string.Join("|", words) + ")(_|$)");
        static readonly Regex Pull = W("row", "pulldown", "deadlift", "rdl", "pull_up", "chin", "hang", "shrug", "carry");
        static readonly Regex Squat = W("squat", "leg_press", "lunge", "split", "pistol", "step");
        static readonly Regex Presses = W("bench", "press", "dip", "dips", "push_up");

        public static List<GearItem> For(string id)
        {
            var ex = Library.Get(id); var o = new List<GearItem>(); if (ex == null) return o;
            bool heavy = new[] { "barbell", "machine", "dumbbell" }.Contains(ex.equipment);
            bool M(string pattern) => Regex.IsMatch(id, pattern);
            if (Pull.IsMatch(id) && heavy) o.Add(new("dumbbell", "Lifting straps", "Lasso straps (or figure-8 for very heavy pulls) when your grip gives out before your back."));
            if ((Pull.IsMatch(id) || W("pull_up", "hang", "muscle_up").IsMatch(id)) && ex.equipment != "band") o.Add(new("thumb", "Chalk", "A dry grip on the bar, so sweaty hands don’t end the set early."));
            if (W("pull_up", "chin", "muscle_up").IsMatch(id) && !M("assisted|negative") || M("band_assisted_pull_up|negative_pull_up")) o.Add(new("plus", "Resistance band", "Loop it on the bar under a knee or foot for assisted reps until you can do full ones."));
            if (W("dips", "pull_up", "chin", "chest_to_bar").IsMatch(id) && !M("assisted|negative|bench")) o.Add(new("chest", "Dip belt", "Hang a plate from it to keep progressing once bodyweight reps get easy."));
            if (ex.muscle == "legs" && W("hip_thrust", "thrust", "bridge", "curl", "kick", "abduct").IsMatch(id)) o.Add(new("lamp", "Ankle cuff strap", "Clips to a cable for kickbacks, leg curls and side leg raises: great glute and hamstring alternatives."));
            if (Squat.IsMatch(id)) o.Add(new("bandage", "Knee sleeves", "Keep knees warm and feeling steady on squats. They support, they don’t fix pain."));
            if (M("^(back_squat|deadlift|romanian_deadlift|barbell_row|leg_press)$")) o.Add(new("badge", "Lifting belt", "Brace against it on heavy sets (about 80% and up). Not needed for warm-ups."));
            if (M("^(back_squat|front_squat|split_squat|bulgarian_split_squat|lunge)$")) o.Add(new("units", "Flat or lifting shoes", "A firm, flat sole keeps you stable; lifting shoes help if your ankles are stiff."));
            if (Presses.IsMatch(id) && ex.muscle != "legs") o.Add(new("hammer", "Wrist wraps", "Keep wrists stacked on heavy presses and dips."));
            if (W("push_up").IsMatch(id)) o.Add(new("dumbbell", "Push-up handles", "Neutral handles (or dumbbells) spare the wrists and let you go a little deeper."));
            if (ex.muscle == "arms" && W("curl", "triceps", "pushdown").IsMatch(id)) o.Add(new("dumbbell", "EZ bar or rope", "An angled grip is kinder to wrists and elbows than a straight bar."));
            if (ex.equipment == "band") o.Add(new("home", "Door anchor", "Turns any door into a cable station for rows, presses and pulldowns at home."));
            if (ex.muscle == "core" || W("plank", "bridge", "bug").IsMatch(id)) o.Add(new("chair", "Exercise mat", "Softer under your back, elbows and knees on floor work."));
            return o.Take(4).ToList();
        }
    }
}
