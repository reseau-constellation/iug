<template>
  <v-container>
    <div>
      <v-breadcrumbs
        v-if="mdAndUp"
        :items="petitPousset"
        class="pa-0"
      >
        <template #divider>
          <v-icon>{{ isRtl ? 'mdi-chevron-left' : 'mdi-chevron-right' }}</v-icon>
        </template>
        <template #title="{item}">
          <v-breadcrumbs-item
            :disabled="item.disabled"
            @click="item.href && $router.push(item.href)"
          >
            <TexteTronque
              :texte="item.title"
              :longueur-max="35"
            />
          </v-breadcrumbs-item>
        </template>
      </v-breadcrumbs>
      <v-btn
        v-else
        icon="mdi-arrow-left-top"
        variant="flat"
        @click="() => $router.push(encodeURI('/données/'))"
      />
    </div>

    <image-editable
      :src-image="image"
      :img-defaut="imgDéfaut"
      :editable="!!monAutorisation"
      :taille-avatar="mdAndUp ? 275 : 175"
      :max-taille-image="MAX_TAILLE_IMAGE"
      @image-changee="image => modifierImage(image)"
    />

    <div class="text-center">
      <DialogueNoms
        :etiquette-nom="t('objet.étiquetteNom')"
        :indice-nom="t('objet.indiceNom')"
        :indice-langue="t('objet.indiceLangue')"
        :texte-aucun-nom="t('objet.texteAucunNom')"
        :noms-initiaux="noms"
        :titre="t('objet.titreDialogueNoms')"
        :sous-titre="t('objet.sousTitreDialogueNoms')"
        :autorisation-modification="!!monAutorisation"
        @ajuster-noms="ajusterNoms"
      >
        <template #activateur="{props: propsActivateur}">
          <span
            v-bind="propsActivateur"
            class="text-h4"
          >
            {{ nomTraduit || t('nuées.sansNom') }}
            <v-btn
              :icon="monAutorisation ? 'mdi-pencil' : 'mdi-earth'"
              variant="flat"
              size="small"
            ></v-btn>
          </span>
        </template>
      </DialogueNoms>
      <lien-objet :id="id" />

      <v-spacer />
    </div>

    <div class="text-center">
      <SerieJetons
        :n-max="5"
        :items="motsClefs?.map(m => m.val)"
      >
        <template #jeton="{id: idMotClef}">
          <carte-mot-clef :id="idMotClef">
            <template #activateur="{props: propsActivateur}">
              <JetonMotClef
                v-bind="propsActivateur"
                :id="idMotClef"
                class="me-1 mb-1"
              />
            </template>
          </carte-mot-clef>
        </template>
        <template #itemListe="{id: idMotClef}">
          <carte-mot-clef :id="idMotClef">
            <template #activateur="{props: propsActivateur}">
              <item-mot-clef
                v-bind="propsActivateur"
                :id="idMotClef"
              />
            </template>
          </carte-mot-clef>
        </template>
      </SerieJetons>
      <span
        v-if="motsClefs && !motsClefs.length"
        class="text-disabled"
      >
        {{ t('nuées.aucunMotClef') }}
      </span>
      <EditeurMotsClefs
        v-if="monAutorisation && motsClefs"
        :originaux="motsClefs.map(m => m.val)"
        @sauvegarder="ids => sauvegarderMotsClefs(ids)"
      />
    </div>

    <div class="text-center">
      <epingler-nuee :id-nuee="id">
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            open-delay="200"
            location="bottom"
            :text="t('épingler.épingler')"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                icon
                variant="flat"
              >
                <IconeEpingle :id="id" />
              </v-btn>
            </template>
          </v-tooltip>
        </template>
      </epingler-nuee>

      <carte-exportation-objet
        :objet="{type: 'nuée', idObjet: id}"
        :noms-objet="noms"
      >
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            :text="t('exportations.indice')"
            :open-delay="200"
            location="bottom"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                icon="mdi-download"
                variant="flat"
              />
            </template>
          </v-tooltip>
        </template>
      </carte-exportation-objet>

      <!--<generer-appli :id-nuee="id">
        <template #activator="{props: propsActivateurCarte}">
          <v-tooltip
            :text="t('code.générerAppli.indice')"
            :open-delay="200"
            location="bottom"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                variant="flat"
                icon
              >
                <v-icon
                  icon="mdi-creation-outline"
                  color="primary"
                ></v-icon>
              </v-btn>
            </template>
          </v-tooltip>
        </template>
      </generer-appli>-->

      <carte-code-nuee :id="id">
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            :text="t('code.indice')"
            :open-delay="200"
            location="bottom"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                icon="mdi-xml"
                variant="flat"
              />
            </template>
          </v-tooltip>
        </template>
      </carte-code-nuee>

      <carte-copier-nuee :id-nuee="id">
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            open-delay="200"
            location="bottom"
            :text="t('nuées.copier.indice')"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                icon="mdi-content-copy"
                variant="flat"
              />
            </template>
          </v-tooltip>
        </template>
      </carte-copier-nuee>

      <carte-metadonnees
        v-if="métadonnnées"
        :metadonnees="métadonnnées"
        :modifiable="!!monAutorisation"
        @sauvegarde="x => sauvegarderMétadonnée(x)"
      >
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            open-delay="200"
            location="bottom"
            :text="t('nuées.métadonnéees.indice')"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                icon="mdi-bracket"
                variant="flat"
              />
            </template>
          </v-tooltip>
        </template>
      </carte-metadonnees>

      <carte-effacer
        v-if="!!monAutorisation"
        @effacer="() => effacerNuée()"
      >
        <template #activateur="{props: propsActivateurCarte}">
          <v-tooltip
            open-delay="200"
            location="bottom"
            :text="t('effacer.indice')"
          >
            <template #activator="{props: propsActivateurIndice}">
              <v-btn
                v-bind="{...propsActivateurCarte, ...propsActivateurIndice}"
                variant="flat"
                icon
              >
                <v-icon color="error">mdi-delete</v-icon>
              </v-btn>
            </template>
          </v-tooltip>
        </template>
      </carte-effacer>
    </div>

    <v-divider />
    <v-card-text>
      <DialogueNoms
        :etiquette-nom="t('objet.étiquetteDescription')"
        :indice-nom="t('objet.indiceDescription')"
        :indice-langue="t('objet.indiceLangue')"
        :texte-aucun-nom="t('objet.texteAucuneDescription')"
        :noms-initiaux="descriptions"
        :titre="t('objet.titreDialogueDescriptions')"
        :sous-titre="t('objet.sousTitreDialogueDescriptions')"
        :autorisation-modification="!!monAutorisation"
        longue
        @ajuster-noms="ajusterDescriptions"
      >
        <template #activateur="{props: propsActivateur}">
          <span :class="{'text-disabled': !descrTraduite}">{{
            descrTraduite || t('communs.baseCarteObjet.sansDescription')
          }}</span>
          <v-btn
            v-bind="propsActivateur"
            :icon="monAutorisation ? 'mdi-pencil' : 'mdi-earth'"
            variant="flat"
            size="small"
          ></v-btn>
        </template>
      </DialogueNoms>

      <p class="mt-6 text-h5">
        {{ t('nuées.info') }}
      </p>
      <v-divider class="mb-2" />
      <div class="d-flex flex-wrap">
        <v-card
          v-if="statut && (statut.statut !== 'active' || monAutorisation)"
          flat
          width="200"
          class="mb-3"
        >
          <carte-statut-nuee :id-nuee="id">
            <template #activateur="{props: propsActivateur}">
              <item-statut
                v-bind="propsActivateur"
                type-objet="nuée"
                :statut="statut"
              />
            </template>
          </carte-statut-nuee>
        </v-card>

        <v-card
          flat
          width="200"
          class="mb-3"
        >
          <gerer-auteurs
            :id="id"
            :auteurs="auteurs"
            :permission-moderateur="monAutorisation === 'MODÉRATRICE'"
          >
            <template #activateur="{props: propsActivateur}">
              <item-auteurs
                v-bind="propsActivateur"
                :auteurs="auteurs"
              />
            </template>
          </gerer-auteurs>
        </v-card>
        <v-card
          flat
          width="200"
          class="mb-3"
        >
          <CarteReplicationsObjet :id="id">
            <template #activateur="{props: propsActivateur}">
              <ItemReplicationsObjet
                v-bind="propsActivateur"
                :id="id"
              />
            </template>
          </CarteReplicationsObjet>
        </v-card>
        <v-card
          flat
          width="200"
          class="mb-3"
        >
          <carte-automatisations-objet
            :id-objet="id"
            :permission="monAutorisation"
            type-objet="bd"
          >
            <template #activateur="{props: propsActivateur}">
              <item-automatisations-objet
                v-bind="propsActivateur"
                :id-objet="id"
              />
            </template>
          </carte-automatisations-objet>
        </v-card>
      </div>
      <p class="mt-6 text-h5">
        {{ t('nuées.variables') }}
      </p>
      <v-divider class="mb-2" />
      <SerieJetons
        :n-max="5"
        :items="variables"
      >
        <template #jeton="{id: idVariable}">
          <carte-variable :id="idVariable">
            <template #activateur="{props: propsActivateur}">
              <JetonVariable
                v-bind="propsActivateur"
                :id="idVariable"
                class="me-1 mb-1"
              />
            </template>
          </carte-variable>
        </template>
        <template #itemListe="{id: idVariable}">
          <carte-variable :id="idVariable">
            <template #activateur="{props: propsActivateur}">
              <ItemVariable
                v-bind="propsActivateur"
                :id="idVariable"
              />
            </template>
          </carte-variable>
        </template>
      </SerieJetons>
      <p
        v-if="!variables?.length"
        class="text-disabled"
      >
        {{ t('nuées.aucuneVariable') }}
      </p>
      <p class="mt-6 text-h5">
        {{ t('nuées.gestion') }}
      </p>
      <v-divider class="mb-2" />
      <div class="d-flex flex-wrap">
        <v-card
          flat
          width="200"
          class="mb-3"
        >
          <carte-autorisations-nuee :id-nuee="id">
            <template #activateur="{props: propsActivateur}">
              <ItemAutorisationsNuee
                v-bind="propsActivateur"
                :id-nuee="id"
              />
            </template>
          </carte-autorisations-nuee>
        </v-card>
        <v-card
          flat
          width="200"
          class="mb-3"
        >
          <carte-bds-de-nuee :id-nuee="id">
            <template #activateur="{props: propsActivateur}">
              <ItemBdsDeNuee
                v-bind="propsActivateur"
                :id-nuee="id"
              />
            </template>
          </carte-bds-de-nuee>
        </v-card>
      </div>

      <v-list>
        <p class="mt-6 text-h5">
          {{ t('nuées.tableaux') }}
        </p>
        <v-divider />
        <v-tabs
          v-if="mdAndUp"
          v-model="tableauActif"
          class="mt-2"
        >
          <v-tab
            v-for="ong in tableaux"
            :key="ong.id"
            :value="ong.id"
            color="primary"
            size="small"
          >
            <entete-tableau
              :id="ong.id"
              :noms="noms"
              @changer-noms="({anciennes, nouvelles})=>ajusterNomsTableau({idTableau: ong.id, anciennes, nouvelles})"
              @effacer="() => effacerTableau(ong.id)"
            />
          </v-tab>

          <nouveau-tableau @sauvegarder="ajouterTableau">
            <template #activateur="{props: propsActivateur}">
              <v-tab
                v-if="monAutorisation"
                v-bind="propsActivateur"
                :append-icon="!ajoutTableauEnCours ? 'mdi-plus' : undefined"
                :disabled="ajoutTableauEnCours"
                variant="tonal"
                class="mx-1"
                label
                @click.stop
              >
                {{ t('tableaux.nouveau') }}
                <v-progress-circular
                  v-if="ajoutTableauEnCours"
                  class="ms-2"
                  size="15"
                  width="1"
                  indeterminate
                />
              </v-tab>
            </template>
          </nouveau-tableau>
        </v-tabs>
        <v-slide-group
          v-else
          v-model="tableauActif"
          class="mt-4"
          show-arrows
          center-active
        >
          <v-slide-group-item
            v-for="ong in tableaux"
            v-slot="{isSelected, toggle}"
            :key="ong.id"
            :value="ong.id"
          >
            <v-chip
              class="mx-1"
              variant="tonal"
              label
              :active="false"
              :color="isSelected ? 'primary' : ''"
              @click="toggle"
            >
              {{ ong.id.slice(0, 10) }}

              <v-icon
                class="ms-2"
                icon="mdi-pencil"
                variant="flat"
                size="x-small"
              />
            </v-chip>
          </v-slide-group-item>
          <v-slide-group-item
            key="nouveau"
            value="nouveau"
          >
            <nouveau-tableau @sauvegarder="ajouterTableau">
              <template #activateur="{props: propsActivateur}">
                <v-chip
                  v-if="monAutorisation"
                  v-bind="propsActivateur"
                  :append-icon="!ajoutTableauEnCours ? 'mdi-plus' : undefined"
                  variant="tonal"
                  class="mx-1"
                  label
                  :disabled="ajoutTableauEnCours"
                >
                  {{ t('tableaux.nouveau') }}
                  <v-progress-circular
                    v-if="ajoutTableauEnCours"
                    class="ms-2"
                    size="15"
                    width="1"
                    indeterminate
                  />
                </v-chip>
              </template>
            </nouveau-tableau>
          </v-slide-group-item>
        </v-slide-group>

        <div
          v-if="tableaux && !tableaux.length"
          class="text-center"
        >
          <p class="text-h5 mt-5">
            {{ t('tableaux.aucun') }}
          </p>
          <v-img
            :src="imageVide"
            class="my-5"
            contain
            height="175px"
          />
          <nouveau-tableau @sauvegarder="ajouterTableau">
            <template #activateur="{props: propsActivateur}">
              <v-btn
                v-if="monAutorisation"
                v-bind="propsActivateur"
                color="primary"
                class="mx-2"
                variant="outlined"
              >
                <template #prepend>
                  <v-icon
                    icon="mdi-table"
                    start
                  />
                </template>
                {{ t('tableaux.nouveau') }}
              </v-btn>
            </template>
          </nouveau-tableau>
        </div>
      </v-list>
      <v-window v-model="tableauActif">
        <v-window-item
          v-for="tableau in tableaux"
          :key="tableau.id"
          :value="tableau.id"
        >
          <tableau-nuee
            :id-tableau="tableau.id"
            :id-nuee="id"
          />
        </v-window-item>
      </v-window>
    </v-card-text>
  </v-container>
