<template>
  <cellule-fichier
    :editable="editable"
    :val="val"
    icone="mdi-image-outline"
    accepter="image/*"
    @modifiee="({val}) => émettre('modifiee', {val})"
  >
    <template #visualisation="{fermer, télécharger}">
      <v-card class="mx-auto">
        <v-card-item>
          <v-card-title>{{ valValide?.fichier }}</v-card-title>
        </v-card-item>
        <v-card-text>
          <v-img :src="srcImg" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            :text="t('communs.télécharger')"
            variant="outlined"
            append-icon="mdi-download"
            @click="() => télécharger()"
          />
          <v-btn
            :text="t('communs.fermer')"
            variant="outlined"
            append-icon="mdi-close"
            @click="() => fermer()"
          />
        </v-card-actions>
      </v-card>
    </template>
  </cellule-fichier>
</template>
<script setup lang="ts">
import {idcEtExt} from '@constl/utils-ipa';
import {computed, ref, watchEffect} from 'vue';
import {utiliserConstellation} from '/@/components/utils';

import type {DonnéesRangéeTableau} from '@constl/interface/tableaux';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import CelluleFichier from './CelluleFichier.vue';

const constl = utiliserConstellation();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

const props = defineProps<{val?: DonnéesRangéeTableau[string]; editable: boolean}>();
const émettre = defineEmits<{(é: 'modifiee', args: {val?: File}): void}>();

// À faire - obtenir l'objet validé directement de CelluleFichier.vue
const valValide = computed(() => {
  if (typeof props.val === 'string') {
    return idcEtExt(props.val);
  }
  return undefined;
});

// Image
const srcImg = ref<string>();
watchEffect(async () => {
  if (!valValide.value) return undefined;
  const fichier = await constl.services.hélia.obtFichierDeSFIP({id: valValide.value?.id});

  if (fichier) {
    srcImg.value = URL.createObjectURL(new Blob([new Uint8Array(fichier)], {type: 'image'}));
  } else {
    srcImg.value = undefined;
  }
});
</script>
