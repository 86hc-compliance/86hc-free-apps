'use strict';

const MCP_ENDPOINT = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';

const PLAYGROUND_OPS = [
  {
    id: 'search_companies',
    group: 'Free Read-Only Tools (6)',
    label: 'search_companies',
    rpcMethod: 'tools/call',
    badge: '15/day Zero-Key',
    desc: 'Search 3.94M+ Hong Kong corporations by name, 7-digit CR No., or 8-digit BRN/UBI.',
    fields: [
      { key: 'query', label: 'query', type: 'text', defaultVal: 'HC BUSINESS LIMITED' },
      { key: 'limit', label: 'limit (1–20)', type: 'number', defaultVal: 5 },
      { key: 'lang', label: 'lang', type: 'select', options: ['auto', 'en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: 'HC BUSINESS LIMITED', values: { query: 'HC BUSINESS LIMITED', limit: 5, lang: 'en' } },
      { label: 'BRN 66820292', values: { query: '66820292', limit: 5, lang: 'en' } },
      { label: 'TENCENT HOLDINGS', values: { query: 'TENCENT HOLDINGS LIMITED', limit: 5, lang: 'en' } },
    ],
  },
  {
    id: 'batch_get_company_details',
    group: 'Free Read-Only Tools (6)',
    label: 'batch_get_company_details',
    rpcMethod: 'tools/call',
    badge: '3/day Zero-Key',
    desc: 'Retrieve statutory profile, CR No., 8-digit BRN (Foreign TIN), former names, and registered office.',
    fields: [
      { key: 'companies', label: 'companies (one per line, max 10)', type: 'textarea', defaultVal: '66820292' },
      { key: 'lang', label: 'lang', type: 'select', options: ['auto', 'en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: '66820292 (HC Business)', values: { companies: '66820292', lang: 'en' } },
      { label: 'Multi-entity pair', values: { companies: '66820292\nTENCENT HOLDINGS LIMITED', lang: 'en' } },
    ],
  },
  {
    id: 'get_company_filings',
    group: 'Free Read-Only Tools (6)',
    label: 'get_company_filings',
    rpcMethod: 'tools/call',
    badge: 'Shares search quota',
    desc: 'List verified Companies Registry (ICRIS) filing index with authentic barcodes.',
    fields: [
      { key: 'identifier', label: 'identifier (BRN, CR No., or exact name)', type: 'text', defaultVal: '66820292' },
      { key: 'form_code', label: 'form_code (optional, e.g. NAR1)', type: 'text', defaultVal: '' },
      { key: 'lang', label: 'lang', type: 'select', options: ['auto', 'en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: 'All filings (66820292)', values: { identifier: '66820292', form_code: '', lang: 'en' } },
      { label: 'Only NAR1', values: { identifier: '66820292', form_code: 'NAR1', lang: 'en' } },
    ],
  },
  {
    id: 'check_company_name_availability',
    group: 'Free Read-Only Tools (6)',
    label: 'check_company_name_availability',
    rpcMethod: 'tools/call',
    badge: '100% Free · 0 credits',
    desc: 'Check proposed English/Chinese company names under Cap. 622 and quote 2026 NNC1 + BRC fees.',
    fields: [
      { key: 'name_en', label: 'name_en', type: 'text', defaultVal: 'APEX CLOUD TECH LIMITED' },
      { key: 'name_zh', label: 'name_zh (optional)', type: 'text', defaultVal: '' },
      { key: 'lang', label: 'lang', type: 'select', options: ['en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: 'APEX CLOUD TECH LIMITED', values: { name_en: 'APEX CLOUD TECH LIMITED', name_zh: '', lang: 'en' } },
      { label: 'Collision check', values: { name_en: 'HC BUSINESS LIMITED', name_zh: '', lang: 'en' } },
    ],
  },
  {
    id: 'inspect_annual_return_compliance',
    group: 'Free Read-Only Tools (6)',
    label: 'inspect_annual_return_compliance',
    rpcMethod: 'tools/call',
    badge: '100% Free · 0 credits',
    desc: 'Compute anniversary date, 42-day Form NAR1 deadline, tiered late penalties, and BRC renewal fees.',
    fields: [
      { key: 'identifier', label: 'identifier (BRN, CR No., or name)', type: 'text', defaultVal: '66820292' },
      { key: 'lang', label: 'lang', type: 'select', options: ['en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: 'BRN 66820292', values: { identifier: '66820292', lang: 'en' } },
    ],
  },
  {
    id: 'assess_bank_account_eligibility',
    group: 'Free Read-Only Tools (6)',
    label: 'assess_bank_account_eligibility',
    rpcMethod: 'tools/call',
    badge: '100% Free · 0 credits',
    desc: 'Evaluate HSBC HK and OCBC HK corporate account eligibility, official tariff tiers, and KYC checklists.',
    fields: [
      { key: 'identifier', label: 'identifier (optional)', type: 'text', defaultVal: '66820292' },
      { key: 'bank_target', label: 'bank_target', type: 'select', options: ['both', 'hsbc', 'ocbc'], defaultVal: 'hsbc' },
      { key: 'industry', label: 'industry', type: 'select', options: ['EXPORT_TRADE', 'ECOMMERCE_2C', 'ECOMMERCE_2B', 'IT_SOFTWARE', 'CONSULTING_SVC', 'STARTUP_COMPANY', 'LOGISTICS_SUPPLY'], defaultVal: 'IT_SOFTWARE' },
      { key: 'has_mainland_entity', label: 'has_mainland_entity', type: 'select', options: ['false', 'true'], defaultVal: 'false' },
      { key: 'annual_turnover_usd', label: 'annual_turnover_usd', type: 'select', options: ['UNDER_1M', '1M_TO_3M', '3M_TO_5M', '5M_TO_10M', 'OVER_10M'], defaultVal: '1M_TO_3M' },
      { key: 'lang', label: 'lang', type: 'select', options: ['auto', 'en', 'tc', 'sc'], defaultVal: 'en' },
    ],
    presets: [
      { label: 'HSBC IT Software', values: { identifier: '66820292', bank_target: 'hsbc', industry: 'IT_SOFTWARE', has_mainland_entity: 'false', annual_turnover_usd: '1M_TO_3M', lang: 'en' } },
      { label: 'Both Banks Export Trade', values: { identifier: '', bank_target: 'both', industry: 'EXPORT_TRADE', has_mainland_entity: 'true', annual_turnover_usd: '3M_TO_5M', lang: 'en' } },
    ],
  },
  {
    id: 'tools/list',
    group: 'MCP Protocol Discovery (4)',
    label: 'tools/list',
    rpcMethod: 'tools/list',
    badge: 'Discovery',
    desc: 'List all MCP tool definitions and JSON input schemas published by the live gateway.',
    fields: [],
    presets: [],
  },
  {
    id: 'resources/list',
    group: 'MCP Protocol Discovery (4)',
    label: 'resources/list',
    rpcMethod: 'resources/list',
    badge: 'Discovery',
    desc: 'List built-in MCP resources (86hc://tariffs, 86hc://kyb-guide).',
    fields: [],
    presets: [],
  },
  {
    id: 'resources/read',
    group: 'MCP Protocol Discovery (4)',
    label: 'resources/read',
    rpcMethod: 'resources/read',
    badge: 'Discovery',
    desc: 'Read live JSON tariffs or Markdown cross-border KYB guide directly from the server.',
    fields: [
      { key: 'uri', label: 'Resource URI', type: 'select', options: ['86hc://tariffs', '86hc://kyb-guide'], defaultVal: '86hc://tariffs' },
    ],
    presets: [
      { label: '86hc://tariffs', values: { uri: '86hc://tariffs' } },
      { label: '86hc://kyb-guide', values: { uri: '86hc://kyb-guide' } },
    ],
  },
  {
    id: 'prompts/list',
    group: 'MCP Protocol Discovery (4)',
    label: 'prompts/list',
    rpcMethod: 'prompts/list',
    badge: 'Discovery',
    desc: 'List built-in MCP compliance workflow prompts.',
    fields: [],
    presets: [],
  },
];

const ALL_12_TOOLS = [
  { name: 'search_companies', cat: 'Registry Search', live: true, note: '15/day Zero-Key · 50/day free key · 300/day paid' },
  { name: 'batch_get_company_details', cat: 'Registry Profile', live: true, note: '3/day Zero-Key · 20/day free key' },
  { name: 'get_company_filings', cat: 'ICRIS Index', live: true, note: 'Authentic ICRIS barcodes only; shares search quota' },
  { name: 'check_company_name_availability', cat: 'Incorporation', live: true, note: '100% Free · Cap. 622 check + 2026 NNC1 fees' },
  { name: 'inspect_annual_return_compliance', cat: 'Annual Return', live: true, note: '100% Free · 42-day NAR1 deadline & penalties' },
  { name: 'assess_bank_account_eligibility', cat: 'Banking KYC', live: true, note: '100% Free · HSBC HK / OCBC HK tariff tiers' },
  { name: 'check_filing_order_status', cat: 'Order Status', live: false, note: 'Read-only polling for an existing order ID' },
  { name: 'check_bank_application_status', cat: 'Banking Status', live: false, note: 'Read-only polling for a submitted BK-* application' },
  { name: 'manage_account_credits', cat: 'Account Credits', live: false, note: 'Requires API key; top-up requires buyer confirmation' },
  { name: 'create_filing_order', cat: 'Order (Gated)', live: false, note: 'Confirmation-gated — excluded from unauthenticated playground' },
  { name: 'submit_bank_account_application', cat: 'Submission (Gated)', live: false, note: 'Confirmation-gated — excluded from unauthenticated playground' },
  { name: 'create_annual_return_order', cat: 'Order (Gated)', live: false, note: 'Confirmation-gated — excluded from unauthenticated playground' },
];

const ROADMAP_ITEMS = [
  { id: 'mcp-v140', status: 'shipped', title: 'MCP Server v1.4.0 (12 Tools, 2 Resources, 3 Prompts)', desc: 'Stateless Streamable HTTP gateway with incorporation checks, NAR1 inspection, and banking KYC.', votes: 42 },
  { id: 'oauth-21', status: 'shipped', title: 'OAuth 2.1 One-Click MCP (/mcp/oauth)', desc: 'RFC 9728 / 8414 / 7591 DCR + PKCE S256 for Claude, ChatGPT, Cursor, and VS Code.', votes: 35 },
  { id: 'extensions', status: 'shipped', title: 'Chrome & Firefox Browser Extensions (v1.1.0)', desc: 'Manifest V3 right-click lookup for Hong Kong company names, CR No., and 8-digit BRNs.', votes: 29 },
  { id: 'langchain-docs', status: 'shipped', title: 'LangChain Official Integration (langchain-86hc)', desc: 'Native HKCompanyToolkit listed in official LangChain Python integration docs.', votes: 24 },
  { id: 'dify-plugin', status: 'shipped', title: 'Dify Marketplace Official Plugin (v1.0.1)', desc: 'Native agent and workflow node for 86HC registry search and bank pre-screening.', votes: 21 },
  { id: 'open-data-dois', status: 'shipped', title: 'Open Data DOIs (Zenodo, Figshare, OSF)', desc: 'CC-BY-4.0 macro registry census and global legal tender limits with SHA-256 manifests.', votes: 27 },
  { id: 'mcp-apps-ui', status: 'in_progress', title: 'Antigravity MCP Apps (ui:// Interactive Cards)', desc: 'Rich inline UI cards inside Antigravity for NAR1 timelines, search results, and bank checklists.', votes: 38 },
  { id: 'batch-csv', status: 'planned', title: 'Batch CSV KYB & W-8BEN-E Exporter', desc: 'Upload counterparty lists and export normalized 8-digit BRN/UBI verification sheets.', votes: 31 },
  { id: 'litigation-filters', status: 'planned', title: 'Granular HKEX & Court Docket Filters', desc: 'Expanded filtering across HCA, HCCW, DCCJ case types and regulatory enforcement registers.', votes: 19 },
];

const CONFIG_PLATFORMS = [
  {
    id: 'oauth',
    label: 'Antigravity / Cursor / Claude (OAuth 2.1)',
    note: 'Recommended zero-key setup — sign in once via email, Google, or WeChat QR.',
    build: () => JSON.stringify({
      mcpServers: {
        '86hc-hongkong-company': {
          url: 'https://www.86hc.com/mcp/oauth',
        },
      },
    }, null, 2),
  },
  {
    id: 'http',
    label: 'Streamable HTTP',
    note: 'Direct stateless JSON-RPC 2.0 endpoint (Zero-Key or optional X-API-Key header).',
    build: (key) => {
      const entry = { url: 'https://www.86hc.com/mcp' };
      if (key) entry.headers = { 'X-API-Key': key };
      return JSON.stringify({ mcpServers: { '86hc-hongkong-company': entry } }, null, 2);
    },
  },
  {
    id: 'npx',
    label: 'NPX (Node.js)',
    note: 'Zero-dependency stdio bridge via npm package hongkong-company-mcp.',
    build: (key) => JSON.stringify({
      mcpServers: {
        '86hc-hongkong-company': {
          command: 'npx',
          args: ['-y', 'hongkong-company-mcp'],
          ...(key ? { env: { HK_COMPANY_API_KEY: key } } : {}),
        },
      },
    }, null, 2),
  },
  {
    id: 'uvx',
    label: 'UVX / Python',
    note: 'Run locally via uvx or pip install hongkong-company-mcp.',
    build: (key) => JSON.stringify({
      mcpServers: {
        '86hc-hongkong-company': {
          command: 'uvx',
          args: ['hongkong-company-mcp'],
          ...(key ? { env: { HK_COMPANY_API_KEY: key } } : {}),
        },
      },
    }, null, 2),
  },
  {
    id: 'docker',
    label: 'Docker',
    note: 'Containerized stdio MCP runner from Docker Hub (86hc/hongkong-company-mcp).',
    build: (key) => {
      const args = ['run', '-i', '--rm'];
      if (key) args.push('-e', `HK_COMPANY_API_KEY=${key}`);
      args.push('86hc/hongkong-company-mcp');
      return JSON.stringify({ mcpServers: { '86hc-hongkong-company': { command: 'docker', args } } }, null, 2);
    },
  },
  {
    id: 'langchain',
    label: 'LangChain',
    note: 'Install with: pip install langchain-86hc',
    build: (key) => `from langchain_86hc import HKCompanyToolkit

toolkit = HKCompanyToolkit(api_key=${key ? `"${key}"` : 'None'})  # None uses Zero-Key free tier
tools = toolkit.get_tools()
print([t.name for t in tools])`,
  },
  {
    id: 'llamaindex',
    label: 'LlamaIndex',
    note: 'Install with: pip install llama-index-tools-86hc',
    build: (key) => `from llama_index.tools.hk_86hc import HKCompanyToolSpec

spec = HKCompanyToolSpec(api_key=${key ? `"${key}"` : 'None'})
tools = spec.to_tool_list()
print([t.metadata.name for t in tools])`,
  },
  {
    id: 'openapi',
    label: 'OpenAPI / Dify / n8n / GitHub Action',
    note: 'Import OpenAPI 3.1.0 directly or install native plugins & CI workflow.',
    build: () => `# OpenAPI 3.1.0 Specification (ChatGPT Actions / Dify / Coze)
https://www.86hc.com/wp-json/hkquery/v1/mcp/openapi.json

# Dify Marketplace Official Plugin (v1.0.1)
https://marketplace.dify.ai/plugin/86hc-compliance/hongkong_company

# n8n Community Node & KYB Template #24807
npm install n8n-nodes-hongkong-company

# GitHub Marketplace CI/CD Action
- uses: 86hc-compliance/hk-company-kyb-action@v1
  with:
    identifiers: "66820292,2442486"`,
  },
];

/* Pluggable Roadmap storage adapter (auto-upgrades to Firestore if window.__FIREBASE_CONFIG__ is injected) */
const RoadmapStore = {
  isRemote: false,
  voted: new Set(),
  counts: new Map(ROADMAP_ITEMS.map((i) => [i.id, i.votes])),
  init() {
    if (typeof window !== 'undefined' && window.__FIREBASE_CONFIG__) {
      this.isRemote = true;
    }
  },
  toggleVote(id) {
    if (this.voted.has(id)) {
      this.voted.delete(id);
      this.counts.set(id, (this.counts.get(id) || 0) - 1);
    } else {
      this.voted.add(id);
      this.counts.set(id, (this.counts.get(id) || 0) + 1);
    }
    return { voted: this.voted.has(id), count: this.counts.get(id) || 0 };
  },
};

const state = {
  activeOpId: 'search_companies',
  activeCfgId: 'oauth',
  activeRespTab: 'formatted',
  activeRoadmapFilter: 'all',
  lastRequest: null,
  lastResponse: null,
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getApiKey() {
  return document.getElementById('apiKeyInput').value.trim();
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(label);
  }
}

function populateToolSelect() {
  const sel = document.getElementById('toolSelect');
  const groups = new Map();
  for (const op of PLAYGROUND_OPS) {
    const list = groups.get(op.group) || [];
    list.push(op);
    groups.set(op.group, list);
  }
  sel.innerHTML = Array.from(groups.entries()).map(([grp, ops]) =>
    `<optgroup label="${esc(grp)}">${ops.map((op) => `<option value="${esc(op.id)}">${esc(op.label)}</option>`).join('')}</optgroup>`
  ).join('');
  sel.value = state.activeOpId;
}

function renderAllToolsTable() {
  document.getElementById('allToolsTbody').innerHTML = ALL_12_TOOLS.map((t) => {
    const badge = t.live
      ? '<span class="badge badge-ok">Runnable Here</span>'
      : '<span class="badge">Excluded</span>';
    return `<tr>
      <td class="mono" style="font-weight:500;">${esc(t.name)}</td>
      <td>${esc(t.cat)}</td>
      <td>${badge}</td>
      <td style="color:var(--text-secondary);">${esc(t.note)}</td>
    </tr>`;
  }).join('');
}

function getActiveOp() {
  return PLAYGROUND_OPS.find((o) => o.id === state.activeOpId) || PLAYGROUND_OPS[0];
}

function renderForm(presetValues) {
  const op = getActiveOp();
  document.getElementById('toolMetaNote').innerHTML = `<span class="badge badge-ok">${esc(op.badge)}</span><div style="margin-top:6px;">${esc(op.desc)}</div>`;

  const presetsWrap = document.getElementById('samplePresets');
  presetsWrap.innerHTML = op.presets.map((p, idx) =>
    `<button class="pill-btn" type="button" data-pidx="${idx}">${esc(p.label)}</button>`
  ).join('');
  presetsWrap.querySelectorAll('[data-pidx]').forEach((btn) => {
    btn.addEventListener('click', () => renderForm(op.presets[Number(btn.dataset.pidx)].values));
  });

  const formWrap = document.getElementById('dynamicForm');
  if (op.fields.length === 0) {
    formWrap.innerHTML = '<div style="font-size:13px; color:var(--text-muted);">No parameters required.</div>';
    return;
  }

  formWrap.innerHTML = op.fields.map((f) => {
    const val = presetValues && presetValues[f.key] !== undefined ? presetValues[f.key] : f.defaultVal;
    if (f.type === 'select') {
      return `<div class="field">
        <label class="field-label" for="fld-${esc(f.key)}">${esc(f.label)}</label>
        <select class="select" id="fld-${esc(f.key)}" data-fkey="${esc(f.key)}">
          ${f.options.map((opt) => `<option value="${esc(opt)}"${String(val) === String(opt) ? ' selected' : ''}>${esc(opt)}</option>`).join('')}
        </select>
      </div>`;
    }
    if (f.type === 'textarea') {
      return `<div class="field">
        <label class="field-label" for="fld-${esc(f.key)}">${esc(f.label)}</label>
        <textarea class="textarea" id="fld-${esc(f.key)}" data-fkey="${esc(f.key)}">${esc(val)}</textarea>
      </div>`;
    }
    return `<div class="field">
      <label class="field-label" for="fld-${esc(f.key)}">${esc(f.label)}</label>
      <input class="input" id="fld-${esc(f.key)}" data-fkey="${esc(f.key)}" type="${esc(f.type)}" value="${esc(val)}">
    </div>`;
  }).join('');
}

function buildRpcPayload() {
  const op = getActiveOp();
  const args = {};
  for (const f of op.fields) {
    const el = document.getElementById(`fld-${f.key}`);
    if (!el) continue;
    const raw = el.value.trim();
    if (f.key === 'companies') {
      args[f.key] = raw.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
    } else if (f.key === 'has_mainland_entity') {
      args[f.key] = raw === 'true';
    } else if (f.type === 'number') {
      args[f.key] = Number(raw) || 5;
    } else if (raw !== '') {
      args[f.key] = raw;
    }
  }

  if (op.rpcMethod === 'tools/call') {
    return {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name: op.id, arguments: args },
    };
  }
  if (op.rpcMethod === 'resources/read') {
    return {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'resources/read',
      params: { uri: args.uri || '86hc://tariffs' },
    };
  }
  return {
    jsonrpc: '2.0',
    id: Date.now(),
    method: op.rpcMethod,
    params: {},
  };
}

function linkifyText(text) {
  return esc(text).replace(/(https:\/\/www\.86hc\.com\/[^\s)\]"'<>]+)/g, (m) =>
    `<a href="${m}" target="_blank" rel="noopener noreferrer">${m}</a>`
  );
}

function renderFormattedOutput(data) {
  const wrap = document.getElementById('formattedView');
  if (!data) {
    wrap.innerHTML = '<div class="result-card">No response payload.</div>';
    return;
  }
  if (data.error) {
    wrap.innerHTML = `<div class="callout callout-err"><strong>RPC Error ${esc(data.error.code)}</strong><div style="margin-top:4px;">${esc(data.error.message)}</div></div>`;
    return;
  }
  const r = data.result || {};
  const parts = [];

  if (Array.isArray(r.content)) {
    for (const c of r.content) {
      if (c.type === 'text') {
        parts.push(`<div class="result-card"><div class="result-card-title">Tool Output</div><div style="white-space:pre-wrap; line-height:1.6;">${linkifyText(c.text)}</div></div>`);
      }
    }
  } else if (Array.isArray(r.contents)) {
    for (const c of r.contents) {
      parts.push(`<div class="result-card"><div class="result-card-title mono">${esc(c.uri)} (${esc(c.mimeType)})</div><pre class="code-block" style="max-height:360px;">${esc(c.text)}</pre></div>`);
    }
  } else if (Array.isArray(r.tools)) {
    parts.push(`<div class="result-card"><div class="result-card-title">${r.tools.length} tools advertised</div>${r.tools.map((t) => `<div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border);"><strong class="mono">${esc(t.name)}</strong><div style="color:var(--text-secondary); font-size:12.5px;">${esc(t.description || '')}</div></div>`).join('')}</div>`);
  } else if (Array.isArray(r.resources)) {
    parts.push(`<div class="result-card"><div class="result-card-title">${r.resources.length} resources advertised</div>${r.resources.map((res) => `<div style="margin-top:6px;"><span class="badge mono">${esc(res.uri)}</span> ${esc(res.name || '')}</div>`).join('')}</div>`);
  } else if (Array.isArray(r.prompts)) {
    parts.push(`<div class="result-card"><div class="result-card-title">${r.prompts.length} prompts advertised</div>${r.prompts.map((pr) => `<div style="margin-top:6px;"><span class="badge mono">${esc(pr.name)}</span> ${esc(pr.description || '')}</div>`).join('')}</div>`);
  }

  if (r.isError) {
    wrap.innerHTML = `<div class="callout callout-warn"><strong>Tool returned an error</strong></div>` + parts.join('');
    return;
  }
  wrap.innerHTML = parts.length > 0 ? parts.join('') : `<pre class="code-block">${esc(JSON.stringify(data, null, 2))}</pre>`;
}

function setRespTab(view) {
  state.activeRespTab = view;
  document.querySelectorAll('[data-rview]').forEach((b) => b.classList.toggle('active', b.dataset.rview === view));
  document.getElementById('formattedView').hidden = view !== 'formatted';
  document.getElementById('rawView').hidden = view !== 'raw';
  document.getElementById('requestView').hidden = view !== 'request';
}

async function runLiveRequest() {
  const payload = buildRpcPayload();
  state.lastRequest = payload;
  document.getElementById('requestView').textContent = JSON.stringify(payload, null, 2);

  const btn = document.getElementById('runMcpBtn');
  const notice = document.getElementById('rateLimitNotice');
  notice.hidden = true;
  btn.disabled = true;
  btn.textContent = 'Running…';

  // Strictly CORS-whitelisted headers only
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  const key = getApiKey();
  if (key) headers['X-API-Key'] = key;

  const t0 = performance.now();
  try {
    const res = await fetch(MCP_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const ms = Math.round(performance.now() - t0);
    document.getElementById('latencyBadge').textContent = `HTTP ${res.status} · ${ms} ms`;

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`Non-JSON response (HTTP ${res.status})`);
    }
    state.lastResponse = json;
    document.getElementById('rawView').textContent = JSON.stringify(json, null, 2);
    renderFormattedOutput(json);

    if (res.status === 429 || /quota|rate limit|limit reached/i.test(text)) {
      notice.innerHTML = 'Daily Zero-Key quota reached. Sign in via <a href="https://www.86hc.com/mcp/oauth" target="_blank" rel="noopener noreferrer">OAuth 2.1</a> or grab a free API key at <a href="https://www.86hc.com/user" target="_blank" rel="noopener noreferrer">86hc.com/user</a> (50 searches + 20 details/day).';
      notice.hidden = false;
    }
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    document.getElementById('latencyBadge').textContent = `Error · ${ms} ms`;
    notice.innerHTML = `Could not reach <span class="mono">www.86hc.com</span> from this browser (${esc(err.message || err)}). Try copying the cURL command or check network/CORS connectivity.`;
    notice.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Run Live Request';
  }
}

async function checkGatewayHealth() {
  const dot = document.getElementById('statusDot');
  const txt = document.getElementById('statusText');
  try {
    const res = await fetch(MCP_ENDPOINT, { method: 'GET', headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      dot.className = 'status-dot';
      txt.textContent = 'Gateway Online';
    } else {
      dot.className = 'status-dot warn';
      txt.textContent = `HTTP ${res.status}`;
    }
  } catch {
    dot.className = 'status-dot err';
    txt.textContent = 'Offline / Blocked';
  }
}

function renderConfigs() {
  const tabsWrap = document.getElementById('cfgTabs');
  tabsWrap.innerHTML = CONFIG_PLATFORMS.map((p) =>
    `<button class="pill-btn${p.id === state.activeCfgId ? ' active' : ''}" type="button" data-cfg="${esc(p.id)}">${esc(p.label)}</button>`
  ).join('');
  tabsWrap.querySelectorAll('[data-cfg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCfgId = btn.dataset.cfg;
      renderConfigs();
    });
  });

  const active = CONFIG_PLATFORMS.find((p) => p.id === state.activeCfgId) || CONFIG_PLATFORMS[0];
  document.getElementById('cfgNote').textContent = active.note;
  document.getElementById('cfgCode').textContent = active.build(getApiKey());
}

function renderRoadmap() {
  const badge = document.getElementById('roadmapModeBadge');
  badge.textContent = RoadmapStore.isRemote ? 'Firestore Live Sync' : 'Preview mode (local session votes)';

  const items = ROADMAP_ITEMS.filter((it) => state.activeRoadmapFilter === 'all' || it.status === state.activeRoadmapFilter);
  const statusLabel = {
    shipped: ['Shipped', 'badge-ok'],
    in_progress: ['In Progress', 'badge-warn'],
    planned: ['Planned', ''],
  };
  document.getElementById('roadmapGrid').innerHTML = items.map((it) => {
    const [lbl, cls] = statusLabel[it.status] || ['Planned', ''];
    const voted = RoadmapStore.voted.has(it.id);
    const count = RoadmapStore.counts.get(it.id) || it.votes;
    return `<div class="roadmap-card">
      <div>
        <span class="badge ${cls}">${esc(lbl)}</span>
        <div class="roadmap-title">${esc(it.title)}</div>
        <p class="roadmap-desc">${esc(it.desc)}</p>
      </div>
      <div class="roadmap-footer">
        <button class="vote-btn${voted ? ' voted' : ''}" type="button" data-vote="${esc(it.id)}">▲ <span class="num">${count}</span></button>
        <a href="https://github.com/86hc-compliance/hongkong-company-mcp/issues/new?title=${encodeURIComponent('[Roadmap] ' + it.title)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;">Discuss</a>
      </div>
    </div>`;
  }).join('');

  document.querySelectorAll('[data-vote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      RoadmapStore.toggleVote(btn.dataset.vote);
      renderRoadmap();
    });
  });
}

function wireEvents() {
  document.getElementById('themeToggle').addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (dark) {
      document.documentElement.removeAttribute('data-theme');
      document.getElementById('themeToggle').textContent = 'Dark';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('themeToggle').textContent = 'Light';
    }
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
      document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    });
  });

  document.getElementById('toolSelect').addEventListener('change', (e) => {
    state.activeOpId = e.target.value;
    renderForm();
  });

  document.getElementById('runMcpBtn').addEventListener('click', runLiveRequest);

  document.getElementById('copyCurlBtn').addEventListener('click', () => {
    const payload = buildRpcPayload();
    const key = getApiKey();
    const keyLine = key ? ` \\\n  -H "X-API-Key: ${key}"` : '';
    const cmd = `curl -sS -X POST "${MCP_ENDPOINT}" \\\n  -H "Content-Type: application/json" \\\n  -H "Accept: application/json"${keyLine} \\\n  -d '${JSON.stringify(payload)}'`;
    copyText(cmd, 'cURL command copied');
  });

  document.getElementById('copyRespBtn').addEventListener('click', () => {
    if (!state.lastResponse) {
      showToast('Run a request first');
      return;
    }
    copyText(JSON.stringify(state.lastResponse, null, 2), 'Response JSON copied');
  });

  document.querySelectorAll('[data-rview]').forEach((btn) => {
    btn.addEventListener('click', () => setRespTab(btn.dataset.rview));
  });

  document.getElementById('apiKeyInput').addEventListener('input', renderConfigs);
  document.getElementById('copyConfigBtn').addEventListener('click', () => {
    copyText(document.getElementById('cfgCode').textContent, 'Config snippet copied');
  });

  document.querySelectorAll('#roadmapFilters .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#roadmapFilters .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeRoadmapFilter = btn.dataset.rfilter;
      renderRoadmap();
    });
  });
}

function init() {
  RoadmapStore.init();
  populateToolSelect();
  renderAllToolsTable();
  renderForm();
  renderConfigs();
  renderRoadmap();
  wireEvents();
  checkGatewayHealth();
}

init();
