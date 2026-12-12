<template>
  <item-regle
    :regle="regle.règle"
    :effacable="effaçable"
    :autorisation-modifier="autorisationModifier"
    @effacer="() => émettre('effacer')"
  >
    <source-regle-colonne :source="regle.source" />
  </item-regle>
</template>
<script setup lang="ts">
import {computed} from 'vue';

import ItemRegle from './ItemRègle.vue';
import SourceRegleColonne from './SourceRègleColonne.vue';
import { RègleColonne } from '@constl/interface/règles';

const props = defineProps<{
  regle: RègleColonne;
  autorisationModifier: boolean;
}>();
const émettre = defineEmits<{
  (é: 'effacer'): void;
}>();

const effaçable = computed(() => {
  return props.regle.règle.règle.type !== 'catégorie' && props.regle.source.type === 'tableau';
});
</script>
