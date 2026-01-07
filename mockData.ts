
import { SurveyResponse } from './types';

const TRIGRAMMES = ['JDO', 'MAR', 'CLE', 'THO', 'SOP', 'LUC', 'PIE', 'EMI', 'GUI', 'NAT', 'ANN', 'REM'];
const OUTILS = ['Junie / AI Chat', 'Gitlab duo', 'Github copilot', 'Autre'];
const MODELES = ['GPT 5 et plus', 'Claude Sonnet 4 et plus', 'Gemini 2.5 et plus', 'GPT 4', 'Mode auto'];
const MODES = ['Auto-complétions', 'Ask', 'Edit', 'Agent', 'Plan'];
const QUALITES = ['Moins bien', 'Equivalent à aujourd\'hui', 'Mieux que ma codebase'];
const USAGES = ['Pas', 'Peu', 'Beaucoup'];
const JUGEMENTS = ['Pas bonne', 'A retravailler', 'Acceptable', 'Mieux que moi'];
const CAS_USAGE = [
  'Migration de code', 'Rétro documentation', 'Création documentaire',
  'Tests unitaire / intégration / iac', 'Développement Java', 'Développement Angular',
  'Développement IaC', 'Génération SQL/ETL', 'Analyse de bug',
  'Compréhension d\'un code existant', 'Apprentissage technique', 'Utilisation RAG/MCP'
];

export const generateMockData = (count: number): SurveyResponse[] => {
  const data: SurveyResponse[] = [];
  const baseDate = new Date('2025-12-01T08:00:00');

  for (let i = 0; i < count; i++) {
    const randomTrigramme = TRIGRAMMES[Math.floor(Math.random() * TRIGRAMMES.length)];
    const date = new Date(baseDate.getTime() + Math.random() * 60 * 24 * 60 * 60 * 1000); // 60 days range
    
    // Distribution pondérée pour l'impact quotidien
    const randomImpact = Math.random() * 100;
    let impact: 'complexifié mon quotidien' | 'n\'a rien changé' | 'amélioré mon quotidien';
    
    if (randomImpact < 3) {
      impact = 'complexifié mon quotidien';
    } else if (randomImpact < 23) { // 3 + 20
      impact = 'n\'a rien changé';
    } else {
      impact = 'amélioré mon quotidien';
    }

    data.push({
      id: `resp-${i}`,
      timestamp: date.toISOString(),
      trigramme: randomTrigramme,
      outil: OUTILS[Math.floor(Math.random() * OUTILS.length)],
      modeles: MODELES.filter(() => Math.random() > 0.6),
      modes: MODES.filter(() => Math.random() > 0.5),
      tempsGagne: Math.floor(Math.random() * 44) - 8,
      qualiteCode: QUALITES[Math.floor(Math.random() * QUALITES.length)] as any,
      hauteurUsageIA: USAGES[Math.floor(Math.random() * USAGES.length)] as any,
      tokenPremium: Math.floor(Math.random() * 101),
      impactQuotidien: impact,
      jugementResultats: JUGEMENTS[Math.floor(Math.random() * JUGEMENTS.length)] as any,
      casUsage: CAS_USAGE.filter(() => Math.random() > 0.7)
    });
  }
  return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};
