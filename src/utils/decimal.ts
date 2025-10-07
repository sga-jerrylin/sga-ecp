import { Prisma } from '@prisma/client';

export function decimalToNumber(value?: Prisma.Decimal | null): number | null {
  if (!value) {
    return null;
  }
  return value.toNumber();
}

export function decimalSum(values: (Prisma.Decimal | null | undefined)[]): number {
  return values.reduce((acc, current) => {
    if (!current) {
      return acc;
    }
    return acc + current.toNumber();
  }, 0);
}
