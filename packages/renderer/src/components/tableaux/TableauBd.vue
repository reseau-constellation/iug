<template>
  <v-data-table
    v-model="sélectionnées"
    :headers="entêtes"
    :items="filesTableau"
    :show-select="!!autorisation"
    multi-sort
    @update:sort-by="val => (ordonnerPar = val)"
  >
    <template #top>
      <v-toolbar
        flat
        density="compact"
      >
        <v-spacer />
        <v-btn
          v-if="autorisation"
          icon
          :disabled="!nFilesModifiées"
          @click="() => sauvegarderModifications()"
        >
          <v-badge
            v-if="nFilesModifiées"
            color="success"
            :content="nFilesModifiées"
          >
            <v-icon
              color="primary"
              icon="mdi-content-save-outline"
            />
          </v-badge>
          <v-icon
            v-else
            color="primary"
            icon="mdi-content-save-check-outline"
          />
        </v-btn>
        <v-switch
          v-if="autorisation"
          v-model="édition"
          class="me-4"
          density="compact"
          color="primary"
          true-icon="mdi-pencil-outline"
          false-icon="mdi-pencil-off-outline"
          hide-details
        />

        <nouvelle-colonne
          v-if="autorisation"
          :id-structure="idBd"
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
        <carte-code-tableau
          :id-tableau="idTableau"
          :pour-nuee="false"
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
        </carte-code-tableau>
        <carte-automatisations-objet
          :id-objet="idTableau"
          type-objet="tableau"
        >
          <template #activateur="{props: propsActivateurCarte}">
            <v-tooltip
              :text="t('exportations.indice')"
              :open-delay="200"
              location="bottom"
            >
              <template #activator="{props: propsActivateurIndice}">
                <v-btn
                  v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                  icon="mdi-sync"
                />
              </template>
            </v-tooltip>
          </template>
        </carte-automatisations-objet>
        <carte-exportation-objet
          :objet="{type: 'tableau', idTableau, idObjet: idBd}"
          :noms-objet="noms"
        >
          <template #activateur="{props: propsActivateurCarte}">
            <v-tooltip
              :text="t('exportations.indice')"
              :open-delay="200"
              location="bottom"
            >
              <template #activator="{props: propsActivateurIndice}">
                <v-btn
                  v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                  icon="mdi-download"
                />
              </template>
            </v-tooltip>
          </template>
        </carte-exportation-objet>
        <carte-effacer
          v-if="autorisation"
          @effacer="() => effacerTableau()"
        >
          <template #activateur="{props: propsActivateur}">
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
      <p class="my-4 text-h6 text-disabled">{{ t('tableaux.aucuneDonnée') }}</p>
      <nouvelle-importation
        v-if="false"
        type="importation"
        :info-objet="{id: idTableau, typeObjet: 'tableau'}"
        :id-tableau="idTableau"
        :colonnes-tableau="colonnes || []"
      >
        <template #activateur="{props: propsActivateur}">
          <v-btn
            v-bind="propsActivateur"
            class="mb-4"
            prepend-icon="mdi-import"
            variant="outlined"
          >
            {{ t('tableaux.importer') }}
          </v-btn>
        </template>
      </nouvelle-importation>
    </template>

    <template
      v-for="c in colonnesVariables || []"
      :key="c.key"
      #[`header.${c.key}`]="{column, isSorted, getSortIcon, toggleSort}"
    >
      <entete-colonne-tableau
        :id-colonne="c.key"
        :id-variable="c.info.variable"
        :id-tableau="idTableau"
        :id-structure="idBd"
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
      v-if="autorisation"
      #[`header.actions`]
    >
      <v-btn
        v-if="plusConfirmer"
        icon="mdi-delete"
        variant="flat"
        size="small"
        :loading="enEffaçage"
        :readonly="!sélectionnées.length"
        @click="() => effacerSélectionnées()"
      />
      <v-dialog
        v-else
        v-model="dialogueEffacerSélectionnées"
      >
        <template #activator="{props: propsActivateur}">
          <v-btn
            v-bind="propsActivateur"
            icon
            variant="flat"
            size="small"
            :readonly="!sélectionnées.length"
            :loading="enEffaçage"
          >
            <v-icon
              icon="mdi-delete"
              :color="sélectionnées.length ? undefined : 'disabled'"
            />
          </v-btn>
        </template>
        <v-card
          class="mx-auto"
          max-width="450"
        >
          <v-card-item>
            <v-card-title>
              {{ t('tableaux.données.titreEffacerSélectionnées', sélectionnées.length) }}
            </v-card-title>
          </v-card-item>
          <v-card-text>
            <v-checkbox
              v-model="choixPlusConfirmer"
              :label="t('tableaux.données.nePlusConfirmerEffacer')"
            ></v-checkbox>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              variant="text"
              :text="t('communs.oui')"
              @click="
                () => {
                  effacerSélectionnées();
                  dialogueEffacerSélectionnées = false;
                }
              "
            />
            <v-btn
              variant="text"
              color="primary"
              :text="t('communs.non')"
              @click="dialogueEffacerSélectionnées = false"
            />
            <v-spacer />
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>

    <template
      v-for="c in colonnesVariables"
      :key="c.key"
      #[`item.${c.key}`]="{item}"
    >
      <cellule-tableau
        :categorie="c.info.catégorie?.catégorie"
        :val="item.données[c.key]"
        :editable="!!autorisation && édition"
        @modifiee="({val}) => celluleModifiée({idCol: c.key, idÉlément: item.id, val})"
      />
    </template>

    <template #[`item.actions`]="{item}">
      <v-btn
        v-if="item.id === '-1'"
        :disabled="!valeursÀAjouter"
        icon="mdi-content-save-outline"
        size="small"
        variant="flat"
        @click="() => ajouterLigne()"
      />
      <v-btn
        v-else-if="plusConfirmer && autorisation"
        size="small"
        icon="mdi-delete"
        variant="flat"
        :loading="enEffaçage"
        @click="() => effacerÉlément({idÉlément: item.id})"
      />
      <v-dialog
        v-else-if="autorisation"
        v-model="dialogueEffacer"
      >
        <template #activator="{props: propsActivateur}">
          <v-btn
            v-bind="propsActivateur"
            variant="flat"
            icon="mdi-delete"
            size="small"
            :loading="enEffaçage"
          />
        </template>
        <v-card
          class="mx-auto"
          max-width="450"
        >
          <v-card-item>
            <v-card-title>
              {{ t('tableaux.données.titreEffacer') }}
            </v-card-title>
          </v-card-item>
          <v-card-text>
            <v-checkbox
              v-model="choixPlusConfirmer"
              :label="t('tableaux.données.nePlusConfirmerEffacer')"
            ></v-checkbox>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn
              variant="text"
              :text="t('communs.oui')"
              @click="
                () => {
                  effacerÉlément({idÉlément: item.id});
                  dialogueEffacer = false;
                }
              "
            />
            <v-btn
              variant="text"
              color="primary"
              :text="t('communs.non')"
              @click="dialogueEffacer = false"
            />
            <v-spacer />
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>
  </v-data-table>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref, watch} from 'vue';

