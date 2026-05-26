import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GeoResponse, WeatherData } from '../sheared/interfaces/weather';
import { map, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class WeatherApi {
    http = inject(HttpClient);

    getCoordinates(city: string) {
        return this.http.get<GeoResponse>('https://geocoding-api.open-meteo.com/v1/search', {
            params: { name: city, count: 1, language: 'ru', format: 'json' },
        });
    }

    getWeather(lon: number, lat: number): Observable<WeatherData> {
        return this.http
            .get('https://api.open-meteo.com/v1/forecast', {
                params: {
                    latitude: lat,
                    longitude: lon,
                    current:
                        'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m',
                },
            })
            .pipe(
                map((res: any) => {
                    return {
                        temperature: res.current.temperature_2m,
                        humidity: res.current.relative_humidity_2m,
                        windSpeed: res.current.wind_speed_10m,
                        windDirection: res.current.wind_direction_10m,
                    };
                }),
            );
    }
}
