<template>
  <v-data-table
    :headers="entêtes"
    :items="filesTableau"
  >
    <template #top>
      <v-toolbar
        flat
        density="compact"
      >
        <v-spacer />
        <nouvelle-colonne
          v-if="autorisation"
          :id-structure="idNuee"
          :id-tableau="idTableau"
          :variables-interdites="variables"
          @nouvelle="col => ajouterColonne(col)"
        >
          <template #activateur="{props: propsActivateur}">
            <v-btn
              v-bind="propsActivateur"
              icon="mdi-table-column-plus-after"
            ></v-btn>
          </template>
        </nouvelle-colonne>
        <carte-code-tableau-nuee
          :id-nuee="idNuee"
          :clef-tableau="idTableau"
        >
          <template #activateur="{props: propsActivateurCarte}">
            <v-tooltip
              :text="t('code.indice')"
              :open-delay="200"
              location="bottom"
            >
              <template #activator="{props: propsActivateurIndice}">
                <v-btn
                  v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                  icon="mdi-xml"
                />
              </template>
            </v-tooltip>
          </template>
        </carte-code-tableau-nuee>
        <carte-effacer
          v-if="autorisation"
          @effacer="() => effacerTableau()"
        >
          <template #activateurctivator="{props: propsActivateur}">
            <v-btn
              v-bind="propsActivateur"
              icon="mdi-delete"
              color="error"
            />
          </template>
        </carte-effacer>
      </v-toolbar>
    </template>
    <template #no-data>
      <span class="text-h6 text-disabled">{{ t('tableaux.aucuneDonnée') }}</span>
    </template>

    <template
      v-for="c in colonnesVariables"
      :key="c.key"
      #[`header.${c.key}`]="{column, isSorted, getSortIcon, toggleSort}"
    >
      <entete-colonne-tableau
        :id-colonne="c.key"
        :id-variable="c.info.variable"
        :id-tableau="idTableau"
        :id-structure="idNuee"
        :index="!!c.info.index"
        :regles="règles?.filter(r => r.colonne === c.key)"
        :permission-modifier="!!autorisation"
        :ordonnable="column.sortable"
        :est-ordonnee="isSorted(column)"
        :icone-ordonner="getSortIcon(column) as string"
        @basculer-ordonner="() => toggleSort(column)"
        @sauvegarder="modifications => modifierColonne({idColonne: c.key, modifications})"
        @effacer="() => effacerColonne({idColonne: c.key})"
      />
    </template>

    <template
      v-for="c in colonnesVariables"
      :key="c.key"
      #[`item.${c.key}`]="{item}"
    >
      <cellule-tableau
        :categorie="c.info.catégorie?.catégorie"
        :val="item[c.key]"
        :editable="false"
      />
    </template>

    <template #[`header.idCompte`]="{column, isSorted, getSortIcon, toggleSort}">
      <span @click="() => toggleSort(column)">
        <v-hover v-slot="{isHovering, props: propsSurvole}">
          <span v-bind="propsSurvole">
            {{ t('nuées.tableau.entêteContributrice') }}
            <template v-if="column.sortable">
              <v-icon
                v-if="isSorted(column)"
                :icon="getSortIcon(column)"
              ></v-icon>
              <v-icon
                v-else
                icon="mdi-arrow-up"
                :color="isHovering ? 'disabled' : 'rgba(255,255,255,0)'"
              ></v-icon>
            </template>
          </span>
        </v-hover>
      </span>
    </template>
    <template #[`item.idCompte`]="{item}">
      <jeton-membre :compte="item.idCompte" />
    </template>
  </v-data-table>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref} from 'vue';

import type {RègleVariable} from '@constl/interface/règles';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import CelluleTableau from './cellules/CelluleTableau.vue';
import EnteteColonneTableau from './EntêteColonneTableau.vue';
import NouvelleColonne from './NouvelleColonne.vue';
import {triable} from './utils';
import CarteEffacer from '/@/components/communs/CarteEffacer.vue';
import JetonMembre from '/@/components/membres/JetonMembre.vue';
import CarteCodeTableauNuee from '/@/components/tableaux/CarteCodeTableauNuée.vue';
import {utiliserConstellation} from '/@/components/utils';
import { ModificationColonne } from './types.ts';

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const constl = utiliserConstellation();
const props = defineProps<{idNuee: string; idTableau: string}>();

// Autorisation
const autorisation = suivre(constl.nuées.suivrePermission, {idObjet: computed(() => props.idNuee)});

// Variables
const variables = suivre(constl.nuées.tableaux.suivreVariables, {
  idStructure: computed(() => props.idNuee),
  idTableau: computed(() => props.idTableau),
});

