export class IvaUtil {
  static applyIva(value: number, isIva: boolean): number {
    if (value == null) return 0;
    const raw = isIva ? value * 1.15 : value;

    return Number((raw).toFixed(4)); // <-- aquí corriges el 1.49994499 a 1.5
  }


  static roundTo(value: number, decimals = 4): number {
    const p = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * p) / p;
  }

  static removeIva(value: number, isIva: boolean): number {
    if (value == null) return 0;
    return isIva ? value / 1.15 : value; // sin round aquí
  }

}
