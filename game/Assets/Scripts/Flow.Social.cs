using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// Inbox, Ranks, Shop and Avatar (port of Inbox.jsx, Leaderboard.jsx, the Town shop and Avatar2D.jsx).
public partial class Flow
{
    // ---- notifications (the bell): what needs you now ----
    List<(string title, string body, string go)> Alerts()
    {
        var db = Store.Db; var today = Dates.Today(); var list = new List<(string, string, string)>();
        if (!Store.Onboarded) return list;
        var from = db.lastBackup ?? db.profile.createdAt;
        if (from != null && DateTime.TryParse(from, out var f) && (DateTime.Now - f).TotalDays >= 14) list.Add(("Time for a backup", "Everything lives on this phone. Save a copy.", "settings"));
        int claim = Achievements.Claimable(Achievements.Progress(db, Streak.Of(db).best)); if (claim > 0) list.Add(($"{claim} award{(claim == 1 ? "" : "s")} to claim", "Coins are waiting in Awards.", "badges"));
        int q = QuestsDone(); if (q < 3) list.Add(($"{3 - q} quest{(3 - q == 1 ? "" : "s")} left today", "Small wins, extra coins.", "quests"));
        if (db.pendingPlan != null) list.Add(($"“{db.pendingPlan.plan.name}” starts Monday", "Your new split is queued.", "splits"));
        return list;
    }
    public int AlertCount() => Alerts().Count;
    public void OpenInbox()
    {
        var (body, bottom) = Frame("Notifications", Close); var list = Alerts();
        if (list.Count == 0) { CenterBody(body); body.Add(Empty("You're all caught up.", "Reminders, awards and quests show up here.", "inbox_empty")); return; }
        body.Add(LabelText("Now")); body.Add(Gap(6));
        foreach (var (t, b, go) in list) body.Add(Choice(t + "  ›", b, false, () => Go(go)));
    }

    // ---- Ranks: weekly friends board by share code (no server) ----
    Friend MeCard()
    {
        var db = Store.Db; var today = Dates.Today(); var ws = Dates.WeekStart(today);
        if (db.myId == null) { db.myId = Guid.NewGuid().ToString("N")[..12]; Store.Save(); }
        var (p, d) = Leaders.WeekPoints(db, ws, today);
        return new Friend { id = db.myId, name = db.profile.name ?? "Me", week = ws, points = p, days = d, streak = Streak.Of(db, today).current, level = Xp.LevelFor(Xp.Total(db, today)).level, avatar = db.profile.avatar };
    }
    public void OpenLeaders()
    {
        var db = Store.Db; var (body, bottom) = Frame("Ranks", Close);
        if (string.IsNullOrWhiteSpace(db.profile.name))
        {
            CenterBody(body); var ns = Icon("name_badge", 64); ns.style.alignSelf = Align.Center; body.Add(ns); body.Add(Gap(12));
            string name = ""; var nc = Card(false, true); nc.Add(H1("Pick a name")); nc.Add(Sub("Only this shows on the board.")); nc.Add(Gap(8)); nc.Add(Field("Name", "", v => name = v)); body.Add(nc); body.Add(Gap(8));
            var nh = Sub("Friends see this name with your weekly points, streak and level."); nh.style.unityTextAlign = TextAnchor.MiddleCenter; body.Add(nh);
            bottom.Add(Btn("Save name", Kind.Primary, () => { if (string.IsNullOrWhiteSpace(name)) return; db.profile.name = name.Trim(); Store.Save(); OpenLeaders(); }));
            return;
        }
        var me = MeCard(); var (ranked, stale) = Leaders.Board(me, db.friends, me.week);
        var head = Row(); var h = H1("This week"); h.style.flexGrow = 1; head.Add(h); head.Add(Chip("Points = showing up")); body.Add(head); body.Add(Gap(8));
        foreach (var (f, you, rank) in ranked)
        {
            var c = Card(!you, true); c.style.marginBottom = 6; if (you) Outline(c, 2, Volt);
            var r = Row(); r.Add(Spaced(Game(rank.ToString(), 20), 10, 0));
            var col = new VisualElement(); col.style.flexGrow = 1; col.Add(Para(you ? $"{f.name} (you)" : f.name, 15)); col.Add(Sub($"{f.days}/7 days · level {f.level} · {f.streak}-day streak")); r.Add(col);
            r.Add(Game(f.points.ToString(), 20));
            if (!you) r.Add(Spaced(Round("×", () => { db.friends.RemoveAll(x => x.id == f.id); Store.Save(); OpenLeaders(); }), 0, 0));
            c.Add(r); body.Add(c);
        }
        if (ranked.Count == 1) body.Add(Sub("Just you so far. Share your code."));
        if (stale.Count > 0) body.Add(Sub("Waiting for this week’s code from: " + string.Join(", ", stale.Select(x => x.name)) + "."));
        body.Add(Gap(8));
        var code = Leaders.MyCode(me);
        var sc = Card(false, true); sc.Add(Para("Race your friends", 16)); sc.Add(Sub("New code every Monday.")); sc.Add(Gap(6));
        sc.Add(Btn("Share my code", Kind.Primary, () =>
        {
#if UNITY_ANDROID || UNITY_IOS
            new NativeShare().SetSubject("My Carabuff code").SetText($"Train with me on Carabuff! My code for this week: {code}").Share();
#else
            GUIUtility.systemCopyBuffer = code; toaster.Show("Code copied. Paste it in your chat.", ToastKind.Success);
#endif
        }, true));
        body.Add(sc); body.Add(Gap(8));
        var ac = Card(false, true); ac.Add(Para("Add a friend’s code", 16)); ac.Add(Sub("Copy their code, then tap below.")); ac.Add(Gap(6));
        ac.Add(Btn("Paste friend’s code", Kind.Soft, () =>
        {
            try
            {
                var fr = Leaders.ParseCode(GUIUtility.systemCopyBuffer); if (fr.id == me.id) throw new Exception("That’s your own code.");
                db.friends.RemoveAll(x => x.id == fr.id && x.week == fr.week); db.friends.Add(fr); Store.Save(); toaster.Show($"{fr.name} added.", ToastKind.Success); OpenLeaders();
            }
            catch (Exception e) { toaster.Show(e.Message, ToastKind.Warn); }
        }, true));
        body.Add(ac); body.Add(Sub("Honor system."));
    }

