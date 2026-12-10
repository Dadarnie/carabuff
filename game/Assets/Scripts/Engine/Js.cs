using System;
using System.Globalization;
// Small helpers so ported rules round and print numbers exactly like the JavaScript app.
namespace Carabuff.Engine
{
    public static class Js
    {
        public static double Round(double x) => Math.Floor(x + 0.5); // Math.round: halves go up
        public static string N(double x) => x.ToString("0.##", CultureInfo.InvariantCulture); // 62.5, 60, 1.25
    }
}
