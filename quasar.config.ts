import { defineConfig } from '#q-app/wrappers';

export default defineConfig((/* ctx */) => {
  return {
    boot: ['supabase', 'auth'],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      target: {
        browser: 'baseline-widely-available',
        node: 'node22',
      },

      typescript: {
        strict: true,
        vueShim: true,
      },

      vueRouterMode: 'history',

      vitePlugins: [
        [
          'vite-plugin-checker',
          {
            vueTsc: true,
            eslint: {
              lintCommand: 'eslint -c ./eslint.config.js "./src*/**/*.{ts,js,mjs,cjs,vue}"',
              useFlatConfig: true,
            },
          },
          { server: false },
        ],
      ],
    },

    devServer: {
      open: true,
    },

    framework: {
      components: [
        'QBtn',
        'QToolbar',
        'QToolbarTitle',
        'QLayout',
        'QHeader',
        'QPageContainer',
        'QPage',
        'QCard',
        'QCardSection',
        'QDate',
        'QInput',
        'QIcon',
        'QImg',
        'QDialog',
        'QChip',
        'QTooltip',
        'QBanner',
        'QSpinner',
        'QAvatar',
        'QFab',
        'QFabAction',
        'QForm',
        'QSelect',
        'QOptionGroup',
        'QSeparator',
        'QScrollObserver',
      ],

      lang: 'es',

      plugins: ['Notify', 'Loading'],
    },

    animations: [],

    pwa: {
      workboxMode: 'GenerateSW',
    },

    capacitor: {
      hideSplashscreen: true,
    },

    electron: {
      preloadScripts: ['electron-preload'],
      bundler: 'packager',
      packager: {},
      builder: {
        appId: 'barberappoiment',
      },
    },

    bex: {
      extraScripts: [],
    },
  };
});
