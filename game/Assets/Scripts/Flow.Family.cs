using System;
using System.Linq;
using Carabuff.Engine;
using Newtonsoft.Json.Linq;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// M7 family (port of Family.jsx, Inbox.jsx and the co-op Leaderboard): connect the family's own Supabase server,
// start or join a family by code, see the co-op board and family quest, and send hearts and nudges.
public partial class Flow
{
    FamilyClient fam; JObject famData; JArray famMembers, famCheers; string famErr; bool famBusy;

    // Out of v1 (2026-12-10): needs a server, so nothing opens this screen. If it returns: explicit opt-in, off by default, clear consent,
    // and revisit the offline QR/file-share approach from the spec instead of Supabase.
    public void OpenFamily() { fam = new FamilyClient(Store.Db.profile); FamilyScreen(); if (fam.Configured) RefreshFamily(); }

    object Me()
    {
        var db = Store.Db; var today = Dates.Today(); var st = Streak.Of(db, today); var ws = Dates.WeekStart(today);
        int moves = Streak.DayStatuses(db, today).Count(d => string.CompareOrdinal(d.date, ws) >= 0 && (d.status is "train" or "mission"));
        var ci = db.checkins.LastOrDefault(c => c.date == today);
        return new
        {
            name = db.profile.name ?? "Me", gentle = db.profile.gentleMode, streak = st.current, level = Xp.LevelFor(Xp.Total(db, today)).level,
            week = ws, points = Xp.Total(db, today), moves, face = ci?.mood is int m ? Family.Faces[5 - Mathf.Clamp(m, 1, 5)] : null, face_date = ci != null ? today : null,
        };
    }

    async void RefreshFamily()
    {
        famBusy = true; famErr = null; FamilyScreen();
        try
        {
            await fam.SignIn();
            (famData, famMembers, famCheers) = await fam.Load();
            if (famData != null) { await fam.PushMe(Me()); (famData, famMembers, famCheers) = await fam.Load(); }
        }
        catch (Exception e) { famErr = e.Message; famData = null; }
        famBusy = false; if (IsOpen) FamilyScreen();
    }
    async void FamilyDo(Func<System.Threading.Tasks.Task> job, string ok)
    {
        famBusy = true; famErr = null; FamilyScreen();
        try { await job(); if (ok != null) toaster.Show(ok, ToastKind.Success); }
        catch (Exception e) { famErr = e.Message; }
        famBusy = false; RefreshFamily();
    }

    static TextField Field(string label, string value, Action<string> changed, bool password = false)
    {
        var f = new TextField(label) { value = value ?? "", isPasswordField = password };
        f.style.marginBottom = 8; f.RegisterValueChangedCallback(e => changed(e.newValue));
        var input = f.Q(className: TextField.inputUssClassName); if (input != null) { input.style.backgroundColor = Steel; input.style.color = Ink; Radius(input, 12); Outline(input, 0, Color.clear); Pad(input, 10, 10); }
        f.labelElement.style.color = Muted; f.labelElement.style.minWidth = 70;
        return f;
    }

