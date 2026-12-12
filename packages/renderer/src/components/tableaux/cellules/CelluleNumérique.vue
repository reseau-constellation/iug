<template>
  <v-text-field
    v-if="editable"
    v-model="valFinale"
    hide-details
    density="compact"
    variant="outlined"
  />
  <p v-else>{{ valFormattée }}</p>
</template>
<script setup lang="ts">
import {computed, ref, watchEffect} from 'vue';

import type {DonnéesRangéeTableau} from '@constl/interface/tableaux';
import {எண்களைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {watch} from 'vue';
import { utiliserஎண்ணிக்கை } from '../../utils';

const props = defineProps<{val: DonnéesRangéeTableau[string]; editable: boolean}>();
const émettre = defineEmits<{
  (é: 'modifiee', args: {val?: number}): void;
}>();

const எண்ணிக்கை = utiliserஎண்ணிக்கை();
const {எண்ணை_வடிவூட்டு} = எண்களைப்_பயன்படுத்து();

const valValide = computed(() => (typeof props.val === 'number' ? props.val : undefined));
const valFormattée = எண்ணை_வடிவூட்டு(valValide);
const valFinale = ref('');
watchEffect(() => {
  valFinale.value = valFormattée.value || '';
});

const valFinaleNumérique = computed(() => {
  try {
    return எண்ணிக்கை.எண்ணுக்கு({உரை: valFinale.value});
  } catch {
    return undefined;
  }
});

watch(valFinaleNumérique, () => {
  émettre('modifiee', {val: valFinaleNumérique.value});
});
</script>
