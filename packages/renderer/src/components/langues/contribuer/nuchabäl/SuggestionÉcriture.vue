<template>
  <item-ecriture
    :nom="suggestion.பரிந்துரை[runukRucheelRubiTzib]"
    :code="suggestion.பரிந்துரை[runukRucheelRunukTzib]"
    :direction="suggestion.பரிந்துரை[runukRucheelRucholanemTzib]"
    ,
    :numeration="suggestion.பரிந்துரை[runukRucheelRajilanïkTzib]"
  >
    {{ t('nuchabäl.suggestion.par') }} <jeton-membre :compte="suggestion.பங்கேற்பாளர்கள்[0]" />
  </item-ecriture>
</template>
<script setup lang="ts">
import type {பிணையம்_பரிந்துரை} from '@lassi-js/kili';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import ItemEcriture from './ItemÉcriture.vue';
import JetonMembre from '/@/components/membres/JetonMembre.vue';

import {
  runukRucheelRajilanïkTzib,
  runukRucheelRubiTzib,
  runukRucheelRucholanemTzib,
  runukRucheelRunukTzib,
  type RucholajEtamabälTzibanem,
} from '@lassi-js/kel';

defineProps<{suggestion: பிணையம்_பரிந்துரை<RucholajEtamabälTzibanem>}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
</script>