</template>

<script setup lang="ts">
import {suivre} from '@constl/vue';
import {மொழிகளைப்_பயன்படுத்து, மொழியாக்கத்தைப்_பயன்படுத்து} from '@lassi-js/kilimukku-vue';
import {computed, onMounted, ref, watchEffect} from 'vue';

import {utiliserConstellation} from '/@/components/utils';
import {utiliserImagesDéco} from '/@/composables/images';
import {ajusterTexteTraductible, sourceImage} from '/@/utils';

import CarteAutomatisationsObjet from '/@/components/automatisations/CarteAutomatisationsObjet.vue';
import CarteEffacer from '/@/components/communs/CarteEffacer.vue';
import GererAuteurs from '/@/components/communs/GererAuteurs.vue';
import ImageEditable from '/@/components/communs/ImageEditable.vue';
import ItemAuteurs from '/@/components/communs/ItemAuteurs.vue';
import ItemStatut from '/@/components/communs/ItemStatut.vue';
import DialogueNoms from '/@/components/communs/listeNoms/DialogueNoms.vue';
import CarteMotClef from '/@/components/motsClefs/CarteMotClef.vue';
import ItemMotClef from '/@/components/motsClefs/ItemMotClef.vue';
import JetonMotClef from '/@/components/motsClefs/JetonMotClef.vue';
import CarteAutorisationsNuee from '/@/components/nuées/CarteAutorisationsNuée.vue';
import CarteBdsDeNuee from '/@/components/nuées/CarteBdsDeNuée.vue';
import CarteCopierNuee from '/@/components/nuées/CarteCopierNuée.vue';
import CarteStatutNuee from '/@/components/nuées/CarteStatutNuée.vue';

