<template>
  <p class="text-disabled font-weight-light">
    {{ t(`règles.source.${source.type}`) }}
  </p>
</template>
<script setup lang="ts">
import type {SourceRègle} from '@constl/interface/règles';
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
defineProps<{
  source: SourceRègle;
}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
</script>
