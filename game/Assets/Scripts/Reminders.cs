using System;
using System.Collections.Generic;
using System.Linq;
using Carabuff.Engine;
using UnityEngine;
#if UNITY_ANDROID
using Unity.Notifications.Android;
#endif

// M8 workout reminders (Mobile Notifications): one weekly repeating notice per training day at the chosen time.
public static class Reminders
{
    const string Channel = "workouts";
    public static void Set(Db db, bool on, string time)
    {
#if UNITY_ANDROID
        AndroidNotificationCenter.CancelAllScheduledNotifications(); lastSaver = null; StreakSaver(db); // cancel-all also cleared the streak saver
        if (!on) return;
        if (AndroidNotificationCenter.UserPermissionToPost != PermissionStatus.Allowed) new PermissionRequest();
        AndroidNotificationCenter.RegisterNotificationChannel(new AndroidNotificationChannel(Channel, "Workouts", "Training day reminders from Kara", Importance.Default));
        var t = time.Split(':'); int hh = int.Parse(t[0]), mm = int.Parse(t[1]);
        var monday = Dates.Parse(Dates.WeekStart(Dates.Today())).Date;
        for (int i = 0; i < 7; i++)
        {
            var key = db.plan.week[i]; if (key == null) continue;
            var fire = monday.AddDays(i).AddHours(hh).AddMinutes(mm); if (fire < DateTime.Now) fire = fire.AddDays(7);
            var day = PlanBuilder.DayFor(key);
            AndroidNotificationCenter.SendNotification(new AndroidNotification
            {
                Title = $"{day.title ?? day.name} today", Text = "Kara is waiting. Even 5 minutes keeps the streak.", FireTime = fire, RepeatInterval = TimeSpan.FromDays(7), SmallIcon = "icon_0",
            }, Channel);
        }
#endif
    }

    // Evening streak saver (PWA notify.js, ids 2000+): 8:30 pm on each of the next 7 training days with nothing logged
    // (no workout, mission or cardio) and no break. One-shot local notices, rebuilt whenever the log changes. On-device only.
    static string lastSaver;
    public static void StreakSaver(Db db)
    {
#if UNITY_ANDROID && !UNITY_EDITOR
        try
        {
            var now = DateTime.Now; var today = Dates.Today(); int ti = Dates.WeekdayIndex(today);
            var done = new HashSet<string>(db.sessions.Select(s => s.date).Concat(db.missions.Select(m => m.date)).Concat(db.cardio.Select(c => c.date)));
            var fires = new List<(int id, DateTime at)>();
            if (db.profile != null && db.profile.streakNudge != false && db.plan != null)
                for (int i = 0; i < 7; i++)
                {
                    var iso = Dates.AddDays(today, i);
                    if (done.Contains(iso) || db.pauses.Any(p => string.CompareOrdinal(iso, p.from) >= 0 && string.CompareOrdinal(iso, p.to) <= 0)) continue;
                    db.overrides.TryGetValue(Dates.WeekStart(iso), out var ov);
                    if (PlanRules.KeyForWeekday(db.plan, Dates.WeekdayIndex(iso), ov ?? new Dictionary<int, string>(), i == 0 ? ti : -1) == null) continue;
                    var at = Dates.Parse(iso).Date.AddHours(20).AddMinutes(30); if (at > now) fires.Add((2000 + i, at));
                }
            var sig = string.Join(",", fires.Select(f => f.id + "@" + f.at.ToString("s"))); if (sig == lastSaver) return; lastSaver = sig;
            for (int i = 0; i < 7; i++) AndroidNotificationCenter.CancelScheduledNotification(2000 + i);
            if (fires.Count == 0) return;
            if (AndroidNotificationCenter.UserPermissionToPost != PermissionStatus.Allowed) new PermissionRequest();
            AndroidNotificationCenter.RegisterNotificationChannel(new AndroidNotificationChannel(Channel, "Workouts", "Training day reminders from Kara", Importance.Default));
            foreach (var (id, at) in fires)
                AndroidNotificationCenter.SendNotificationWithExplicitID(new AndroidNotification { Title = "Keep your streak", Text = "Not today? A 5-minute mission still counts.", FireTime = at, SmallIcon = "icon_0" }, Channel, id);
        }
        catch (Exception e) { Debug.LogWarning("Streak saver: " + e.Message); }
#endif
    }
}
