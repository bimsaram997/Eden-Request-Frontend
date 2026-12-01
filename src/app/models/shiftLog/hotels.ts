export interface HotelResponseDto {
    id: number;
    name: string;
    addedDate: string | null;
}

export interface CreateHotelDto {
    name: string;
}