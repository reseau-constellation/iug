import { RègleVariable } from "@constl/interface/règles";

export type ModificationColonne = {
    index?: boolean;
    idColonne?: string;
    variable?: string;
    règles?: {
      nouvelles: RègleVariable[];
      àEffacer: string[];
    };
  }