import LienObjet from '/@/components/communs/LienObjet.vue';
import TexteTronque from '/@/components/communs/TexteTronqué.vue';
import EditeurMotsClefs from '/@/components/motsClefs/ÉditeurMotsClefs.vue';
import CarteCodeNuee from '/@/components/nuées/CarteCodeNuée.vue';
// import GenererAppli from '/@/components/nuées/GénérerAppli.vue';
import ItemAutomatisationsObjet from '/@/components/automatisations/ItemAutomatisationsObjet.vue';
import SerieJetons from '/@/components/communs/SérieJetons.vue';
import EnteteTableau from '/@/components/tableaux/EntêteTableau.vue';

import CarteExportationObjet from '/@/components/automatisations/CarteExportationObjet.vue';
import CarteReplicationsObjet from '/@/components/épingles/CarteRéplicationsObjet.vue';

import type {Métadonnées} from '@constl/interface/objets';
import type {RègleVariable} from '@constl/interface/règles';
import type {InfoColonne} from '@constl/interface/tableaux';
import {useDisplay, useRtl} from 'vuetify';
import CarteMetadonnees from '/@/components/communs/métadonnées/CarteMétadonnées.vue';
import ItemAutorisationsNuee from '/@/components/nuées/ItemAutorisationsNuée.vue';
import ItemBdsDeNuee from '/@/components/nuées/ItemBdsDeNuée.vue';
import NouveauTableau from '/@/components/tableaux/NouveauTableau.vue';
import TableauNuee from '/@/components/tableaux/TableauNuée.vue';
import CarteVariable from '/@/components/variables/CarteVariable.vue';
import ItemVariable from '/@/components/variables/ItemVariable.vue';
import JetonVariable from '/@/components/variables/JetonVariable.vue';
import IconeEpingle from '/@/components/épingles/IcôneÉpingle.vue';
import ItemReplicationsObjet from '/@/components/épingles/ItemRéplicationsObjet.vue';
import EpinglerNuee from '/@/components/épingles/ÉpinglerNuée.vue';
import {MAX_TAILLE_IMAGE} from '/@/consts';
import {utiliserHistoriqueDocuments} from '/@/état/historiqueDocuments';
import { TraducsTexte } from '@constl/interface';

