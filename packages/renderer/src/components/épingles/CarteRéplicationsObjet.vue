<template>
  <v-dialog v-model="dialogue">
    <template #activator="{props: propsActivateur}">
      <slot
        name="activateur"
        v-bind="{props: propsActivateur}"
      ></slot>
    </template>
    <v-card
      :max-width="mdAndUp ? 700 : 300"
      class="mx-auto"
    >
      <v-card-item>
        <v-card-title class="d-flex align-center">
          {{ t('réplications.titre') }}
          <v-spacer />
          <v-btn
            icon="mdi-close"
            variant="flat"
            size="small"
            @click="dialogue = false"
          />
        </v-card-title>
        <v-card-subtitle class="d-flex">
          {{ t('réplications.sousTitre') }}
        </v-card-subtitle>
      </v-card-item>
      <v-divider />
      <v-card-text style="overflow-y: scroll">
        <v-list>
          <p class="mb-0 text-h6">
            {{ t('réplications.répliquéPar') }}
          </p>
          <v-list-group>
            <template #activator="{props: propsActivateur}">
              <v-list-item
                v-bind="propsActivateur"
                lines="two"
              >
                <template #prepend>
                  <v-avatar class="text-h3">{{ nDispositifsFormatté }}</v-avatar>
                </template>
                <v-list-item-title>
                  {{ t('réplications.dispositifs', nDispositifs) }}
                  <v-icon end>mdi-monitor-cellphone</v-icon>
                </v-list-item-title>
                <v-list-item-subtitle class="text-success font-weight-bold">
                  {{ t('réplications.enLigne', {n: nDispositifsEnLigne}) }}
                </v-list-item-subtitle>
              </v-list-item>
            </template>
          </v-list-group>
          <p class="mb-0 text-h6">
            {{ t('réplications.représentant') }}
          </p>
          <v-list-group>
            <template #activator="{props: propsActivateur}">
              <v-list-item
                v-bind="propsActivateur"
                lines="two"
              >
                <template
                  v-if="membres"
                  #prepend
                >
                  <v-avatar class="text-h3">
                    {{ nMembresFormatté }}
                  </v-avatar>
                </template>
                <v-list-item-title>
                  {{ t('réplications.membres') }}
                  <v-icon
                    icon="mdi-account"
                    end
                  />
                </v-list-item-title>
                <v-list-item-subtitle
                  v-if="membresEnLigne"
                  class="text-success font-weight-bold"
                >
                  {{ t('réplications.enLigne', {n: nMembresEnLigne}) }}
                </v-list-item-subtitle>
              </v-list-item>
            </template>
            <item-membre
              v-for="m in membres"
              :key="m"
              :compte="m"
              :montrer-anonymes="true"
            />
          </v-list-group>
        </v-list>
      </v-card-text>
      <v-divider />
      <v-card-actions>
        <v-spacer />
        <v-btn
          variant="flat"
          @click="dialogue = false"
        >
          {{ t('communs.fermer') }} <v-icon end>mdi-close</v-icon>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref} from 'vue';
import {useDisplay} from 'vuetify';

import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {utiliserConstellation} from '../utils';

import {எண்களைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';

import ItemMembre from '/@/components/membres/ItemMembre.vue';

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {mdAndUp} = useDisplay();
const {எண்ணை_வடிவூட்டு} = எண்களைப்_பயன்படுத்து();

const props = defineProps<{id: string}>();

const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Réplications
const réplications = suivre(constl.favoris.suivreRéplications, {
  idObjet: computed(() => props.id),
});

const dispositifs = computed(() => {
  return réplications.value?.map(rép => rép.idDispositif);
});
const nDispositifs = computed(() => dispositifs.value?.length || 0);
const nDispositifsFormatté = எண்ணை_வடிவூட்டு(nDispositifs);

const connexionsDispositifs = suivre(constl.réseau.suivreConnexionsDispositifs);
const dispositifsEnLigne = computed(() => {
  return réplications.value?.filter(r => connexionsDispositifs.value?.find(c=>c.idDispositif === r.idDispositif));
});
const nDispositifsEnLigne = computed(() => dispositifsEnLigne.value?.length || 0);

const infoPairs = suivre(constl.réseau.suivreInfosPairs);
const membres = computed(()=>[...new Set(infoPairs.value?.map(info=>info.infos?.idCompte).filter((id):id is string=>!!id)||[])])
const nMembres = computed(() => {
  return membres.value?.length
});
const nMembresFormatté = எண்ணை_வடிவூட்டு(nMembres);

const connexionsComptes = suivre(constl.réseau.suivreConnexionsComptes)
const membresEnLigne = computed(() => {
  return membres.value?.filter(m=>connexionsComptes.value?.find(c=>c.idCompte === m));
});
const nMembresEnLigne = computed(() => membresEnLigne.value?.length || 0);
</script>
