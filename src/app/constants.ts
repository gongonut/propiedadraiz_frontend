
export const AppConstants = {
    DEV_STATUS: true,
    get apiUrl(): string {
        return this.DEV_STATUS ? 'http://localhost:3000/api' : `https://${window.location.hostname}/api`;
    },
    VERSION: '1.0.0',
    ENCRYPTION_KEY: 'PropiedadRaiz_Secret_Key_2026',
    // ... otras constantes
};