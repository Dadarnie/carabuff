using System;
using System.Collections.Generic;
using System.Linq;

// Port of src/engine/shop.js (G4): coins buy outfits and decorations. Cosmetic only, never real money.
namespace Carabuff.Engine
{
    public static class Shop
    {
        public static readonly Dictionary<string, (string name, int price, int? color)[]> Outfits = new()
        {
            ["shirt"] = new (string, int, int?)[] { ("lime", 0, 0x8fd14f), ("orange", 60, 0xff8a3d), ("sky", 60, 0x5bb8f0), ("pink", 80, 0xf28cb1), ("black", 80, 0x2b2e33) },
            ["shorts"] = new (string, int, int?)[] { ("green", 0, 0x0f5c45), ("navy", 50, 0x24365c), ("gray", 50, 0x6b7280) },
            ["band"] = new (string, int, int?)[] { ("none", 0, null), ("lime", 40, 0xa6e07a), ("red", 40, 0xe0563a), ("gold", 120, 0xf2c14e) },
        };
        public static readonly Dictionary<string, int> DecorPrices = new() { ["flowers"] = 40, ["bench"] = 60, ["lamp"] = 60, ["flag"] = 80, ["fountain"] = 120, ["statue"] = 150 };

        public static int? OutfitColor(string slot, string name) { var o = Outfits[slot]; return (o.FirstOrDefault(x => x.name == name) is var f && f.name != null ? f : o[0]).color; }
        public static bool Owns(IEnumerable<string> owned, string slot, string name) =>
            Outfits[slot].Any(x => x.name == name && x.price == 0) || (owned ?? Enumerable.Empty<string>()).Contains($"{slot}:{name}");

        public static string WhyNotBuy(int coins, int price, bool shopBuilt)
        {
            if (!shopBuilt) return "Build the Protein shop first (it unlocks at level 4).";
            if (coins < price) return $"Needs {price} coins, you have {coins}. Check in, rest honestly and finish quests to earn more.";
            return null;
        }

        // Decorations not placed yet: owned kinds minus placed ones.
        public static List<string> Unplaced(IEnumerable<string> owned, IEnumerable<string> placedKinds)
        {
            var left = new List<string>(owned ?? Enumerable.Empty<string>());
            foreach (var p in placedKinds ?? Enumerable.Empty<string>()) left.Remove(p);
            return left;
        }
    }
}