// Règles
const règles = suivre(constl.nuées.tableaux.suivreRègles, {
  idStructure: computed(() => props.idNuee),
  idTableau: computed(() => props.idTableau),
});

// Données
const données = suivre(constl.nuées.tableaux.suivreDonnées, {
  idStructure: computed(() => props.idNuee),
  idTableau: computed(() => props.idTableau),
});
const donnéesAvecSource = computed(() => {
  return données.value?.map(d => {
    return Object.assign({}, d.données.données, {auteurs: d.auteurs, idBd: d.idBd});
  });
});

const filesTableau = computed(() => {
  const ordonnées = donnéesAvecSource.value?.toSorted((a, b) => {
    if (!ordonnerPar.value) return 0;
    else {
      return (
        ordonnerPar.value
          .map(o => {
            if (a[o.key] === undefined)
              return b[o.key] === undefined ? 0 : o.order === 'asc' ? 1 : -1;
            else if (b[o.key] === undefined)
              return a[o.key] === undefined ? 0 : o.order === 'asc' ? -1 : 1;
            return a[o.key] > b[o.key]
              ? o.order === 'asc'
                ? 1
                : -1
              : a[o.key] < b[o.key]
                ? o.order === 'asc'
                  ? -1
                  : 1
                : 0;
          })
          .find(x => x !== 0) || 0
      );
    }
  });
  return ordonnées;
});

const ordonnerPar = ref<{key: string; order: 'asc' | 'desc'}[]>();

// Colonnes
const colonnes = suivre(constl.nuées.tableaux.suivreColonnes, {
  idStructure: computed(() => props.idNuee),
  idTableau: computed(() => props.idTableau),
});

const colonnesAvecCatégories = suivre(constl.nuées.tableaux.suivreCatégoriesColonnes, {
  idStructure: computed(() => props.idNuee),
  idTableau: computed(() => props.idTableau),
});

const colonnesVariables = computed(() => {
  return (colonnes.value || []).map(c => {
    const catégorie = colonnesAvecCatégories.value?.find(col => col.id === c.id)?.catégorie;
    return {
      key: c.id,
      sortable:
        catégorie === undefined ||
        (catégorie?.type === 'simple' ? triable(catégorie.catégorie) : false),
      info: {
        index: c.index,
        catégorie,
        variable: c.variable,
      },
    };
  });
});

const entêtes = computed(() => {
  return [
    ...(colonnes.value || []).map(c => ({
      key: c.id,
    })),
    {key: 'idCompte'},
  ];
});

const ajouterColonne = async ({
  idVariable,
  idColonne,
  index,
  règles,
}: {
  idVariable: string;
  idColonne?: string | undefined;
  index: boolean;
  règles: RègleVariable[];
}) => {
  idColonne = await constl.nuées.tableaux.ajouterColonne({
    idStructure: props.idNuee,
    idTableau: props.idTableau,
    idVariable,
    idColonne,
    index,
  });

  for (const règle of règles) {
    await constl.nuées.tableaux.ajouterRègle({
      idStructure: props.idNuee,
      idTableau: props.idTableau,
      idColonne,
      règle,
    });
  }
};

const modifierColonne = async ({
  idColonne,
  modifications
}: {
  idColonne: string;
  modifications: ModificationColonne;
}) => {
  const {
    index, idColonne: nouvelIdColonne, variable, règles
  } = modifications;
  if (index !== undefined)
    await constl.nuées.tableaux.modifierIndexColonne({
      idStructure: props.idNuee,
      idTableau: props.idTableau,
      idColonne,
      index,
    });

  if (règles) {
    for (const r of règles.nouvelles)
      await constl.nuées.tableaux.ajouterRègle({
        idStructure: props.idNuee,
        idTableau: props.idTableau,
        idColonne,
        règle: r,
      });
      for (const r of règles.àEffacer)
        await constl.nuées.tableaux.effacerRègle({
          idStructure: props.idNuee,
          idTableau: props.idTableau,
          idRègle: r,
        });
  }
  if (variable) {
    await constl.nuées.tableaux.modifierVariableColonne({
      idStructure: props.idNuee,
      idTableau: props.idTableau, idColonne, idVariable: variable})
  }

  if (nouvelIdColonne) {
    await constl.nuées.tableaux.modifierIdColonne({
      idStructure: props.idNuee,
      idTableau: props.idTableau,
      idColonne,
      nouvelId: nouvelIdColonne
    })
  }
};

const effacerColonne = async ({idColonne}: {idColonne: string}) => {
  await constl.nuées.tableaux.effacerColonne({
    idStructure: props.idNuee,
    idTableau: props.idTableau,
    idColonne,
  });
};

// Effacer tableau
const effacerTableau = async () => {
  await constl.nuées.effacerTableau({idNuée: props.idNuee, idTableau: props.idTableau});
};
</script>
