<template>
  <v-chip
    label
    variant="outlined"
  >
    {{ nomVariable || info.id }}
  </v-chip>
</template>
<script setup lang="ts">
import type {InfoColonne} from '@constl/interface/tableaux';
import {suivre} from '@constl/vue';
import {மொழிகளைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed} from 'vue';
import {utiliserConstellation} from '../utils';

const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

const constl = utiliserConstellation();

const props = defineProps<{info: InfoColonne}>();

const nomsVariable = suivre(constl.variables.suivreNoms, {
  idVariable: computed(() => props.info.variable),
});
const nomVariable = அகராதியிலிருந்து_மொழிபெயர்ப்பு(nomsVariable);
</script>
