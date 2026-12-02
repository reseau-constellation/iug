import {expect, test, vi} from 'vitest';

import type {
  CODE_CLIENT_PRÊT,
  CODE_MESSAGE_DE_SERVEUR,
  CODE_MESSAGE_D_IPA,
  CODE_MESSAGE_POUR_IPA,
  CODE_MESSAGE_POUR_SERVEUR,
  messageDeServeur,
  messageInitServeur,
} from '@constl/mandataire-electron-principal';
import type {IpcRenderer, IpcRendererEvent} from 'electron';

import {obtenir} from '@constl/utils-tests';
import {v4 as uuidv4} from 'uuid';

import type {Oublier} from '@constl/interface';
import type {MessageActionPourIpa, MessageDIpa} from '@constl/mandataire';
import {
  envoyerMessageÀConstellation,
  envoyerMessageÀServeurConstellation,
  plateforme,
  surLinux,
  surMac,
  surWindows,
  écouterMessagesDeConstellation,
  écouterMessagesDeServeurConstellation,
} from '../src/';

const oublifier = (oublier: () => void): Promise<Oublier> => {
  return Promise.resolve<Oublier>(async () => oublier());
};

vi.mock('electron', async () => {
  type ÉvénementsCoquille = {
    [CODE_MESSAGE_D_IPA]: (x: [IpcRendererEvent, MessageDIpa[]]) => void;
    [CODE_MESSAGE_DE_SERVEUR]: (x: [IpcRendererEvent, messageDeServeur[]]) => void;
    [CODE_CLIENT_PRÊT]: (e: IpcRendererEvent, args: unknown[]) => void;
  };
  const {TypedEmitter} = await import('tiny-typed-emitter');
  const événements = new TypedEmitter<ÉvénementsCoquille>();

  const ipcRenderer: Pick<Electron.IpcRenderer, 'on' | 'once' | 'send' | 'off'> = {
    on(
      channel: keyof ÉvénementsCoquille,
      listener: (event: IpcRendererEvent, ...args: unknown[]) => void,
    ): IpcRenderer {
      if (channel === 'dIPA') {
        événements.on(channel, (x: [IpcRendererEvent, MessageDIpa[]]) => listener(...x));
      } else if (channel === 'deServeur') {
        événements.on(channel, (x: [IpcRendererEvent, messageDeServeur[]]) => listener(...x));
      }
      return this;
    },
    off(
      channel: keyof ÉvénementsCoquille,
      listener: (event: IpcRendererEvent, ...args: any[]) => void,
    ): IpcRenderer {
      événements.off(channel, listener);
      return this;
    },
    once(
      channel: typeof CODE_MESSAGE_D_IPA | typeof CODE_MESSAGE_DE_SERVEUR | typeof CODE_CLIENT_PRÊT,
      listener: (event: IpcRendererEvent, ...args: unknown[]) => void,
    ): IpcRenderer {
      if (channel === 'clientPrêt') {
        listener({} as IpcRendererEvent);
      }
      événements.once(channel, listener);
      return this;
    },
    send(
      channel: typeof CODE_MESSAGE_POUR_IPA | typeof CODE_MESSAGE_POUR_SERVEUR,
      ...args: unknown[]
    ) {
      if (channel === 'pourIpa') {
        événements.emit('dIPA', [{} as IpcRendererEvent, args[0] as MessageDIpa[]]);
      } else if (channel === 'pourServeur') {
        événements.emit('deServeur', [{} as IpcRendererEvent, args[0] as messageDeServeur[]]);
      }
    },
  };

  const app: Pick<Electron.App, 'getAppPath' | 'getPath'> = {
    getAppPath(): string {
      return '';
    },
    getPath(): string {
      return '';
    },
  };

  const ipcMain: Pick<Electron.IpcMain, 'on' | 'handle'> = {
    on(..._args) {
      return this;
    },
    handle(..._args) {
      return this;
    },
  };

  return {ipcRenderer, default: {app, ipcMain, ipcRenderer}};
});

test('plateforme', async () => {
  expect(plateforme).toBe(process.platform);

  const plateformes: Partial<Record<NodeJS.Platform, boolean>> = {
    darwin: surMac,
    linux: surLinux,
    win32: surWindows,
  };

  expect(plateformes[process.platform]).toBe(true);

  for (const p of Object.keys(plateformes).filter(p => p !== process.platform)) {
    expect(plateformes[p]).toBe(false);
  }
});

test('messages ipa constellation', async () => {
  const pObtenu = obtenir<MessageDIpa>(({siDéfini}) =>
    oublifier(écouterMessagesDeConstellation(siDéfini())),
  );

  const message: MessageActionPourIpa = {
    type: 'action',
    idRequête: uuidv4(),
    fonction: ['on', 'test', 'une', 'fonction'],
    args: {qui: 'nexiste', pas: 'vraiment'},
  };
  await envoyerMessageÀConstellation(message);

  expect(await pObtenu).to.deep.equal(message);
});

test('messages serveur constellation', async () => {
  const pObtenu = obtenir<messageDeServeur>(({siDéfini}) =>
    oublifier(écouterMessagesDeServeurConstellation(siDéfini())),
  );

  const message: messageInitServeur = {
    type: 'init',
    port: 1234,
  };
  envoyerMessageÀServeurConstellation(message);

  expect(await pObtenu).to.deep.equal(message);
});
