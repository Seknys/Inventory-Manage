import { Pipe, PipeTransform } from '@angular/core';
import { IvaUtil } from '../../utils/iva.util';

@Pipe({
  name: 'iva',
  standalone: true
})
export class IvaPipe implements PipeTransform {

  transform(value: number, isIva: boolean): number {
  
    return IvaUtil.applyIva(value, isIva);

  }

}
