import type {RègleVariable} from '@constl/interface/règles';
import type {CatégorieBaseVariables} from '@constl/interface/variables';
import {utiliserConstellation} from '../utils';

export const créerColonneTableau = async ({
  idTableau,
  idVariable,
  idColonne,
  index,
  règles,
}: {
  idTableau: string;
  idVariable: string;
  idColonne?: string;
  index?: boolean;
  règles: RègleVariable[];
}) => {
  const constl = utiliserConstellation();
  const idColonneFinale = await constl.tableaux.ajouterColonneTableau({
    idTableau,
    idVariable: idVariable,
    idColonne,
  });
  if (!idColonneFinale) return;

  if (index) {
    await constl.tableaux.changerColIndex({
      idTableau,
      idColonne: idColonneFinale,
      val: true,
    });
  }
  for (const règle of règles) {
    await constl.tableaux.ajouterRègleTableau({
      idTableau,
      idColonne: idColonneFinale,
      règle: règle,
    });
  }
};

const triables: CatégorieBaseVariables[] = [
  'booléen',
  'chaîne',
  'chaîneNonTraductible',
  'horoDatage',
  'intervaleTemps',
  'numérique',
];
export const triable = (catégorieBase: CatégorieBaseVariables): boolean => {
  return triables.includes(catégorieBase);
};
