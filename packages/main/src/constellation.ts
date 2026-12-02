import type {OptionsConstellation} from '@constl/ipa';
import {GestionnaireFenêtres} from '@constl/mandataire-electron-principal';
import {enDéveloppement} from './utils.ts';

const importationIPA = import('@constl/ipa');
const importationServeur = import('@constl/serveur');

// Avec ça, on peut spécifier le dossier Constellation dans les tests
const opts: OptionsConstellation = {
  options: {
    mode: process.env.MODE === 'production' ? 'prod' : 'dév',
  },
  services: {dossier: {dossier: process.env.DOSSIER_CONSTL}},
};

export const gestionnaireFenêtres = new GestionnaireFenêtres({
  enDéveloppement,
  importationIPA,
  importationServeur,
  journal: enDéveloppement ? console.log : undefined,
  opts,
});
