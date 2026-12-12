<template>
  <span>{{ nom || t('tableaux.sansNom') }} </span>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {மொழிகளைப்_பயன்படுத்து, மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed} from 'vue';
import {utiliserConstellation} from '../utils';

const props = defineProps<{idBd: string; idTableau: string}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const constl = utiliserConstellation();

// Nom
const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

const noms = suivre(constl.bds.tableaux.suivreNoms, {
  idStructure: computed(() => props.idBd),
  idTableau: computed(() => props.idTableau),
});

const nom = அகராதியிலிருந்து_மொழிபெயர்ப்பு(noms);
</script>