    // ---- Shop: Kara's outfits for coins ----
    public void OpenShop()
    {
        var db = Store.Db; var g = db.game; int coins = Gym.Coins(db); var (body, bottom) = Frame("Shop", Close);
        var head = Row(); var h = H1("Kara’s outfits"); h.style.flexGrow = 1; head.Add(h); head.Add(Chip($"{coins} coins", true)); body.Add(head);
        body.Add(Sub("Coins come from check-ins, quests and awards. They only buy outfits.")); body.Add(Gap(8));
        foreach (var (slot, items) in Shop.Outfits)
        {
            body.Add(LabelText(slot == "band" ? "Headband" : char.ToUpper(slot[0]) + slot[1..])); var w = Wrap(); w.style.marginTop = 6; w.style.marginBottom = 10;
            foreach (var (name, price, color) in items)
            {
                bool owns = Shop.Owns(g.owned, slot, name); bool worn = (g.outfit.TryGetValue(slot, out var cur) ? cur : items[0].name) == name;
                var p = Pill(worn ? name : owns ? name : $"{name} · {price}", worn, () =>
                {
                    if (owns) { g.outfit[slot] = name; Store.Save(); OpenShop(); return; }
                    var why = Shop.WhyNotBuy(coins, price, true); if (why != null) { toaster.Show(why, ToastKind.Warn); return; }
                    Confirm(root, $"Buy {name} {slot}?", $"{price} coins.", "Buy", "Not now", ok =>
                    {
                        if (!ok) return; g.coinsSpent += price; g.owned.Add($"{slot}:{name}"); g.outfit[slot] = name; Store.Save(); town.RefreshHud();
                        toaster.Show("Kara loves it!", ToastKind.Success); OpenShop();
                    });
                });
                if (color is int c) { var dot = Box(12, 12, Hex(c), 6); dot.style.marginRight = 6; p.style.flexDirection = FlexDirection.Row; p.style.alignItems = Align.Center; p.Insert(0, dot); }
                w.Add(Spaced(p, 6, 6));
            }
            body.Add(w);
        }
    }

