<template>
  <v-chip
    prepend-icon="mdi-table"
    variant="outlined"
    label
  >
    {{ nomTableau || t('tableaux.sansNom') }}
  </v-chip>
</template>
<script setup lang="ts">
import {utiliserConstellation} from '/@/components/utils';

import {மொழிகளைப்_பயன்படுத்து, மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed} from 'vue';
import { TraducsTexte } from '@constl/interface';

const props = defineProps<{idTableau: string, noms: TraducsTexte}>();

const constl = utiliserConstellation();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

// Nom tableau
const nomTableau = அகராதியிலிருந்து_மொழிபெயர்ப்பு(computed(()=>props.noms));
</script>
