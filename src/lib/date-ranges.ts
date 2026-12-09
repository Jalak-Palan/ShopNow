export interface DateRange {
  start: Date;
  end: Date;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function getTodayRange(now = new Date()): DateRange {
  return {
    start: startOfLocalDay(now),
    end: now,
  };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const todayStart = startOfLocalDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  return {
    start: yesterdayStart,
    end: todayStart,
  };
}

export function getThisWeekRange(now = new Date()): DateRange {
  const todayStart = startOfLocalDay(now);
  // Monday as first day of week (0 = Sun, 1 = Mon, ... 6 = Sat)
  const day = todayStart.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  const mondayStart = new Date(todayStart);
  mondayStart.setDate(mondayStart.getDate() - diffToMonday);
  return {
    start: mondayStart,
    end: now,
  };
}

export function getLastWeekRange(now = new Date()): DateRange {
  const { start: thisWeekStart } = getThisWeekRange(now);
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  return {
    start: lastWeekStart,
    end: thisWeekStart,
  };
}

export function getThisMonthRange(now = new Date()): DateRange {
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
    end: now,
  };
}

export function getLast7DaysBuckets(now = new Date()): {
  label: string;
  key: string;
  start: Date;
  end: Date;
}[] {
  const buckets = [];
  const todayStart = startOfLocalDay(now);

  for (let i = 6; i >= 0; i--) {
    const start = new Date(todayStart);
    start.setDate(start.getDate() - i);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(
      start.getDate()
    ).padStart(2, "0")}`;
    const label = start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    buckets.push({ label, key, start, end });
  }

  return buckets;
}
