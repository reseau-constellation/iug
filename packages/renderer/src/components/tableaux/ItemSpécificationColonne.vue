<template>
  <v-list-item>
    <v-list-item-title>
      {{ nomVariableTraduit }}
    </v-list-item-title>

    <template #append>
      <v-btn
        v-if="modificationPermise"
        icon="mdi-delete"
        variant="flat"
        @click="effacerColonne"
      />
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref, watchEffect} from 'vue';

import {மொழிகளைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {utiliserConstellation} from '/@/components/utils';
import { RègleVariable } from '@constl/interface/règles';

const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

const props = defineProps<{
  idVariable?: string;
  index?: boolean;
  modificationPermise: boolean;
  règles: RègleVariable[];
}>();

const émettre = defineEmits<{
  (é: 'modifier-colonne', info: {idVariable?: string; index?: boolean}): void;
  (é: 'effacer-colonne'): void;
}>();

const constl = utiliserConstellation();

const choixVariable = ref(props.idVariable);
watchEffect(() => {
  choixVariable.value = props.idVariable;
});

// Nom variable
const nomsVariable = suivre(constl.variables.suivreNoms, {
  idVariable: computed(() => props.idVariable),
});
const nomVariableTraduit = அகராதியிலிருந்து_மொழிபெயர்ப்பு(nomsVariable);

// Index
const choixIndex = ref<boolean>(props.index);
watchEffect(() => {
  choixIndex.value = props.index;
});

// Modification
watchEffect(() => {
  const spécColonne = {
    idVariable: choixVariable.value,
    index: choixIndex.value,
  };
  émettre('modifier-colonne', spécColonne);
});
const effacerColonne = () => émettre('effacer-colonne');
</script>
