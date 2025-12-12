// Central model metadata. This file prefers generated data when available
// (from scripts/fetch-models.mjs writing models.generated.json), and falls
// back to the sample entries below.

import generated from './models.generated.json';

// serviceId: unique identifier
// languages: array of { sourceLanguage, targetLanguage, sourceScriptCode?, targetScriptCode? }

const fallbackTranslation = [
  {
    serviceId: 'iitb/trilingual-en_hi_mr-v1-gpu--t4',
    name: 'IIT Bombay-v1.0',
    description: 'IITB English-Hindi-Marathi Neural Machine Translation model is based on Transformer architecture.',
    languages: [
      { sourceLanguage: 'en', targetLanguage: 'hi' },
      { sourceLanguage: 'hi', targetLanguage: 'en' },
      { sourceLanguage: 'en', targetLanguage: 'mr' },
      { sourceLanguage: 'mr', targetLanguage: 'en' },
    ],
    defaultModel: false,
  },
  {
    serviceId: 'ai4bharat/indictrans-v2-all-gpu--t4',
    name: 'IndicTrans v2 (All)',
    description: 'Unified Transformer-based translation for many Indic languages.',
    languages: [
      { sourceLanguage: 'hi', targetLanguage: 'gu' },
      { sourceLanguage: 'gu', targetLanguage: 'hi' },
      { sourceLanguage: 'hi', targetLanguage: 'en' },
      { sourceLanguage: 'en', targetLanguage: 'hi' }
    ],
    defaultModel: true,
  },
  {
    serviceId: 'ai4bharat/en-ta-v1-gpu--t4',
    name: 'IndicTrans v1 EN↔TA',
    description: 'Focused English-Tamil high quality NMT.',
    languages: [
      { sourceLanguage: 'en', targetLanguage: 'ta' },
      { sourceLanguage: 'ta', targetLanguage: 'en' }
    ],
    defaultModel: false,
  },
  {
    serviceId: 'ai4bharat/en-te-v1-gpu--t4',
    name: 'IndicTrans v1 EN↔TE',
    description: 'English-Telugu model based on Transformer.',
    languages: [
      { sourceLanguage: 'en', targetLanguage: 'te' },
      { sourceLanguage: 'te', targetLanguage: 'en' }
    ],
    defaultModel: false,
  },
  // More models...
];

const fallbackTts = [
  {
    serviceId: 'bhashini/tts-hi-female-v1',
    name: 'Hindi Female TTS v1',
    description: 'Clear female voice Hindi TTS.',
    languages: [{ sourceLanguage: 'hi', targetLanguage: 'hi' }],
    defaultModel: true,
  },
  {
    serviceId: 'bhashini/tts-en-neutral-v1',
    name: 'English Neutral TTS v1',
    description: 'Neutral accent English TTS model.',
    languages: [{ sourceLanguage: 'en', targetLanguage: 'en' }],
    defaultModel: false,
  },
  {
    serviceId: 'bhashini/tts-gu-female-v1',
    name: 'Gujarati Female TTS v1',
    description: 'Gujarati female voice model.',
    languages: [{ sourceLanguage: 'gu', targetLanguage: 'gu' }],
    defaultModel: false,
  },
  {
    serviceId: 'bhashini/tts-ta-male-v1',
    name: 'Tamil Male TTS v1',
    description: 'Tamil male voice model.',
    languages: [{ sourceLanguage: 'ta', targetLanguage: 'ta' }],
    defaultModel: false,
  },
];

const fallbackAsr = [
  {
    serviceId: 'bhashini/asr-hi-v1',
    name: 'Hindi ASR v1',
    description: 'Automatic speech recognition for Hindi.',
    languages: [{ sourceLanguage: 'hi', targetLanguage: 'hi' }],
    defaultModel: true,
  },
  {
    serviceId: 'bhashini/asr-en-v1',
    name: 'English ASR v1',
    description: 'Automatic speech recognition for English.',
    languages: [{ sourceLanguage: 'en', targetLanguage: 'en' }],
    defaultModel: false,
  },
  {
    serviceId: 'bhashini/asr-ta-v1',
    name: 'Tamil ASR v1',
    description: 'ASR model for Tamil.',
    languages: [{ sourceLanguage: 'ta', targetLanguage: 'ta' }],
    defaultModel: false,
  },
  {
    serviceId: 'bhashini/asr-gu-v1',
    name: 'Gujarati ASR v1',
    description: 'ASR model for Gujarati.',
    languages: [{ sourceLanguage: 'gu', targetLanguage: 'gu' }],
    defaultModel: false,
  },
];

export const translationModels = (generated?.translation && generated.translation.length)
  ? generated.translation
  : fallbackTranslation;

export const ttsModels = (generated?.tts && generated.tts.length)
  ? generated.tts
  : fallbackTts;

export const asrModels = (generated?.asr && generated.asr.length)
  ? generated.asr
  : fallbackAsr;

export function allModels(){
  return [
    ...translationModels.map(m => ({...m, taskType: 'translation'})),
    ...ttsModels.map(m => ({...m, taskType: 'tts'})),
    ...asrModels.map(m => ({...m, taskType: 'asr'})),
  ];
}
