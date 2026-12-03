<template>
  <v-dialog v-model="dialogue">
    <template #activator="{props: propsActivateur}">
      <slot
        name="activateur"
        v-bind="{props: propsActivateur}"
      ></slot>
    </template>
    <v-card
      class="mx-auto"
      :min-width="mdAndUp ? 500 : 300"
    >
      <v-card-item>
        <v-card-title>{{ t('nuées.statut.carte.titre') }}</v-card-title>
      </v-card-item>
      <v-card-text>
        <choisir-statut
          :initial="statutChoisi"
          @choisir="stt => (statutChoisi = stt)"
        >
          <template #sélecteur="{choisirNouvelle}">
            <selecteur-nuee
              :multiples="false"
              @selectionnee="ids => choisirNouvelle(ids[0])"
            />
          </template>
        </choisir-statut>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <btn-annuler @click="dialogue = false" />
        <btn-sauvegarder
          :actif="modifié"
          :en-attente="enModification"
          @click="() => sauvegarder()"
        />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref} from 'vue';
import {useDisplay} from 'vuetify';

import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {watchEffect} from 'vue';
import {utiliserConstellation} from '../utils';
import SelecteurNuee from './SélecteurNuée.vue';
import ChoisirStatut from '/@/components/communs/ChoisirStatut.vue';

import type {StatutDonnées} from '@constl/interface/objets';
import {deepEqual} from 'node:assert';
import BtnAnnuler from '/@/components/communs/BtnAnnuler.vue';
import BtnSauvegarder from '/@/components/communs/BtnSauvegarder.vue';

const props = defineProps<{idNuee: string}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {mdAndUp} = useDisplay();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Statut
const statut = suivre(constl.nuées.suivreStatut, {idNuée: computed(() => props.idNuee)});
const idNouvelle = ref<string>(); // À faire
const statutChoisi = ref<StatutDonnées>();

watchEffect(() => {
  statutChoisi.value = statut.value;
  if (statut.value?.statut === 'obsolète') idNouvelle.value = statut.value.idNouvelle;
});
const modifié = computed(() => {
  return deepEqual(statut.value, statutChoisi.value);
});
const enModification = ref(false);
const sauvegarder = async () => {
  enModification.value = true;
  if (statutChoisi.value)
    await constl.nuées.sauvegarderStatut({
      idNuée: props.idNuee,
      statut: statutChoisi.value,
    });
  enModification.value = false;
  dialogue.value = false;
};
</script>