const props = defineProps<{id: string}>();

const constl = utiliserConstellation();

const {mdAndUp} = useDisplay();
const {isRtl} = useRtl();

const {$மொ: t} = மொழியாக்கத்தைப்_பயன்படுத்து();
const historiqueDocuments = utiliserHistoriqueDocuments();
const {obtImageDéco} = utiliserImagesDéco();

onMounted(() => {
  historiqueDocuments.documentOuvert({id: props.id, à: Date.now()});
});

// Navigation
const petitPousset = computed<{title: string; href?: string; disabled?: boolean}[]>(() => [
  {title: t('navigation.données') as string, href: encodeURI('/données/')},
  {title: nomTraduit.value || t('nuées.sansNom'), disabled: true},
]);

// Nom de la nuée
const {அகராதியிலிருந்து_மொழிபெயர்ப்பு} = மொழிகளைப்_பயன்படுத்து();

const noms = suivre(constl.nuées.suivreNoms, {idNuée: computed(() => props.id)});
const nomTraduit = அகராதியிலிருந்து_மொழிபெயர்ப்பு(noms);

const ajusterNoms = async (nms: {[langue: string]: string}) => {
  const {àEffacer, àAjouter} = ajusterTexteTraductible({anciennes: noms.value, nouvelles: nms});
  for (const langue of àEffacer) {
    await constl.nuées.effacerNom({idNuée: props.id, langue});
  }
  await constl.nuées.sauvegarderNoms({
    idNuée: props.id,
    noms: àAjouter,
  });
};

