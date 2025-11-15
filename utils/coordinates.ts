import { LLPoint } from '../types/map';

export const calculatePolygonArea = (points: LLPoint[]): number => {
  if (points.length < 3) return 0;

  let area = 0;
  const n = points.length;

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i].longitude * points[j].latitude;
    area -= points[j].longitude * points[i].latitude;
  }

  area = Math.abs(area) / 2;

  // Конвертация в гектары (приблизительно)
  return area * 10000; // Более точная конвертация требует сложных вычислений
};

export const getNextPointName = (index: number): string => {
  const letters = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ";
  return letters[index % letters.length];
};
