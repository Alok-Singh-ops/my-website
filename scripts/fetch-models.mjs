#!/usr/bin/env node
// Fetch real models from the pipeline config API and write src/data/models.generated.json
// Usage: node scripts/fetch-models.mjs <authToken>
// If no token provided, it will attempt anonymous call which may fail.

import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const token = process.argv[2];
const endpoint = 'https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsAllPipelineWithScript';

const reqBody = JSON.stringify({ pipelineTasks: [ { taskType: 'translation' }, { taskType: 'tts' }, { taskType: 'asr' } ] });

function fetchModels(){
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    const options = {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        ...(token ? { 'authorization': token } : {}),
      },
    };
    const req = https.request(url, options, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          return reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
        try {
          resolve(JSON.parse(data));
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(reqBody);
    req.end();
  });
}

function mapEntry(e){
  return {
    serviceId: e.serviceId,
    modelId: e.modelId,
    name: e.name,
    description: e.description,
    defaultModel: !!e.defaultModel,
    languages: [
      {
        sourceLanguage: e.language?.sourceLanguage,
        targetLanguage: e.language?.targetLanguage,
        sourceScriptCode: e.language?.sourceScriptCode,
        targetScriptCode: e.language?.targetScriptCode,
      }
    ]
  };
}

async function main(){
  try {
    const json = await fetchModels();
    const pipelineResp = json.pipelineResponseConfig || [];

    const translation = [];
    const tts = [];
    const asr = [];

    for (const group of pipelineResp){
      if (!group.taskType || !Array.isArray(group.config)) continue;
      for (const entry of group.config){
        const mapped = mapEntry(entry);
        if (group.taskType === 'translation') translation.push(mapped);
        else if (group.taskType === 'tts') tts.push(mapped);
        else if (group.taskType === 'asr') asr.push(mapped);
      }
    }

    const out = { translation, tts, asr, fetchedAt: new Date().toISOString() };
    const outPath = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), 'src', 'data', 'models.generated.json');
    fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
    console.log(`Wrote ${out.translation.length} translation, ${out.tts.length} tts, ${out.asr.length} asr models to src/data/models.generated.json`);
  } catch (e){
    console.error('Failed to fetch models:', e.message);
    process.exit(1);
  }
}

main();
