export function countOccurrences(arr) {
  const counts = {};

  for (const item of arr) {
    if (counts[item] === undefined) {
      counts[item] = 1;
    } else {
      counts[item] += 1;
    }
  }

  return counts;
}
