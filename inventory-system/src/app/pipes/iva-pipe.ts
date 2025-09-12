import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'iva'
})
export class IvaPipe implements PipeTransform {

  transform(value: number, isIva: boolean): number {
    console.log("VALUE: ", value * 1.15)
    if (value == null) return 0;
    return isIva ? Math.round(value * 1.15 * 100) / 100 : Math.round(value * 100) / 100;

  }

}
