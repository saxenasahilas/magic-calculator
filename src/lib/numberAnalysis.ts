export interface NumberInsight {
  label: string;
  value: string;
  type: 'property' | 'conversion' | 'fun-fact';
}

export function analyzeNumber(num: number): NumberInsight[] {
  const insights: NumberInsight[] = [];

  if (isNaN(num) || !isFinite(num)) return insights;

  // 1. Check for Integer properties
  if (Number.isInteger(num)) {
    // Prime check
    if (isPrime(num)) {
      insights.push({ label: 'Prime', value: 'Prime', type: 'property' });
    }

    // Perfect Square
    const root = Math.sqrt(num);
    if (Number.isInteger(root)) {
      insights.push({ label: 'Perfect Square', value: `${root}²`, type: 'property' });
    }

    // Perfect Cube
    const cubeRoot = Math.round(Math.pow(num, 1 / 3));
    if (cubeRoot * cubeRoot * cubeRoot === num) {
      insights.push({ label: 'Perfect Cube', value: `${cubeRoot}³`, type: 'property' });
    }

    // Palindrome numeric
    const s = Math.abs(num).toString();
    if (s.length > 1 && s === s.split('').reverse().join('')) {
      insights.push({ label: 'Palindrome', value: 'Palindrome', type: 'property' });
    }

    // Consecutive Multiplication (Pronic Number)
    const pronic = isPronic(num);
    if (pronic) {
      insights.push({ label: 'Magic Pair', value: `${pronic}×${pronic + 1}`, type: 'property' });
    }


  } else {
    // 2. Decimal properties
    // Fraction approximation
    const fraction = decimalToFraction(num);
    if (fraction) {
      insights.push({ label: 'Fraction', value: fraction, type: 'conversion' });
    }

    // Percentage
    insights.push({ label: 'Percentage', value: `${(num * 100).toFixed(2)}%`, type: 'conversion' });
  }

  return insights;
}

function isPrime(n: number): boolean {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function isPronic(n: number): number | null {
  if (n < 0) return null;
  const root = Math.floor(Math.sqrt(n));
  if (root * (root + 1) === n) return root;
  return null;
}




function decimalToFraction(decimal: number): string | null {
  if (Math.abs(decimal) < 0.0001) return null;

  const tolerance = 1.0E-6;
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = decimal;
  do {
    let a = Math.floor(b);
    let aux = h1; h1 = a * h1 + h2; h2 = aux;
    aux = k1; k1 = a * k1 + k2; k2 = aux;
    b = 1 / (b - a);
  } while (Math.abs(decimal - h1 / k1) > decimal * tolerance);

  if (k1 === 1) return null;
  return `${h1}/${k1}`;
}