import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {utiliserConstellation} from '../utils';

import EnteteColonneTableau from './EntêteColonneTableau.vue';
import NouvelleColonne from './NouvelleColonne.vue';
import CarteAutomatisationsObjet from '/@/components/automatisations/CarteAutomatisationsObjet.vue';
import CarteExportationObjet from '/@/components/automatisations/CarteExportationObjet.vue';
import NouvelleImportation from '/@/components/automatisations/NouvelleImportation.vue';
import CarteCodeTableau from '/@/components/tableaux/CarteCodeTableau.vue';

import type {RègleVariable} from '@constl/interface/règles';
import type {DonnéesRangéeTableau, DonnéesRangéeTableauAvecId} from '@constl/interface/tableaux';
import {watchEffect} from 'vue';
import CelluleTableau from './cellules/CelluleTableau.vue';
import {triable} from './utils';
import CarteEffacer from '/@/components/communs/CarteEffacer.vue';
import { ModificationColonne } from './types.ts';

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const constl = utiliserConstellation();
const props = defineProps<{idTableau: string; idBd: string}>();

// Autorisation
const autorisation = suivre(constl.bds.suivrePermission, {idObjet: computed(() => props.idBd)});

// Noms
const noms = suivre(constl.bds.tableaux.suivreNoms, {
  idStructure: props.idBd,
  idTableau: computed(() => props.idTableau),
});

// Variables
const variables = suivre(constl.bds.tableaux.suivreVariables, {
  idStructure: props.idBd,
  idTableau: computed(() => props.idTableau),
});

