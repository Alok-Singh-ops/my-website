export async function fetchPipelineModels(taskTypes = ['translation']){
  const body = { pipelineTasks: taskTypes.map(taskType => ({ taskType })) };
  const resp = await fetch('https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsAllPipelineWithScript', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error('HTTP ' + resp.status);
  const json = await resp.json();
  const mapEntry = (e, taskType) => ({
    serviceId: e.serviceId,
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
    ],
    taskType,
  });
  const result = { translation: [], tts: [], asr: [] };
  for (const block of json.pipelineResponseConfig || []){
    if (!Array.isArray(block.config)) continue;
    for (const entry of block.config){
      const m = mapEntry(entry, block.taskType);
      if (block.taskType === 'translation') result.translation.push(m);
      else if (block.taskType === 'tts') result.tts.push(m);
      else if (block.taskType === 'asr') result.asr.push(m);
    }
  }
  return result;
}
