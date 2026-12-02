<template>
  <v-card class="text-start">
    <v-card-text>
      <v-radio-group
        v-model="typeConnexions"
        inline
      >
        <v-radio
          :label="t('pages.compte.connexions.Constellation')"
          value="Constellation"
        />
        <v-radio value="SFIP">
          <template #label>
            <div>
              <v-tooltip
                :text="t('pages.compte.connexions.indiceSFIP')"
                location="bottom"
              >
                <template #activator="{props: propsActivateur}">
                  <p v-bind="propsActivateur">{{ t('pages.compte.connexions.SFIP') }}</p>
                </template>
              </v-tooltip>
            </div>
          </template>
        </v-radio>
      </v-radio-group>
      <division-carte
        :titre="t(titreDivision)"
        :en-attente="!connexionsLibp2p"
      />
      <div v-if="typeConnexions === 'Constellation'">
        <v-list
          v-if="connexionsComptes"
          max-height="500"
          style="overflow-y: scroll"
        >
          <carte-membre
            v-for="compte in connexionsComptes"
            :id="compte.idCompte"
            :key="compte.idCompte"
          >
            <template #activateur="{props}">
              <item-connexion-constellation
                v-bind="props"
                :compte="compte.idCompte"
                :dispositifs="compte.dispositifs"
              />
            </template>
          </carte-membre>
        </v-list>
      </div>
      <div v-else>
        <v-skeleton-loader
          v-if="!connexionsLibp2p"
          type="list-item-avatar-two-line@3"
        />
        <v-list
          v-else-if="connexionsLibp2p.length"
          max-height="500"
          style="overflow-y: scroll"
        >
          <item-connexion-sfip
            v-for="c in connexionsLibp2p"
            :key="c.pair"
            :pair="c.pair"
            :adresses="c.adresses"
          />
        </v-list>
        <p
          v-else
          class="my-6 text-center text-disabled text-h6"
        >
          {{ t('pages.compte.connexions.aucuneSFIP') }}
        </p>
      </div>
    </v-card-text>
  </v-card>
</template>
<script setup lang="ts">
import {suivre} from '@constl/vue';
import {computed, ref} from 'vue';

import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import DivisionCarte from '../communs/DivisionCarte.vue';
import CarteMembre from '../membres/CarteMembre.vue';
import ItemConnexionConstellation from './ItemConnexionConstellation.vue';
import ItemConnexionSfip from './ItemConnexionSFIP.vue';
import {utiliserConstellation} from '/@/components/utils';

const constl = utiliserConstellation();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();

// Navigation
const typeConnexions = ref<'SFIP' | 'Constellation'>('Constellation');
const titreDivision = computed(() => {
  switch (typeConnexions.value) {
    case 'SFIP':
      return 'pages.compte.connexions.titreSFIP';
    case 'Constellation':
      return 'pages.compte.connexions.titreConstellation';
    default:
      return '';
  }
});

// Connexions Libp2p
const connexionsLibp2p = suivre(constl.réseau.suivreConnexionsLibp2p);

// Connexions Constellation
const connexionsComptes = suivre(constl.réseau.suivreConnexionsComptes);

</script>
