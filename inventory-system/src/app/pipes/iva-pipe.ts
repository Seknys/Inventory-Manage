import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'iva'
})
export class IvaPipe implements PipeTransform {

  transform(value: number, isIva: boolean): number {
    if (value == null) return 0;
    return isIva ? value * 1.15 : value;
  }

}
