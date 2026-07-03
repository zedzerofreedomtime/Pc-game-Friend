export function toNumber(value: string | number) {
  return typeof value === "number" ? value : Number(value);
}

export function toMoney(value: string | number) {
  return Number(toNumber(value).toFixed(2));
}
