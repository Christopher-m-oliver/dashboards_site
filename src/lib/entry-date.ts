const OFFSET_MS = 3 * 60 * 60 * 1000;

const MIN_DATE = new Date("2000-01-01T00:00:00-03:00");

const brazilianFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

function endOfTodayInSaoPaulo() {
  const local = new Date(Date.now() - OFFSET_MS);

  return new Date(
    Date.UTC(
      local.getUTCFullYear(),
      local.getUTCMonth(),
      local.getUTCDate() + 1
    ) + OFFSET_MS
  );
}

export function isValidEntryDate(date: Date) {
  const time = date.getTime();

  return (
    Number.isFinite(time) &&
    time >= MIN_DATE.getTime() &&
    time < endOfTodayInSaoPaulo().getTime()
  );
}

export function isValidEntryDateString(value: string) {
  return isValidEntryDate(new Date(value));
}

export function maskBrazilianDate(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function parseBrazilianDate(text: string) {
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const check = new Date(Date.UTC(year, month - 1, day));

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  const date = new Date(`${match[3]}-${match[2]}-${match[1]}T12:00:00-03:00`);

  return isValidEntryDate(date) ? date : null;
}

export function formatBrazilianDate(date: Date | string) {
  return brazilianFormat.format(new Date(date));
}