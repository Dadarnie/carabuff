using System.Text.RegularExpressions;
using Carabuff.Engine;
using NUnit.Framework;

public class IcsTests
{
    [OneTimeSetUp] public void Setup() => TestLib.Load();
    [Test] public void WeeklyEventsWithAlarm()
    {
        var plan = PlanBuilder.Build(new Profile { days = 3, styles = { "gym" } });
        var ics = Ics.Build(plan, "2026-11-23", "07:30");
        Assert.AreEqual(3, Regex.Matches(ics, "BEGIN:VEVENT").Count);
        StringAssert.IsMatch(@"DTSTART:20261123T073000\r\nDTEND:20261123T08\d\d00\r\nRRULE:FREQ=WEEKLY;BYDAY=MO", ics);
        StringAssert.Contains("RRULE:FREQ=WEEKLY;BYDAY=WE", ics);
        Assert.AreEqual(3, Regex.Matches(ics, "TRIGGER:-PT1H").Count);
        Assert.IsTrue(ics.StartsWith("BEGIN:VCALENDAR\r\n") && ics.EndsWith("END:VCALENDAR\r\n"));
    }
}
