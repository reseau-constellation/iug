import {type IpcMainInvokeEvent, dialog, ipcMain} from 'electron';
import {merge} from 'ts-deepmerge';
const choisirDossier = async (_événement: IpcMainInvokeEvent): Promise<string | undefined> => {
  return (
    await dialog.showOpenDialog({
      properties: ['openDirectory', 'promptToCreate'],
    })
  ).filePaths[0];
};

const choisirFichierSauvegarde = async (
  _événement: IpcMainInvokeEvent,
  ...args: [Parameters<typeof dialog.showSaveDialog>]
): Promise<string | undefined> => {
  const argsDéfaut: Parameters<typeof dialog.showSaveDialog>[0] = {
    properties: ['createDirectory', 'showOverwriteConfirmation'],
  };

  const {canceled, filePath} = await dialog.showSaveDialog(merge(argsDéfaut, args[0] || {}));
  if (!canceled) return filePath;
};

export const connecterSystèmeFichiers = () => {
  ipcMain.handle('choisirDossier', choisirDossier);
  ipcMain.handle('choisirFichierSauvegarde', choisirFichierSauvegarde);
};
