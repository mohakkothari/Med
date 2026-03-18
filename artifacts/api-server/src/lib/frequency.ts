export function parseFrequency(frequency: string, from: Date): Date | null {
  const lower = frequency.toLowerCase();
  const now = new Date(from);

  if (lower.includes("hour")) {
    const match = lower.match(/(\d+)\s*hour/);
    const hours = match ? parseInt(match[1]) : 1;
    now.setHours(now.getHours() + hours);
    return now;
  }
  if (lower.includes("twice") || lower.includes("2x") || lower.includes("bid")) {
    now.setHours(now.getHours() + 12);
    return now;
  }
  if (lower.includes("three") || lower.includes("3x") || lower.includes("tid")) {
    now.setHours(now.getHours() + 8);
    return now;
  }
  if (lower.includes("week")) {
    now.setDate(now.getDate() + 7);
    return now;
  }
  if (lower.includes("month")) {
    now.setMonth(now.getMonth() + 1);
    return now;
  }
  now.setDate(now.getDate() + 1);
  return now;
}