    // ---- Avatar: grows from real training ----
    public void OpenAvatar()
    {
        var db = Store.Db; var sizes = Carabuff.Engine.Avatar.Sizes(db.sessions, Dates.Today()); var (body, bottom) = Frame("Avatar", SettingsScreen);
        var r = Row(); r.style.marginBottom = 8;
        foreach (var (id, l) in new[] { ("man", "Man"), ("woman", "Woman") }) { var p = Pill(l, db.profile.avatar == id, () => { db.profile.avatar = id; Store.Save(); OpenAvatar(); }); p.style.flexGrow = 1; r.Add(Spaced(p, 6, 0)); }
        body.Add(r);
        var fig = AvatarView(sizes, db.profile.avatar == "woman"); fig.style.height = 260; body.Add(fig); body.Add(Gap(8));
        body.Add(Sub("Each muscle grows with real sets over the last 4 weeks, and never drops below half its best."));
        foreach (var gname in Carabuff.Engine.Avatar.Groups)
        {
            var s = sizes[gname]; var row = Row(); row.style.marginTop = 6;
            var l = Para(char.ToUpper(gname[0]) + gname[1..], 15); l.style.width = 90; row.Add(l);
            var track = Box(0, 10, Steel, 5); track.style.flexGrow = 1; var fill = Box(0, 10, Volt, 5); fill.style.width = new Length((float)s.size * 100, LengthUnit.Percent); track.Add(fill); row.Add(track);
            row.Add(Spaced(Game(s.level.ToString(), 16), 0, 0)); body.Add(row);
        }
    }
    static VisualElement AvatarView(Dictionary<string, MuscleSize> sizes, bool woman)
    {
        var e = new VisualElement();
        e.generateVisualContent += ctx =>
        {
            var r = e.contentRect; float u = Mathf.Min(r.width / 100f, r.height / 120f), ox = r.width / 2 - 50 * u, oy = 0;
            Vector2 P(float x, float y) => new(ox + x * u, oy + y * u);
            float K(string g) => 1 + 0.7f * (float)sizes[g].size;
            var pa = ctx.painter2D; Color skin = Hex(0xD9A77C), shirt = Hex(0xA6E07A), shorts = Hex(0x0F5C45), hair = Hex(0x2B1E16);
            void Rect(float x, float y, float w, float h, Color c) { pa.fillColor = c; pa.BeginPath(); pa.MoveTo(P(x, y)); pa.LineTo(P(x + w, y)); pa.LineTo(P(x + w, y + h)); pa.LineTo(P(x, y + h)); pa.ClosePath(); pa.Fill(); }
            void Circle(float x, float y, float rad, Color c) { pa.fillColor = c; pa.BeginPath(); pa.Arc(P(x, y), rad * u, 0, 360); pa.Fill(); }
            float sh = (woman ? 17 : 20) * Mathf.Max(K("shoulders"), K("back") * 0.95f), chest = 15 * Mathf.Max(K("chest"), K("back")) * (woman ? 0.92f : 1), arm = 5.5f * K("arms"), leg = 7.5f * K("legs"), core = 13 * K("core");
            foreach (var s in new[] { -1, 1 }) Rect(50 + s * 8 - leg / 2, 72, leg, 40, skin);
            Rect(50 - core, 62, core * 2, 18, shorts);
            foreach (var s in new[] { -1, 1 }) Rect(50 + s * (sh + 2) - arm / 2, 34, arm, 38, skin);
            foreach (var s in new[] { -1, 1 }) Circle(50 + s * sh, 36, 6 * K("shoulders"), shirt);
            pa.fillColor = shirt; pa.BeginPath(); pa.MoveTo(P(50 - sh, 32)); pa.LineTo(P(50 + sh, 32)); pa.LineTo(P(50 + chest * 0.75f, 66)); pa.LineTo(P(50 - chest * 0.75f, 66)); pa.ClosePath(); pa.Fill();
            Circle(50, 20, 11, skin); Rect(39, 9, 22, 7, hair); if (woman) Rect(59, 14, 4, 20, hair);
            Circle(46, 21, 1.4f, Hex(0x2B2E33)); Circle(54, 21, 1.4f, Hex(0x2B2E33));
        };
        return e;
    }
}
