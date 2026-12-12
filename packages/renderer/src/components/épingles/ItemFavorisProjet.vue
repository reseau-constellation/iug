<template>
  <EpinglerProjet :id-projet="epingle.idObjet">
    <template #activateur="{props: propsActivateurCarteÉpingle}">
      <v-list-item v-bind="propsActivateurCarteÉpingle">
        <template #prepend>
          <v-icon>{{ icôneTypeItem }}</v-icon>
        </template>
        <v-list-item-title>
          {{ nomTraduit || t('projets.sansNom') }}
          <lien-objet :id="epingle.idObjet" />
          <carte-projet :id="epingle.idObjet">
            <template #activateur="{props: propsActivateurCarte}">
              <v-btn
                v-bind="propsActivateurCarte"
                icon="mdi-dots-horizontal"
                size="small"
                variant="flat"
              />
            </template>
          </carte-projet>
        </v-list-item-title>
        <jeton-part-epingle
          icone="mdi-save-outline"
          :dispositifs="props.epingle.épingle.épingle.base"
          :statut="statutÉpingle?.base"
          indice="épingler.indicesJetons.projet"
        >
          {{ t('épingler.jetons.projet') }}
        </jeton-part-epingle>
        <jeton-part-epingle
          icone="mdi-table-multiple"
          :dispositifs="props.epingle.épingle.épingle.bds?.base"
          :statut="statutÉpingle?.bds?.base"
          indice="épingler.indicesJetons.bds"
        >
          {{ t('épingler.jetons.bds') }}
        </jeton-part-epingle>
        <jeton-part-epingle
          icone="mdi-database"
          :dispositifs="props.epingle.épingle.épingle.bds?.données?.tableaux"
          :statut="statutÉpingle?.bds?.données?.tableaux"
          indice="épingler.indicesJetons.données"
        >
          {{ t('épingler.jetons.données') }}
        </jeton-part-epingle>
        <jeton-part-epingle
          icone="mdi-image-multiple-outline"
          :dispositifs="props.epingle.épingle.épingle.bds?.données?.fichiers"
          :statut="statutÉpingle?.bds?.données?.fichiers"
          indice="épingler.indicesJetons.documents"
        >
          {{ t('épingler.jetons.documents') }}
        </jeton-part-epingle>
      </v-list-item>
    </template>
  </EpinglerProjet>
</template>

<script setup lang="ts">
import {suivre} from '@constl/vue';

import type {BooléenniserPropriétés, ÉpingleFavorisAvecId} from '@constl/interface/favoris';
import type {ContenuÉpingleProjet} from '@constl/interface/projets';
import {மொழிகளைப்_பயன்படுத்து, மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref, watchEffect} from 'vue';
import LienObjet from '../communs/LienObjet.vue';
import CarteProjet from '../projets/CarteProjet.vue';
import {icôneObjet, utiliserConstellation} from '../utils';
import JetonPartEpingle from './JetonPartÉpingle.vue';
import EpinglerProjet from './ÉpinglerProjet.vue';

const props = defineProps<{epingle: ÉpingleFavorisAvecId<ContenuÉpingleProjet>}>();

const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const constl = utiliserConstellation();

// Noms objet
const noms = suivre(constl.motsClefs.suivreNoms, {
  idMotClef: computed(() => props.epingle.idObjet),
});
const nomTraduit = அகராதியிலிருந்து_மொழிபெயர்ப்பு(noms);

// Type objet
const icôneTypeItem = icôneObjet('projet');

// Statut sur ce dispositif
const statutÉpingle = ref<BooléenniserPropriétés<ContenuÉpingleProjet>>();
watchEffect(async () => {
  statutÉpingle.value = await constl.favoris.résoudreÉpinglesSurDispositif<ContenuÉpingleProjet>({
    épingle: props.epingle.épingle.épingle,
  });
});
</script>
