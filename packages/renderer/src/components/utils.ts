import type {Oublier, RetourRecherche, RetourRechercheProfondeur} from '@constl/interface';
import type {Constellation} from '@constl/ipa';
import type {GestionnaireServeur} from '@constl/mandataire-electron-rendu';
import type {Kel} from '@lassi-js/kel';
import type {கிளிக்கை} from '@lassi-js/kilikkai';
import type {கிளிமூக்கு as கிளிமூக்கு_வகை} from '@lassi-js/kilimukku';
import type {Nuchabäl} from 'nuchabal';
import {type Ref} from 'vue';
import {adresseOrbiteValide} from "@constl/utils-ipa"
import type {எண்ணிக்கை} from 'ennikkai';
import {inject, onUnmounted, ref, watch, watchEffect} from 'vue';

export const utiliserConstellation = (): Constellation => {
  const constl = inject<Constellation>('constl');
  if (constl) return constl;
  throw new Error("Constellation n'est pas trouvable.");
};

export const utiliserServeurLocalConstellation = (): GestionnaireServeur => {
  const serveur = inject<GestionnaireServeur>('serveurConstl');
  if (serveur) return serveur;
  throw new Error("Serveur local Constellation n'est pas trouvable.");
};

export const கிளிமூக்கு = (): கிளிமூக்கு_வகை => {
  const kilimukku = inject<கிளிமூக்கு_வகை>('கிளிமூக்கு');
  if (kilimukku) return kilimukku;
  throw new Error("Kilimukku n'est pas trouvable.");
};

export const utiliserNuchabäl = (): Nuchabäl | Kel => {
  const nuchabäl = inject<Kel>('kel') || inject<Nuchabäl>("nuch'ab'äl");
  if (nuchabäl) return nuchabäl;
  throw new Error("Nuchab'äl n'est pas trouvable.");
};

export const utiliserஎண்ணிக்கை = (): கிளிக்கை | எண்ணிக்கை => {
  const எண்ணிக்கை_ = inject<கிளிக்கை>('கிளிக்கை') || inject<எண்ணிக்கை>('எண்ணிக்கை');
  if (எண்ணிக்கை_) return எண்ணிக்கை_;
  throw new Error("எண்ணிக்கை n'est pas trouvable.");
};

export class MultiChercheur {
  nOuProfondeur: Ref<number>;
  fOublierRecherche?: Oublier;

  constructor() {
    this.nOuProfondeur = ref(10);
    onUnmounted(async () => {
      if (this.fOublierRecherche) await this.fOublierRecherche();
    });
  }
  async lancerRecherche<T>({
    requête,
    réfRésultat,
    fRecherche,
    fRechercheDéfaut,
  }: {
    requête: Ref<T | undefined>;
    réfRésultat: Ref;
    fRecherche: ({
      requête,
      nOuProfondeur,
      réfRésultat,
    }: {
      requête: T;
      nOuProfondeur: number;
      réfRésultat: Ref;
    }) => Promise<RetourRecherche | RetourRechercheProfondeur | undefined>;
    fRechercheDéfaut?: ({
      nOuProfondeur,
      réfRésultat,
    }: {
      nOuProfondeur: number;
      réfRésultat: Ref;
    }) => Promise<RetourRecherche | RetourRechercheProfondeur | undefined>;
  }): Promise<void> {
    if (this.fOublierRecherche) {
      await this.fOublierRecherche();
      this.fOublierRecherche = undefined;
    }

    let fOublierRecherche: Oublier | undefined = undefined;
    let fChangerNOuProfondeur: (n: number) => Promise<void>;

    const vérifierSiParProfondeur = (
      x: RetourRecherche | RetourRechercheProfondeur,
    ): x is RetourRechercheProfondeur => {
      return !!x.profondeur;
    };

    const lancerRecherche = async () => {
      if (fOublierRecherche) await fOublierRecherche();
      if (requête.value) {
        const retour = await fRecherche({
          requête: requête.value,
          nOuProfondeur: this.nOuProfondeur.value,
          réfRésultat,
        });

        if (retour) {
          fOublierRecherche = retour.oublier;
          fChangerNOuProfondeur = vérifierSiParProfondeur(retour) ? retour.profondeur : retour.n;
        }
      } else {
        if (fRechercheDéfaut) {
          const retour = await fRechercheDéfaut({
            nOuProfondeur: this.nOuProfondeur.value,
            réfRésultat,
          });

          if (retour) {
            fOublierRecherche = retour.oublier;
            fChangerNOuProfondeur = vérifierSiParProfondeur(retour) ? retour.profondeur : retour.n;
          }
        } else {
          réfRésultat.value = [];
        }
      }
    };

    watch(requête, lancerRecherche);
    lancerRecherche();
    watchEffect(async () => {
      if (fChangerNOuProfondeur) fChangerNOuProfondeur(this.nOuProfondeur.value);
    });

    this.fOublierRecherche = fOublierRecherche;
  }
}

export const icôneObjet = (typeObjet?: string): string | undefined => {
  switch (typeObjet) {
    case 'variable':
      return 'mdi-variable';
    case 'motClef':
      return 'mdi-key';
    case 'tableau':
      return 'mdi-table';
    case 'bd':
      return 'mdi-database-outline';
    case 'projet':
      return 'mdi-folder-outline';
    case 'nuée':
      return 'mdi-account-group-outline';
  }
};

const préfixeÀTypeObjet: {[préfixe: string]: string} = {
  variables: 'variable',
  motsClefs: 'motClef',
  bds: 'bd',
  projets: 'projet',
  nuées: 'nuée',
};

export const typeObjetDId = (id: string): string | undefined => {
  const préfixe = id.startsWith('/constl/') ? id.split('/')[2] : undefined;
  if (préfixe) return préfixeÀTypeObjet[préfixe];
  return undefined;
};

export const détecterLangue = async ({texte}: {texte: string}) => {
  const {francAll: francAllMin} = await import('franc-min');
  const résultatMin = francAllMin(texte)[0];
  if (résultatMin[1] > 0.9 && résultatMin[0] !== 'und') return résultatMin[0];

  const {francAll} = await import('franc');
  const résultat = francAll(texte)[0];
  if (résultat[1] > 0.9 && résultat[0] !== 'und') return résultat[0];

  const {francAll: francAllAll} = await import('franc-all');
  const résultatAll = francAllAll(texte)[0];
  if (résultatAll[1] > 0.9 && résultatAll[0] !== 'und') return résultatAll[0];
};

export const icôneStatut = (statut: 'active' | 'obsolète' | 'jouet' | 'interne') => {
  switch (statut) {
    case 'active':
      return 'mdi-check';
    case 'obsolète':
      return 'mdi-alert-outline';
    case 'jouet':
      return 'mdi-teddy-bear';
    case 'interne':
      return 'mdi-xml';
    default:
      break;
  }
};

const PRÉFIXE_ORBITE = "/orbitdb"
export const àIdOrbite = (identifiant: string): string|undefined => {
  const i = identifiant.indexOf(PRÉFIXE_ORBITE)
  if (i>=0){
    const idOrbite = identifiant.slice(i)
    return adresseOrbiteValide(idOrbite) ? idOrbite: undefined
  } 
  return undefined
}