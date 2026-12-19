export function inspect(s, a) {
  const unit = s.units.find((u) => u.id === a.id);
  if (
    !unit ||
    !Array.isArray(a.checks) ||
    a.checks.length !== 3 ||
    !a.checks.every((v) => typeof v === "boolean")
  )
    throw Error("Complete the checklist.");
  unit.history.unshift({
    checks: a.checks,
    result: a.checks.every(Boolean) ? "Ready" : "Hold",
  });
}
