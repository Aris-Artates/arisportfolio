const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2025-09" to "Sep 2025". */
export const formatMonth = (value: string) =>
  `${MONTHS[Number(value.slice(5)) - 1]} ${value.slice(0, 4)}`;
