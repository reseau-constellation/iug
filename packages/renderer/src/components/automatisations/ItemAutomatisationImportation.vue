<template>
  <v-list-item>
    <template #prepend>
      <v-icon>mdi-import</v-icon>
    </template>
    <v-list-item-title>
      <v-icon>mdi-table</v-icon>
      <nom-tableau-bd :id-bd="specification.idBd" :id-tableau="specification.idTableau" />
    </v-list-item-title>

    <jeton-fichier-importation :spécification="specification" />
    <jeton-statut-automatisation
      v-if="statut"
      :statut="statut"
    />
  </v-list-item>
</template>
<script setup lang="ts">
import {computed} from 'vue';

import type {SpécificationImporter} from '@constl/interface/automatisations';
import {suivre} from '@constl/vue';
import JetonFichierImportation from './JetonFichierImportation.vue';
import JetonStatutAutomatisation from './JetonStatutAutomatisation.vue';
import NomTableauBd from '/@/components/tableaux/NomTableauBd.vue';
import {utiliserConstellation} from '/@/components/utils';

const props = defineProps<{
  specification: SpécificationImporter;
}>();

const constl = utiliserConstellation();

// Statut
const statuts = suivre(constl.automatisations.suivreÉtatAutomatisations);
const statut = computed(() => {
  return statuts.value ? statuts.value[props.specification.id] : undefined;
});
</script>
