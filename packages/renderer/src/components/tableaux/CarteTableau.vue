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
        <v-card-title class="d-flex align-center">
          {{ nom || t('tableaux.sansNom') }}
          <DialogueNoms
            :etiquette-nom="t('objet.étiquetteNom')"
            :indice-nom="t('objet.indiceNom')"
            :indice-langue="t('objet.indiceLangue')"
            :texte-aucun-nom="t('objet.texteAucunNom')"
            :noms-initiaux="noms"
            :titre="t('objet.titreDialogueNoms')"
            :sous-titre="t('objet.sousTitreDialogueNoms')"
            :autorisation-modification="!!monAutorisation"
            @ajuster-noms="nouvelles => émettre('changer-noms', {
              anciennes: noms || {}, nouvelles
            })"
          >
            <template #activateur="{props: propsActivateur}">
              <v-btn
                v-bind="propsActivateur"
                class="ms-2"
                :icon="monAutorisation ? 'mdi-pencil' : 'mdi-earth'"
                variant="flat"
                size="small"
              />
            </template>
          </DialogueNoms>
          <lien-objet :id="idTableau" />
          <v-spacer />
          <v-btn
            icon="mdi-close"
            size="small"
            variant="flat"
            @click="dialogue = false"
          />
        </v-card-title>
      </v-card-item>
      <v-card-text>
        <division-carte :titre="t('tableaux.carte.optionsAvancées')" />
        <carte-effacer
          v-if="monAutorisation"
          @effacer="() => émettre('effacer')"
        >
          <template #activateur="{props: propsActivateur}">
            <v-list-item
              v-bind="propsActivateur"
              class="text-error"
              variant="flat"
              append-icon="mdi-delete"
            >
              {{ t('communs.effacer') }}
            </v-list-item>
          </template>
        </carte-effacer>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {மொழிகளைப்_பயன்படுத்து, மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref} from 'vue';
import {useDisplay} from 'vuetify';
import DivisionCarte from '../communs/DivisionCarte.vue';
import {utiliserConstellation, àIdOrbite} from '../utils';
import CarteEffacer from '/@/components/communs/CarteEffacer.vue';
import LienObjet from '/@/components/communs/LienObjet.vue';
import DialogueNoms from '/@/components/communs/listeNoms/DialogueNoms.vue';

import { TraducsTexte } from '@constl/interface';

const props = defineProps<{idTableau: string, noms: TraducsTexte|undefined}>();
const émettre = defineEmits<{
  (é: 'changer-noms', args: {anciennes: TraducsTexte, nouvelles: TraducsTexte}): void;
  (é: 'effacer'): void;
}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {mdAndUp} = useDisplay();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Autorisation
const monAutorisation = suivre(constl.compte.suivrePermission, {idObjet: computed(() => àIdOrbite(props.idTableau))});

// Nom
const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();
const nom = அகராதியிலிருந்து_மொழிபெயர்ப்பு(computed(()=>props.noms));
</script>
