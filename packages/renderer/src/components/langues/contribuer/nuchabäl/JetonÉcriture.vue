<template>
  <v-chip
    label
    variant="outlined"
  >
    {{ nom }}
  </v-chip>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';

import type {Suivi} from '@constl/interface';
import {computed} from 'vue';
import {utiliserNuchabäl} from '/@/components/utils';

const props = defineProps<{code: string}>();

const nuchabäl = utiliserNuchabäl();

const nom = suivre(
  async ({runuk, f}: {runuk: string; f: Suivi<string | undefined>}) => {
    const fRetour = nuchabäl.tatzeqelbejRubiTzibanem({runuk, sm: f});
    return async () => fRetour();
  },
  {
    runuk: computed(() => props.code),
  },
);
</script>