    void FamilyScreen()
    {
        var db = Store.Db; var p = db.profile; var (body, bottom) = Frame("Family", Close);
        if (famErr != null) { var e = Card(true, true); e.style.backgroundColor = Hex(0x5A2A12); e.style.marginBottom = 8; e.Add(Para(famErr, 14)); body.Add(e); }
        if (famBusy) body.Add(Sub("Loading…"));

        body.Add(Btn("Ranks: race your friends by code", Kind.Soft, OpenLeaders, true)); body.Add(Gap(8));
        if (!fam.Configured || p.sbToken == null && famData == null && famErr != null)
        {
            string url = p.sbUrl, key = p.sbKey, name = p.name;
            var c = Card(); c.Add(Para("Connect your family server", 16));
            c.Add(Sub("Your family's own free Supabase project (see supabase/schema.sql). Nothing else is shared: only weekly stats."));
            c.Add(Gap(6)); c.Add(Field("Your name", name, v => name = v)); c.Add(Field("URL", url, v => url = v)); c.Add(Field("Anon key", key, v => key = v, true));
            body.Add(c);
            bottom.Add(Btn("Connect", Kind.Primary, () => { p.name = name; p.sbUrl = url?.Trim(); p.sbKey = key?.Trim(); p.sbToken = null; Store.Save(); fam = new FamilyClient(p); RefreshFamily(); }));
            return;
        }
        if (famData == null)
        {
            string code = "", famName = "";
            var j = Card(); j.style.marginBottom = 10; j.Add(Para("Join a family", 16)); j.Add(Field("Code", code, v => code = v));
            j.Add(Btn("Join", Kind.Primary, () => FamilyDo(async () => await fam.Join(Family.CleanCode(code), Me()), "Joined!"), true)); body.Add(j);
            var s = Card(); s.Add(Para("Or start one", 16)); s.Add(Field("Name", famName, v => famName = v));
            s.Add(Btn("Start a family", Kind.Soft, () => FamilyDo(async () => await fam.Create(string.IsNullOrWhiteSpace(famName) ? "Our family" : famName, Me()), "Family started. Share the code!"), true)); body.Add(s);
            return;
        }

        var week = Dates.WeekStart(Dates.Today());
        var members = famMembers.Select(m => new Member { name = (string)m["name"], week = (string)m["week"], face = (string)m["face_date"] == Dates.Today() ? (string)m["face"] : null, points = (int?)m["points"] ?? 0, moves = (int?)m["moves"] ?? 0, streak = (int?)m["streak"] ?? 0, gentle = (bool?)m["gentle"] ?? false }).ToList();
        var ids = famMembers.ToDictionary(m => (string)m["name"] + "|" + (string)m["id"], m => (string)m["id"]);
        string IdOf(Member m) => famMembers.First(x => (string)x["name"] == m.name)["id"]?.ToString();

        var head = Card(true, true); head.style.marginBottom = 10;
        head.Add(Para((string)famData["name"], 18)); head.Add(Sub($"Invite code: {famData["code"]}  ·  tap to copy"));
        head.RegisterCallback<PointerUpEvent>(_ => { GUIUtility.systemCopyBuffer = (string)famData["code"]; toaster.Show("Invite copied.", ToastKind.Success); });
        body.Add(head);

        var q = Family.Quest(members, week, (int?)famData["quest_goal"] ?? 12);
        var qc = Card(false, true); qc.style.marginBottom = 10; qc.Add(Para($"Family quest: {q.done}/{q.goal} moves this week", 15));
        var track = Box(0, 10, Steel, 5); track.style.width = new Length(100, LengthUnit.Percent); track.style.marginTop = 4;
        var fill = Box(0, 10, Volt, 5); fill.style.width = new Length(q.pct, LengthUnit.Percent); track.Add(fill); qc.Add(track); body.Add(qc);

        var mine = famCheers.Where(c => (string)c["to_id"] == p.sbUser).ToList();
        if (mine.Count > 0)
        {
            var fc = Card(true, true); fc.style.marginBottom = 10; fc.Add(Para("For you", 15));
            foreach (var c in mine.Take(5)) { var from = famMembers.FirstOrDefault(m => (string)m["id"] == (string)c["from_id"]); fc.Add(Sub($"{((string)c["kind"] == "heart" ? "❤" : "👋")} {(string)from?["name"] ?? "Family"} sent a {(string)c["kind"]}")); }
            body.Add(fc);
        }

        var board = Family.CoopBoard(members, week);
        var bc = Card(false, true); bc.style.marginBottom = 10; bc.Add(Para("Co-op board", 15));
        int rank = 0;
        foreach (var m in board.ranked.Concat(board.gentle))
        {
            var r = Row(); r.style.marginTop = 6;
            var n = Para($"{(m.gentle ? "  " : (++rank) + ".")} {m.face} {m.name}", 15); n.style.flexGrow = 1; r.Add(n);
            r.Add(Sub(m.gentle ? "gentle" : $"🔥{m.streak} · {m.moves} moves"));
            var id = IdOf(m);
            if (id != null && id != p.sbUser)
            {
                r.Add(Spaced(Round("❤", () => FamilyDo(() => fam.Cheer((string)famData["code"], id, "heart"), "Heart sent")), 0, 0));
                var nudge = Round("👋", () => FamilyDo(() => fam.Cheer((string)famData["code"], id, "nudge"), "Nudge sent")); nudge.style.marginLeft = 6; r.Add(nudge);
            }
            bc.Add(r);
        }
        body.Add(bc);
        bottom.Add(Btn("Refresh", Kind.Soft, RefreshFamily)); bottom.Add(Gap(8));
        bottom.Add(Btn("Leave family", Kind.Ghost, () => Confirm(root, "Leave this family?", "Your stats stop being shared. You can join again with the code.", "Leave", "Stay", ok => { if (ok) FamilyDo(fam.Leave, "You left the family."); }), true));
    }
}
