import type { MoleculeId } from './molecules';

export interface QuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  moleculeId: MoleculeId;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: '电子对构型 vs 分子构型',
    prompt: '下列分子中，中心原子的价层电子对构型为四面体形，但分子构型为三角锥形的是（　）',
    options: ['H₂O', 'NH₃', 'BF₃', 'CH₄'],
    correctIndex: 1,
    explanation:
      'NH₃ 的中心 N 有 3 个成键域和 1 对孤对，共 4 个电子域，所以电子对构型是四面体形；略去孤对后，分子构型才是三角锥形。H₂O 是 V 形，BF₃ 是平面三角形，CH₄ 是正四面体形。',
    moleculeId: 'nh3',
  },
  {
    id: 'q2',
    topic: '双键怎么数',
    prompt: '关于 SO₂ 的中心 S 原子，下列说法正确的是（　）',
    options: [
      '2 个成键域、0 对孤对，直线形',
      '2 个成键域、1 对孤对，V 形',
      '3 个成键域、1 对孤对，三角锥形',
      'sp³ 杂化，键角 109°28′',
    ],
    correctIndex: 1,
    explanation:
      '每个 S=O 双键只算 1 个成键域，S 上还有 1 对孤对，所以共有 3 个电子域，VSEPR 记号为 AX₂E。电子对构型是平面三角形，略去孤对后为 V 形；S 为 sp² 杂化，O—S—O 约为 119°30′。',
    moleculeId: 'so2',
  },
  {
    id: 'q3',
    topic: '共面与分子极性',
    prompt: '下列分子中，所有原子共平面且属于非极性分子的是（　）',
    options: ['NH₃', 'H₂O', 'C₂H₄', 'CH₄'],
    correctIndex: 2,
    explanation:
      '乙烯 C₂H₄ 的两个 C 都是 sp² 杂化、平面三角形，6 个原子共平面；分子高度对称，键的极性相互抵消，是非极性分子。NH₃ 和 H₂O 是极性分子，CH₄ 虽是正四面体形，但所有原子不共平面。',
    moleculeId: 'c2h4',
  },
  {
    id: 'q4',
    topic: '苯环的杂化与键角',
    prompt: '苯分子中，每个碳原子的杂化方式及相邻 C—C—H 键角约为（　）',
    options: ['sp，180°', 'sp²，120°', 'sp³，109°28′', 'sp³，107°18′'],
    correctIndex: 1,
    explanation:
      '苯中每个 C 形成 3 个 σ 键，属于 3 个成键电子域，为 sp² 杂化、平面三角形；相邻 C—C—H 约为 120°。每个 C 剩余的一个 p 电子参与形成离域大 π 键。',
    moleculeId: 'c6h6',
  },
  {
    id: 'q5',
    topic: '分子间作用力',
    prompt: '下列事实中，与分子间氢键直接相关的是（　）',
    options: [
      '甲烷难溶于水',
      '水的沸点比同族硫化氢高',
      '乙烯能使溴的四氯化碳溶液褪色',
      '苯的密度比水小',
    ],
    correctIndex: 1,
    explanation:
      '水分子间能形成 O—H···O 氢键，使分子间作用力显著增强，因此水的沸点比同族 H₂S 高。A、D 主要与溶解性和密度有关，C 是碳碳双键的加成反应，与氢键无关。',
    moleculeId: 'h2o',
  },
];
