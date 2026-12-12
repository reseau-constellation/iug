import type {InvitationRejoindreCompte} from '@constl/interface/réseau';
import {isLoopback} from '@libp2p/utils';
import {multiaddr} from '@multiformats/multiaddr';
import type {JSONSchemaType} from 'ajv';

export type CodeR2 = CodeR2Connexion | CodeR2AjoutDispositif;

export type CodeR2Connexion = {
  type: 'connexion';
  idPair: string;
  adresses: string[];
};

export const schémaCodeR2Connexion: JSONSchemaType<CodeR2Connexion> = {
  type: 'object',
  properties: {
    type: {
      type: 'string',
      const: 'connexion',
    },
    idPair: {
      type: 'string',
    },
    adresses: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
  },
  required: ['type', 'idPair', 'adresses'],
};

export type CodeR2AjoutDispositif = {
  type: 'ajout dispositif';
  invitation: InvitationRejoindreCompte;
  adresses?: string[];
};

export const schémaCodeR2AjoutDispositif: JSONSchemaType<CodeR2AjoutDispositif> = {
  type: 'object',
  properties: {
    type: {
      type: 'string',
      const: 'ajout dispositif',
    },
    invitation: {
      type: 'object',
      properties: {
        idCompte: {
          type: 'string',
        },
        idPair: {
          type: 'string',
        },
        codeSecret: {
          type: 'string',
        },
      },
      required: ['codeSecret', 'idCompte', 'idPair'],
    },
    adresses: {
      type: 'array',
      items: {
        type: 'string',
      },
      nullable: true,
    },
  },
  required: ['type', 'invitation'],
};

export const comprimerAdresses = ({
  adresses,
  exclureLocales,
}: {
  adresses: string[];
  exclureLocales: boolean;
}): string[] => {
  if (exclureLocales) {
    adresses = adresses.filter(a => !isLoopback(multiaddr(a)));
  }
  return adresses;
};
