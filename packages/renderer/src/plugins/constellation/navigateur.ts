import type {App} from 'vue';

import {créerConstellation} from '@constl/ipa';

export default {
  install: (app: App) => {
    const client = créerConstellation({
      options: {
        mode: import.meta.env.PROD ? 'prod' : 'dév',
      },
    });
    app.config.globalProperties.$constl = client;
    app.provide('constl', client);
  },
};
