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
        <v-card-title>{{ t('données.statut.carte.titre') }}</v-card-title>
      </v-card-item>
      <v-card-text>
        <choisir-statut
          :initial="statutChoisi"
          @choisir="stt => (statutChoisi = stt)"
        >
          <template #sélecteur="{choisirNouvelle}">
            <selecteur-bd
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
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import deepEqual from 'fast-deep-equal';
import {computed, ref, toRaw, watchEffect} from 'vue';
import {useDisplay} from 'vuetify';
import {utiliserConstellation} from '../utils';
import SelecteurBd from './SélecteurBd.vue';
import BtnAnnuler from '/@/components/communs/BtnAnnuler.vue';
import BtnSauvegarder from '/@/components/communs/BtnSauvegarder.vue';
import ChoisirStatut from '/@/components/communs/ChoisirStatut.vue';
import { StatutDonnées } from '@constl/interface/objets';

const props = defineProps<{idBd: string}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {mdAndUp} = useDisplay();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Statut
const statut = suivre(constl.bds.suivreStatut, {idBd: computed(() => props.idBd)});
const statutChoisi = ref<StatutDonnées>(statut.value);
watchEffect(() => {
  statutChoisi.value = statut.value;
});
const modifié = computed(() => {
  return !deepEqual(statut.value, statutChoisi.value);
});
const enModification = ref(false);
const sauvegarder = async () => {
  enModification.value = true;
  const choix = toRaw(statutChoisi.value);
  if (choix && choix.statut) {
    await constl.bds.sauvegarderStatut({
      idBd: props.idBd,
      statut: choix,
    });
  }
  enModification.value = false;
  dialogue.value = false;
};
</script>
