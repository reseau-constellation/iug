<template>
  <item-langue
    :nom="suggestion.பரிந்துரை[runukRucheelRubiChabäl]"
    :code="suggestion.பரிந்துரை[runukRucheelRunukChabäl]"
    :écriture="suggestion.பரிந்துரை[runukRucheelRutzibanemChabäl]"
    :numération="suggestion.பரிந்துரை[runukRucheelRajilanïkChabäl]"
    :codes="{
      i1: suggestion.பரிந்துரை[runukRucheelRunukI1Chabäl],
      i2: suggestion.பரிந்துரை[runukRucheelRunukI2Chabäl],
      i3: suggestion.பரிந்துரை[runukRucheelRunukI3Chabäl],
      gl: suggestion.பரிந்துரை[runukRucheelRunukGlChabäl],
    }"
  >
    {{ t('nuchabäl.suggestion.par') }} <jeton-membre :compte="suggestion.பங்கேற்பாளர்கள்[0]" />
  </item-langue>
</template>
<script setup lang="ts">
import type {பிணையம்_பரிந்துரை} from '@lassi-js/kili';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import ItemLangue from './ItemLangue.vue';
import JetonMembre from '/@/components/membres/JetonMembre.vue';

import {
  runukRucheelRajilanïkChabäl,
  runukRucheelRubiChabäl,
  runukRucheelRunukChabäl,
  runukRucheelRunukGlChabäl,
  runukRucheelRunukI1Chabäl,
  runukRucheelRunukI2Chabäl,
  runukRucheelRunukI3Chabäl,
  runukRucheelRutzibanemChabäl,
  type RucholajEtamabälChabäl,
} from '@lassi-js/kel';

defineProps<{suggestion: பிணையம்_பரிந்துரை<RucholajEtamabälChabäl>}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
</script>
