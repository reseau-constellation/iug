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
          {{ t(titreCarte) }}
          <v-spacer />
          <v-btn
            variant="flat"
            size="small"
            icon="mdi-close"
            @click="fermer"
          />
        </v-card-title>
        <v-card-subtitle> {{ t(sousTitreCarte) }} </v-card-subtitle>
      </v-card-item>
      <v-card-text>
        <v-window
          v-model="étape"
          style="overflow-y: scroll"
        >
          <v-window-item :key="0">
            <liste-noms
              :texte-aucun-nom="t('communs.texteAucunNom')"
              :indice-langue="t('communs.indiceLangue')"
              :etiquette-nom="t('communs.étiquetteNom')"
              :indice-nom="t('nuées.nouvelle.texteIndiceNom')"
              :noms-initiaux="noms"
              :autorisation-modification="true"
              @ajuster-noms="ajusterNoms"
            />
          </v-window-item>
          <v-window-item :key="1">
            <liste-noms
              :texte-aucun-nom="t('nuées.nouvelle.texteAucuneDescription')"
              :indice-langue="t('communs.indiceLangue')"
              :etiquette-nom="t('nuées.nouvelle.texteÉtiquetteDescription')"
              :indice-nom="t('nuées.nouvelle.texteIndiceDescription')"
              :noms-initiaux="descriptions"
              :autorisation-modification="true"
              longue
              @ajuster-noms="ajusterDescriptions"
            />
          </v-window-item>
          <v-window-item :key="2">
            <v-radio-group v-model="autorisation">
              <v-radio
                value="CJPI"
                class="my-2"
              >
                <template #label>
                  <div>
                    <p class="font-weight-bold">{{ t('nuées.nouvelle.parInvitation') }}</p>
                    <p class="text-medium-emphasis text-caption">
                      {{ t('nuées.nouvelle.indiceParInvitation') }}
                    </p>
                  </div>
                </template>
              </v-radio>
              <v-radio
                value="IJPC"
                class="my-2"
              >
                <template #label>
                  <div>
                    <p class="font-weight-bold">{{ t('nuées.nouvelle.ouverteÀTous') }}</p>
                    <p class="text-medium-emphasis text-caption">
                      {{ t('nuées.nouvelle.indiceOuverteÀTous') }}
                    </p>
                  </div>
                </template>
              </v-radio>
            </v-radio-group>
          </v-window-item>
          <v-window-item :key="3">
            <div class="text-center">
              <v-btn
                class="mt-3"
                variant="outlined"
                :loading="enCréation"
                @click="() => créerNuée()"
              >
                {{ t('nuées.nouvelle.texteBtnCréation') }}
              </v-btn>
              <v-checkbox
                v-model="ouvrirAprèsCréation"
                class="mx-auto"
                color="primary"
                :label="t('nuées.nouvelle.ouvrirAprèsCréation')"
              >
              </v-checkbox>
            </div>
          </v-window-item>
        </v-window>
      </v-card-text>
      <v-card-actions>
        <btn-retour
          :visible="retourActif.visible"
          :actif="retourActif.actif"
          @retour="retour"
        />
        <v-spacer></v-spacer>
        <btn-suivant
          :visible="suivantActif.visible"
          :actif="suivantActif.actif"
          @suivant="suivant"
        />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref} from 'vue';
import {useRouter} from 'vue-router';
import {useDisplay} from 'vuetify';
import ListeNoms from '../communs/listeNoms/ListeNoms.vue';
import BtnRetour from '/@/components/communs/BtnRetour.vue';
import BtnSuivant from '/@/components/communs/BtnSuivant.vue';
import {utiliserConstellation} from '/@/components/utils';

const {mdAndUp} = useDisplay();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const router = useRouter();

const émettre = defineEmits<{(é: 'nouvelle', id: string): void}>();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

const étape = ref(0);
const listeÉtapes = ['noms', 'descriptions', 'autorisation', 'confirmation'] as const;

const titreCarte = computed(() => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    case 'noms':
      return 'nuées.nouvelle.titreNoms';
    case 'descriptions':
      return 'nuées.nouvelle.titreDescriptions';
    case 'autorisation':
      return 'nuées.nouvelle.titreAutorisation';
    case 'confirmation':
      return 'nuées.nouvelle.titreConfirmation';
    default:
      return '';
  }
});

const sousTitreCarte = computed(() => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    case 'noms':
      return 'nuées.nouvelle.sousTitreNoms';
    case 'descriptions':
      return 'nuées.nouvelle.sousTitreDescriptions';
    case 'autorisation':
      return 'nuées.nouvelle.sousTitreAutorisation';
    case 'confirmation':
      return 'nuées.nouvelle.sousTitreConfirmation';
    default:
      return '';
  }
});

const retour = () => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    default:
      étape.value--;
      break;
  }
};

const suivant = () => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    default:
      étape.value++;
      break;
  }
};

const suivantActif = computed<{actif: boolean; visible: boolean}>(() => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    case 'noms':
      return {actif: !!Object.keys(noms.value).length, visible: true};
    case 'autorisation':
      return {actif: autorisation.value !== undefined, visible: true};
    case 'confirmation':
      return {actif: false, visible: false};
    default:
      return {actif: true, visible: true};
  }
});

const retourActif = computed<{actif: boolean; visible: boolean}>(() => {
  const é = listeÉtapes[étape.value];
  switch (é) {
    case 'noms':
      return {actif: false, visible: false};
    case 'confirmation':
      return {actif: !enCréation.value, visible: true};
    default:
      return {actif: true, visible: true};
  }
});

// Noms
const noms = ref<{[lng: string]: string}>({});
const ajusterNoms = (nms: {[lng: string]: string}) => {
  noms.value = nms;
};

// Descriptions
const descriptions = ref<{[lng: string]: string}>({});
const ajusterDescriptions = (desrc: {[lng: string]: string}) => {
  descriptions.value = desrc;
};

// Autorisation
const autorisation = ref<'ouverte' | 'par invitation'>('ouverte');

// Création
const ouvrirAprèsCréation = ref(true);

const enCréation = ref(false);

const créerNuée = async () => {
  enCréation.value = true;

  const idNuée = await constl.nuées.créerNuée({
    autorisation: autorisation.value,
  });
  if (!idNuée) throw new Error('Nuée non créée.');

  await constl.nuées.sauvegarderNoms({
    idNuée,
    noms: Object.fromEntries(Object.entries(noms.value)),
  });
  await constl.nuées.sauvegarderDescriptions({
    idNuée,
    descriptions: Object.fromEntries(Object.entries(descriptions.value)),
  });

  émettre('nouvelle', idNuée);

  fermer();

  if (ouvrirAprèsCréation.value)
    router.push(encodeURI(`/données/nuée/${encodeURIComponent(idNuée)}`));
};

// Fermer
const fermer = () => {
  noms.value = {};
  descriptions.value = {};
  autorisation.value = 'ouverte';

  étape.value = 0;
  dialogue.value = false;
  enCréation.value = false;
};
</script>
