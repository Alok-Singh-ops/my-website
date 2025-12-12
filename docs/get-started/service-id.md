---
id: service-id
title: Find your Service ID
sidebar_label: Service ID
sidebar_position: 4
---

# Find your Service ID

A `serviceId` uniquely identifies a deployed model or pipeline (e.g. a translation model `ai4bharat/indictrans-v2-all-gpu--t4` or an ASR model `bhashini/asr-hi-v1`). You must include the correct `serviceId` inside each task's `config` block when calling the inference APIs; without it the platform doesn't know which model to run.

## Why it matters

- Routing: The backend uses `serviceId` to route your request to the right model.
- Versioning: Different versions or hardware profiles (CPU/GPU) usually have distinct IDs.
- Validation: Some language pairs are only served by specific `serviceId` values; choosing the wrong one yields errors or degraded quality.

## Ways to discover service IDs

### 1. Browse in the docs UI

Go to the [Model catalog](/docs/models/catalog) or [Language pairs](/docs/models/language-pairs). Each row shows a `<code>serviceId</code>` you can copy.

### 2. Programmatic fetch (all pipeline models)

Use the public models listing endpoint. This returns grouped configs per task.

```bash
curl --location 'https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsAllPipelineWithScript' \
  --header 'Accept: application/json' \
  --header 'Content-Type: application/json' \
  --data '{"pipelineTasks":[{"taskType":"translation"},{"taskType":"tts"},{"taskType":"asr"}]}' | jq '.pipelineResponseConfig[] | {taskType: .taskType, ids: (.config | map(.serviceId))}'
```

(If `jq` isn't installed, pipe to a file and inspect manually.)

Typical snippet from the JSON:

```json
{
  "taskType": "translation",
  "config": [
    {
      "serviceId": "ai4bharat/indictrans-v2-all-gpu--t4",
      "language": { "sourceLanguage": "hi", "targetLanguage": "gu" },
      "name": "IndicTrans v2 All"
    }
  ]
}
```

### 3. Derive from an existing pipeline response

When you call the Pipeline API without specifying `serviceId`, some endpoints may return a list of available configs. Extract the matching `serviceId` for your languages. (See examples in interactive panels.)

### 4. From sample code generators

Components like `QuickStartTranslate` and `ApiReference` show a default `serviceId` you can adjust. Use them as a starting point.

## Choosing the right service ID

| Task | Considerations |
|------|----------------|
| Translation | Language pair availability, model version, GPU vs CPU profile |
| TTS | Desired language + gender/voice variant |
| ASR | Source language, acoustic domain if multiple variants exist |

## Errors to watch for

- 404 / validation error: Service ID not found or not valid for chosen languages.
- Empty / low-quality output: Mismatch between language pair and model.

Double-check language codes and ensure you copied the entire `serviceId` (including vendor prefix and version suffix).

## Example request with serviceId

```bash
curl --location 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: YOUR_AUTH_TOKEN' \
  --data '{
    "pipelineTasks": [
      {
        "taskType": "translation",
        "config": {
          "language": { "sourceLanguage": "hi", "targetLanguage": "gu" },
          "serviceId": "ai4bharat/indictrans-v2-all-gpu--t4"
        }
      }
    ],
    "inputData": { "input": [{ "source": "मेरा नाम विहिर है" }] }
  }'
```

## Related links

- [Quick start](/docs/get-started/quick-start) – first request including a service ID
- [API: Translation pipeline](/docs/api/translation-tryout)
- [Model catalog](/docs/models/catalog)

---

Need more service IDs (e.g., OCR, transliteration, diarization)? Extend the `pipelineTasks` array in the programmatic fetch example with those task types.
