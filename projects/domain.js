import { inspect } from "./fleet.js";
export function seed(school) {
  const s = {
    version: 0,
    units: ["Truck 07", "Van 12", "Bus 03", "Truck 21"].map((label, id) => ({
      label,
      id,
      history: [],
    })),
  };
  inspect(s, { id: 1, checks: [true, false, true] });
  inspect(s, { id: 2, checks: [true, true, true] });

  return s;
}
export function apply(source, a) {
  if (a.version !== source.version)
    throw Error("Workspace changed. Refresh and try again.");
  if (
    ["move", "issue", "alert", "advance"].includes(a.type) &&
    (typeof a.label !== "string" || !a.label.trim() || a.label.length > 70)
  )
    throw Error("Enter a short description.");
  const s = structuredClone(source);
  switch (a.type) {
    case "update":
    case "delete": {
      const rows = (s.units ??= []);
      const index = rows.findIndex((row) => row.id === a.id);
      const previous = rows[index];
      if (a.type !== "create" && !previous) throw Error("Invalid record.");
      if (a.type === "delete" && previous.history.length)
        throw Error("Invalid record.");
      if (a.type === "delete") {
        rows.splice(index, 1);
        break;
      }
      if (typeof a.label !== "string" || !a.label.trim() || a.label.length > 40)
        throw Error("Enter a short description.");
      const label = a.label.trim();
      if (
        rows.some(
          (u) =>
            u !== previous && u.label.toLowerCase() === label.toLowerCase(),
        )
      )
        throw Error("Invalid or duplicate vehicle.");
      const fields = { label };
      Object.assign(previous, fields);
      break;
    }
    case "register": {
      if (
        typeof a.label !== "string" ||
        !a.label.trim() ||
        a.label.length > 40 ||
        s.units.some(
          (u) => u.label.toLowerCase() === a.label.trim().toLowerCase(),
        )
      )
        throw Error("Invalid or duplicate vehicle.");
      s.units.push({
        id: (s.vehicleSeq =
          (s.vehicleSeq ?? Math.max(-1, ...s.units.map((i) => i.id))) + 1),
        label: a.label.trim(),
        history: [],
      });
      break;
    }
    case "inspect":
      inspect(s, a);
      break;
    default:
      throw Error("Unknown operation.");
  }
  s.version++;
  return s;
}
