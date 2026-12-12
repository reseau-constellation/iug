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
import { utiliserConstellation } from '../utils';

const props = defineProps<{idNuee: string; idTableau: string}>();
const constl = utiliserConstellation();

// Nom tableau
const noms = suivre(constl.nuées.tableaux.suivreNoms, {
    idStructure: computed(()=>props.idNuee),
    idTableau: computed(() => props.idTableau)});

// Variables
const variables = suivre(constl.nuées.tableaux.suivreVariables, {
    idStructure: computed(()=>props.idNuee),
    idTableau: computed(() => props.idTableau)});

</script>