// Noms tableau
const ajusterNomsTableau = async ({idTableau, anciennes, nouvelles}: {idTableau: string, anciennes: TraducsTexte, nouvelles: TraducsTexte}) => {
  const {àEffacer, àAjouter} = ajusterTexteTraductible({anciennes, nouvelles});
  for (const langue of àEffacer) {
    await constl.nuées.tableaux.effacerNom({idStructure: props.id, idTableau, langue});
  }
  await constl.nuées.tableaux.sauvegarderNoms({
    idStructure: props.id,
    idTableau,
    noms: àAjouter,
  });
};


// Description de la nuée
const descriptions = suivre(constl.nuées.suivreDescriptions, {
  idNuée: computed(() => props.id),
});
const descrTraduite = அகராதியிலிருந்து_மொழிபெயர்ப்பு(descriptions);

const ajusterDescriptions = async (descrs: {[langue: string]: string}) => {
  const {àEffacer, àAjouter} = ajusterTexteTraductible({
    anciennes: descriptions.value,
    nouvelles: descrs,
  });
  for (const langue of àEffacer) {
    await constl.nuées.effacerDescription({idNuée: props.id, langue});
  }
  await constl.nuées.sauvegarderDescriptions({
    idNuée: props.id,
    descriptions: àAjouter,
  });
};

// Image
const image = sourceImage(suivre(constl.nuées.suivreImage, {idNuée: computed(() => props.id)}));

const imgDéfaut = obtImageDéco('logoBD');

