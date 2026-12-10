using System;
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
        AndroidNotificationCenter.CancelAllScheduledNotifications();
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
}
