export function parseInteger(value, fallbackValue) {
  const parsedValue = Number.parseInt(value, 10);
  return Number.isNaN(parsedValue) ? fallbackValue : parsedValue;
}

export function parseNumber(value, fallbackValue = null) {
  if (value === undefined || value === null || value === '') {
    return fallbackValue;
  }

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? fallbackValue : parsedValue;
}
