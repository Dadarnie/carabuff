using System.Collections.Generic;
using System.Linq;

// F1 safety screener (src/screens/Onboarding.jsx SCREENER, EXTRAS, needsGentle). Answers live in Profile.screener.
namespace Carabuff.Engine
{
    public static class Safety
    {
        public static readonly (string id, string q)[] Questions = { ("heart", "Heart condition?"), ("bp", "High blood pressure?"), ("joint", "Joint or back problem?"), ("preg", "Pregnant?"), ("dizzy", "Dizziness or chest pain when active?") };
        // Extra things Kara understands. gentle: true also starts gentle mode.
        public static readonly (string id, string label, string sub, bool gentle)[] Extras =
        {
            ("teen", "Under 18", "Lighter weights, focus on form", false), ("senior", "65 or older", "More balance work, longer rests", false),
            ("asthma", "Asthma", "Longer warm-ups, inhaler nearby", false), ("diabetes", "Diabetes", "Snack nearby, check sugar", false),
            ("injury", "Recent injury or surgery", "Starts gentle until you’re cleared", true), ("overweight", "Joints feel heavy", "Low-impact cardio, no jumping", false),
        };
        public static bool Yes(IDictionary<string, bool> s, string id) => s != null && s.TryGetValue(id, out var v) && v;
        public static bool NeedsGentle(IDictionary<string, bool> s) => Questions.Any(q => Yes(s, q.id)) || Extras.Any(e => e.gentle && Yes(s, e.id));
    }
}
