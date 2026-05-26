export interface GeoResponse {
    results: City[];
}

export interface City {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    timezone: string;
    country: string;
}

export interface WeatherData {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
}
