#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cliInput = process.argv[2] ? path.resolve(process.argv[2]) : null;
const inputPaths = [
  ...(cliInput ? [cliInput] : []),
  path.join(root, 'api', 'api-docs.json'),
  path.join(root, 'api', 'api-docs.example.json'),
];
const outputDir = path.join(root, 'docs', 'api', 'generated');

function readJson(firstExisting) {
  for (const p of firstExisting) {
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf8').trim();
      if (!raw) continue;
      return JSON.parse(raw);
    }
  }
  return null;
}

function toSlug(str){
  return str.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
}

function codeTabs({serverUrl, endpoint, tokenPlaceholder}){
  const url = `${serverUrl}${endpoint.path}`;
  const sampleText = endpoint.request?.body?.inputData?.input?.[0]?.source ?? 'Hello world';
  const srcLang = endpoint.request?.body?.pipelineTasks?.[0]?.config?.language?.sourceLanguage ?? 'hi';
  const tgtLang = endpoint.request?.body?.pipelineTasks?.[0]?.config?.language?.targetLanguage ?? 'gu';
  const serviceId = endpoint.serviceId ?? 'ai4bharat/indictrans-v2-all-gpu--t4';

  const curl = `curl --location '${url}' \\\n  --header 'Accept: */*' \\\n  --header 'Authorization: ${tokenPlaceholder}' \\\n  --header 'Content-Type: application/json' \\\n  --data '{\n    "pipelineTasks": [{\n      "taskType": "translation",\n      "config": {\n        "language": { "sourceLanguage": "${srcLang}", "targetLanguage": "${tgtLang}" },\n        "serviceId": "${serviceId}"\n      }\n    }],\n    "inputData": { "input": [{ "source": "${sampleText}" }] }\n  }'`;

  const js = `const res = await fetch('${url}', {\n  method: 'POST',\n  headers: {\n    'Accept': '*/*',\n    'Content-Type': 'application/json',\n    'Authorization': process.env.DHRUVA_TOKEN,\n  },\n  body: JSON.stringify({\n    pipelineTasks: [{\n      taskType: 'translation',\n      config: {\n        language: { sourceLanguage: '${srcLang}', targetLanguage: '${tgtLang}' },\n        serviceId: '${serviceId}',\n      },\n    }],\n    inputData: { input: [{ source: '${sampleText}' }] },\n  }),\n});\nconst json = await res.json();\nconsole.log(json);`;

  const py = `import os, requests\nurl = '${url}'\nheaders = {\n  'Accept': '*/*',\n  'Content-Type': 'application/json',\n  'Authorization': os.environ['DHRUVA_TOKEN'],\n}\npayload = {\n  'pipelineTasks': [{\n    'taskType': 'translation',\n    'config': {\n      'language': { 'sourceLanguage': '${srcLang}', 'targetLanguage': '${tgtLang}' },\n      'serviceId': '${serviceId}',\n    },\n  }],\n  'inputData': { 'input': [{ 'source': '${sampleText}' }] },\n}\nresp = requests.post(url, headers=headers, json=payload)\nprint(resp.json())`;

  return `\n<Tabs>\n  <TabItem value="curl" label="curl" default>\n\n\n\u0060\u0060\u0060bash\n${curl}\n\u0060\u0060\u0060\n\n  </TabItem>\n  <TabItem value="js" label="JavaScript">\n\n\n\u0060\u0060\u0060js\n${js}\n\u0060\u0060\u0060\n\n  </TabItem>\n  <TabItem value="python" label="Python">\n\n\n\u0060\u0060\u0060python\n${py}\n\u0060\u0060\u0060\n\n  </TabItem>\n</Tabs>\n`;
}

function makeMdx({serverUrl, endpoint}){
  const id = toSlug(`${endpoint.group || 'api'}-${endpoint.id}`);
  const title = endpoint.title || endpoint.id;
  const tokenPlaceholder = endpoint.security?.tokenPlaceholder || 'YOUR_AUTH_TOKEN_HERE';

  const tryIt = endpoint.method === 'POST' && endpoint.path.includes('/services/inference/pipeline')
    ? `\nimport ApiReference from '@site/src/components/ApiReference';\n\n<ApiReference />\n`
    : '';

  return `---\nid: ${id}\nsidebar_position: 1\ntitle: ${title}\n---\n\nimport Tabs from '@theme/Tabs';\nimport TabItem from '@theme/TabItem';\n\n# ${title}\n\n${endpoint.description || ''}\n\n**Method**: \\`${endpoint.method}\\`  
**Path**: \\`${endpoint.path}\\`\n\n${tryIt}\n\n## Examples\n${codeTabs({serverUrl, endpoint, tokenPlaceholder})}\n\n## Response Example\n\n\u0060\u0060\u0060json\n${JSON.stringify(endpoint.responseExample ?? {}, null, 2)}\n\u0060\u0060\u0060\n`;
}

function ensureDir(p){ fs.mkdirSync(p, {recursive: true}); }

function main(){
  const spec = readJson(inputPaths);
  if (!spec) {
    console.error('No api-docs.json found or file is empty. Using example.');
  }
  const effective = spec ?? readJson([inputPaths[1]]);
  if (!effective) {
    console.error('No spec available. Aborting.');
    process.exit(1);
  }
  const serverUrl = effective.servers?.[0]?.url?.replace(/\/$/, '') ?? '';
  ensureDir(outputDir);

  // Clear old generated files
  for (const f of fs.readdirSync(outputDir)) {
    if (f.endsWith('.mdx') || f.endsWith('.md')) fs.unlinkSync(path.join(outputDir, f));
  }

  for (const ep of effective.endpoints || []){
    const mdx = makeMdx({serverUrl, endpoint: ep});
    const file = path.join(outputDir, `${toSlug(`${ep.group || 'api'}-${ep.id}`)}.mdx`);
    fs.writeFileSync(file, mdx, 'utf8');
    console.log('Generated', path.relative(root, file));
  }
}

main();
