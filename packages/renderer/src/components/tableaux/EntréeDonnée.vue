<template>
  <span> </span>
</template>
<script setup lang="ts">
import { CatégorieVariable } from '@constl/interface/variables';
import type {
  // tableaux,
} from '@constl/ipa';

defineProps<{
  categorie?: CatégorieVariable;
}>();
/*const émettre = defineEmits<{
  (é: 'sauvegarder', val?: tableaux.élémentBdListeDonnées): void;
}>();*/
</script>
