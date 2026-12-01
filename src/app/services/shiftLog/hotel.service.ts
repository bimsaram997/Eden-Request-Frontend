import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateHotelDto, HotelResponseDto } from '../../models/shiftLog/hotels';
import { environment } from '../../../environments/environment.dev';
@Injectable({
  providedIn: 'root'
})
export class HotelService {

  myUrl = environment.baseUrl;
  constructor(private http: HttpClient) { }

  public getAllHotels(): Observable<any> {
    return this.http.get(`${this.myUrl}/Hotels/getAll`);
  }

  public createHotel(hotelRequest: CreateHotelDto): Observable<any> {
      return this.http.post(`${this.myUrl}/Hotels/create`, hotelRequest);
    }
   public getHotelById(id: number): Observable<any> {
    return this.http.get(`${this.myUrl}/Hotels/${id}`);
  }
}
