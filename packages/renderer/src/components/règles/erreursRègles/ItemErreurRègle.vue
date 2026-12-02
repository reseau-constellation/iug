<template>
  <ItemErreurRègleColonneBornes
    v-if="erreur.type === 'colonneBornesInexistante'"
    :erreur="erreur"
    :id-tableau="idTableau"
  />
  <ItemErreurRègleColonneCatég
    v-else-if="erreur.type === 'colonneCatégInexistante'"
    :erreur="erreur"
    :id-tableau="idTableau"
  />
  <ItemErreurRègleVariableBornes
    v-else-if="erreur.type === 'variableBornesNonPrésente'"
    :erreur="erreur"
    :id-tableau="idTableau"
  />
  <v-list-item v-else>
    <v-list-item-title>
      {{ t('règles.erreursRègles.erreurInconnue') }}
    </v-list-item-title>
    <v-list-item-subtitle>
      {{ idTableau }}
    </v-list-item-subtitle>
  </v-list-item>
</template>
<script setup lang="ts">
import type {
  ErreurRègleBornesColonneInexistante,
  ErreurRègleBornesVariableNonPrésente,
  ErreurRègleCatégoriqueColonneInexistante,
} from '@constl/interface/règles';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import ItemErreurRègleColonneBornes from './ItemErreurRègleColonneBornes.vue';
import ItemErreurRègleColonneCatég from './ItemErreurRègleColonneCatég.vue';
import ItemErreurRègleVariableBornes from './ItemErreurRègleVariableBornes.vue';

defineProps<{
  idTableau: string;
  erreur:
    | ErreurRègleBornesColonneInexistante
    | ErreurRègleBornesVariableNonPrésente
    | ErreurRègleCatégoriqueColonneInexistante;
}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
</script>
