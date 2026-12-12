<template>
  <v-dialog v-model="dialogue">
    <template #activator="{props}">
      <slot
        name="activateur"
        v-bind="{props}"
      ></slot>
    </template>
    <v-card
      class="mx-auto"
      :max-width="mdAndUp ? 500 : 300"
    >
      <v-card-item>
        <v-card-title class="d-flex align-center">
          {{ t('compte.rejoindreCompte.titre') }}
          <v-spacer />
          <v-btn
            icon="mdi-close"
            size="small"
            variant="flat"
            @click="dialogue = false"
          ></v-btn>
        </v-card-title>
      </v-card-item>
      <v-divider></v-divider>
      <v-card-text>
        <v-window v-model="étape">
          <v-window-item>
            <span class="text-error font-weight-bold">{{
              t('compte.rejoindreCompte.avertissement')
            }}</span>
            {{ t('compte.rejoindreCompte.explication') }}
          </v-window-item>
          <v-window-item>
            <v-text-field
              v-model="codeSecret"
            />
            <v-select
              v-model="dispositifQuiInvite"
              :items="dispositifsDuCompte"
              :loading="!dispositifsDuCompte?.length"
              :key="'idDispositif'"
              :label="t('compte.rejoindreCompte.pairQuiInvite')"
              variant="outlined"
            />
            <v-btn
              :disabled="!prêt"
              :loading="enProgrès"
              @click="rejoindreCompte"
            />
          </v-window-item>
        </v-window>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions> </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref, watchEffect} from 'vue';
import {useDisplay} from 'vuetify';
import {utiliserConstellation} from '../utils';
import { suivre } from '@constl/vue';

const constl = utiliserConstellation();

const {mdAndUp} = useDisplay();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

// Navigation
const dialogue = ref(false);

const étape = ref(0);

// Rejoindre compte
const enProgrès = ref(false);
const idCompte = ref<string>();
const codeSecret = ref<string>();

const dispositifQuiInvite = ref<string>()
const idPair = computed<string|undefined>(()=>{
  if (dispositifQuiInvite.value) {
    return connexionsDispositifsAuCompte.value?.find(d=>d.idDispositif === dispositifQuiInvite.value)?.pair.pair
  }
  return undefined;
});

const connexionsComptes = suivre(constl.réseau.suivreConnexionsComptes)
const connexionsDispositifsAuCompte = computed(()=>connexionsComptes.value?.find(c=>c.idCompte === idCompte.value)?.dispositifs)
const dispositifsDuCompte = suivre(constl.services.dispositifs.suivreInfosDispositifs, {
  idCompte
});
watchEffect(()=>{
  if (dispositifQuiInvite.value === undefined) {dispositifQuiInvite.value = dispositifsDuCompte.value?.[0].idDispositif};
})

const prêt = computed(() => {
  if (!idCompte.value || !codeSecret.value || !idPair.value) return;
  return {
    idCompte: idCompte.value,
    codeSecret: codeSecret.value,
    idPair: idPair.value,
  };
});

const rejoindreCompte = async () => {
  if (!prêt.value) return;
  const {idCompte, codeSecret, idPair} = prêt.value;

  enProgrès.value = true;
  await constl.réseau.rejoindreCompteParInvitation({
    invitation: {
      idCompte,
      codeSecret,
      idPair,
    }
  });
  enProgrès.value = false;
};
</script>
