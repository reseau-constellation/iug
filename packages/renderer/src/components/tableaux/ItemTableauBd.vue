<template>
  <item-tableau
    :noms="noms"
    :variables="variables"
  />
</template>
<script setup lang="ts">
import { suivre } from '@constl/vue';
import { computed } from 'vue';
import ItemTableau from './ItemTableau.vue';
import { utiliserConstellation } from '../utils.ts';

const props = defineProps<{idBd: string; idTableau: string}>();
const constl = utiliserConstellation();

// Nom tableau
const noms = suivre(constl.bds.tableaux.suivreNoms, {
    idStructure: computed(()=>props.idBd),
    idTableau: computed(() => props.idTableau)});

// Variables
const variables = suivre(constl.bds.tableaux.suivreVariables, {
    idStructure: computed(()=>props.idBd),
    idTableau: computed(() => props.idTableau)});

</script>
