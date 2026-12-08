/**
 * Environnement de developpement.
 *
 * useMockApi = true  -> l'API simulee en memoire est utilisee (aucun backend requis).
 * useMockApi = false -> l'application appelle la vraie API Spring Boot
 *                       (demarree sur http://localhost:8080, relaiee par proxy.conf.json).
 */
export const environment = {
  production: false,
  useMockApi: true,
  apiBaseUrl: '/api',
  /** Comptes Spring Security (HTTP Basic) : admin@parking.local / admin123 ... */
  basicAuth: {
    username: '',
    password: '',
  },
};
