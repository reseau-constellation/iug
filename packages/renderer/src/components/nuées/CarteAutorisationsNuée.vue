<template>
  <v-dialog v-model="dialogue">
    <template #activator="{props: propsActivateur}">
      <slot
        name="activateur"
        v-bind="{props: propsActivateur}"
      ></slot>
    </template>
    <v-card
      class="mx-auto"
      :min-width="mdAndUp ? 500 : 300"
    >
      <v-card-item>
        <v-card-title class="d-flex align-center">
          {{ t('nuées.autorisations.carte.titre') }}
          <v-spacer />
          <v-btn
            icon="mdi-close"
            size="small"
            variant="flat"
            @click="dialogue = false"
          />
        </v-card-title>
      </v-card-item>
      <v-card-text v-if="monAutorisation">
        <p class="mt-2 font-weight-bold">{{ t('nuées.autorisations.philosophie') }}</p>
        <v-divider />
        <v-radio-group v-model="typeAutorisation">
          <v-radio
            value="par invitation"
            class="my-2"
          >
            <template #label>
              <div>
                <p>{{ t('nuées.nouvelle.parInvitation') }}</p>
                <p class="text-disabled">
                  {{ t('nuées.nouvelle.indiceParInvitation') }}
                </p>
              </div>
            </template>
          </v-radio>
          <v-radio
            value="IJPC"
            class="my-2"
          >
            <template #label>
              <div>
                <p>{{ t('nuées.nouvelle.ouverteÀTous') }}</p>
                <p class="text-disabled">
                  {{ t('nuées.nouvelle.indiceOuverteÀTous') }}
                </p>
              </div>
            </template>
          </v-radio>
        </v-radio-group>
        <p class="mt-2 font-weight-bold">
          {{
            t(
              `nuées.autorisations.${typeAutorisation === 'par invitation' ? 'membresAutorisés' : 'membresBloqués'}`,
            )
          }}
        </p>
        <v-divider />
        <v-dialog>
          <template #activator="{props: propsActivateur}">
            <v-list-item
              v-bind="propsActivateur"
              :prepend-icon="
                typeAutorisation === 'par invitation'
                  ? 'mdi-account-plus-outline'
                  : 'mdi-account-cancel-outline'
              "
            >
              {{
                t(
                  `nuées.autorisations.${typeAutorisation === 'par invitation' ? 'ajouterMembreAccepté' : 'ajouterMembreExclus'}`,
                )
              }}
            </v-list-item>
          </template>
          <v-card
            class="mx-auto"
            :max-width="500"
            :min-width="300"
          >
            <v-card-text>
              <selecteur-membre
                multiples
                :interdits="typeAutorisation === 'par invitation' ? membresAcceptés : membresExclus"
                @selectionnee="membres => lorsqueMembresSélectionnés(membres)"
              />
            </v-card-text>
          </v-card>
        </v-dialog>
        <p
          v-if="
            typeAutorisation === 'par invitation'
              ? !membresAcceptés?.length
              : !membresExclus?.length
          "
          class="text-h6 text-disabled text-center"
        >
          {{
            t(
              `nuées.autorisations.${typeAutorisation === 'par invitation' ? 'aucunMembreAccepté' : 'aucunMembreExclus'}`,
            )
          }}
        </p>
        <v-list v-if="typeAutorisation === 'par invitation'">
          <item-membre-accepte-nuee
            v-for="membre in membresAcceptés"
            :key="membre"
            :id-compte="membre"
            @effacer="idMembre => révoquerAcceptationMembre(idMembre)"
          />
        </v-list>
        <v-list v-else-if="typeAutorisation === 'ouverte'">
          <item-membre-exclus-nuee
            v-for="membre in membresExclus"
            :key="membre"
            :id-compte="membre"
            @effacer="idMembre => révoquerExclusionMembre(idMembre)"
          />
        </v-list>
      </v-card-text>
      <v-card-text v-else>
        <div class="text-center">
          <p class="text-h5">
            {{
              typeAutorisation === 'par invitation'
                ? t('nuées.autorisations.parInvitation')
                : t('nuées.autorisations.ouverteÀTous')
            }}
          </p>
          <p class="text-disabled text-h6">
            {{
              typeAutorisation === 'par invitation'
                ? t('nuées.autorisations.indiceParInvitation')
                : t('nuées.autorisations.indiceOuverteÀTous')
            }}
          </p>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <btn-annuler @click="dialogue = false" />
        <btn-sauvegarder
          :actif="modifié"
          @click="() => sauvegarder()"
        />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script setup lang="ts">
import {மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, ref} from 'vue';
import {useDisplay} from 'vuetify';

import ItemMembreAccepteNuee from '../nuées/ItemMembreAcceptéNuée.vue';
import ItemMembreExclusNuee from '../nuées/ItemMembreExclusNuée.vue';
import SelecteurMembre from '/@/components/membres/SélecteurMembre.vue';

import BtnAnnuler from '/@/components/communs/BtnAnnuler.vue';
import BtnSauvegarder from '/@/components/communs/BtnSauvegarder.vue';

import {suivre} from '@constl/vue';
import {watchEffect} from 'vue';
import {utiliserConstellation} from '../utils';

const props = defineProps<{idNuee: string}>();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const {mdAndUp} = useDisplay();
const constl = utiliserConstellation();

// Navigation
const dialogue = ref(false);

// Accès à la Nuée
const monAutorisation = suivre(constl.nuées.suivrePermission, {
  idObjet: computed(() => props.idNuee),
});

// Autorisation
const autorisationNuée = suivre(constl.nuées.suivreAutorisation, {
  idNuée: computed(() => props.idNuee),
});
const typeAutorisationNuée = computed(() => autorisationNuée.value?.type);
const typeAutorisation = ref(typeAutorisationNuée.value);
watchEffect(() => {
  typeAutorisation.value = autorisationNuée.value?.type;
});

const membresAcceptés = computed(() =>
  autorisationNuée.value?.type === 'par invitation' ? autorisationNuée.value.invités : undefined,
);
const membresExclus = computed(() =>
  autorisationNuée.value?.type === 'ouverte' ? autorisationNuée.value.bloqués : undefined,
);

const lorsqueMembresSélectionnés = async (membres: string[]) => {
  if (typeAutorisation.value === 'par invitation') {
    await Promise.all(
      membres.map(
        async m =>
          await constl.nuées.inviterCompte({
            idNuée: props.idNuee,
            idCompte: m,
          }),
      ),
    );
  } else if (typeAutorisation.value === 'ouverte') {
    await Promise.all(
      membres.map(
        async m =>
          await constl.nuées.bloquerCompte({
            idNuée: props.idNuee,
            idCompte: m,
          }),
      ),
    );
  }
};

const révoquerExclusionMembre = async (idCompte: string) => {
  await constl.nuées.débloquerCompte({
    idNuée: props.idNuee,
    idCompte,
  });
};
const révoquerAcceptationMembre = async (idCompte: string) => {
  await constl.nuées.désinviterCompte({
    idNuée: props.idNuee,
    idCompte,
  });
};

// Sauvegarde
const modifié = computed(() => typeAutorisation.value !== typeAutorisationNuée.value);
const sauvegarder = async () => {
  if (typeAutorisation.value)
    await constl.nuées.modifierTypeAutorisation({
      idNuée: props.idNuee,
      type: typeAutorisation.value,
    });
};
</script>
