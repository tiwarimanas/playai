export const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  const mDisplay = m < 10 ? `0${m}` : m;
  const sDisplay = s < 10 ? `0${s}` : s;

  if (h > 0) {
    const hDisplay = h < 10 ? `0${h}` : h;
    return `${hDisplay}:${mDisplay}:${sDisplay}`;
  }
  return `${mDisplay}:${sDisplay}`;
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};
