import { Component, computed, effect, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { WeatherApi } from '../../services/weather-api';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { GeoResponse, WeatherData } from '../../sheared/interfaces/weather';
import { finalize, switchMap } from 'rxjs';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { SelectButtonModule } from 'primeng/selectbutton';

type TemperatureMeasure = 'C' | 'F';

@Component({
    selector: 'app-main-page',
    imports: [
        ButtonModule,
        InputTextModule,
        FormsModule,
        FloatLabelModule,
        ProgressSpinnerModule,
        SelectButtonModule,
    ],
    templateUrl: './main-page.html',
    styleUrl: './main-page.scss',
})
export class MainPage {
    private readonly cityStorageKey = 'lastSearchedCity';
    city = signal<string>('');
    currentCity = signal<string>('');
    lastSearchedCity = effect(() => localStorage.setItem(this.cityStorageKey, this.currentCity()));
    weatherApiService = inject(WeatherApi);
    weather = signal<WeatherData | null>(null);
    loading = signal<boolean>(false);
    error = signal<string | null>(null);
    temperatureMeasure = signal<TemperatureMeasure>('C');
    temperatureMeasures = ['C', 'F'];
    temperature = computed(() => {
        const weather = this.weather();
        if (!weather) {
            return null;
        }
        if (this.temperatureMeasure() === 'F') {
            return (weather.temperature * 9) / 5 + 32;
        }
        return weather.temperature;
    });
    searchHistory = signal<string[]>([]);

    ngOnInit() {
        const city = localStorage.getItem(this.cityStorageKey);
        if (city) {
            this.city.set(city);
            this.currentCity.set(city);
        }
    }

    searchCoordinates() {
        this.error.set(null);
        this.loading.set(true);
        this.currentCity.set(this.city());
        this.weatherApiService
            .getCoordinates(this.city())
            .pipe(
                switchMap((response: GeoResponse) => {
                    const city = response.results?.[0];
                    if (!city) {
                        throw new Error('Город ' + this.currentCity() + ' не найден');
                    }
                    return this.weatherApiService.getWeather(city.longitude, city.latitude);
                }),
                finalize(() => {
                    this.loading.set(false);
                }),
            )
            .subscribe({
                next: (res) => {
                    this.weather.set(res);
                    this.searchHistory.update((value: string[]) => {
                        const history = value.filter((city) => city !== this.currentCity());
                        return [this.currentCity(), ...history].slice(0, 5);
                    });
                },
                error: (error) => {
                    this.error.set(error);
                },
            });
    }

    searchHystoryCoordinates(city: string) {
        this.city.set(city);
        this.searchCoordinates();
    }
}
