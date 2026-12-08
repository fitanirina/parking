import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { HttpParkingApi } from './core/http-parking-api';
import { ParkingApi } from './core/parking-api.service';
import { TarifService } from './core/tarif.service';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Choix de l'implantation de l'API : simulee (defaut) ou vraie API Spring Boot
    {
      provide: ParkingApi,
      useFactory: (http: HttpClient, tarifs: TarifService) =>
        environment.useMockApi ? new ParkingApi(tarifs) : new HttpParkingApi(http, tarifs),
      deps: [HttpClient, TarifService],
    },
  ],
};
