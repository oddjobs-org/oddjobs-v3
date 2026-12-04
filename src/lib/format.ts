import {
  BUDGET_UNIT_LABELS,
  CATEGORY_LABELS,
  type BudgetUnitValue,
  type CategoryValue,
} from "./constants";

export function categoryLabel(value: string) {
  return CATEGORY_LABELS[value as CategoryValue] ?? value.replaceAll("_", " ");
}

export function budgetUnitLabel(value: string) {
  return BUDGET_UNIT_LABELS[value as BudgetUnitValue] ?? value;
}

export function formatBudget(amount: number, unit: string) {
  return `₱${amount.toLocaleString()} ${budgetUnitLabel(unit)}`;
}

export function relativeTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatDate(value: string | null) {
  if (!value) return "Flexible";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
