<template>
  <v-menu>
    <template #activator="{props: propsActivateur}">
      <slot
        name="activateur"
        v-bind="{props: propsActivateur}"
      >
        <v-icon
          color="error"
          icon="mdi-error"
        />
      </slot>
    </template>
    {{ erreurs }}
  </v-menu>
</template>
<script setup lang="ts">
// À faire : composante non utilisée

defineProps<{erreurs: ErreurValidation[]}>();
</script>
