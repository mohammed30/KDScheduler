// "Production" enabled environment

export const environment = {
  production: true,
  hmr: false,
  appConfig: 'appconfig.production.json',
  api: {
    url: 'https://localhost/api/services/app/',
  },
};
