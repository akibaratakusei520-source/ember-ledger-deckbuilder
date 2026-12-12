// The room map: a branching road of fights, rests and treasure
// that ends a run at the boss.
const MAP_ROWS = [
  [{ kind: "fight", icon: "⚔", label: "Imp", enemy: "imp" }],
  [{ kind: "fight", icon: "⚔", label: "Moth", enemy: "moth" },
   { kind: "treasure", icon: "💎", label: "Cache" }],
  [{ kind: "fight", icon: "⚔", label: "Golem", enemy: "golem" },
   { kind: "rest", icon: "🏕", label: "Rest" }],
  [{ kind: "elite", icon: "⭐", label: "Imp + Moth", enemy: "imp", extra: "moth" },
   { kind: "rest", icon: "🏕", label: "Rest" }],
  [{ kind: "boss", icon: "👹", label: "WARDEN", enemy: "warden" }],
];
function roomName(kind) {
  return { fight: "Fight", elite: "Elite fight", rest: "Rest site",
           treasure: "Treasure cache", boss: "Boss" }[kind] || kind;
}
