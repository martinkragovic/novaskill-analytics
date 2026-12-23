export const months = ["Июнь", "Июль", "Август"];
export const contacts = [92, 127, 176],
  hot = [9, 14, 18];
export const funnel = [
  [64, 18, 7],
  [82, 61, 43],
];
export const hours = 48,
  capacity = 7,
  minimum = Math.ceil(hours / capacity);
export const staff = (shift: number, days: number) =>
  Math.ceil((shift * 7) / days);
export const reserveStaff = (base: number, reserve: number) =>
  Math.ceil((base * (100 + reserve)) / 100);
export function scenario(shift: number, days: number, reserve: number) {
  const load = (hours / (shift * capacity)) * 100;
  const mins = Math.round((hours * 60) / shift);
  const base = staff(shift, days);
  return {
    load,
    time:
      Math.floor(mins / 60) + " ч " + (mins % 60 ? (mins % 60) + " мин" : ""),
    base,
    total: reserveStaff(base, reserve),
    status: load > 100 ? "Дефицит" : load >= 90 ? "Баланс" : "Резерв",
    delta: shift * capacity - hours,
  };
}
