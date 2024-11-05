// "Production" enabled environment

export const environment = {
    production: true,
    hmr: false,
    appConfig: 'appconfig.k8s.json',
    api: {
        url: 'https://localhost/api/services/app/',
    },
};
