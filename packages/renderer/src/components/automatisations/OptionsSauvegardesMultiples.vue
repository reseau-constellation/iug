<template>
  <v-select
    v-model="typeSauvegarde"
    :class="mdAndUp ? ['mb-4'] : ['mb-2']"
    :items="optionsTypeSauvegarde"
    variant="outlined"
    density="compact"
    hide-details
  >
    <template #item="{props: propsItem, item}">
      <v-list-item
        v-bind="{...propsItem, title: t(`automatisations.sauvegardes.sélection.${item.raw}.item`)}"
      ></v-list-item>
    </template>
    <template #selection="{item}">
      {{ t(`automatisations.sauvegardes.sélection.${item.raw}.sélection`) }}
    </template>
    <template
      v-if="mdAndUp"
      #append
    >
      <v-expand-x-transition>
        <div
          v-if="typeSauvegarde === 'n'"
          class="d-flex"
        >
          <v-text-field
            v-model="nSauvegardesTexte"
            class="mx-1 me-3"
            variant="outlined"
            hide-details
            density="compact"
          />
          <span class="my-auto">{{
            t(`automatisations.sauvegardes.sélection.n.sauvegardes`)
          }}</span>
        </div>
      </v-expand-x-transition>
      <v-expand-x-transition>
        <div
          v-if="typeSauvegarde === 'temps'"
          class="d-flex"
        >
          <v-text-field
            v-model="nFréquenceTexte"
            variant="outlined"
            density="compact"
            hide-details
          >
          </v-text-field>
          <v-select
            v-model="unitéFréquence"
            :items="optionsUnitésFréquence"
            class="ms-2"
            variant="outlined"
            density="compact"
            hide-details
          >
            <template #selection="{item}">
              {{ t(`automatisations.fréquence.unités.${item.raw}`) }}
            </template>
            <template #item="{item, props: propsItem}">
              <v-list-item
                v-bind="propsItem"
                :title="t(`automatisations.fréquence.unités.${item.raw}`)"
              />
            </template>
          </v-select>
        </div>
      </v-expand-x-transition>
    </template>
  </v-select>
  <v-expand-transition v-if="!mdAndUp">
    <div
      v-if="typeSauvegarde === 'n'"
      class="d-flex"
    >
      <v-text-field
        v-model="nSauvegardesTexte"
        class="mx-1 me-3"
        variant="outlined"
        hide-details
        density="compact"
      />
      <span class="my-auto">{{ t(`automatisations.sauvegardes.sélection.n.sauvegardes`) }}</span>
    </div>
    <div
      v-if="typeSauvegarde === 'temps'"
      class="d-flex"
    >
      <v-text-field
        v-model="nFréquenceTexte"
        variant="outlined"
        density="compact"
        hide-details
      >
      </v-text-field>
      <v-select
        v-model="unitéFréquence"
        :items="optionsUnitésFréquence"
        class="ms-2"
        variant="outlined"
        density="compact"
        hide-details
      >
        <template #selection="{item}">
          {{ t(`automatisations.fréquence.unités.${item.raw}`) }}
        </template>
        <template #item="{item, props: propsItem}">
          <v-list-item
            v-bind="propsItem"
            :title="t(`automatisations.fréquence.unités.${item.raw}`)"
          />
        </template>
      </v-select>
    </div>
  </v-expand-transition>
</template>
<script setup lang="ts">
import type {
  CopiesExportation,
  CopiesExportationN,
  CopiesExportationTemps,
  FréquenceFixe,
} from '@constl/interface/automatisations';
import { மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref, watchEffect} from 'vue';
import {useDisplay} from 'vuetify';
import { utiliserஎண்ணிக்கை } from '../utils';

const {mdAndUp} = useDisplay();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const எண்ணிக்கை = utiliserஎண்ணிக்கை();

const sauvegardes = defineModel<CopiesExportation>();

const typeSauvegarde = ref<'n' | 'temps' | 'aucune'>(
  sauvegardes.value?.type ? sauvegardes.value.type : 'aucune',
);
const optionsTypeSauvegarde = ['aucune', 'n', 'temps'];

const nSauvegardesTexte = ref(
  sauvegardes.value?.type === 'n' ? sauvegardes.value.n.toString() : '1',
);
const nSauvegardes = computed(() => எண்ணிக்கை.எண்ணுக்கு({உரை: nSauvegardesTexte.value}));

const nFréquenceTexte = ref(
  sauvegardes.value?.type === 'temps' ? sauvegardes.value.temps.n.toString() : '1',
);
const nFréquence = computed(() => எண்ணிக்கை.எண்ணுக்கு({உரை: nFréquenceTexte.value}));

const unitéFréquence = ref<FréquenceFixe['détails']['unités']>(
  sauvegardes.value?.type === 'temps' ? sauvegardes.value.temps.unités : 'jours',
);
const optionsUnitésFréquence: FréquenceFixe['détails']['unités'][] = [
  'années',
  'mois',
  'semaines',
  'jours',
  'heures',
  'minutes',
  'secondes',
  'millisecondes',
];

watchEffect(() => {
  switch (typeSauvegarde.value) {
    case 'aucune':
      sauvegardes.value = undefined;
      break;
    case 'n': {
      const nouvelleValeur: CopiesExportationN = {
        type: 'n',
        n: nSauvegardes.value,
      };
      sauvegardes.value = nouvelleValeur;
      break;
    }
    case 'temps': {
      const nouvelleValeur: CopiesExportationTemps = {
        type: 'temps',
        temps: {
          unités: unitéFréquence.value,
          n: nFréquence.value,
        },
      };
      sauvegardes.value = nouvelleValeur;
      break;
    }
  }
});
</script>