// Colonnes
const colonnes = suivre(constl.bds.tableaux.suivreColonnes, {
  idStructure: props.idBd,
  idTableau: computed(() => props.idTableau),
});
const colonnesAvecCatégories = suivre(constl.bds.tableaux.suivreCatégoriesColonnes, {
  idStructure: props.idBd,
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
  const colonneActions = {
    key: 'actions',
    sortable: false,
    info: {},
  };
  return [...colonnesVariables.value, colonneActions];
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
  idColonne = await constl.bds.tableaux.ajouterColonne({
    idStructure: props.idBd,
    idTableau: props.idTableau,
    idVariable,
    idColonne,
    index,
  });
  for (const règle of règles) {
    await constl.bds.tableaux.ajouterRègle({
      idStructure: props.idBd,
      idTableau: props.idTableau,
      idColonne,
      règle,
    });
  }
};

const modifierColonne = async ({
  idColonne,
  modifications,
}: {
  idColonne: string;
  modifications: ModificationColonne;
}) => {
  const {
    index, idColonne: nouvelIdColonne, variable, règles
  } = modifications;
  if (index !== undefined)
    await constl.bds.tableaux.modifierIndexColonne({
      idStructure: props.idBd,
      idTableau: props.idTableau,
      idColonne,
      index,
    });

  if (règles) {
    for (const r of règles.nouvelles)
      await constl.bds.tableaux.ajouterRègle({
        idStructure: props.idBd,
        idTableau: props.idTableau,
        idColonne,
        règle: r,
      });
      for (const r of règles.àEffacer)
        await constl.bds.tableaux.effacerRègle({
          idStructure: props.idBd,
          idTableau: props.idTableau,
          idRègle: r,
        });
  }
  if (variable)
    await constl.bds.tableaux.modifierVariableColonne({idTableau: props.idTableau, idStructure: props.idBd, idColonne, idVariable: variable})

  if (nouvelIdColonne) {
    await constl.bds.tableaux.modifierIdColonne({
      idStructure: props.idBd,
      idTableau: props.idTableau,
      idColonne,
      nouvelId: nouvelIdColonne
    })
  }
};

const effacerColonne = async ({idColonne}: {idColonne: string}) => {
  await constl.bds.tableaux.effacerColonne({
    idStructure: props.idBd,
    idTableau: props.idTableau,
    idColonne,
  });
};

// Données
const données = suivre(constl.bds.tableaux.suivreDonnées<DonnéesRangéeTableau>, {
  idStructure: computed(() => props.idBd),
  idTableau: computed(() => props.idTableau),
});
const filesTableau = computed(() => {
  const ordonnées = données.value?.toSorted((a, b) => {
    if (!ordonnerPar.value) return 0;
    else {
      return (
        ordonnerPar.value
          .map(o => {
            if (a.données[o.key] === undefined)
              return b.données[o.key] === undefined ? 0 : o.order === 'asc' ? 1 : -1;
            else if (b.données[o.key] === undefined)
              return a.données[o.key] === undefined ? 0 : o.order === 'asc' ? -1 : 1;
            return a.données[o.key] > b.données[o.key]
              ? o.order === 'asc'
                ? 1
                : -1
              : a.données[o.key] < b.données[o.key]
                ? o.order === 'asc'
                  ? -1
                  : 1
                : 0;
          })
          .find(x => x !== 0) || 0
      );
    }
  });

  const nouvelleFile: DonnéesRangéeTableauAvecId = {
    id: '-1',
    données: {},
  };
  return édition.value && ordonnées ? [nouvelleFile, ...ordonnées] : ordonnées;
});

const ordonnerPar = ref<{key: string; order: 'asc' | 'desc'}[]>();

// Sélection files
const sélectionnées = ref<string[]>([]);

// Règles
const règles = suivre(constl.bds.tableaux.suivreRègles, {
  idStructure: props.idBd,
  idTableau: computed(() => props.idTableau),
});

// Modification valeurs
const édition = ref(false);

const modifsEnCours = ref(false);
const modifications = ref<{
  [idÉlément: string]: {[idCol: string]: DonnéesRangéeTableau[string] | File | undefined};
}>();
const modificationsDéfinitives = computed<
  {idÉlément: string; vals: {[idCol: string]: DonnéesRangéeTableau[string] | File | undefined}}[]
>(() => {
  const définitives: {
    idÉlément: string;
    vals: {[idCol: string]: DonnéesRangéeTableau[string] | File | undefined};
  }[] = [];
  for (const [idÉlément, modifsÉlément] of Object.entries(modifications.value || {})) {
    const élémentExistant = données.value?.find(d => d.id === idÉlément);
    if (!élémentExistant) continue; // Ne devrait pas arriver
    if (différence({modifs: modifsÉlément, original: élémentExistant.données})) {
      définitives.push({
        idÉlément,
        vals: modifsÉlément,
      });
    }
  }
  return définitives;
});
const nFilesModifiées = computed(() => {
  return modificationsDéfinitives.value.length + (Object.keys(nouvelleLigne.value).length ? 1 : 0);
});

const différence = ({
  modifs,
  original,
}: {
  modifs: {
    [idCol: string]: DonnéesRangéeTableau[string] | File | undefined;
  };
  original: {
    [idCol: string]: DonnéesRangéeTableau[string] | File | undefined;
  };
}): boolean => {
  return Object.keys(modifs).some(idCol => {
    return original[idCol] !== modifs[idCol];
  });
};

const nouvelleLigne = ref<{[idCol: string]: DonnéesRangéeTableau[string] | File}>({});
watchEffect(() => {
  if (!édition.value) nouvelleLigne.value = {};
});
const valeursÀAjouter = computed(() => {
  return Object.keys(nouvelleLigne.value).length > 0;
});

const celluleModifiée = ({
  val,
  idCol,
  idÉlément,
}: {
  val: DonnéesRangéeTableau[string] | File | undefined;
  idCol: string;
  idÉlément: string;
}) => {
  if (idÉlément === '-1') {
    if (val !== undefined) nouvelleLigne.value[idCol] = val;
    else delete nouvelleLigne.value[idCol];
  } else {
    const modifs = modifications.value || {};
    if (!modifs[idÉlément]) modifs[idÉlément] = {};
    modifs[idÉlément][idCol] = val;
    modifications.value = modifs;
  }
};

const sfipifierFichiers = async <T>({
  vals,
}: {
  vals: {[idCol: string]: T | File};
}): Promise<{[idCol: string]: T}> => {
  return Object.fromEntries(
    await Promise.all(
      Object.entries(vals).map(async ([idCol, val]) => {
        if (val instanceof File) {
          const id = await constl.services.hélia.ajouterFichierÀSFIP({
            contenu: new Uint8Array(await val.arrayBuffer()),
            nomFichier: val.name,
          });
          return [idCol, id];
        } else {
          return [idCol, val];
        }
      }),
    ),
  );
};

const sauvegarderModifications = async () => {
  modifsEnCours.value = true;

  for (const {idÉlément, vals} of modificationsDéfinitives.value) {
    await constl.bds.tableaux.modifierÉlément({
      idStructure: props.idBd,
      idTableau: props.idTableau,
      idÉlément,
      vals: await sfipifierFichiers({vals}),
    });
  }
  if (valeursÀAjouter.value) await ajouterLigne();
  modifications.value = undefined;
  modifsEnCours.value = false;
};

const ajouterLigne = async () => {
  await constl.bds.tableaux.ajouterÉléments({
    idStructure: props.idBd,
    idTableau: props.idTableau,
    éléments: [await sfipifierFichiers({vals: nouvelleLigne.value})],
  });
  nouvelleLigne.value = {};
};

// Effacer données
const plusConfirmer = ref(false);
const choixPlusConfirmer = ref(false);
const enEffaçage = ref(false);

const dialogueEffacer = ref(false);
const dialogueEffacerSélectionnées = ref(false);

watch([dialogueEffacer, dialogueEffacerSélectionnées], () => {
  // Il faut faire ça ici, car si non on désactive le dialogue en cliquant sur l'option "Ne plus me demander"
  plusConfirmer.value = choixPlusConfirmer.value;
});

const effacerÉlément = async ({idÉlément}: {idÉlément: string}) => {
  enEffaçage.value = true;
  await constl.bds.tableaux.effacerÉlément({
    idStructure: props.idBd,
    idTableau: props.idTableau,
    idÉlément,
  });
  enEffaçage.value = false;
};

const effacerSélectionnées = async () => {
  enEffaçage.value = true;
  await Promise.all(sélectionnées.value.map(idÉlément => effacerÉlément({idÉlément})));
  sélectionnées.value = [];
  enEffaçage.value = false;
};

// Effacer tableau
const effacerTableau = async () => {
  await constl.bds.effacerTableau({idBd: props.idBd, idTableau: props.idTableau});
};
</script>
