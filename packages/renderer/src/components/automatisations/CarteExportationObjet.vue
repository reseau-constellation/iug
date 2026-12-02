<template>
  <v-dialog v-model="dialogue">
    <template #activator="{props: propsActivateur}">
      <slot
        name="activateur"
        v-bind="{props: propsActivateur}"
      />
    </template>
    <v-card
      class="mx-auto"
      :min-width="mdAndUp ? 500 : 300"
    >
      <v-card-item>
        <v-card-title class="d-flex align-center">
          {{ t('exportations.indice') }}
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
        <OptionsFormatExportation v-model="formatDoc" />
        <OptionsLanguesExportation v-model="langues" />
        <OptionsDocumentsExportation v-model="inclureDocuments" />
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          variant="flat"
          append-icon="mdi-download"
          :loading="enTéléchargement"
          @click="() => télécharger()"
        >
          {{ t('communs.télécharger') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {ref} from 'vue';
import {useDisplay} from 'vuetify';
import {isElectronRenderer} from 'wherearewe';

import OptionsDocumentsExportation from './OptionsDocumentsExportation.vue';
import OptionsFormatExportation from './OptionsFormatExportation.vue';
import OptionsLanguesExportation from './OptionsLanguesExportation.vue';

import type {FormatTélécharger} from '@constl/interface/automatisations';
import {utiliserConstellation} from '/@/components/utils';
import {choisirFichierSauvegarde} from '/@/utils';

const props = defineProps<{
  objet:
    | {type: 'tableau'; idTableau: string; idObjet: string}
    | {type: 'nuée' | 'projet' | 'bd'; idObjet: string};
  nomsObjet?: {[langue: string]: string};
}>();

const {mdAndUp} = useDisplay();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Format
const formatDoc = ref<FormatTélécharger>('ods');
const langues = ref<string[] | undefined>();
const inclureDocuments = ref<boolean>();

// Télécharger
const enTéléchargement = ref(false);

const télécharger = async () => {
  const langueNom = langues.value?.find(lng => props.nomsObjet?.[lng]);
  const ext = inclureDocuments.value ? 'zip' : formatDoc.value;

  const dossier = await choisirFichierSauvegarde({
    defaultPath: `${langueNom ? props.nomsObjet?.[langueNom] : props.objet.idObjet}.${ext}`,
    filters: [{extensions: [ext], name: ''}],
  });

  // Sur le navigateur, on ne choisi pas le fichier de téléchargement
  if (isElectronRenderer && !dossier) return;

  enTéléchargement.value = true;
  switch (props.objet.type) {
    case 'tableau': {
      await constl.bds.tableaux.exporterDonnéesÀFichier({
        idStructure: props.objet.idObjet,
        idTableau: props.objet.idTableau,
        dossier,
        formatDocu: formatDoc.value,
        langues: langues.value,
        inclureDocuments: inclureDocuments.value,
      });
      break;
    }
    case 'bd': {
      await constl.bds.exporterÀFichier({
        idBd: props.objet.idObjet,
        dossier,
        formatDocu: formatDoc.value,
        langues: langues.value,
        inclureDocuments: inclureDocuments.value,
      });
      break;
    }
    case 'nuée': {
      await constl.nuées.exporterÀFichier({
        idNuée: props.objet.idObjet,
        dossier,
        formatDocu: formatDoc.value,
        langues: langues.value,
        inclureDocuments: inclureDocuments.value,
      });
      break;
    }
    case 'projet': {
      await constl.projets.exporterÀFichier({
        idProjet: props.objet.idObjet,
        dossier,
        formatDocu: formatDoc.value,
        langues: langues.value,
        inclureDocuments: inclureDocuments.value,
      });
      break;
    }
    default:
      break;
  }
  enTéléchargement.value = false;
  fermer();
};

// Fermer
const fermer = () => {
  dialogue.value = false;
};
</script>
