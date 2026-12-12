<template>
  <TexteTronque
    :texte="nomTraduit || id"
    :longueur-max="15"
  />
  <carte-tableau
    :id-tableau="id"
    :noms="noms"
    @changer-noms="(args)=>émettre('changer-noms', args)"
    @effacer="() => émettre('effacer')"
  >
    <template #activateur="{props: propsActivateur}">
      <v-icon
        v-bind="propsActivateur"
        class="ms-2"
        icon="mdi-dots-horizontal"
        variant="flat"
        size="small"
      />
    </template>
  </carte-tableau>
</template>
<script setup lang="ts">
import {மொழிகளைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import CarteTableau from './CarteTableau.vue';

import {computed} from 'vue';
import TexteTronque from '/@/components/communs/TexteTronqué.vue';
import { TraducsTexte } from '@constl/interface';

const props = defineProps<{id: string, noms: TraducsTexte|undefined}>();
const émettre = defineEmits<{
  (é: 'effacer'): void;
  (é: 'changer-noms', args: {anciennes: TraducsTexte, nouvelles: TraducsTexte}): void;
}>();

const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

// Noms
const nomTraduit = அகராதியிலிருந்து_மொழிபெயர்ப்பு(computed(()=>props.noms));
</script>
