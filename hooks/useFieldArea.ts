import { useState, useEffect } from 'react';
import { LLPoint } from '../types/map';

interface UseFieldAreaProps {
  points: LLPoint[];
  sides: number[];
}

export const useFieldArea = ({ points, sides }: UseFieldAreaProps) => {
  const [area, setArea] = useState(0);

  useEffect(() => {
    if (points.length >= 3 && sides.length === points.length) {
      const calculatedArea = calculatePolygonArea(points, sides);
      setArea(calculatedArea);
    }
  }, [points, sides]);

  return { area };
};

const calculatePolygonArea = (points: LLPoint[], sides: number[]): number => {
  // Упрощенный расчет площади через длины сторон
  // Для более точного расчета нужны координаты
  if (points.length < 3) return 0;
  
  // Используем формулу для многоугольника
  let area = 0;
  const n = points.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i].longitude * points[j].latitude;
    area -= points[j].longitude * points[i].latitude;
  }
  
  area = Math.abs(area) / 2;
  
  // Конвертация в гектары (упрощенно)
  return area * 10000; // Более точная конвертация требует сложных вычислений
};
