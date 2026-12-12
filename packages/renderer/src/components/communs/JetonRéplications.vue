<template>
  <v-chip
    variant="outlined"
    label
  >
    <v-icon start>{{ icône }}</v-icon>
    {{ t('réplications.réplications', {n: nRéplicationsDispositifs}, nRéplicationsDispositifs) }}
    <span
      v-if="nRéplicationsDispositifs > 0"
      class="ms-2"
    >
      {{ t('réplications.réplicationsEnLigne', [nRéplicationsEnLigne]) }}
    </span>
  </v-chip>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed} from 'vue';

import {utiliserConstellation} from '/@/components/utils';

import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
const props = defineProps<{id: string}>();

const constl = utiliserConstellation();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

// Réplications
const réplications = suivre(constl.favoris.suivreRéplications, {
  idObjet: computed(() => props.id),
});
const nRéplicationsDispositifs = computed(() => {
  return réplications.value?.length || 0;
});

const connexionsDispositifs = suivre(constl.réseau.suivreConnexionsDispositifs);

const nRéplicationsEnLigne = computed(() => {
  return réplications.value?.filter(r => connexionsDispositifs.value?.find(c=>c.idDispositif === r.idDispositif)).length || 0;
});

const mesDispositifs = suivre(constl.compte.suivreDispositifsAutorisés);
const répliquéParMoi = computed(
  () => !!réplications.value?.find(r => mesDispositifs.value?.find(d=>d === r.idDispositif)),
);

// Icône
const icône = computed(() => {
  return répliquéParMoi.value ? 'mdi-pin' : 'mdi-pin-outline';
});
</script>
