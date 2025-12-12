# Developer quickstart

Learn how to make your first Bhashini API request. The Bhashini APIs provide a simple interface to state-of-the-art language and speech models and features. Follow this guide to onboard, retrieve your keys, and make your first call. See the developer guides for more examples with other capabilities.

Follow these steps to onboard, get your keys, and list supported models.

## 1) Create an API key

import VerticalStepper, {Step} from '@site/src/components/VerticalStepper';
import CodeFileBlock from '@site/src/components/CodeFileBlock';
import QuickStartTranslate from '@site/src/components/QuickStartTranslate';

<VerticalStepper>
  <Step title="Create an API key">
     <a href="https://dashboard.bhashini.co.in/user/login" target="_blank" rel="noopener">Create an API key in the dashboard here</a>, which you’ll use to securely access the API.
    <br/>
    Store the key as a managed secret and pass it to the SDKs either as an environment variable via an <code>.env</code> file, or directly in your app’s configuration depending on your preference.
    <CodeFileBlock filename=".env" language="bash" code={`BHASHINI_INFERENCE_API_KEY=<your_inference_api_key>`} />
  </Step>
  <Step title="Make your first request">
    Enter your inference API key, choose source (hi) and target (gu) languages, provide the service ID, and run a translation. The curl command updates automatically so you can copy it.
    <br/>
    <br/>
    <strong>Service ID:</strong> <code>ai4bharat/indictrans-v2-all-gpu--t4</code> (<a href="/docs/get-started/service-id">How to find other service IDs</a>)
    <QuickStartTranslate />
  </Step>
</VerticalStepper>

---

## Explore our developer guides

Now that you’ve made your first Bhashini API request, you can explore the other products and tutorials that Bhashini offers.

<div className="cards-grid">
  <a className="card" href="/docs/developer-guide/tts/quickstart">
    <div className="card-title">🔊 Text → Speech (TTS)</div>
    <div className="card-desc">Quickstart, voice changing, and speed control.</div>
  </a>
  <a className="card" href="/docs/developer-guide/asr/quickstart">
    <div className="card-title">🎙️ Speech → Text (ASR)</div>
    <div className="card-desc">Transcribe audio to text with ASR.</div>
  </a>
  <a className="card" href="/docs/developer-guide/multimodal/overview">
    <div className="card-title">🧩 Pipelines (all three)</div>
    <div className="card-desc">Chain translation, ASR, and TTS end‑to‑end.</div>
  </a>
  <a className="card" href="/docs/developer-guide/ald/quickstart">
    <div className="card-title">🔎 Audio Language Detection (ALD)</div>
    <div className="card-desc">Detect languages present in audio.</div>
  </a>
  <a className="card" href="/docs/developer-guide/tutorials/text-to-text/transliteration">
    <div className="card-title">🔤 Transliteration</div>
    <div className="card-desc">Convert scripts while preserving pronunciation.</div>
  </a>
  <a className="card" href="/docs/developer-guide/ner/quickstart">
    <div className="card-title">🏷️ Named Entity Recognition (NER)</div>
    <div className="card-desc">Extract people, places, and organizations.</div>
  </a>
</div>

---

## Next steps

- Browse the [Model catalog](/docs/models/catalog) or [Language pairs](/docs/models/language-pairs)
- Explore the [API reference](/docs/api/overview)
- Try more requests directly from the docs UI

