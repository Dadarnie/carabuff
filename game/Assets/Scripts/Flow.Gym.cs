using System;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
using UnityEngine.UIElements;
using static Ui;

// TOWN / build mode (docs 03 + 04): spend Iron on equipment, place it, upgrade it. Iron only comes from training,
// build timers are short and never skippable, and there is always a next goal on screen.
public partial class Flow
{
    public void OpenBuild()
    {
        var db = Store.Db; var today = Dates.Today(); int iron = Gym.Iron(db, today);
        var (body, bottom) = Frame("Build", Close);
        var head = Row(); var h = H1("Your gym"); h.style.flexGrow = 1; head.Add(h); head.Add(Chip($"{iron} Iron", true)); body.Add(head);
        body.Add(Sub($"Stage: {Gym.StageNames[Gym.Stage(db)]} · {Gym.Built(db)} of {Gym.Catalog.Length} pieces. Iron comes only from training.")); body.Add(Gap(10));
        if (Gym.NextGoal(db) is { } goal)
        {
            var g = Card(true, true); Outline(g, 2, Volt); g.Add(CardHead("trophy", $"Next goal: {goal.label}", Chip($"{goal.cost} Iron", true)));
            var bar = Bar(iron / (float)goal.cost, Volt, 12); bar.style.marginTop = 4; g.Add(bar);
            g.Add(Sub(iron >= goal.cost ? "You can afford it now." : $"{goal.cost - iron} Iron to go. A workout pays {Gym.IronWorkout}."));
            body.Add(g); body.Add(Gap(10));
        }
        foreach (var e in Gym.Catalog.OrderBy(c => c.cost))
        {
            var placed = Gym.Piece(db, e.id);
            var c = Card(false, true); var r = Row(); if (placed != null) Outline(c, 2, new Color(Volt.r, Volt.g, Volt.b, 0.5f));
            var ib = Box(48, 48, Steel, 14); Center(ib); ib.style.marginRight = 10; ib.Add(Icon(PieceIcon(e.id), 38)); r.Add(ib); // clay icon tile per piece
            var t = new VisualElement(); t.style.flexGrow = 1; t.style.flexShrink = 1; var nm = Para(e.name, 16); nm.style.unityFontDefinition = new StyleFontDefinition(FontDefinition.FromFont(BodyBlack)); t.Add(nm);
            t.Add(Sub(placed != null ? $"In your gym · level {placed.level}/{Gym.MaxLevel}" : $"{e.cost} Iron · builds in {Secs(e.buildSeconds)}"));
            r.Add(t);
            if (placed != null) r.Add(Btn("View", Kind.Soft, () => OpenPiece(e.id), true));
            else
            {
                var id = e.id;
                r.Add(Btn("Place", iron >= e.cost ? Kind.Primary : Kind.Soft, () =>
                {
                    var why = Gym.WhyNotBuild(Store.Db, Dates.Today(), id); if (why != null) { toaster.Show(why, ToastKind.Warn); return; }
                    town.placing = id; Close(); town.Say($"Tap an empty spot to place the {e.name.ToLower()}."); town.RefreshHud();
                }, true));
            }
            c.Add(r); body.Add(c); body.Add(Gap(6));
        }
        bottom.Add(Btn("Back to the gym", Kind.Primary, Close));
    }

    // Tapping a placed piece: its level, and the upgrade (+50% of the last price).
    public void OpenPiece(string id)
    {
        var db = Store.Db; var today = Dates.Today(); var p = Gym.Piece(db, id); var e = Gym.Get(id); if (p == null || e == null) return;
        var (body, bottom) = Frame(e.name, Close);
        body.Add(H1(e.name));
        if (e == Gym.Desk) { body.Add(Sub("Kara's front desk. Every gym starts here.")); bottom.Add(Btn("Back to the gym", Kind.Primary, Close)); return; }
        long now = Town.Now;
        body.Add(Sub(p.readyAt > now ? $"Being built · {Secs((int)(p.readyAt - now))} left" : $"Level {p.level} of {Gym.MaxLevel}")); body.Add(Gap(10));
        if (p.level < Gym.MaxLevel)
        {
            int cost = Gym.CostFor(e, p.level + 1), iron = Gym.Iron(db, today);
            var c = Card(true, true); c.Add(LabelText("UPGRADE")); c.Add(Para($"Level {p.level + 1} · {cost} Iron", 16)); c.Add(Sub($"You have {iron} Iron.")); body.Add(c);
            bottom.Add(Btn($"Upgrade for {cost} Iron", Kind.Primary, () =>
            {
                var why = Gym.WhyNotUpgrade(Store.Db, Dates.Today(), id, Town.Now); if (why != null) { toaster.Show(why, ToastKind.Warn); return; }
                Gym.Upgrade(Store.Db, Dates.Today(), id, Town.Now); Store.Save(); Close(); town.Rebuilt(id); town.Say($"{e.name} is upgrading to level {p.level}");
            }));
            bottom.Add(Gap(8));
        }
        else body.Add(Sub("Top level. This one's done."));
        bottom.Add(Btn("Back to the gym", Kind.Soft, Close));
    }

    static string PieceIcon(string id) => id switch { "rack" or "platform" => "rack", "dumbbells" => "dumbbell", "bike" => "bike", "treadmill" => "run", "kettlebells" => "kettlebell", "pullup" => "rope", "cable" => "row", "mats" => "drop", "mirror" => "star", _ => "hammer" };
    static string Secs(int s) => s >= 60 ? $"{s / 60} min{(s % 60 > 0 ? $" {s % 60}s" : "")}" : $"{s}s";
}
