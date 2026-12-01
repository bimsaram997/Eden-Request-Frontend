import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { HotelFormConfigResponseDto, MasterRoomColumnDto, SaveHotelFormConfigDto } from '../../models/shiftLog/formConfig';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.dev';

@Injectable({
  providedIn: 'root'
})
export class FormConfigService {

    myUrl = environment.baseUrl;
    constructor(private http: HttpClient) { }

getMasterCatalog(hotelId: number): Observable<MasterRoomColumnDto[]> {
  return this.http.get<MasterRoomColumnDto[]>(`${this.myUrl}/MasterRoomColumns/getAll/${hotelId}`);
}

  getActiveConfigForHotel(hotelId: number): Observable<HotelFormConfigResponseDto> {
    const params = new HttpParams().set('hotelId', hotelId);

    return this.http.get<HotelFormConfigResponseDto>(
      `${this.myUrl}/FormConfigurations/active`,
      { params }
    );
  }

  saveHotelFormConfig(config: SaveHotelFormConfigDto): Observable<any> {
     return this.http.post(`${this.myUrl}/FormConfigurations/create`, config);
  }
}
