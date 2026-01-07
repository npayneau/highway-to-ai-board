
export interface SurveyResponse {
  id: string;
  timestamp: string;
  trigramme: string;
  outil: string;
  modeles: string[];
  modes: string[];
  tempsGagne: number; // -8 to 35
  qualiteCode: 'Moins bien' | 'Equivalent à aujourd\'hui' | 'Mieux que ma codebase';
  hauteurUsageIA: 'Pas' | 'Peu' | 'Beaucoup';
  tokenPremium: number; // 0 to 100
  impactQuotidien: 'complexifié mon quotidien' | 'n\'a rien changé' | 'amélioré mon quotidien';
  jugementResultats: 'Pas bonne' | 'A retravailler' | 'Acceptable' | 'Mieux que moi';
  casUsage: string[];
}

export interface TrigrammeStats {
  trigramme: string;
  responsesCount: number;
  avgTimeSaved: number;
  avgTokens: number;
  lastResponse: string;
}
