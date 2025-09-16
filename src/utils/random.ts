export function shuffleArray<T>(source: T[]): T[] {
  const arr = [...source];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function sampleSize<T>(source: T[], count: number): T[] {
  if (count >= source.length) {
    return shuffleArray(source);
  }
  const arr = shuffleArray(source);
  return arr.slice(0, count);
}