const modifierImage = async (image?: {contenu: ArrayBuffer; fichier: string}) => {
  if (image) {
    await constl.nuées.sauvegarderImage({
      idNuée: props.id,
      image: {contenu: new Uint8Array(image.contenu), nomFichier: image.fichier},
    });
  } else {
    await constl.nuées.effacerImage({idNuée: props.id});
  }
};

// Visualisation
const imageVide = obtImageDéco('vide');

// Autorisation
const monAutorisation = suivre(constl.nuées.suivrePermission, {idObjet: computed(() => props.id)});

// Auteurs
const auteurs = suivre(constl.nuées.suivreAuteurs, {idNuée: computed(() => props.id)});

// Variables
const variables = suivre(constl.nuées.suivreVariables, {idNuée: computed(() => props.id)});

// Mots-clefs
const motsClefs = suivre(constl.nuées.suivreMotsClefs, {idNuée: computed(() => props.id)});
const sauvegarderMotsClefs = async (àJour: string[]) => {
  const nouveaux = àJour.filter(m => !motsClefs.value?.map(({val}) => val).includes(m));
  const àEnlever = motsClefs.value?.filter(m => !àJour.includes(m.val)) || [];
  await constl.nuées.ajouterMotsClefs({
    idNuée: props.id,
    idsMotsClefs: nouveaux,
  });
  await Promise.all(
    àEnlever.map(m => constl.nuées.effacerMotClef({idNuée: props.id, idMotClef: m.val})),
  );
};

// Statut
const statut = suivre(constl.nuées.suivreStatut, {idNuée: computed(() => props.id)});

// Métadonnées
const métadonnnées = suivre(constl.nuées.suivreMétadonnées, {idNuée: computed(() => props.id)});
const sauvegarderMétadonnée = async ({clef, val}: {clef: string; val: Métadonnées[string]}) => {
  await constl.nuées.sauvegarderMétadonnée({
    idNuée: props.id,
    clef,
    valeur: val,
  });
};
/*
const estApprouvable = computed(()=>{})
const activerApprouvable = async () => {

}
*/

// Tableaux
const tableaux = suivre(constl.nuées.suivreTableaux, {idNuée: computed(() => props.id)});
const tableauxOrdonnés = computed(() => {
  if (!tableaux.value) return;
  return [...tableaux.value].sort((a, b) => (a.id > b.id ? -1 : 1));
});
const tableauActif = ref<string>();
watchEffect(() => {
  if (!tableauActif.value && tableauxOrdonnés.value?.length) {
    tableauActif.value = tableauxOrdonnés.value[0].id;
  }
  if (tableauActif.value && !tableauxOrdonnés.value?.map(t => t.id).includes(tableauActif.value)) {
    tableauActif.value = undefined;
  }
});

const ajoutTableauEnCours = ref(false);
const ajouterTableau = async ({
  noms,
  cols,
}: {
  noms: {
    [langue: string]: string;
  };
  cols: {
    info: InfoColonne;
    règles: RègleVariable[];
  }[];
}) => {
  ajoutTableauEnCours.value = true;
  try {
    const idTableau = await constl.bds.ajouterTableau({idBd: props.id});
    await constl.nuées.tableaux.sauvegarderNoms({
      idStructure: props.id,
      idTableau,
      noms,
    });
    await Promise.all(
      cols.map(async col => {
        await constl.nuées.tableaux.ajouterColonne({
          idStructure: props.id,
          idTableau,
          idColonne: col.info.id,
          idVariable: col.info.variable,
        });
        if (col.info.index) {
          await constl.nuées.tableaux.modifierIndexColonne({
            idStructure: props.id,
            idTableau,
            idColonne: col.info.id,
            index: true,
          });
        }
        await Promise.all(
          col.règles.map(
            async r =>
              await constl.nuées.tableaux.ajouterRègle({
                idStructure: props.id,
                idTableau,
                idColonne: col.info.id,
                règle: r,
              }),
          ),
        );
      }),
    );
  } finally {
    ajoutTableauEnCours.value = false;
  }
};

const effacerTableau = async (idTableau: string) => {
  await constl.nuées.effacerTableau({idNuée: props.id, idTableau});
};

// const autorisation = suivre(constl.nuées.suivrePhilosophieAutorisation, {idNuée: props.id});

// Actions
const effacerNuée = async () => {
  await constl.nuées.effacerNuée({idNuée: props.id});
};
</script>
