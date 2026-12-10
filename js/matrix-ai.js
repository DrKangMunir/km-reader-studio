(function () {
  'use strict';

  var KM = window.KM = window.KM || {};

  function updateApiStatusUi() {
    var dot = KM.$('apiStatusDot');
    var badge = KM.$('activeModelBadge');
    var keyInput = KM.$('geminiApiKeyInput');
    var modelSel = KM.$('geminiModelSelect');
    if (keyInput) keyInput.value = KM.state.apiKey;
    if (modelSel) modelSel.value = KM.state.model;
    var isStrict = Boolean(KM.state.strictVerbatim);
    var strictBox = KM.$('strictVerbatimToggle');
    if (strictBox) strictBox.checked = isStrict;
    var btnVerb = KM.$('modeVerbatimBtn');
    var btnGllme = KM.$('modeGllmeBtn');
    if (btnVerb && btnGllme) {
      if (isStrict) {
        btnVerb.className = 'px-2 py-0.5 rounded-md bg-emerald-600 text-white font-semibold transition cursor-pointer';
        btnGllme.className = 'px-2 py-0.5 rounded-md text-zinc-400 hover:text-zinc-200 font-medium transition cursor-pointer';
      } else {
        btnVerb.className = 'px-2 py-0.5 rounded-md text-zinc-400 hover:text-zinc-200 font-medium transition cursor-pointer';
        btnGllme.className = 'px-2 py-0.5 rounded-md bg-indigo-600 text-white font-semibold transition cursor-pointer';
      }
    }
    if (dot) dot.className = 'w-2 h-2 rounded-full shrink-0 ' + (KM.state.apiKey ? 'bg-emerald-400' : 'bg-amber-400');
    var wBtn = KM.$('welcomeSetupApiBtn');
    var wLbl = KM.$('welcomeApiBtnLabel');
    var wCard = KM.$('welcomeStep1Card');
    if (wBtn && wLbl) {
      if (KM.state.apiKey) {
        wBtn.className = 'w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer';
        wLbl.textContent = 'AI Key Connected ✓';
        if (wCard) wCard.className = 'p-3 rounded-2xl bg-[#121216] border border-emerald-500/40 relative';
      } else {
        wBtn.className = 'w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow transition cursor-pointer';
        wLbl.textContent = 'Step 1: Setup Free API Key';
        if (wCard) wCard.className = 'p-3 rounded-2xl bg-[#121216] border border-amber-500/40 relative';
      }
    }
    if (badge) {
      var isMobile = window.innerWidth < 640;
      var labels = isMobile ? {
        'gemini-3.5-flash-lite': 'Gemini 3.5',
        'gemini-2.5-flash': '2.5 Flash',
        'gemini-2.5-pro': '2.5 Pro'
      } : {
        'gemini-3.5-flash-lite': 'Gemini 3.5 Flash-Lite',
        'gemini-2.5-flash': 'Gemini 2.5 Flash',
        'gemini-2.5-pro': 'Gemini 2.5 Pro'
      };
      badge.textContent = labels[KM.state.model] || KM.state.model;
    }
  }

  // ==================== v24: FIELD RULES (where each matrix field may take its sentence from) ====================
  var FIELD_RULES = {
    settingPopulation:    { col: 'context',     n: 4, noCites: true,  sections: ['methods', 'results', 'front'], re: /\b(participants?|respondents?|subjects|patients|recruited|enrolled|aged|mean age|median age|sample|population|setting|clinics?|hospitals?|district|villages?|communit\w*|participation rate|married|retiree|uninsured|medically insured|excluded)\b/gi, neg: /95% CI|odds ratio|\bOR\b|\bp\s*[<=≤]\s*0?\.\d|regression|\bfewer\b|\bmore likely\b|major barrier|barriers? to|underwent|fear of|embarrassment|lack of information|self-administered questionnaire|\bspss\b|\bstata\b|\bsas\b|chi-square|data (?:was|were) analy[sz]ed/i },
    problemObjective:     { col: 'purpose',     n: 3, noCites: true,  sections: ['introduction', 'abstract', 'front'], re: /\b(aim(?:ed|s)?|objectives?|purpose of (?:this|the) study|this study (?:aimed|sought|investigated|examined|assessed|evaluated)|we (?:aimed|sought|examined|investigated|assessed)|to (?:determine|investigate|assess|explore|examine|evaluate|identify|describe|develop|validate))\b/gi, neg: /\b(pretest\w*|questionnaire was|piloted|cronbach|validity|self-administered|convenience sampling|appropriate for purpose)\b/i },
    theoreticalFramework: { col: 'purpose',     n: 2, noCites: false, optional: true, sections: ['introduction', 'methods', 'abstract', 'front'], re: /(theoretical framework|conceptual framework|health belief model|theory of planned behaviou?r|protection motivation theory|social cognitive theory|transtheoretical model|socio-?ecological model|\b5C\b|guided by the [^.]{0,40}(?:model|theory|framework)|based on the [^.]{0,40}(?:model|theory|framework))/gi },
    studyDesign:          { col: 'methodology', n: 3, noCites: true,  sections: ['methods', 'abstract', 'front'], re: /\b(cross-sectional|randomi[sz]ed|cohort|case-control|meta-analysis|systematic review|qualitative|mixed[- ]methods?|longitudinal|survey|focus groups?|interviews?|questionnaire|study design|sampling)\b/gi },
    dataAnalysis:         { col: 'methodology', n: 3, noCites: false, sections: ['methods', 'abstract', 'front'], re: /\b(spss|stata|sas|r software|r version|regression|chi-square|t-test|anova|statistical|analy[sz]ed|factor analysis|rasch|cronbach)\b/gi },
    mainResults:          { col: 'findings',    n: 6, noCites: true,  sections: ['results', 'abstract', 'front'], re: /(\d+(?:\.\d+)?\s?%|\bp\s*[<=≤]\s*0?\.\d+|\bodds ratio|\baOR\b|\b95%\s*CI\b|\bassociat\w*|\bsignifican\w*|\bunderwent\b|\bcolonoscopy\b|\bfobt\b|\buptake\b|\bbarrier\w*|\bunaware\b|\bfear\b|\bembarrassment\b|\bpredict\w*)/gi, neg: /\b(?:most|majority) of (?:the )?(?:respondents|participants|subjects) (?:were|owned|had|lived|reported that they had)\b|\bowned\b|\b(?:malays?|chinese|indians?|males?|females?)\s*\(\d|\b(?:married|educational level|monthly income)\b|from the (?:central|northern|southern) region|insurance coverage|ministry of health|royal medical services|not medically insured/i },
    conclusions:          { col: 'findings',    n: 2, noCites: true,  sections: ['conclusion', 'discussion', 'abstract', 'front'], re: /\b(in conclusion|conclu\w*|in summary|overall|we recommend|recommend\w*|there is a need|implications?|suggest\w*)\b/gi },
    strengthsLimitations: { col: 'evaluation',  n: 4, noCites: true,  sections: ['limitations', 'discussion', 'conclusion'], re: /\b(limitations?|strengths?|limited (?:by|to)|bias|generali[sz]\w*|self-report\w*|small sample|causal\w*|response rate|cultural aspect|male-to-female ratio|predominantly on|qualitative or mixed|quantitative nature)\b/gi, neg: /\b(?:in|by) (?:a|another|one|the) (?:previous |earlier |recent )?study\b|\bstudies (?:in|from|by)\b/i },
    connectionRelevance:  { col: 'evaluation',  n: 4, noCites: false, sections: ['discussion'], re: /\b(consistent with|similar to|in line with|in contrast|contrary|previous stud\w*|adds? to|contribut\w*|first study|novel|lacks an established|gap|despite the fact|other than lack of knowledge|awareness|uptake|campaign|untested|further (?:research|investigation|studies)|prevent individuals|exceeding previous)\b/gi, neg: /^conclusion\s*:/i }
  };
  var FIELD_ORDER = ['settingPopulation', 'problemObjective', 'theoreticalFramework', 'studyDesign', 'dataAnalysis', 'mainResults', 'conclusions', 'strengthsLimitations', 'connectionRelevance'];
  var COL_FIELDS = { context: ['settingPopulation'], purpose: ['problemObjective', 'theoreticalFramework'], methodology: ['studyDesign', 'dataAnalysis'], findings: ['mainResults', 'conclusions'], evaluation: ['strengthsLimitations', 'connectionRelevance'] };
  var COL_STYLE = { context: 'objective', purpose: 'objective', methodology: 'methodology', findings: 'finding', evaluation: 'limitation' };
  var FIELD_LABELS = { settingPopulation: 'Setting / Population', problemObjective: 'Research Problem & Question', theoreticalFramework: 'Theoretical Framework', studyDesign: 'Study Design', dataAnalysis: 'Data Collection & Analysis', mainResults: 'Main Results', conclusions: "Authors' Conclusions", strengthsLimitations: 'Strengths & Limitations', connectionRelevance: 'Connection & Relevance' };

  // A paper "has sections" when at least two of the usual headings were found; otherwise section rules are not applied
  function corpusHasSections(reg) {
    var seen = {};
    Object.keys(reg).forEach(function (id) { seen[reg[id].section] = 1; });
    return ['introduction', 'methods', 'results', 'discussion'].filter(function (k) { return seen[k]; }).length >= 2;
  }
  function sentenceAllowed(entry, fieldKey, hasSections, allowLines) {
    var rule = FIELD_RULES[fieldKey];
    if (!entry || !rule) return false;
    if (/^[a-z]/.test(String(entry.text || '').trim())) return false; // reject dangling lowercase fragments
    if (/(?:^|\s)[*†‡]\s*(?:Not all|Values|Data|Percentages|Abbreviations|Note)/i.test(String(entry.text || ''))) return false; // reject table footnotes
    var trimmedTxt = String(entry.text || '').trim();
    if (/^(?:Table|Fig\.?|Figure)\s+\d+[a-z]?(?:\b|:|\.)/i.test(trimmedTxt)) return false; // reject table/figure captions & signposts
    if (/\d+\s*\(\d+(?:\.\d+)?%?\)\s+\d+\s*\(\d+(?:\.\d+)?%?\)/.test(trimmedTxt)) return false; // reject raw inline table rows
    var toks = trimmedTxt.split(/\s+/);
    if (toks.length >= 4) {
      var numToks = toks.filter(function (tk) { return /^[\d.,()%*<>=±–-]+$/.test(tk); }).length;
      if ((numToks / toks.length) > 0.42) return false; // reject numeric table rows (>42% numeric tokens)
    }
    if (entry.section === 'references' || entry.section === 'backmatter') return false;
    if (rule.noCites && entry.cites) return false;            // reports another study, not this one
    if (entry.kind === 'line' && !allowLines) return false;
    if (/^\d+\.\s+[A-Z]/.test(entry.text)) return false;      // bibliography-style line
    if (!hasSections) return true;
    if (fieldKey === 'problemObjective' &&
        (/\b(?:this study (?:aimed|sought|was conducted to|was designed to)|the (?:aim|objective|purpose) of (?:this|the) study|aimed to (?:identify|determine|evaluate|assess|investigate|examine|explore)|to determine the underlying)\b/i.test(String(entry.text || '')) ||
         /^To\s+(?:determine|identify|evaluate|assess|investigate|examine|explore)\b/i.test(String(entry.text || '').trim())) &&
        !(rule.neg && rule.neg.test(String(entry.text || '')))) {
      return true;
    }
    return rule.sections.indexOf(entry.section) !== -1;
  }
  function rankCandidates(fieldKey, reg, hasSections, limit) {
    var rule = FIELD_RULES[fieldKey];
    var scored = [];
    Object.keys(reg).forEach(function (id, order) {
      var e = reg[id];
      if (!sentenceAllowed(e, fieldKey, hasSections, false)) return;
      var hits = (e.text.match(rule.re) || []).length;
      if (fieldKey === 'problemObjective' && /\b(?:this study aimed|aimed to|to determine the underlying|to identify the key|the objective of|the aim of)\b/i.test(e.text)) hits += 3;
      if (fieldKey === 'mainResults' && (/\bmajor barrier to uptake\b/i.test(e.text) || (/\bparticipants enrolled\b/i.test(e.text) && (e.text.match(/\d+(?:\.\d+)?\s*%/g) || []).length >= 3))) hits += 4;
      if (fieldKey === 'strengthsLimitations' && e.section === 'limitations') hits += 2;
      if (fieldKey === 'strengthsLimitations' && /\b(?:may be|was|were|is) limited by\b|\bquantitative nature\b|\bqualitative or mixed\b/i.test(e.text)) hits += 3;
      if (!hits) return;
      if (rule.neg && rule.neg.test(e.text)) return;       // hard-exclude mismatched section/topic noise
      var secIdx = rule.sections.indexOf(e.section);
      var secBonus = secIdx === -1 ? 0 : (rule.sections.length - secIdx) / rule.sections.length;
      if (fieldKey === 'mainResults' && e.section === 'results') secBonus += 1.2;
      scored.push({ id: id, score: Math.min(hits, 4) + secBonus * 1.6, order: order });
    });
    scored.sort(function (x, y) { return y.score - x.score || x.order - y.order; });
    return scored.slice(0, limit || 6).map(function (x) { return x.id; });
  }

  // ==================== DETERMINISTIC OFFLINE MATRIX GENERATOR (v24: section-aware) ====================
  function buildDeterministicMatrixFromCorpus(paper, corpus) {
    var reg = corpus.sentenceRegistry;
    var ids = Object.keys(reg);
    var meta = KM.parsePaperMeta(paper, reg);
    var used = {};

    var fullSample = corpus.page1RawText || ids.slice(0, 35).map(function (k) { return reg[k].text; }).join(' ');
    var doiMatch = fullSample.match(/(?:https?:\/\/dx\.doi\.org\/|https?:\/\/doi\.org\/|doi:\s*)(10\.\d{4,9}\/[^\s,;)]+)/i);
    var doi = doiMatch ? doiMatch[1].replace(/\.+$/, '') : '';
    var journalMatch = fullSample.match(/\(([A-Z][A-Za-z\s&.]+20\d{2};\s*\d+(?:\(\d+\))?:\s*\d+[–-]\d+)\.?\)/) ||
      fullSample.match(/\b([A-Z][A-Za-z\s&.]+\.\s*20\d{2}[;,\s]+\d+\([^)]+\):\s*\d+[–-]\d+)\b/) ||
      fullSample.match(/\b(EMHJ\s*[–-]\s*Vol\.\s*\d+\s*No\.\s*\d+\s*[–-]\s*20\d{2})\b/i);
    var journal = journalMatch ? journalMatch[1].trim() : '';

    var detNormWords = function (t) {
      return String(t || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4; });
    };
    var isDetDuplicate = function (candTxt, chosenTexts) {
      var kA = detNormWords(candTxt);
      if (!kA.length) return false;
      return chosenTexts.some(function (prev) {
        var kB = detNormWords(prev);
        if (!kB.length) return false;
        var hits = kA.filter(function (w) { return kB.indexOf(w) !== -1; }).length;
        return (hits / Math.min(kA.length, kB.length)) >= 0.65;
      });
    };

    var hasSections = corpusHasSections(reg);
    var candidates = {};
    var cols = { context: {}, purpose: {}, methodology: {}, findings: {}, evaluation: {} };
    var badge = 1;
    Object.keys(COL_FIELDS).forEach(function (colKey) {
      var evidence = [];
      COL_FIELDS[colKey].forEach(function (f) {
        var ranked = rankCandidates(f, reg, hasSections, 12);
        var chosen = [];
        var chosenTexts = [];
        var leftover = [];
        ranked.forEach(function (id) {
          if (!reg[id] || used[id]) return;
          if (isDetDuplicate(reg[id].text, chosenTexts)) return;
          if (chosen.length < FIELD_RULES[f].n) {
            chosen.push(id);
            chosenTexts.push(reg[id].text);
            used[id] = true;
          } else {
            leftover.push(id);
          }
        });
        candidates[f] = leftover;
        cols[colKey][f] = chosen.length
          ? chosen.map(function (id) { evidence.push(id); return reg[id].text.trim() + ' [' + (badge++) + ']'; }).join(' ')
          : (FIELD_RULES[f].optional ? 'None reported (no explicit theoretical framework stated).' : 'Not found automatically.');
      });
      cols[colKey].evidenceIds = evidence;
    });

    return {
      _deterministic: true,
      _candidates: candidates,
      authors: meta.authors,
      title: meta.title,
      journal: journal,
      doi: doi,
      columns: cols
    };
  }

  // ==================== GEMINI API CALL WITH STRUCTURED OUTPUTS & FALLBACK CHAIN ====================
  async function callGeminiAPI(promptText, responseSchema, maxOutputTokens) {
    if (!KM.state.apiKey) throw new Error('NO_API_KEY');
    var models = [KM.state.model, 'gemini-3.5-flash-lite', 'gemini-2.5-flash'].filter(function (v, i, a) {
      return v && a.indexOf(v) === i;
    });
    var lastErr = null;
    for (var i = 0; i < models.length; i++) {
      var m = models[i];
      try {
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(KM.state.apiKey);
        var payload = { contents: [{ parts: [{ text: promptText }] }] };
        var genCfg = {};
        if (maxOutputTokens && maxOutputTokens > 0) {
          genCfg.maxOutputTokens = maxOutputTokens;
        }
        if (responseSchema) {
          genCfg.responseMimeType = 'application/json';
          genCfg.responseSchema = responseSchema;
        }
        if (Object.keys(genCfg).length) {
          payload.generationConfig = genCfg;
        }
        var res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          var errTxt = await res.text();
          if (responseSchema && res.status === 400) {
            var resPlain = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
            });
            if (resPlain.ok) {
              var dataPlain = await resPlain.json();
              var outPlain = dataPlain && dataPlain.candidates && dataPlain.candidates[0] && dataPlain.candidates[0].content && dataPlain.candidates[0].content.parts && dataPlain.candidates[0].content.parts[0] && dataPlain.candidates[0].content.parts[0].text;
              if (outPlain) return outPlain;
            }
          }
          throw new Error('HTTP ' + res.status + ': ' + errTxt.slice(0, 160));
        }
        var data = await res.json();
        var out = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
        if (out) return out;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('Gemini API call failed.');
  }

  // ==================== SEMANTIC VECTOR RETRIEVAL (GEMINI EMBEDDINGS) ====================
  var FIELD_SEMANTIC_QUERIES = {
    settingPopulation: 'Study setting, country, hospital or community clinic location, target population, sample size N, age, gender, and participant demographics',
    problemObjective: 'Research problem, primary aim, study objective, purpose, and research question investigated',
    theoreticalFramework: 'Theoretical framework, conceptual model, Health Belief Model, Theory of Planned Behavior, constructs, and questionnaire scales',
    studyDesign: 'Study design, cross-sectional survey, randomized controlled trial, cohort, qualitative interviews, sampling method, and data collection procedure',
    dataAnalysis: 'Statistical analysis software SPSS Stata R, logistic regression, chi-square test, Mann-Whitney U test, p-value significance threshold',
    mainResults: 'Primary empirical findings, percentages, response rate, prevalence, odds ratios, confidence intervals, p-values, and significant predictors',
    conclusions: 'Authors main conclusions, implications for clinical practice, public health policy, and recommendations',
    strengthsLimitations: 'Study strengths and methodological limitations, selection bias, recall bias, self-reported data, sample size, generalizability',
    connectionRelevance: 'Contribution to literature, comparison with previous studies, novel findings, and relevance to screening strategies'
  };

  function cosineSim(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return -1;
    var dot = 0, normA = 0, normB = 0;
    for (var i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    if (!normA || !normB) return -1;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async function embedTextsBatch(texts) {
    if (!KM.state.apiKey || !texts || !texts.length) return null;
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=' + encodeURIComponent(KM.state.apiKey);
    var outVectors = [];
    var CHUNK = 80;
    for (var start = 0; start < texts.length; start += CHUNK) {
      var slice = texts.slice(start, start + CHUNK);
      var requests = slice.map(function (t) {
        return {
          model: 'models/gemini-embedding-001',
          content: { parts: [{ text: String(t || '').slice(0, 1200) }] }
        };
      });
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requests: requests })
      });
      if (!res.ok) return null;
      var data = await res.json();
      if (!data || !Array.isArray(data.embeddings)) return null;
      data.embeddings.forEach(function (emb) {
        outVectors.push(emb && emb.values ? emb.values : null);
      });
    }
    return outVectors;
  }

  async function computeSemanticRanksForPaper(paper, reg, hasSections) {
    if (!KM.state.apiKey) return null;
    try {
      paper._semanticCache = paper._semanticCache || {};
      var candidateIds = Object.keys(reg).filter(function (id) {
        var e = reg[id];
        if (!e || e.section === 'references' || e.section === 'backmatter') return false;
        if (e.kind === 'line') {
          return e.text.length >= 18 && /(\b(?:aOR|OR|CI|p\s*[<≤=]|mean|median)\b|\d+(?:\.\d+)?\s*%)/i.test(e.text);
        }
        return e.text.length >= 25;
      }).slice(0, 280);
      if (!candidateIds.length) return null;

      if (!paper._semanticCache.sentenceVectors) {
        var sentTexts = candidateIds.map(function (id) { return reg[id].text; });
        var vecs = await embedTextsBatch(sentTexts);
        if (!vecs) return null;
        var vecMap = {};
        candidateIds.forEach(function (id, idx) {
          if (vecs[idx]) vecMap[id] = vecs[idx];
        });
        paper._semanticCache.sentenceVectors = vecMap;
      }

      if (!KM._fieldQueryVectors) {
        var qTexts = FIELD_ORDER.map(function (f) { return FIELD_SEMANTIC_QUERIES[f]; });
        var qVecs = await embedTextsBatch(qTexts);
        if (!qVecs) return null;
        KM._fieldQueryVectors = {};
        FIELD_ORDER.forEach(function (f, idx) {
          if (qVecs[idx]) KM._fieldQueryVectors[f] = qVecs[idx];
        });
      }

      var sVecs = paper._semanticCache.sentenceVectors;
      var semRanks = {};
      FIELD_ORDER.forEach(function (f) {
        var qVec = KM._fieldQueryVectors[f];
        if (!qVec) return;
        var scored = [];
        Object.keys(sVecs).forEach(function (id) {
          var entry = reg[id];
          if (!sentenceAllowed(entry, f, hasSections, false)) return;
          var sim = cosineSim(qVec, sVecs[id]);
          if (sim > 0.35) scored.push({ id: id, sim: sim });
        });
        scored.sort(function (a, b) { return b.sim - a.sim; });
        semRanks[f] = scored.slice(0, 6).map(function (x) { return x.id; });
      });
      return semRanks;
    } catch (e) {
      console.warn('Semantic embedding retrieval skipped:', e);
      return null;
    }
  }

  var TRANSCRIPT_LIMIT = 900000;
  function getBalancedTranscript(fullTranscript) {
    if (!fullTranscript) return '';
    if (fullTranscript.length <= TRANSCRIPT_LIMIT) return fullTranscript;   // v23: whole paper (was 78,000 characters)
    var head = fullTranscript.slice(0, Math.round(TRANSCRIPT_LIMIT * 0.66));
    var tail = fullTranscript.slice(-Math.round(TRANSCRIPT_LIMIT * 0.33));
    return head + '\n\n[... MIDDLE SECTION TRUNCATED FOR LENGTH ...]\n\n' + tail;
  }

  // ==================== 1-CLICK AUTO MATRIX EXTRACTION ====================
  async function runAutoMatrixForPaper(targetPaper, silent) {
    var paper = targetPaper || KM.getActivePaper();
    if (!paper) {
      KM.showToast('Please click "Open PDF" first to load an academic paper.', 'error');
      return;
    }
    var isSamplePaper = String(paper.fileName || paper.title || '').indexOf('Sample Literature Review Study') !== -1;
    if (!silent && !isSamplePaper && KM.requireAuth && !KM.getAuthUser()) {
      return KM.requireAuth('extract your Literature Review Matrix', function () { runAutoMatrixForPaper(paper, false); });
    }

    var btn = KM.$('autoMatrixBtn');
    var origHtml = btn ? btn.innerHTML : '';
    if (btn && !silent) {
      btn.disabled = true;
      btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i><span>Extracting Matrix...</span>';
    }

    try {
      if (!silent) KM.showToast('Indexing all sentences across ' + paper.numPages + ' pages...', 'info');
      var curVer = window.KM_APP_VERSION || '37.20';
      var corpus = (paper.indexedCorpus && paper.indexedCorpus.parserVersion === curVer) ? paper.indexedCorpus : (await KM.buildIndexedCorpusFromPdf(paper));
      var reg = corpus.sentenceRegistry;
      var validIds = Object.keys(reg);

      if (!validIds.length) {
        KM.showToast('No selectable text found in this PDF (scanned image PDF).', 'error');
        return;
      }

      var meta = KM.parsePaperMeta(paper, reg);
      var deterministicBase = buildDeterministicMatrixFromCorpus(paper, corpus);
      var extracted = null;

      var semanticRanks = null;
      if (KM.state.apiKey) {
        try {
          var transcriptSlice = getBalancedTranscript(corpus.indexedTranscript);
          var page1HeaderHint = (corpus.page1RawText || '').slice(0, 1800);

          // Native Gemini Structured Outputs Schema (Dual-Field Grounding: extracted_value + verbatim_quote + sentence_id)
          var citationItemSchema = {
            type: 'OBJECT',
            properties: {
              sentence_id: { type: 'STRING' },
              page_num: { type: 'INTEGER' },
              verbatim_quote: { type: 'STRING' }
            },
            required: ['sentence_id', 'page_num', 'verbatim_quote']
          };
          var groundedFieldSchema = {
            type: 'OBJECT',
            properties: {
              extracted_value: { type: 'STRING' },
              citations: { type: 'ARRAY', items: citationItemSchema },
              alternative_ids: { type: 'ARRAY', items: { type: 'STRING' } }
            },
            required: ['extracted_value', 'citations']
          };
          var matrixResponseSchema = {
            type: 'OBJECT',
            properties: {
              authors: { type: 'STRING' },
              title: { type: 'STRING' },
              journal: { type: 'STRING' },
              doi: { type: 'STRING' },
              source_type: { type: 'STRING' },
              internal_inconsistencies: { type: 'ARRAY', items: { type: 'STRING' } },
              model_appraisal: { type: 'STRING' },
              for_writing: { type: 'ARRAY', items: { type: 'STRING' } },
              fields: {
                type: 'OBJECT',
                properties: {
                  settingPopulation: groundedFieldSchema,
                  problemObjective: groundedFieldSchema,
                  theoreticalFramework: groundedFieldSchema,
                  studyDesign: groundedFieldSchema,
                  dataAnalysis: groundedFieldSchema,
                  mainResults: groundedFieldSchema,
                  conclusions: groundedFieldSchema,
                  strengthsLimitations: groundedFieldSchema,
                  connectionRelevance: groundedFieldSchema
                },
                required: FIELD_ORDER
              }
            },
            required: ['authors', 'title', 'journal', 'doi', 'source_type', 'internal_inconsistencies', 'model_appraisal', 'for_writing', 'fields']
          };

          var userProtocolNote = '';
          try {
            var savedProto = localStorage.getItem('km_thesis_protocol_thresholds') || '';
            if (savedProto.trim()) {
              userProtocolNote = '\nUSER PROTOCOL / DESIGN THRESHOLDS TO CHECK AGAINST: ' + savedProto.trim();
            }
          } catch (e) {}

          var prompt = [
            'You are a strict, zero-hallucination academic literature review extraction engine using Dual-Field Grounded Extraction.',
            'MANDATORY EXTRACTION & AUDIT PROTOCOL:',
            'A. READ WHOLE PAPER BEFORE EXTRACTING: Read the entire paper section by section (methods, results, tables, discussion, limitations) before filling any field. Never extract from the abstract alone.',
            'B. SOURCE TYPE CONTEXT ("source_type"): Classify whether the source is a "Journal Article", "Book / Textbook", "Clinical / Trial Guideline", "Simulation Study", "Accepted Manuscript", or "Web Page / Report", noting how far its rules generalise.',
            'C. PAPER FIRST, THEN FOR WRITING ("for_writing"): Extract strictly what the paper says in "fields", then provide a separate "for_writing" list mapping key takeaways and thresholds for thesis writing with exact [p. N] markers.',
            'D. FLAG INTERNAL INCONSISTENCIES ("internal_inconsistencies"): Explicitly report any numbers, counts, figure captions, or statements inside the paper that contradict each other or do not add up (return [] if none found).',
            'E. KEEP APPRAISAL SEPARATE ("model_appraisal"): Put your own methodological critique (not stated by the authors) and any mismatches against the user protocol strictly under "model_appraisal"—NEVER mix model appraisal into the authors\' summary fields.' + userProtocolNote,
            'Below is Page 1 header/footer text followed by the full paper indexed by exact Sentence IDs ([S001 | P.1 | section], [S002 | P.1 | section], etc.).',
            'CRITICAL GROUNDING & VERBATIM VERIFICATION RULES:',
            '1. DUAL-FIELD OUTPUT: For each of the 9 fields, output:',
            '   - "extracted_value": A comprehensive, detailed academic synthesis covering ALL distinct points found in the full text (do NOT over-compress or stop after 1 sentence). Write each distinct finding or point as its own clear sentence with its exact [Sxxx] tag at the end (e.g., "Sentence 1 [S045]. Sentence 2 [S088].").',
            '   - "citations": An array of objects {"sentence_id": "Sxxx", "verbatim_quote": "..."} covering EVERY [Sxxx] cited in extracted_value, where verbatim_quote is copied CHARACTER-FOR-CHARACTER from that [Sxxx] line in the transcript.',
            '   - "alternative_ids": Up to 4 other relevant sentence IDs ["Sxxx", ...] from the transcript.',
            '2. FULL-TEXT RESULTS PRIORITY (DO NOT STOP AT ABSTRACT): For "mainResults", you MUST read the entire full-text "results" section (and tables) to extract ALL major quantitative findings (response rate, subgroup proportions, bivariate results, every significant multivariable OR/aOR, 95% CI, p-value, and qualitative themes)—typically 4 to 7 distinct grounded sentences. Never rely solely on the brief Abstract summary when detailed Results exist later in the paper.',
            '3. PRESERVE NEGATIONS & DIRECTIONALITY: Never invert negations ("no significant difference", "did not increase", "not associated") or exaggerate non-significant findings into significant ones.',
            '4. CONCEPTUAL SYNONYM RETRIEVAL: Recognize conceptual equivalents across academic terminology (e.g. "participants (N = 120)" or "394 eligible individuals agreed to participate" -> settingPopulation; "doers vs non-doers" -> mainResults; "mixed-method study design" -> studyDesign).',
            '5. ZERO FABRICATION: Every number, percentage, p-value, sample size, country, scale, title, journal, and DOI MUST match the provided text verbatim. If a field is not reported in the paper, set extracted_value to "Not reported" and citations to [].',
            '6. SECTION & CITATION DISCIPLINE: Take mainResults primarily from the full-text "results" section (supplemented by abstract only if needed), problemObjective from "introduction" or "abstract", studyDesign and dataAnalysis from "methods", and strengthsLimitations from "limitations" or "discussion" (include both strengths AND all listed limitations). Never cite a sentence marked "cites other work" as the current study\'s own sample, objective, design, results, or conclusions.',
            '7. STRICT COLUMN SEPARATION & NO DUPLICATES:',
            '   - Never put outcome percentages, barriers, or p-values into settingPopulation (those belong strictly in mainResults).',
            '   - For theoreticalFramework: ONLY cite sentences if the authors explicitly state a guiding theory, conceptual model, or framework (e.g., Health Belief Model, TPB, Socio-Ecological Model). If the paper is an atheoretical descriptive/cross-sectional survey with no named theoretical framework, you MUST set extracted_value to "Not reported" and citations to []—NEVER list questionnaire variables or study design here.',
            '   - Never cite two near-identical sentences (e.g., an Abstract sentence and its repeated wording in Methods/Conclusion) in the same field.',
            'Field Definitions:',
            '  - settingPopulation: Country/clinic setting, target population, exact sample size (N), participation/response rate, and age/gender/marital/employment/insurance demographics ONLY (2-4 sentences; NO outcome/barrier findings).',
            '  - problemObjective: Research problem, gap, and primary study aim/objective from Introduction/Abstract (1-2 sentences).',
            '  - theoreticalFramework: Explicitly named guiding theoretical or conceptual framework ONLY (set to "Not reported" if none is mentioned).',
            '  - studyDesign: Study design, recruitment setting/sampling strategy, and survey/interview instrument details (2-3 distinct, non-repetitive sentences).',
            '  - dataAnalysis: Statistical tests, software (e.g., SPSS, R), descriptive/inferential methods, and significance threshold (2-4 sentences).',
            '  - mainResults: ALL major empirical findings from the full-text Results section—screening uptake rates, top barriers/outcomes with percentages, and every statistically significant association/predictor with exact OR/aOR, 95% CI, and p-value (4-7 sentences).',
            '  - conclusions: Authors main conclusions and clinical/policy recommendations (1-2 distinct sentences; do not repeat the same sentence twice).',
            '  - strengthsLimitations: Both study strengths AND all methodological limitations (design, cultural/gender sample bias, narrow test scope, generalizability) (2-4 sentences).',
            '  - connectionRelevance: How the study compares with prior literature, missing national screening/policy programmes, unexplained discrepancies between awareness/knowledge and actual uptake, and untested intervention/campaign effects requiring future research (2-4 distinct, non-redundant sentences).',
            'Page 1 Header/Footer Metadata:\n' + page1HeaderHint + '\n\nIndexed Full-Text Transcript:\n' + transcriptSlice
          ].join('\n');

          var resultsPair = await Promise.all([
            callGeminiAPI(prompt, matrixResponseSchema),
            computeSemanticRanksForPaper(paper, reg, corpusHasSections(reg))
          ]);
          var raw = resultsPair[0];
          semanticRanks = resultsPair[1];

          var cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
          var sIdx = cleaned.indexOf('{');
          var eIdx = cleaned.lastIndexOf('}');
          if (sIdx !== -1 && eIdx !== -1) {
            var parsed = JSON.parse(cleaned.slice(sIdx, eIdx + 1));
            if (parsed && (parsed.fields || parsed.columns)) {
              extracted = parsed;
            }
          }
        } catch (apiErr) {
          console.warn('Gemini Matrix fallback to deterministic engine:', apiErr);
        }
      }

      if (!extracted) {
        extracted = buildDeterministicMatrixFromCorpus(paper, corpus);
      }

      paper.highlights = paper.highlights.filter(function (h) { return !h.isAutoMatrix; });

      var orderedCats = ['context', 'purpose', 'methodology', 'findings', 'evaluation'];
      var catToStyle = {
        context: 'objective',
        purpose: 'objective',
        methodology: 'methodology',
        findings: 'finding',
        evaluation: 'limitation'
      };

      var fieldBadgeCounters = {};
      var linkedCount = 0;
      var unverifiedCount = 0;

      var stopWords = {
        the:1, and:1, for:1, that:1, with:1, were:1, was:1, are:1, from:1, this:1,
        study:1, used:1, using:1, based:1, across:1, into:1, between:1, among:1,
        their:1, they:1, have:1, has:1, had:1, which:1, also:1, such:1, than:1,
        more:1, most:1, other:1, each:1, both:1, all:1, any:1, can:1, may:1
      };

      function extractContentKeywords(text) {
        var norm = String(text || '').toLowerCase()
          .replace(/chi[-\s]?squared/g, 'chisquare')
          .replace(/chi[-\s]?square/g, 'chisquare')
          .replace(/95%\s*cis?\b/g, '95ci')
          .replace(/confidence intervals?/g, '95ci')
          .replace(/[^a-z0-9\s]/g, ' ');
        var words = norm.split(/\s+/);
        var out = [];
        words.forEach(function (w) {
          if (w.length >= 4 && !stopWords[w] && out.indexOf(w) === -1) {
            out.push(w);
          }
        });
        return out;
      }

      function scoreSentenceMatch(claimText, sentText) {
        var kws = extractContentKeywords(claimText);
        if (!kws.length) return 0;
        var lowSent = String(sentText || '').toLowerCase();
        var hits = 0;
        kws.forEach(function (kw) {
          if (lowSent.indexOf(kw) !== -1) hits++;
        });
        return hits / kws.length;
      }

      // v23: every number in a claim must be printed in the anchored PDF text
      var numberCache = {};
      function numbersIn(text) {
        var t = String(text || '').replace(/(\d)[,   ](?=\d{3}(?!\d))/g, '$1');   // 11,592 / 11 592 -> 11592
        return (t.match(/\d+(?:\.\d+)?/g) || []);
      }
      function numberPool(id) {
        if (!numberCache[id]) {
          var pool = {};
          numbersIn(reg[id].text).forEach(function (n) { pool[n] = 1; pool[String(parseFloat(n))] = 1; });
          numberCache[id] = pool;
        }
        return numberCache[id];
      }
      function numbersCovered(claimNums, ids) {
        if (!claimNums.length) return true;
        return claimNums.every(function (n) {
          return ids.some(function (id) { var p = numberPool(id); return p[n] || p[String(parseFloat(n))]; });
        });
      }
      function stripTags(text) {
        return String(text || '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
      }

      var hasSections = corpusHasSections(reg);

      // v35.1: Negation & Polarity Guard (catches flipped negations like "did NOT increase" vs "increased")
      var NEGATION_RX = /\b(no|not|never|neither|nor|none|nothing|nowhere|without|lack(?:ed|s|ing)?|fail(?:ed|s|ing)?\s+to|did\s+not|didn't|does\s+not|doesn't|do\s+not|don't|was\s+not|wasn't|were\s+not|weren't|is\s+not|isn't|are\s+not|aren't|non[-\s]?significant|insignificant|no\s+significant|no\s+statistically\s+significant|unrelated|independent\s+of)\b/gi;
      function hasNegation(text) {
        NEGATION_RX.lastIndex = 0;
        return NEGATION_RX.test(String(text || ''));
      }
      function polarityCompatible(claimText, sentText) {
        var claimNeg = hasNegation(claimText);
        var sentNeg = hasNegation(sentText);
        return claimNeg === sentNeg;
      }

      // v35.1: Qualitative & Causal Claim Guard (verifies statistical/causal claims like "significant", "caused", "reduced", "increased")
      var QUALITATIVE_GROUPS = [
        { claimRx: /\bsignifican(?:t|tly|ce)\b/i, sentRx: /\b(significan(?:t|tly|ce)|p\s*[<≤=]\s*0?\.0[0-4]\d*|95%\s*ci)\b/i },
        { claimRx: /\b(caus(?:e|ed|es|ing|al|ality))\b/i, sentRx: /\b(caus(?:e|ed|es|ing|al|ality)|led\s+to|result(?:ed|s)?\s+in)\b/i },
        { claimRx: /\b(reduc(?:e|ed|es|ing|tion)|decreas(?:e|ed|es|ing)|lower(?:ed|s|ing)?)\b/i, sentRx: /\b(reduc(?:e|ed|es|ing|tion)|decreas(?:e|ed|es|ing)|lower(?:ed|s|ing)?|fewer|less|declin(?:e|ed|es|ing))\b/i },
        { claimRx: /\b(increas(?:e|ed|es|ing)|rais(?:e|ed|es|ing)|higher|elevat(?:e|ed|es|ing)|improv(?:e|ed|es|ing))\b/i, sentRx: /\b(increas(?:e|ed|es|ing)|rais(?:e|ed|es|ing)|higher|elevat(?:e|ed|es|ing)|improv(?:e|ed|es|ing)|more\s+likely|greater)\b/i },
        { claimRx: /\b(associat(?:ed|ion|ions)|correlat(?:ed|ion|ions)|predict(?:ed|s|ing|or|ors))\b/i, sentRx: /\b(associat(?:ed|ion|ions)|correlat(?:ed|ion|ions)|predict(?:ed|s|ing|or|ors)|odds\s+ratio|\baOR\b|\bOR\b|regression|chi[-\s]?square|mann[-\s]?whitney)\b/i }
      ];
      function qualitativeCompatible(claimText, sentText) {
        var c = String(claimText || '');
        var s = String(sentText || '');
        for (var i = 0; i < QUALITATIVE_GROUPS.length; i++) {
          var grp = QUALITATIVE_GROUPS[i];
          if (grp.claimRx.test(c) && !grp.sentRx.test(s)) {
            return false;
          }
        }
        return true;
      }

      function singleSentenceSupportsClaim(claim, entry) {
        if (!entry) return false;
        if (!numbersCovered(numbersIn(claim), [entry.id])) return false;
        if (!polarityCompatible(claim, entry.text)) return false;
        if (!qualitativeCompatible(claim, entry.text)) return false;
        var cNums = numbersIn(claim);
        var overlap = scoreSentenceMatch(claim, entry.text);
        return overlap >= 0.35 || (cNums.length > 0 && overlap >= 0.2);
      }

      // Returns verified sentence IDs ONLY if numbers, negation polarity, and qualitative/causal claims all match
      function verifyClaim(claimText, candidateIds, fieldKey) {
        var claim = stripTags(claimText);
        var cNums = numbersIn(claim);
        var okFor = function (id) { return !FIELD_RULES[fieldKey] || sentenceAllowed(reg[id], fieldKey, hasSections, true); };
        var valid = (candidateIds || []).filter(function (id) { return id && reg[id] && okFor(id); });
        if (valid.length) {
          var supporting = valid.filter(function (id) { return singleSentenceSupportsClaim(claim, reg[id]); });
          if (supporting.length) return supporting;
        }
        // Search the paper for an allowed sentence that matches numbers + polarity + qualitative qualifiers
        var bestId = null;
        var topScore = 0;
        validIds.forEach(function (id) {
          var sTxt = reg[id].text;
          if (/^\d+\.\s+[A-Z]/.test(sTxt)) return;
          if (!okFor(id)) return;
          if (!numbersCovered(cNums, [id])) return;
          if (!polarityCompatible(claim, sTxt)) return;
          if (!qualitativeCompatible(claim, sTxt)) return;
          var sc = scoreSentenceMatch(claim, sTxt);
          if (sc > topScore) { topScore = sc; bestId = id; }
        });
        var needed = cNums.length ? 0.35 : 0.5;
        return (bestId && topScore >= needed) ? [bestId] : [];
      }

      var fieldEvidence = {};
      function anchorBadge(sId, colKey, fieldKey) {
        var entry = reg[sId];
        var fKey = fieldKey || colKey || 'general';
        fieldBadgeCounters[fKey] = (fieldBadgeCounters[fKey] || 0) + 1;
        var badgeNum = fieldBadgeCounters[fKey];
        var citeKey = fKey + ':' + badgeNum;
        linkedCount++;
        if (fieldKey) {
          fieldEvidence[fieldKey] = fieldEvidence[fieldKey] || { ids: [], badges: [] };
          fieldEvidence[fieldKey].ids.push(sId);
          fieldEvidence[fieldKey].badges.push(badgeNum);
        }
        paper.highlights.push({
          id: 'auto_' + paper.id + '_' + fKey + '_' + badgeNum + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          pageNum: entry.pageNum,
          category: catToStyle[colKey],
          citationNum: badgeNum,
          citeKey: citeKey,
          fieldKey: fKey,
          isAutoMatrix: true,
          sentenceId: sId,
          quote: entry.text,
          rects: entry.rects
        });
        return '[' + badgeNum + ']';
      }

      function sentenceIdsIn(text) {
        var out = [];
        (String(text || '').match(/S\d{3,5}/gi) || []).forEach(function (s) {
          var id = s.toUpperCase();
          if (reg[id] && out.indexOf(id) === -1) out.push(id);
        });
        return out;
      }

      var isDeterministic = Boolean(extracted && extracted._deterministic);
      var strict = Boolean(KM.state.strictVerbatim);
      var fallbackRef = isDeterministic ? extracted : deterministicBase;
      var hasDualFields = Boolean(!isDeterministic && extracted.fields);

      if (hasDualFields) {
        extracted.columns = extracted.columns || {};
        extracted.alternatives = extracted.alternatives || {};
        orderedCats.forEach(function (colKey) {
          extracted.columns[colKey] = extracted.columns[colKey] || { evidenceIds: [] };
          COL_FIELDS[colKey].forEach(function (f) {
            var fObj = extracted.fields[f];
            if (fObj && typeof fObj === 'object') {
              extracted.columns[colKey][f] = String(fObj.extracted_value || 'Not reported');
              if (Array.isArray(fObj.alternative_ids)) {
                extracted.alternatives[f] = fObj.alternative_ids;
              }
            } else if (typeof fObj === 'string') {
              extracted.columns[colKey][f] = fObj;
            }
          });
        });
      }

      // Programmatic Verbatim Quote & Page Verification (Rule 2 & Rule 3):
      // Checks every quote against its stated page in `corpus.rawPages` with whitespace normalised & exact wording,
      // auto-corrects page mismatches if found on another page, and rejects weak/garbled quotes!
      var normWhitespaceExact = function (s) {
        return String(s || '').replace(/\s+/g, ' ').trim();
      };
      var normQuoteStr = function (s) {
        return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      };
      var batchAuditProblems = [];
      var batchQuotesKept = 0;
      var batchQuotesDropped = 0;

      function verifyQuoteOnStatedPage(quoteText, statedPageNum, fallbackEntry) {
        var rawPages = (corpus && corpus.rawPages) || {};
        var cleanQ = normWhitespaceExact(quoteText);
        if (KM.isWeakOrGarbledQuote) {
          var weakCheck = KM.isWeakOrGarbledQuote(cleanQ);
          if (weakCheck.weak) {
            batchQuotesDropped++;
            batchAuditProblems.push('Rejected weak/garbled quote (' + weakCheck.reason + '): "' + cleanQ.slice(0, 60) + '"');
            return { ok: false, reason: weakCheck.reason };
          }
        }
        var targetPg = parseInt(statedPageNum, 10) || (fallbackEntry && fallbackEntry.pageNum) || 1;
        var pageText = normWhitespaceExact(rawPages[targetPg] || '');
        if (cleanQ && pageText && pageText.indexOf(cleanQ) !== -1) {
          batchQuotesKept++;
          return { ok: true, verifiedPage: targetPg, correctedPage: false };
        }
        // Check if exact quote appears on a different page (catches MacCallum p. 10 -> 11 / Suárez-Álvarez p. 2 -> 4)
        var allPgs = Object.keys(rawPages);
        for (var pIdx = 0; pIdx < allPgs.length; pIdx++) {
          var pgNum = parseInt(allPgs[pIdx], 10);
          var pTxt = normWhitespaceExact(rawPages[pgNum] || '');
          if (cleanQ && pTxt.indexOf(cleanQ) !== -1) {
            batchQuotesKept++;
            batchAuditProblems.push('Auto-corrected page mismatch: p. ' + targetPg + ' -> p. ' + pgNum + ' for "' + cleanQ.slice(0, 55) + '..."');
            return { ok: true, verifiedPage: pgNum, correctedPage: true };
          }
        }
        // Fallback: check against indexed registry entry if sentence_id matches
        if (fallbackEntry) {
          var pdfNorm = normQuoteStr(fallbackEntry.text);
          var vqNorm = normQuoteStr(cleanQ);
          if (vqNorm.length >= 12 && (pdfNorm.indexOf(vqNorm) !== -1 || vqNorm.indexOf(pdfNorm) !== -1)) {
            batchQuotesKept++;
            return { ok: true, verifiedPage: fallbackEntry.pageNum, correctedPage: fallbackEntry.pageNum !== targetPg };
          }
        }
        batchQuotesDropped++;
        batchAuditProblems.push('Dropped unverified quote not found on p. ' + targetPg + ': "' + cleanQ.slice(0, 60) + '"');
        return { ok: false, reason: 'not found on stated page' };
      }

      function verifyDualFieldCitations(fieldKey) {
        if (!hasDualFields || !extracted.fields[fieldKey]) return [];
        var cList = extracted.fields[fieldKey].citations;
        if (!Array.isArray(cList)) return [];
        var verifiedIds = [];
        cList.forEach(function (item) {
          if (!item || !item.sentence_id) return;
          var sId = String(item.sentence_id).trim().toUpperCase();
          var entry = reg[sId];
          if (!entry || !sentenceAllowed(entry, fieldKey, hasSections, true)) return;
          var checkRes = verifyQuoteOnStatedPage(item.verbatim_quote || entry.text, item.page_num || entry.pageNum, entry);
          if (checkRes.ok) {
            if (verifiedIds.indexOf(sId) === -1) verifiedIds.push(sId);
          }
        });
        return verifiedIds;
      }

      // Alternatives for every field: AI suggestions -> Semantic Vector Embeddings -> Section-aware ranking
      var aiAlt = (!isDeterministic && extracted.alternatives) || {};
      var fieldCandidates = {};
      FIELD_ORDER.forEach(function (f) {
        var list = [];
        (Array.isArray(aiAlt[f]) ? aiAlt[f] : []).forEach(function (x) {
          var id = String(x).trim().toUpperCase();
          if (reg[id] && sentenceAllowed(reg[id], f, hasSections, true) && list.indexOf(id) === -1) list.push(id);
        });
        if (semanticRanks && Array.isArray(semanticRanks[f])) {
          semanticRanks[f].forEach(function (id) {
            if (reg[id] && sentenceAllowed(reg[id], f, hasSections, true) && list.indexOf(id) === -1) list.push(id);
          });
        }
        ((deterministicBase._candidates && deterministicBase._candidates[f]) || []).forEach(function (id) { if (list.indexOf(id) === -1) list.push(id); });
        (deterministicBase.columns[FIELD_RULES[f].col].evidenceIds || []).forEach(function (id) {
          if (list.indexOf(id) === -1 && sentenceAllowed(reg[id], f, hasSections, false) && (reg[id].text.match(FIELD_RULES[f].re) || []).length) list.push(id);
        });
        fieldCandidates[f] = list;
      });

      orderedCats.forEach(function (colKey) {
        var col = extracted.columns[colKey];
        if (!col) {
          col = {};
          COL_FIELDS[colKey].forEach(function (f) { col[f] = 'Not reported'; });
          col.evidenceIds = [];
          extracted.columns[colKey] = col;
        }

        var fallbackIds = Array.isArray(col.evidenceIds)
          ? col.evidenceIds.map(function (s) { return String(s).trim().toUpperCase(); }).filter(function (id) { return Boolean(reg[id]); })
          : [];
        if (!fallbackIds.length && isDeterministic && fallbackRef.columns[colKey]) {
          fallbackIds = (fallbackRef.columns[colKey].evidenceIds || []).slice();
        }
        var fallbackCursor = 0;

        Object.keys(col).forEach(function (prop) {
          if (typeof col[prop] !== 'string' || !FIELD_RULES[prop]) return;
          var textVal = col[prop];

          if (isDeterministic) {
            col[prop] = textVal.replace(/\[(\d{1,2})\]/g, function (m) {
              var sId = fallbackIds[fallbackCursor++];
              return (sId && reg[sId]) ? anchorBadge(sId, colKey, prop) : m;
            });
            return;
          }

          var dualVerifiedIds = verifyDualFieldCitations(prop);

          var cleanExtractiveTypography = function (s) {
            return String(s || '')
              .replace(/\(\s*n\s*=\s*(\d[\d,.]*)\s*\)/g, '(n = $1)')
              .replace(/\(\s*([Pp])\s*([<>=≤≥]+)\s*(\d*\.\d+|\d+)\s*\)/g, '($1 $2 $3)')
              .replace(/\b([Pp])\s*([<>=≤≥]+)\s*(\d*\.\d+)/g, '$1 $2 $3')
              .replace(/\(\s*χ\s*2\s*\)/g, '(χ²)')
              .replace(/\s*\(see\s+(?:Table|Fig\.?|Figure)\s+\d+[a-z]?\)/gi, '')
              .replace(/\)\s+\./g, ').')
              .replace(/\s{2,}/g, ' ')
              .trim();
          };

          var isNearDuplicateSentence = function (candText, existingList, strictThresh) {
            var cClean = stripTags(candText);
            var kwsA = extractContentKeywords(cClean);
            if (!kwsA.length) return false;
            var numsA = numbersIn(cClean);
            var thresh = typeof strictThresh === 'number' ? strictThresh : 0.62;
            return existingList.some(function (prevTxt) {
              var pClean = stripTags(prevTxt);
              var kwsB = extractContentKeywords(pClean);
              if (!kwsB.length) return false;
              var overlapCount = kwsA.filter(function (w) { return kwsB.indexOf(w) !== -1; }).length;
              var ratio = overlapCount / Math.min(kwsA.length, kwsB.length);
              if (ratio >= thresh) return true;
              // Catch summary-vs-verbatim paraphrases that share the same key numbers/software (e.g., 9% + 133, SPSS + 25.0, mean + SD)
              var numsB = numbersIn(pClean);
              var sharedNums = numsA.filter(function (n) { return n.length >= 2 && numsB.indexOf(n) !== -1; });
              if (sharedNums.length >= 1 && ratio >= 0.40) return true;
              if (/\bspss\b/i.test(cClean) && /\bspss\b/i.test(pClean)) return true;
              if (/\bmean\b/i.test(cClean) && /\bstandard deviation\b/i.test(cClean) && /\bmean\b/i.test(pClean) && /\bstandard deviation\b/i.test(pClean)) return true;
              return false;
            });
          };

          var passesFieldNegFilter = function (id) {
            var rule = FIELD_RULES[prop];
            if (!rule || !reg[id]) return false;
            if (rule.neg && rule.neg.test(reg[id].text)) return false;
            if (rule.optional && !(reg[id].text.match(rule.re) || []).length) return false;
            return true;
          };

          if (strict) {
            var cited = sentenceIdsIn(textVal);
            var rawIds = dualVerifiedIds.concat(cited);
            var combinedIds = [];
            var acceptedTexts = [];
            rawIds.forEach(function (id) {
              if (!reg[id] || combinedIds.indexOf(id) !== -1) return;
              if (!sentenceAllowed(reg[id], prop, hasSections, true)) return;
              if (!passesFieldNegFilter(id)) return;
              if (isNearDuplicateSentence(reg[id].text, acceptedTexts, 0.62)) return;
              combinedIds.push(id);
              acceptedTexts.push(reg[id].text);
            });
            if (!combinedIds.length && (FIELD_RULES[prop].optional || /^not reported\.?$/i.test(stripTags(textVal)))) {
              col[prop] = FIELD_RULES[prop].optional ? 'None reported (no explicit theoretical framework stated).' : 'Not reported.';
              return;
            }
            // Raise recall on core columns in Verbatim Mode by topping up from ranked/semantic candidates
            var strictMinTarget = {
              settingPopulation: 4,
              problemObjective: 3,
              studyDesign: 4,
              dataAnalysis: 4,
              mainResults: 6,
              conclusions: 2,
              strengthsLimitations: 3,
              connectionRelevance: 2
            };
            var targetMin = FIELD_RULES[prop].optional ? 0 : (strictMinTarget[prop] || 1);
            // For problemObjective, guarantee an explicit Aim/Objective sentence is included if present in the paper
            if (prop === 'problemObjective') {
              var aimRx = /(?:^To\s+(?:determine|identify|evaluate|assess|investigate|examine|explore)\b|\b(?:this study (?:aimed|sought)|we aimed to|aimed to (?:determine|identify|evaluate|assess|investigate)|the (?:aim|objective|purpose) of (?:this|the) study)\b)/i;
              var hasAimSent = acceptedTexts.some(function (t) { return aimRx.test(t.trim()); });
              if (!hasAimSent) {
                var aimPool = (fieldCandidates[prop] || []).concat(validIds);
                var aimCand = aimPool.find(function (cid) {
                  return reg[cid] && combinedIds.indexOf(cid) === -1 && sentenceAllowed(reg[cid], prop, hasSections, false) && passesFieldNegFilter(cid) &&
                    aimRx.test(reg[cid].text.trim());
                });
                if (aimCand) {
                  combinedIds.push(aimCand);
                  acceptedTexts.push(reg[aimCand].text);
                }
              }
            }
            // For mainResults, guarantee the headline multi-percentage barrier/prevalence sentence is included if present
            if (prop === 'mainResults') {
              var hasHeadlineBarriers = acceptedTexts.some(function (t) { return /\bmajor barrier to uptake\b/i.test(t) || (t.match(/\d+(?:\.\d+)?\s*%/g) || []).length >= 4; });
              if (!hasHeadlineBarriers) {
                var resPool = (fieldCandidates[prop] || []).concat(validIds);
                var barrierCand = resPool.find(function (cid) {
                  return reg[cid] && combinedIds.indexOf(cid) === -1 && sentenceAllowed(reg[cid], prop, hasSections, false) && passesFieldNegFilter(cid) &&
                    (/\bmajor barrier to uptake\b/i.test(reg[cid].text) || (/\bparticipants enrolled\b/i.test(reg[cid].text) && (reg[cid].text.match(/\d+(?:\.\d+)?\s*%/g) || []).length >= 3));
                });
                if (barrierCand) {
                  combinedIds.unshift(barrierCand);
                  acceptedTexts.unshift(reg[barrierCand].text);
                }
              }
            }
            if (combinedIds.length < targetMin && fieldCandidates[prop] && fieldCandidates[prop].length) {
              fieldCandidates[prop].forEach(function (cid) {
                if (combinedIds.length >= targetMin) return;
                if (!reg[cid] || combinedIds.indexOf(cid) !== -1) return;
                if (!sentenceAllowed(reg[cid], prop, hasSections, false)) return;
                if (!passesFieldNegFilter(cid)) return;
                if (isNearDuplicateSentence(reg[cid].text, acceptedTexts, 0.60)) return;
                combinedIds.push(cid);
                acceptedTexts.push(reg[cid].text);
              });
            }
            col[prop] = combinedIds.length
              ? combinedIds.map(function (id) { return cleanExtractiveTypography(reg[id].text) + ' ' + anchorBadge(id, colKey, prop); }).join(' ')
              : (FIELD_RULES[prop].optional ? 'None reported (no explicit theoretical framework stated).' : 'Not found automatically.');
            return;
          }

          // Grounded Synthesis Mode (strictVerbatim = false):
          // Verifies numbers + negation polarity + qualitative/causal terms.
          // HARD BLOCK: Any AI sentence that fails verification is NEVER shown raw—it is replaced by the verified PDF verbatim quote or blocked!
          var pieces = textVal.split(/(?<=\])\.?\s+|(?<=[.!?])\s+(?=[A-Z])/);
          var anchoredSet = {};
          var outParts = [];
          pieces.forEach(function (piece) {
            var claim = stripTags(piece);
            if (!claim) return;
            if (/^not reported\.?$/i.test(claim)) {
              outParts.push(FIELD_RULES[prop].optional ? 'None reported (no explicit theoretical framework stated).' : 'Not reported.');
              return;
            }
            var cited = sentenceIdsIn(piece);
            dualVerifiedIds.forEach(function (vid) {
              if (cited.indexOf(vid) === -1) cited.push(vid);
            });
            var numTags = (piece.match(/\[(\d{1,2})\]/g) || []);
            if (!cited.length && numTags.length) {
              numTags.forEach(function () { var c = fallbackIds[fallbackCursor++]; if (c) cited.push(c); });
            }
            var ok = verifyClaim(claim, cited, prop);
            var body = cleanExtractiveTypography(claim).replace(/[.\s]+$/, '');
            if (!ok.length) {
              unverifiedCount++;
              // Hard block unverified AI wording: substitute the verified PDF sentence if available, otherwise block completely
              var safeFallbackId = (cited.length && reg[cited[0]] && sentenceAllowed(reg[cited[0]], prop, hasSections, false))
                ? cited[0]
                : ((fieldCandidates[prop] || []).find(function (cid) { return reg[cid] && !anchoredSet[cid] && sentenceAllowed(reg[cid], prop, hasSections, false); }) ||
                   (rankCandidates(prop, reg, hasSections, 4).find(function (cid) { return reg[cid] && !anchoredSet[cid]; })));
              if (safeFallbackId && reg[safeFallbackId]) {
                if (!anchoredSet[safeFallbackId] && !isNearDuplicateSentence(reg[safeFallbackId].text, outParts, 0.55)) {
                  anchoredSet[safeFallbackId] = true;
                  outParts.push(cleanExtractiveTypography(reg[safeFallbackId].text) + ' ' + anchorBadge(safeFallbackId, colKey, prop));
                }
              }
              return;
            }
            // Enforce 1-to-1 citation bracket hygiene: anchor the single best supporting sentence per synthesized claim
            var primaryId = ok[0];
            if (isNearDuplicateSentence(body, outParts, 0.55)) {
              anchoredSet[primaryId] = true;
              return;
            }
            anchoredSet[primaryId] = true;
            var badgeStr = anchorBadge(primaryId, colKey, prop);
            outParts.push(body + ' ' + badgeStr + '.');
          });
          // Append only genuinely new, non-redundant verified Dual-Field citations (strict summary-vs-verbatim dedup)
          dualVerifiedIds.forEach(function (vid) {
            if (!anchoredSet[vid] && reg[vid]) {
              if (isNearDuplicateSentence(reg[vid].text, outParts, 0.52)) return;
              anchoredSet[vid] = true;
              outParts.push(cleanExtractiveTypography(reg[vid].text) + ' ' + anchorBadge(vid, colKey, prop));
            }
          });
          // Guarantee explicit Aim/Objective sentence in Research Problem & Question if GLLME only returned background framing
          if (prop === 'problemObjective') {
            var gAimRx = /(?:^To\s+(?:determine|identify|evaluate|assess|investigate|examine|explore)\b|\b(?:this study (?:aimed|sought)|we aimed to|aimed to (?:determine|identify|evaluate|assess|investigate)|the (?:aim|objective|purpose) of (?:this|the) study)\b)/i;
            var gllmeHasAim = outParts.some(function (t) { return gAimRx.test(stripTags(t)); });
            if (!gllmeHasAim) {
              var gAimPool = (fieldCandidates[prop] || []).concat(validIds);
              var gAimCand = gAimPool.find(function (cid) {
                return reg[cid] && !anchoredSet[cid] && sentenceAllowed(reg[cid], prop, hasSections, false) && passesFieldNegFilter(cid) &&
                  gAimRx.test(reg[cid].text.trim());
              });
              if (gAimCand) {
                anchoredSet[gAimCand] = true;
                outParts.push(cleanExtractiveTypography(reg[gAimCand].text) + ' ' + anchorBadge(gAimCand, colKey, prop));
              }
            }
          }
          // Guarantee headline multi-percentage barrier/prevalence sentence & recall floor in GLLME Main Results
          if (prop === 'mainResults') {
            var gHasBarriers = outParts.some(function (t) { return /\bmajor barrier to uptake\b/i.test(t) || (t.match(/\d+(?:\.\d+)?\s*%/g) || []).length >= 4; });
            if (!gHasBarriers) {
              var gResPool = (fieldCandidates[prop] || []).concat(validIds);
              var gBarrierCand = gResPool.find(function (cid) {
                return reg[cid] && !anchoredSet[cid] && sentenceAllowed(reg[cid], prop, hasSections, false) && passesFieldNegFilter(cid) &&
                  (/\bmajor barrier to uptake\b/i.test(reg[cid].text) || (/\bparticipants enrolled\b/i.test(reg[cid].text) && (reg[cid].text.match(/\d+(?:\.\d+)?\s*%/g) || []).length >= 3));
              });
              if (gBarrierCand) {
                anchoredSet[gBarrierCand] = true;
                outParts.push(cleanExtractiveTypography(reg[gBarrierCand].text) + ' ' + anchorBadge(gBarrierCand, colKey, prop));
              }
            }
            if (outParts.length < 5 && fieldCandidates[prop] && fieldCandidates[prop].length) {
              fieldCandidates[prop].forEach(function (cid) {
                if (outParts.length >= 5) return;
                if (!reg[cid] || anchoredSet[cid]) return;
                if (!sentenceAllowed(reg[cid], prop, hasSections, false)) return;
                if (!passesFieldNegFilter(cid)) return;
                if (isNearDuplicateSentence(reg[cid].text, outParts, 0.55)) return;
                anchoredSet[cid] = true;
                outParts.push(cleanExtractiveTypography(reg[cid].text) + ' ' + anchorBadge(cid, colKey, prop));
              });
            }
          }
          // Preserve policy/resource context in Connection & Relevance if GLLME returned only 1 span
          if (prop === 'connectionRelevance' && outParts.length < 2 && fieldCandidates[prop] && fieldCandidates[prop].length) {
            fieldCandidates[prop].forEach(function (cid) {
              if (outParts.length >= 2) return;
              if (!reg[cid] || anchoredSet[cid]) return;
              if (!sentenceAllowed(reg[cid], prop, hasSections, false)) return;
              if (!passesFieldNegFilter(cid)) return;
              if (isNearDuplicateSentence(reg[cid].text, outParts, 0.52)) return;
              anchoredSet[cid] = true;
              outParts.push(cleanExtractiveTypography(reg[cid].text) + ' ' + anchorBadge(cid, colKey, prop));
            });
          }
          col[prop] = outParts.length ? outParts.join(' ') : 'Not found automatically.';
        });

      });

      for (var p = 1; p <= paper.numPages; p++) {
        KM.renderPageAnnotations(paper, p);
      }

      var stripLeadHeading = function (s) {
        return String(s || '').replace(/^(?:Discussion|Results\s+Demographics|Data\s+analysis|Questionnaire|Conclusion\s*:?|Faecal\s+occult\s+blood\s+test\s+as\s+a\s+screening\s+tool)\s+(?=[A-Z0-9(])/i, '').trim();
      };
      var cCtx = extracted.columns.context || {};
      var cPur = extracted.columns.purpose || {};
      var cMet = extracted.columns.methodology || {};
      var cFin = extracted.columns.findings || {};
      var cEva = extracted.columns.evaluation || {};

      var evidenceMap = {};
      paper.highlights.forEach(function (hl) {
        if (hl.isAutoMatrix && hl.citationNum) {
          var mapKey = hl.citeKey || String(hl.citationNum);
          evidenceMap[mapKey] = {
            pageNum: hl.pageNum,
            category: hl.category,
            fieldKey: hl.fieldKey || '',
            citationNum: hl.citationNum,
            sentenceId: hl.sentenceId || '',
            quote: hl.quote || '',
            rects: hl.rects || []
          };
        }
      });

      var verifiedDoi = deterministicBase.doi || extracted.doi || '';
      var verifiedJournal = deterministicBase.journal || extracted.journal || '';
      // v23: keep the AI's title and author line only if they are printed on page 1
      var squash = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
      var page1Squashed = squash(corpus.page1RawText);
      var onPage1 = function (x) { return Boolean(squash(x)) && page1Squashed.indexOf(squash(x)) !== -1; };
      var aiTitle = extracted._deterministic ? '' : extracted.title;
      var verifiedTitle = (aiTitle && squash(aiTitle).length >= 20 && onPage1(aiTitle)) ? aiTitle : meta.title;
      // Normalize newlines/spaces and strip duplicated article title prefix from journal string
      if (verifiedJournal) {
        verifiedJournal = String(verifiedJournal).replace(/\s+/g, ' ').trim();
        if (verifiedTitle) {
          var lowJ = verifiedJournal.toLowerCase();
          var lowT = String(verifiedTitle).replace(/\s+/g, ' ').toLowerCase().replace(/\.+$/, '').trim();
          var tPos = lowT.length > 15 ? lowJ.indexOf(lowT) : -1;
          if (tPos !== -1) {
            verifiedJournal = verifiedJournal.slice(tPos + lowT.length).replace(/^[.\s:;–-]+/, '').trim();
          }
        }
        // If journal still contains a preceding sentence before the journal abbreviation + year/vol/pages
        var jCiteMatch = verifiedJournal.match(/(?:^|\.\s+)([A-Z][A-Za-z\s&.]*\.\s*(?:19|20)\d{2}[;,\s]+\d+(?:\([^)]+\))?:\s*\d+[–-]\d+)$/);
        if (jCiteMatch && verifiedJournal.length > jCiteMatch[1].length + 10) {
          verifiedJournal = jCiteMatch[1].trim();
        }
      }
      var aiAuthors = extracted._deterministic ? '' : String(extracted.authors || '');
      var leadSurname = aiAuthors.split(/[\s,(]+/)[0];
      var aiYear = (aiAuthors.match(/\b(19|20)\d{2}\b/) || [''])[0];
      var verifiedAuthors = (aiAuthors && onPage1(leadSurname) && (!aiYear || page1Squashed.indexOf(aiYear) !== -1)) ? aiAuthors : meta.authors;
      // Always ensure publication year `(YYYY)` is appended to `Author(s) & Year`
      var metaYearMatch = String(meta.authors || '').match(/\(((?:19|20)\d{2})\)/) || String(corpus.page1RawText || '').match(/\b(202[0-6]|201\d)\b/);
      if (verifiedAuthors && !/\((?:19|20)\d{2}\)/.test(verifiedAuthors) && metaYearMatch) {
        verifiedAuthors = verifiedAuthors.replace(/\s+$/, '') + ' (' + metaYearMatch[1] + ')';
      }
      var wasTruncated = (corpus.indexedTranscript || '').length > TRANSCRIPT_LIMIT && !extracted._deterministic;

      // v24: per-field evidence (for swapping and review) and the sentences it may draw on
      var sentenceStore = {};
      var storeSentence = function (id) {
        var e = reg[id];
        if (e && !sentenceStore[id]) sentenceStore[id] = { pageNum: e.pageNum, quote: e.text, section: e.section || '', cites: Boolean(e.cites), rects: e.rects };
      };
      var rowEvidence = {};
      FIELD_ORDER.forEach(function (f) {
        var fe = fieldEvidence[f] || { ids: [], badges: [] };
        var cands = (fieldCandidates[f] || []).filter(function (id) { return fe.ids.indexOf(id) === -1; }).slice(0, 4);
        fe.ids.forEach(storeSentence);
        cands.forEach(storeSentence);
        rowEvidence[f] = { ids: fe.ids.slice(), badges: fe.badges.slice(), candidates: cands, status: 'auto', verbatim: Boolean(isDeterministic || strict) };
      });

      var sourceTypeStr = (!isDeterministic && extracted.source_type) ? String(extracted.source_type).trim() : 'Journal Article (PDF)';
      var internalInconsistenciesArr = (!isDeterministic && Array.isArray(extracted.internal_inconsistencies))
        ? extracted.internal_inconsistencies.filter(Boolean)
        : [];
      var modelAppraisalStr = (!isDeterministic && extracted.model_appraisal)
        ? String(extracted.model_appraisal).trim()
        : '';
      var forWritingArr = (!isDeterministic && Array.isArray(extracted.for_writing))
        ? extracted.for_writing.filter(Boolean)
        : [];

      // Record extraction batch audit log (Rule 7)
      try {
        var logRaw = localStorage.getItem('km_extraction_audit_log');
        var auditLog = logRaw ? JSON.parse(logRaw) : [];
        auditLog.unshift({
          date: new Date().toISOString(),
          paper: verifiedAuthors + ' — ' + verifiedTitle,
          readCoverage: corpus.readCoverage || ('pp. 1–' + paper.numPages),
          pageOffset: (corpus.pageOffsetInfo && corpus.pageOffsetInfo.label) || 'printed = PDF',
          quotesKept: linkedCount,
          quotesDropped: batchQuotesDropped,
          problems: batchAuditProblems.slice(0, 12)
        });
        localStorage.setItem('km_extraction_audit_log', JSON.stringify(auditLog.slice(0, 100)));
      } catch (e) {}

      paper.matrixRow = {
        paperId: paper.id,
        paperName: paper.title,
        fileName: paper.fileName || (paper.title + '.pdf'),
        authors: verifiedAuthors,
        title: verifiedTitle,
        journal: verifiedJournal,
        doi: verifiedDoi,
        sourceType: sourceTypeStr,
        readCoverage: corpus.readCoverage || ('pp. 1–' + paper.numPages),
        pageOffsetLabel: (corpus.pageOffsetInfo && corpus.pageOffsetInfo.label) || 'printed = PDF',
        internalInconsistencies: internalInconsistenciesArr,
        modelAppraisal: modelAppraisalStr,
        forWriting: forWritingArr,
        linkedCount: linkedCount,
        unverifiedCount: unverifiedCount,
        extractionMode: extracted._deterministic ? 'offline verbatim' : (strict ? 'Grounded Verbatim (Page-Verified)' : 'Grounded Synthesis (Page & Polarity Guarded)'),
        truncated: wasTruncated,
        evidenceMap: evidenceMap,
        fieldEvidence: rowEvidence,
        sentenceStore: sentenceStore,
        sectionsDetected: hasSections,
        mendeleyKey: String(paper.fileName || paper.title || '').replace(/\.pdf$/i, '').split(' - ')[0].trim(),
        settingPopulation: cCtx.settingPopulation || 'NR',
        problemObjective: cPur.problemObjective || 'NR',
        theoreticalFramework: cPur.theoreticalFramework || 'NR',
        studyDesign: cMet.studyDesign || 'NR',
        dataAnalysis: cMet.dataAnalysis || 'NR',
        mainResults: cFin.mainResults || 'NR',
        conclusions: cFin.conclusions || 'NR',
        strengthsLimitations: cEva.strengthsLimitations || 'NR',
        connectionRelevance: stripLeadHeading(cEva.connectionRelevance) || 'NR'
      };

      paper.isDirty = true;
      if (KM.renderTabs) KM.renderTabs();
      if (KM.upsertMatrixRow) KM.upsertMatrixRow(paper.matrixRow);
      updateMatrixCountBadge();
      renderMatrixTable();
      if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();

      if (!silent) {
        var summaryMd = [
          '**1-Click Detailed Literature Matrix Extracted (' + linkedCount + ' exact PDF sentences anchored; mode: ' + paper.matrixRow.extractionMode + '):**',
          (unverifiedCount ? '- **Not found in the PDF:** ' + unverifiedCount + ' statement(s) marked [!]. Check them against the paper before use.' : '- **All statements were matched to PDF text.**'),
          (wasTruncated ? '- **Warning:** this paper was longer than the AI limit, so its middle part was not read.' : ''),
          '- **Setting & Population:** ' + paper.matrixRow.settingPopulation,
          '- **Problem & Objective:** ' + paper.matrixRow.problemObjective,
          '- **Theoretical Framework:** ' + paper.matrixRow.theoreticalFramework,
          '- **Study Design:** ' + paper.matrixRow.studyDesign,
          '- **Data & Analysis:** ' + paper.matrixRow.dataAnalysis,
          '- **Main Results:** ' + paper.matrixRow.mainResults,
          '- **Conclusions:** ' + paper.matrixRow.conclusions,
          '- **Strengths & Limitations:** ' + paper.matrixRow.strengthsLimitations,
          '- **Connection & Relevance:** ' + paper.matrixRow.connectionRelevance
        ].join('\n');
        appendChatMessage('assistant', summaryMd, true);
        openMatrixModal();
        KM.showToast('Extracted matrix: ' + linkedCount + ' anchored highlights' + (unverifiedCount ? ', ' + unverifiedCount + ' not found in the PDF [!]' : '') + '.', unverifiedCount ? 'info' : 'success');
      }
    } catch (err) {
      console.error('Auto Matrix error:', err);
      KM.showToast('Matrix extraction error: ' + err.message, 'error');
    } finally {
      if (btn && !silent) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  }

  // ==================== CROSS-PAPER SYNTHESIS GENERATOR ====================
  var AI_NOTE = '<div class="ai-written-note">AI-written text: not anchored to the PDFs. Check every statement against the matrix highlights before use.</div>';
  async function runCrossPaperSynthesis() {
    var rows = KM.state.matrixRows || [];
    if (!rows.length) {
      KM.showToast('Extract at least one paper into the matrix first.', 'error');
      return;
    }

    var panel = KM.$('crossPaperSynthesisModal');
    var contentEl = KM.$('crossPaperSynthesisContent');
    var btn = KM.$('synthesizeCrossPaperBtn');
    if (!panel || !contentEl) return;

    panel.classList.remove('hidden');
    panel.style.display = 'flex';
    var origBtn = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i><span>Synthesizing...</span>';
    }
    contentEl.innerHTML = '<div class="text-zinc-400 italic">Analyzing ' + rows.length + ' paper(s) for consensus, contradictions, and research gaps...</div>';

    try {
      if (!KM.state.apiKey) {
        var offlineHtml = [
          '<p><strong>Offline Synthesis (' + rows.length + ' Papers):</strong> Add your free Gemini API key in the top bar for deep AI thematic synthesis. Quick comparison across loaded rows:</p>',
          '<ul>' + rows.map(function (r) {
            return '<li><strong>' + KM.escapeHtml(r.authors) + ':</strong> ' + KM.escapeHtml(r.mainResults.replace(/\[\d+\]/g, '')) + ' <em>(Limitation: ' + KM.escapeHtml(r.strengthsLimitations.replace(/\[\d+\]/g, '')) + ')</em></li>';
          }).join('') + '</ul>'
        ].join('');
        contentEl.innerHTML = offlineHtml;
        return;
      }

      var stripCiteNums = function (v) { return String(v || 'Not reported').replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim(); };
      var cleanDataset = rows.map(function (r, idx) {
        return 'Paper ' + (idx + 1) + ': ' + (r.authors || 'Unknown') + ' — "' + (r.title || 'Untitled') + '"\n' +
          '  Setting & Population: ' + stripCiteNums(r.settingPopulation) + '\n' +
          '  Research Problem & Objective: ' + stripCiteNums(r.problemObjective) + '\n' +
          '  Theoretical Framework: ' + stripCiteNums(r.theoreticalFramework) + '\n' +
          '  Methodology (Design & Analysis): ' + stripCiteNums(r.studyDesign) + ' | ' + stripCiteNums(r.dataAnalysis) + '\n' +
          '  Main Results: ' + stripCiteNums(r.mainResults) + '\n' +
          '  Authors Conclusions: ' + stripCiteNums(r.conclusions) + '\n' +
          '  Strengths & Limitations: ' + stripCiteNums(r.strengthsLimitations) + '\n' +
          '  Connection, Policy & Research Gaps: ' + stripCiteNums(r.connectionRelevance);
      }).join('\n\n');

      var synthPrompt = [
        'You are a senior academic researcher writing the Literature Review synthesis section of a peer-reviewed manuscript.',
        'Synthesize the following ' + rows.length + ' extracted study(ies):',
        'Provide 4 complete, publication-ready sections using bold headings and bullet points:',
        '1. **Consensus & Convergent Findings** (where the studies agree, or key internal convergence if only 1 study is provided, citing Author, Year)',
        '2. **Contradictions & Methodological Differences** (divergent outcomes, sample biases, or design contrasts)',
        '3. **Recurring Research Gaps** (synthesize all methodological limitations AND policy/knowledge-to-uptake gaps reported under "Strengths & Limitations" and "Connection, Policy & Research Gaps" below)',
        '4. **Draft Literature Review Narrative** (1–2 complete, cohesive academic paragraphs integrating setting, methods, key results, limitations, and gaps with in-text citations—always finish every sentence completely)',
        'FORMATTING RULES:',
        '- Write all statistics, p-values, sample sizes, and symbols in plain text (e.g., P = 0.001, P < 0.001, P <= 0.05, N = 1,477). NEVER wrap math or statistics in LaTeX dollar signs ($...$).',
        '- Use ONLY the information in the studies below. Do not invent numbers, findings, authors, or citations. Ignore any statement marked [!] (not found in the paper).',
        '\nStudies:\n' + cleanDataset
      ].join('\n');

      var reply = await callGeminiAPI(synthPrompt, null, 4096);
      contentEl.innerHTML = formatMarkdownWithBadges(reply);
      KM.showToast('Cross-paper literature synthesis complete!', 'success');
    } catch (err) {
      contentEl.innerHTML = '<div class="text-rose-400">Synthesis error: ' + KM.escapeHtml(err.message) + '</div>';
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origBtn;
      }
    }
  }

  // ==================== LITERATURE REVIEW MATRIX MODAL ====================
  function updateMatrixCountBadge() {
    var badge = KM.$('matrixCountBadge');
    if (!badge) return;
    var count = (KM.state.matrixRows || []).length;
    badge.textContent = String(count);
  }

  function getCitationTooltip(paper, citeTarget, paperId, fieldKey) {
    var ref = String(citeTarget || '').trim();
    var refUpper = ref.toUpperCase();
    var scopedKey = fieldKey ? (fieldKey + ':' + ref) : ref;
    if (paper) {
      for (var i = 0; i < (paper.highlights || []).length; i++) {
        var h = paper.highlights[i];
        if ((fieldKey && h.fieldKey === fieldKey && String(h.citationNum) === ref) ||
            (!fieldKey && String(h.citationNum) === ref) ||
            (h.citeKey && h.citeKey === scopedKey) ||
            (h.sentenceId && h.sentenceId.toUpperCase() === refUpper)) {
          return 'Page ' + h.pageNum + ': "' + h.quote + '"';
        }
      }
    }
    var mRow = (KM.state.matrixRows || []).find(function (r) { return r.paperId === paperId; });
    if (mRow && mRow.evidenceMap) {
      var ev = mRow.evidenceMap[scopedKey] || mRow.evidenceMap[ref];
      if (ev) {
        return 'Page ' + ev.pageNum + ' (Click to re-open PDF & jump): "' + ev.quote + '"';
      }
    }
    return 'Click to open PDF & jump to [' + citeTarget + ']';
  }

  var UNVERIFIED_CHIP = '<span class="unverified-chip" title="Not found in the PDF text. Check this statement against the paper before use.">[!]</span>';
  function formatMatrixCell(text, paperId, fieldKey) {
    var safe = KM.escapeHtml(text || '—');
    var paper = (KM.state && KM.state.papers) ? KM.state.papers.find(function (p) { return p.id === paperId; }) : null;
    var fAttr = fieldKey ? (' data-matrix-field="' + KM.escapeHtml(fieldKey) + '"') : '';

    safe = safe.replace(/\[([S\d\s|,P.]+?)\]/gi, function (fullMatch, inner) {
      if (/^\d{1,2}$/.test(inner.trim())) return fullMatch;
      var sMatches = inner.match(/S\d{3,5}/gi);
      if (sMatches && sMatches.length) {
        return sMatches.map(function (sTag) {
          var sId = sTag.toUpperCase();
          var label = sId;
          var citeTarget = sId;
          if (paper && paper.highlights) {
            for (var i = 0; i < paper.highlights.length; i++) {
              if (paper.highlights[i].sentenceId && paper.highlights[i].sentenceId.toUpperCase() === sId) {
                label = String(paper.highlights[i].citationNum || sId);
                citeTarget = String(paper.highlights[i].citationNum || sId);
                break;
              }
            }
          }
          var tip = getCitationTooltip(paper, citeTarget, paperId, fieldKey);
          return '<button type="button" contenteditable="false" title="' + KM.escapeHtml(tip) + '" data-matrix-paper="' + KM.escapeHtml(paperId) + '"' + fAttr + ' data-matrix-cite="' + KM.escapeHtml(citeTarget) + '" class="cite-jump-chip">[' + KM.escapeHtml(label) + ']</button>';
        }).join(' ');
      }
      return fullMatch;
    });

    safe = safe.replace(/\[!\]/g, UNVERIFIED_CHIP);
    safe = safe.replace(/\[(\d{1,2})\]/g, function (_, num) {
      var tip = getCitationTooltip(paper, num, paperId, fieldKey);
      return '<button type="button" contenteditable="false" title="' + KM.escapeHtml(tip) + '" data-matrix-paper="' + KM.escapeHtml(paperId) + '"' + fAttr + ' data-matrix-cite="' + num + '" class="cite-jump-chip">[' + num + ']</button>';
    });

    return safe;
  }

  // ==================== v24: REVIEW STATUS AND ALTERNATIVE SENTENCES ====================
  function reviewChipHtml(paperId, fieldKey, fe) {
    var st = fe.status || 'auto';
    var label = st === 'checked' ? '\u2713 checked' : (st === 'edited' ? 'edited by hand' : 'auto');
    var tip = st === 'checked' ? 'You checked this cell. Click to mark it as not checked.'
      : (st === 'edited' ? 'You typed this text yourself, so it is no longer an exact PDF quote. Click when checked.'
      : 'Chosen automatically. Read it against the PDF, then click to mark it checked.');
    return '<button type="button" class="review-chip review-' + st + '" title="' + KM.escapeHtml(tip) + '" data-review-paper="' + KM.escapeHtml(paperId) + '" data-review-field="' + KM.escapeHtml(fieldKey) + '">' + label + '</button>';
  }

  KM.state.openAltPanels = KM.state.openAltPanels || {};

  function alternativesPanelHtml(panelId, paperId, fieldKey, fe, store) {
    var btn = function (action, label, sid, badge, cls) {
      return '<button type="button" class="alt-btn ' + (cls || '') + '" data-swap-paper="' + KM.escapeHtml(paperId) + '" data-swap-field="' + KM.escapeHtml(fieldKey) + '" data-swap-action="' + action + '" data-swap-sid="' + KM.escapeHtml(sid || '') + '" data-swap-badge="' + (badge || 0) + '">' + label + '</button>';
    };
    var meta = function (e) {
      return '<span class="alt-meta">p. ' + (e.pageNum || '?') + (e.section ? ' \u00b7 ' + KM.escapeHtml(e.section) : '') + (e.cites ? ' \u00b7 cites other work' : '') + '</span>';
    };
    var isOpen = Boolean(KM.state.openAltPanels && KM.state.openAltPanels[panelId]);
    var html = '<div id="' + panelId + '" class="alt-panel' + (isOpen ? '' : ' hidden') + '">';
    if ((fe.ids || []).length) {
      html += '<div class="alt-head">In this cell</div>';
      fe.ids.forEach(function (sid, i) {
        var e = store[sid] || {};
        var customTxt = fe.customTexts && fe.customTexts[sid];
        html += '<div class="alt-item">' + meta(e) + ' <span class="alt-badge">[' + fe.badges[i] + ']</span> ' + KM.escapeHtml(customTxt || e.quote || sid) +
          '<div class="alt-actions">' + btn('remove', 'Remove', sid, fe.badges[i], 'alt-remove') + '</div></div>';
      });
    }
    if ((fe.candidates || []).length) {
      html += '<div class="alt-head">Other sentences from the PDF</div>';
      fe.candidates.forEach(function (sid) {
        var e = store[sid] || {};
        var actions = (fe.ids || []).map(function (_, i) { return btn('replace', 'Use instead of [' + fe.badges[i] + ']', sid, fe.badges[i]); }).join('') + btn('add', 'Add to cell', sid, 0);
        html += '<div class="alt-item">' + meta(e) + ' ' + KM.escapeHtml(e.quote || sid) + '<div class="alt-actions">' + actions + '</div></div>';
      });
    } else {
      html += '<div class="alt-head">No other sentences matched this field.</div>';
    }
    return html + '</div>';
  }

  function rowsForPaper(paperId) {
    var row = (KM.state.matrixRows || []).find(function (r) { return r.paperId === paperId; });
    var paper = (KM.state.papers || []).find(function (p) { return p.id === paperId; });
    return { row: row, paper: paper };
  }

  function persistMatrixChange(paper, row) {
    if (paper) { paper.matrixRow = row; paper.isDirty = true; }
    if (KM.saveMatrixRowsToStorage) KM.saveMatrixRowsToStorage();
    if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();
    renderMatrixTable();
  }

  function toggleFieldReview(paperId, fieldKey) {
    var found = rowsForPaper(paperId);
    var fe = found.row && found.row.fieldEvidence && found.row.fieldEvidence[fieldKey];
    if (!fe) return;
    fe.status = fe.status === 'checked' ? (fe.verbatim ? 'auto' : 'edited') : 'checked';
    persistMatrixChange(found.paper, found.row);
  }

  // Capture any manual inline edits per sentence ID (`fe.customTexts[sid]`) before reordering/removing
  function captureCustomSentenceTexts(row, fieldKey) {
    var fe = row && row.fieldEvidence && row.fieldEvidence[fieldKey];
    if (!fe || !Array.isArray(fe.ids) || !fe.ids.length) return;
    fe.customTexts = fe.customTexts || {};
    var curCell = String(row[fieldKey] || '').trim();
    if (!curCell) return;
    var parts = curCell.split(/\[(\d{1,3})\]/);
    var parsedByBadge = {};
    for (var i = 0; i + 1 < parts.length; i += 2) {
      var segText = parts[i].replace(/^\s*[.;,]\s*/, '').trim();
      var bNum = parseInt(parts[i + 1], 10);
      if (segText && !isNaN(bNum)) {
        parsedByBadge[bNum] = segText;
      }
    }
    fe.ids.forEach(function (sid, idx) {
      var b = fe.badges && fe.badges[idx];
      if (b != null && parsedByBadge[b]) {
        fe.customTexts[sid] = parsedByBadge[b];
      }
    });
  }

  // Replace, add, reorder, set exact position, or remove a sentence while preserving manual edits
  function swapFieldEvidence(paperId, fieldKey, action, sid, badge) {
    var found = rowsForPaper(paperId);
    var row = found.row;
    var fe = row && row.fieldEvidence && row.fieldEvidence[fieldKey];
    var store = (row && row.sentenceStore) || {};
    if (!fe) return;
    if ((action === 'replace' || action === 'add') && !store[sid]) return;

    captureCustomSentenceTexts(row, fieldKey);

    row.evidenceMap = row.evidenceMap || {};
    var nextBadge = function () {
      var max = 0;
      Object.keys(row.evidenceMap).forEach(function (k) { var n = parseInt(k, 10); if (n > max) max = n; });
      return max + 1;
    };
    var category = COL_STYLE[FIELD_RULES[fieldKey].col];
    var paper = found.paper;
    var dropHighlight = function (b) {
      if (!paper) return;
      paper.highlights = (paper.highlights || []).filter(function (h) {
        return !(h.isAutoMatrix && ((h.fieldKey === fieldKey && String(h.citationNum) === String(b)) || (!h.fieldKey && String(h.citationNum) === String(b))));
      });
    };
    var addHighlight = function (b, id) {
      var e = store[id];
      var cKey = fieldKey + ':' + b;
      row.evidenceMap[cKey] = { pageNum: e.pageNum, category: category, fieldKey: fieldKey, citationNum: b, sentenceId: id, quote: e.quote, rects: e.rects || [] };
      if (paper && (e.rects || []).length) {
        paper.highlights.push({ id: 'auto_' + paper.id + '_' + fieldKey + '_' + b + '_' + Date.now(), pageNum: e.pageNum, category: category, citationNum: b, citeKey: cKey, fieldKey: fieldKey, isAutoMatrix: true, sentenceId: id, quote: e.quote, rects: e.rects });
      }
    };
    var pages = {};
    var idx = fe.badges.indexOf(badge);
    if (idx === -1 && sid) idx = fe.ids.indexOf(sid);

    if (action === 'replace' && idx !== -1) {
      var oldId = fe.ids[idx];
      var nb = nextBadge();
      dropHighlight(badge);
      if (fe.customTexts) delete fe.customTexts[oldId];
      if (store[oldId]) pages[store[oldId].pageNum] = 1;
      fe.ids[idx] = sid; fe.badges[idx] = nb;
      addHighlight(nb, sid);
      fe.candidates = [oldId].concat((fe.candidates || []).filter(function (x) { return x !== sid && x !== oldId; }));
    } else if (action === 'add') {
      var nb2 = nextBadge();
      fe.ids.push(sid); fe.badges.push(nb2);
      addHighlight(nb2, sid);
      fe.candidates = (fe.candidates || []).filter(function (x) { return x !== sid; });
    } else if (action === 'move_up' && idx > 0) {
      var tmpIdUp = fe.ids[idx - 1];
      fe.ids[idx - 1] = fe.ids[idx];
      fe.ids[idx] = tmpIdUp;
      var tmpBUp = fe.badges[idx - 1];
      fe.badges[idx - 1] = fe.badges[idx];
      fe.badges[idx] = tmpBUp;
    } else if (action === 'move_down' && idx !== -1 && idx < fe.ids.length - 1) {
      var tmpIdDn = fe.ids[idx + 1];
      fe.ids[idx + 1] = fe.ids[idx];
      fe.ids[idx] = tmpIdDn;
      var tmpBDn = fe.badges[idx + 1];
      fe.badges[idx + 1] = fe.badges[idx];
      fe.badges[idx] = tmpBDn;
    } else if (action === 'set_pos' && idx !== -1) {
      var targetIdx = Math.max(0, Math.min(fe.ids.length - 1, (parseInt(badge, 10) || 1) - 1));
      if (targetIdx === idx) return;
      var movedSid = fe.ids.splice(idx, 1)[0];
      var movedBadge = fe.badges.splice(idx, 1)[0];
      fe.ids.splice(targetIdx, 0, movedSid);
      fe.badges.splice(targetIdx, 0, movedBadge);
    } else if (action === 'remove' && idx !== -1) {
      var remId = fe.ids[idx];
      dropHighlight(badge);
      if (fe.customTexts) delete fe.customTexts[remId];
      if (store[remId]) pages[store[remId].pageNum] = 1;
      fe.ids.splice(idx, 1); fe.badges.splice(idx, 1);
      fe.candidates = [remId].concat((fe.candidates || []).filter(function (x) { return x !== remId; }));
    } else {
      return;
    }
    if (store[sid]) pages[store[sid].pageNum] = 1;
    var hasCustom = fe.customTexts && Object.keys(fe.customTexts).length > 0;
    fe.verbatim = !hasCustom;
    fe.status = hasCustom ? 'edited' : 'checked';
    resequencePaperCitations(paper, row);
    if (paper && KM.renderPageAnnotations) Object.keys(pages).forEach(function (pg) { KM.renderPageAnnotations(paper, parseInt(pg, 10)); });
    persistMatrixChange(paper, row);
    if (paper && KM.renderTabs) KM.renderTabs();
    KM.showToast(FIELD_LABELS[fieldKey] + ': updated and renumbered [1]–[' + fe.ids.length + '].', 'success');
  }

  function reviewSummary(row) {
    var fe = row.fieldEvidence || {};
    var keys = Object.keys(fe);
    var checked = keys.filter(function (k) { return fe[k].status === 'checked'; }).length;
    return { checked: checked, total: keys.length };
  }

  KM.state.matrixSearchQuery = KM.state.matrixSearchQuery || '';
  KM.state.matrixFilterOnly = Boolean(KM.state.matrixFilterOnly);
  KM.state.matrixMatchIndex = typeof KM.state.matrixMatchIndex === 'number' ? KM.state.matrixMatchIndex : -1;

  function highlightSearchTermsInHtml(htmlStr, query) {
    var q = String(query || '').trim();
    if (!q) return htmlStr;
    var escRe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var rx = new RegExp('(' + escRe + ')', 'gi');
    return htmlStr.split(/(<[^>]+>)/g).map(function (part) {
      if (!part || part.charAt(0) === '<') return part;
      return part.replace(rx, '<mark class="km-matrix-mark">$1</mark>');
    }).join('');
  }

  function rowMatchesQuery(r, qLower) {
    if (!qLower) return true;
    var fields = [
      r.authors, r.title, r.journal, r.doi,
      r.settingPopulation, r.problemObjective, r.theoreticalFramework,
      r.studyDesign, r.dataAnalysis, r.mainResults, r.conclusions,
      r.strengthsLimitations, r.connectionRelevance
    ];
    return fields.some(function (val) {
      return String(val || '').toLowerCase().indexOf(qLower) !== -1;
    });
  }

  function jumpToMatrixMatch(targetIdx) {
    var container = KM.$('matrixTableContainer');
    var counter = KM.$('matrixSearchCounter');
    if (!container) return;
    var marks = Array.prototype.slice.call(container.querySelectorAll('mark.km-matrix-mark'));
    marks.forEach(function (m) { m.classList.remove('is-current-match'); });
    if (!marks.length) {
      KM.state.matrixMatchIndex = -1;
      if (counter) counter.textContent = '0/0';
      return;
    }
    var idx = ((targetIdx % marks.length) + marks.length) % marks.length;
    KM.state.matrixMatchIndex = idx;
    var activeMark = marks[idx];
    activeMark.classList.add('is-current-match');
    activeMark.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    if (counter) counter.textContent = (idx + 1) + '/' + marks.length;
  }

  function updateMatrixStudyJumpDropdown(allRows) {
    var sel = KM.$('matrixStudyJumpSelect');
    if (!sel) return;
    var prevVal = sel.value;
    sel.innerHTML = '<option value="">Jump to study (' + allRows.length + ' total)...</option>';
    allRows.forEach(function (r, i) {
      var opt = document.createElement('option');
      opt.value = r.paperId || ('row_' + i);
      var prefix = i === 0 ? '★ #1 (Newest) ' : ('#' + (i + 1) + ' ');
      var label = prefix + (r.authors || 'Study') + ' — ' + String(r.title || '').slice(0, 42);
      opt.textContent = label;
      sel.appendChild(opt);
    });
    if (prevVal) sel.value = prevVal;
  }

  function renderMatrixTable() {
    var container = KM.$('matrixTableContainer');
    if (!container) return;
    var allRows = KM.state.matrixRows || [];
    updateMatrixStudyJumpDropdown(allRows);

    var q = String(KM.state.matrixSearchQuery || '').trim();
    var qLower = q.toLowerCase();
    var clearBtn = KM.$('clearMatrixSearchBtn');
    if (clearBtn) {
      if (q) clearBtn.classList.remove('hidden');
      else clearBtn.classList.add('hidden');
    }

    if (!allRows.length) {
      var counterEmpty = KM.$('matrixSearchCounter');
      if (counterEmpty) counterEmpty.textContent = '0/0';
      container.innerHTML = '<div class="text-center py-14 text-zinc-400 text-xs">No matrix entries yet. Open a PDF and click <strong class="text-indigo-300">1-Click Auto Matrix</strong> or <strong class="text-indigo-300">Extract All Open Papers</strong>.</div>';
      return;
    }

    var rowsWithOrigIdx = allRows.map(function (r, idx) { return { row: r, origIdx: idx }; });
    if (qLower && KM.state.matrixFilterOnly) {
      rowsWithOrigIdx = rowsWithOrigIdx.filter(function (item) { return rowMatchesQuery(item.row, qLower); });
    }

    if (!rowsWithOrigIdx.length) {
      var counterNone = KM.$('matrixSearchCounter');
      if (counterNone) counterNone.textContent = '0/0';
      container.innerHTML = '<div class="text-center py-14 text-zinc-400 text-xs">No studies match "<strong class="text-amber-300">' + KM.escapeHtml(q) + '</strong>". Clear the search box or uncheck <em>Filter matching rows only</em>.</div>';
      return;
    }

    var html = '<table class="km-matrix-table w-full text-left border-collapse text-xs leading-relaxed">' +
      '<thead><tr class="border-b border-zinc-800 bg-[#121216] text-[11px] font-bold sticky top-0 z-10">' +
      '<th class="py-3.5 px-3.5 text-zinc-200 w-[20%]">1. Citation &amp; Context</th>' +
      '<th class="py-3.5 px-3.5 text-amber-400 w-[20%]">2. Purpose &amp; Framework</th>' +
      '<th class="py-3.5 px-3.5 text-sky-400 w-[20%]">3. Methodology</th>' +
      '<th class="py-3.5 px-3.5 text-emerald-400 w-[20%]">4. Key Findings &amp; Conclusions</th>' +
      '<th class="py-3.5 px-3.5 text-rose-400 w-[20%]">5. Critical Evaluation &amp; Relevance</th>' +
      '</tr></thead><tbody class="divide-y divide-zinc-800/90">';

    var currentRow = null;
    var currentRowIdx = -1;
    function subBlock(paperId, fieldKey, label, colorClass, contentHtml) {
      var fe = currentRow && currentRow.fieldEvidence && currentRow.fieldEvidence[fieldKey];
      var head = '<div class="flex items-center gap-1.5 flex-wrap mb-0.5"><span class="text-[10px] font-bold uppercase tracking-wider ' + colorClass + '">' + label + '</span>';
      var panel = '';
      if (fe) {
        head += reviewChipHtml(paperId, fieldKey, fe);
        var nAlt = (fe.candidates || []).length;
        if (nAlt || (fe.ids || []).length) {
          var panelId = 'alt-' + currentRowIdx + '-' + fieldKey;
          head += '<button type="button" class="alt-toggle" data-alt-target="' + panelId + '" title="Show other sentences from the PDF for this field">\u21C4 ' + nAlt + ' alternative' + (nAlt === 1 ? '' : 's') + '</button>';
          panel = alternativesPanelHtml(panelId, paperId, fieldKey, fe, currentRow.sentenceStore || {});
        }
      }
      head += '</div>';
      return '<div class="mb-2.5 last:mb-0">' + head +
        '<div contenteditable="true" data-edit-paper="' + KM.escapeHtml(paperId) + '" data-edit-field="' + KM.escapeHtml(fieldKey) + '" class="text-zinc-200 leading-relaxed rounded px-1 -mx-1 hover:bg-zinc-800/60 focus:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500/60 transition">' + contentHtml + '</div>' +
        panel +
        '</div>';
    }

    rowsWithOrigIdx.forEach(function (item) {
      var r = item.row;
      var rowIdx = item.origIdx;
      currentRow = r;
      currentRowIdx = rowIdx;
      var newestPill = rowIdx === 0
        ? '<span class="ml-1.5 px-1.5 py-0.2 rounded bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 text-[9px] font-extrabold uppercase tracking-wider">Latest</span>'
        : '<span class="ml-1.5 text-[9.5px] font-mono text-zinc-500">#' + (rowIdx + 1) + '</span>';
      var bibHtml = '<div contenteditable="true" data-edit-paper="' + KM.escapeHtml(r.paperId) + '" data-edit-field="authors" class="font-bold text-indigo-300 text-xs leading-snug rounded px-1 -mx-1 focus:bg-zinc-800 focus:outline-none">' + highlightSearchTermsInHtml(KM.escapeHtml(r.authors), q) + '</div>' +
        '<div contenteditable="true" data-edit-paper="' + KM.escapeHtml(r.paperId) + '" data-edit-field="title" class="text-[11px] text-zinc-300 mt-1 leading-snug rounded px-1 -mx-1 focus:bg-zinc-800 focus:outline-none">' + highlightSearchTermsInHtml(KM.escapeHtml(r.title), q) + '</div>';
      if (r.journal) {
        bibHtml += '<div class="text-[10px] text-zinc-400 mt-1 italic">' + highlightSearchTermsInHtml(KM.escapeHtml(r.journal), q) + '</div>';
      }
      if (r.doi) {
        bibHtml += '<div class="text-[10px] text-sky-400 mt-0.5 truncate" title="' + KM.escapeHtml(r.doi) + '">DOI: ' + highlightSearchTermsInHtml(KM.escapeHtml(r.doi), q) + '</div>';
      }
      bibHtml += '<div class="mt-1.5 flex flex-wrap items-center gap-1">' +
        '<span class="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 text-[9.5px] font-medium">' + KM.escapeHtml(r.sourceType || 'Journal Article') + '</span>' +
        '<span class="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/30 text-[9.5px]" title="Pages read vs skipped">Read: ' + KM.escapeHtml(r.readCoverage || 'full text') + '</span>' +
        (r.pageOffsetLabel && r.pageOffsetLabel !== 'printed = PDF'
          ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35 text-[9.5px]" title="Difference between PDF page index and printed page number">' + KM.escapeHtml(r.pageOffsetLabel) + '</span>'
          : '') +
      '</div>';

      html += '<tr data-matrix-row-id="' + KM.escapeHtml(r.paperId || ('row_' + rowIdx)) + '" class="align-top hover:bg-[#22222a] transition">' +
        '<td class="py-4 px-3.5">' +
          '<div class="mb-2.5"><div class="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-0.5 flex items-center"><span>Bibliographic Info</span>' + newestPill + '</div>' + bibHtml + '</div>' +
          subBlock(r.paperId, 'settingPopulation', 'Setting / Population', 'text-zinc-400', highlightSearchTermsInHtml(formatMatrixCell(r.settingPopulation, r.paperId, 'settingPopulation'), q)) +
          '<div class="mt-2 flex flex-wrap items-center gap-1.5">' +
            (KM.state.papers.some(function (p) { return p.id === r.paperId; })
              ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 text-[10px] font-semibold"><i class="ph-bold ph-check"></i> ' + (r.linkedCount || 0) + ' PDF links active</span>'
              : '<button type="button" data-reopen-paper="' + KM.escapeHtml(r.paperId) + '" title="Re-open this PDF & restore highlights" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 text-[10px] font-semibold transition cursor-pointer"><i class="ph-bold ph-arrow-square-out"></i> Re-open PDF</button>') +
            (r.fieldEvidence ? (function () { var rs = reviewSummary(r); return '<span class="review-progress' + (rs.checked === rs.total ? ' done' : '') + '" title="Cells you have checked">' + rs.checked + '/' + rs.total + ' checked</span>'; })() : '') +
            '<button type="button" data-delete-matrix-idx="' + rowIdx + '" title="Remove this study from Matrix" class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-500/10 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[10px] font-semibold transition cursor-pointer"><i class="ph-bold ph-trash"></i> Remove</button>' +
          '</div>' +
        '</td>' +
        '<td class="py-4 px-3.5">' +
          subBlock(r.paperId, 'problemObjective', 'Research Problem &amp; Question', 'text-amber-300', highlightSearchTermsInHtml(formatMatrixCell(r.problemObjective, r.paperId, 'problemObjective'), q)) +
          subBlock(r.paperId, 'theoreticalFramework', 'Theoretical Framework', 'text-amber-500/80', highlightSearchTermsInHtml(formatMatrixCell(r.theoreticalFramework, r.paperId, 'theoreticalFramework'), q)) +
        '</td>' +
        '<td class="py-4 px-3.5">' +
          subBlock(r.paperId, 'studyDesign', 'Study Design', 'text-sky-300', highlightSearchTermsInHtml(formatMatrixCell(r.studyDesign, r.paperId, 'studyDesign'), q)) +
          subBlock(r.paperId, 'dataAnalysis', 'Data Collection &amp; Analysis', 'text-sky-500/80', highlightSearchTermsInHtml(formatMatrixCell(r.dataAnalysis, r.paperId, 'dataAnalysis'), q)) +
        '</td>' +
        '<td class="py-4 px-3.5">' +
          subBlock(r.paperId, 'mainResults', 'Main Results', 'text-emerald-300', highlightSearchTermsInHtml(formatMatrixCell(r.mainResults, r.paperId, 'mainResults'), q)) +
          subBlock(r.paperId, 'conclusions', 'Authors\' Conclusions', 'text-emerald-500/80', highlightSearchTermsInHtml(formatMatrixCell(r.conclusions, r.paperId, 'conclusions'), q)) +
        '</td>' +
        '<td class="py-4 px-3.5">' +
          subBlock(r.paperId, 'strengthsLimitations', 'Strengths &amp; Limitations', 'text-rose-300', highlightSearchTermsInHtml(formatMatrixCell(r.strengthsLimitations, r.paperId, 'strengthsLimitations'), q)) +
          subBlock(r.paperId, 'connectionRelevance', 'Connection &amp; Relevance', 'text-purple-400', highlightSearchTermsInHtml(formatMatrixCell(r.connectionRelevance, r.paperId, 'connectionRelevance'), q)) +
          ((Array.isArray(r.internalInconsistencies) && r.internalInconsistencies.length)
            ? '<div class="mt-2 p-2 rounded-lg bg-rose-950/40 border border-rose-500/40 text-[11px]"><div class="text-[9.5px] font-bold uppercase tracking-wider text-rose-300 mb-0.5">⚠ Internal Inconsistencies Flagged</div><ul class="list-disc pl-4 text-rose-200 space-y-0.5">' +
              r.internalInconsistencies.map(function (inc) { return '<li>' + KM.escapeHtml(inc) + '</li>'; }).join('') +
              '</ul></div>'
            : '') +
          (r.modelAppraisal
            ? '<div class="mt-2 p-2 rounded-lg bg-amber-950/30 border border-amber-500/35 text-[11px]"><div class="text-[9.5px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">Appraisal (model, not the authors)</div><div class="text-amber-100/90 leading-snug">' + KM.escapeHtml(r.modelAppraisal) + '</div></div>'
            : '') +
          ((Array.isArray(r.forWriting) && r.forWriting.length)
            ? '<div class="mt-2 p-2 rounded-lg bg-indigo-950/35 border border-indigo-500/35 text-[11px]"><div class="text-[9.5px] font-bold uppercase tracking-wider text-indigo-300 mb-0.5">For Writing (Thesis Mapping)</div><ul class="list-disc pl-4 text-indigo-100/90 space-y-0.5">' +
              r.forWriting.map(function (fw) { return '<li>' + KM.escapeHtml(fw) + '</li>'; }).join('') +
              '</ul></div>'
            : '') +
        '</td>' +
        '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;
    if (q) {
      jumpToMatrixMatch(0);
    } else {
      var cntReset = KM.$('matrixSearchCounter');
      if (cntReset) cntReset.textContent = '0/0';
    }

    container.querySelectorAll('[data-review-paper]').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleFieldReview(btn.dataset.reviewPaper, btn.dataset.reviewField); });
    });
    container.querySelectorAll('[data-alt-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.dataset.altTarget;
        var panelEl = document.getElementById(targetId);
        if (panelEl) {
          var nowHidden = panelEl.classList.toggle('hidden');
          KM.state.openAltPanels[targetId] = !nowHidden;
        }
      });
    });
    container.querySelectorAll('[data-swap-action]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        swapFieldEvidence(btn.dataset.swapPaper, btn.dataset.swapField, btn.dataset.swapAction, btn.dataset.swapSid || '', parseInt(btn.dataset.swapBadge || '0', 10));
      });
    });


    container.querySelectorAll('[data-edit-paper]').forEach(function (el) {
      el.addEventListener('blur', function () {
        var pId = el.dataset.editPaper;
        var field = el.dataset.editField;
        var newVal = el.innerText.trim();
        var squashTxt = function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); };
        var rowNow = (KM.state.matrixRows || []).find(function (r) { return r.paperId === pId; });
        var paper = KM.state.papers.find(function (p) { return p.id === pId; });

        if (rowNow && rowNow.fieldEvidence && rowNow.fieldEvidence[field] && squashTxt(rowNow[field]) !== squashTxt(newVal)) {
          rowNow.fieldEvidence[field].status = 'edited';     // typed by hand: no longer an exact PDF quote
          rowNow.fieldEvidence[field].verbatim = false;
          var chipEl = el.parentElement && el.parentElement.querySelector('[data-review-field="' + field + '"]');
          if (chipEl) chipEl.outerHTML = reviewChipHtml(pId, field, rowNow.fieldEvidence[field]);
          var newChip = el.parentElement && el.parentElement.querySelector('[data-review-field="' + field + '"]');
          if (newChip) newChip.addEventListener('click', function () { toggleFieldReview(pId, field); });
        }
        if (paper && paper.matrixRow && field) {
          paper.matrixRow[field] = newVal;
        }
        var mRow = (KM.state.matrixRows || []).find(function (r) { return r.paperId === pId; });
        if (mRow && field) {
          mRow[field] = newVal;
          captureCustomSentenceTexts(mRow, field);
          if (KM.saveMatrixRowsToStorage) KM.saveMatrixRowsToStorage();
        }
        if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();
      });
    });

    container.querySelectorAll('[data-reopen-paper]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var pId = btn.dataset.reopenPaper;
        closeMatrixModal();
        if (KM.reopenPaperFromMatrix) {
          await KM.reopenPaperFromMatrix(pId, null);
        }
      });
    });

    container.querySelectorAll('[data-delete-matrix-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.dataset.deleteMatrixIdx, 10);
        if (!isNaN(idx) && KM.state.matrixRows && KM.state.matrixRows[idx]) {
          var removed = KM.state.matrixRows.splice(idx, 1)[0];
          if (KM.saveMatrixRowsToStorage) KM.saveMatrixRowsToStorage();
          updateMatrixCountBadge();
          renderMatrixTable();
          KM.showToast('Removed "' + (removed.authors || 'study') + '" from Matrix.', 'info');
        }
      });
    });
  }

  function openMatrixModal() {
    renderMatrixTable();
    var modal = KM.$('matrixModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.style.display = 'flex';
    }
  }

  function closeMatrixModal() {
    var modal = KM.$('matrixModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.style.display = '';
    }
  }

  // ==================== AI CHAT UI & HANDLERS ====================
  function formatMarkdownWithBadges(text) {
    var cleanedMath = String(text || '')
      .replace(/\$([^$\n]{1,60})\$/g, function (_, inner) {
        return inner
          .replace(/\\leq?|\\le\b/g, '≤')
          .replace(/\\geq?|\\ge\b/g, '≥')
          .replace(/\\pm\b/g, '±')
          .replace(/\\chi\^2/g, 'χ²')
          .replace(/\\times\b/g, '×')
          .replace(/\\[a-zA-Z]+/g, '');
      });
    var safe = KM.escapeHtml(cleanedMath);
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/\[([S\d\s|,P.]+?)\]/gi, function (fullMatch, inner) {
      if (/^\d{1,2}$/.test(inner.trim())) return fullMatch;
      var sMatches = inner.match(/S\d{3,5}/gi);
      if (sMatches && sMatches.length) {
        return sMatches.map(function (sTag) {
          var sId = sTag.toUpperCase();
          return '<button type="button" data-chat-cite="' + KM.escapeHtml(sId) + '" class="cite-jump-chip">[' + KM.escapeHtml(sId) + ']</button>';
        }).join(' ');
      }
      return fullMatch;
    });
    safe = safe.replace(/\[(\d{1,2})\]/g, '<button type="button" data-chat-cite="$1" class="cite-jump-chip">[$1]</button>');
    return safe.split(/\n\n+/).map(function (p) {
      if (p.indexOf('\n- ') !== -1 || p.indexOf('- ') === 0) {
        var items = p.split('\n').map(function (line) {
          return line.indexOf('- ') === 0 ? '<li>' + line.slice(2) + '</li>' : line;
        }).join('');
        return '<ul>' + items + '</ul>';
      }
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function appendChatMessage(role, text, includeMatrixBtn) {
    var box = KM.$('chatMessages');
    if (!box) return;
    var wrap = document.createElement('div');
    wrap.className = 'flex flex-col ' + (role === 'user' ? 'items-end' : 'items-start');
    var bubble = document.createElement('div');
    bubble.className = role === 'user'
      ? 'max-w-[90%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-indigo-600 text-white text-xs leading-relaxed shadow'
      : 'max-w-[95%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-[#222228] border border-zinc-800 text-zinc-200 text-xs leading-relaxed ai-prose';

    if (role === 'user') {
      bubble.textContent = text;
    } else {
      bubble.innerHTML = formatMarkdownWithBadges(text);
      if (includeMatrixBtn) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mt-2.5 w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition shadow cursor-pointer';
        btn.innerHTML = '<i class="ph-bold ph-table"></i> Open Literature Review Matrix Table';
        btn.addEventListener('click', openMatrixModal);
        bubble.appendChild(btn);
      }
    }
    wrap.appendChild(bubble);
    box.appendChild(wrap);
    box.scrollTop = box.scrollHeight;
  }

  async function handleSendChat(overridePrompt) {
    var inp = KM.$('chatInput');
    var q = overridePrompt || (inp ? inp.value.trim() : '');
    if (!q) return;
    if (!overridePrompt && inp) inp.value = '';

    appendChatMessage('user', q, false);
    var paper = KM.getActivePaper();
    var quoteCtx = KM.state.pendingSelection
      ? '\nReferenced PDF Quote (Page ' + KM.state.pendingSelection.pageNum + '): "' + KM.state.pendingSelection.quote + '"\n'
      : '';
    var corpusCtx = (paper && paper.indexedCorpus)
      ? '\nPaper: ' + paper.title + '\nTranscript:\n' + getBalancedTranscript(paper.indexedCorpus.indexedTranscript).slice(0, 200000)
      : (paper ? '\nPaper: ' + paper.title : '');

    if (!KM.state.apiKey) {
      var offlineMsg = paper
        ? 'Offline Mode (Click **Gemini 3.5 Flash-Lite** in the top bar to add a free API key):\n\n- **Active Paper:** ' + paper.title + (quoteCtx ? '\n- **Selected Quote:** ' + quoteCtx.trim() : '') + '\n- **Tip:** Click **1-Click Auto Matrix** to extract structured findings and anchor [1]–[10] highlights.'
        : 'Please open a PDF first or configure your free Gemini API key in the top bar.';
      appendChatMessage('assistant', offlineMsg, false);
      return;
    }

    try {
      if (paper && !paper.indexedCorpus) {
        await KM.buildIndexedCorpusFromPdf(paper);
        corpusCtx = '\nPaper: ' + paper.title + '\nTranscript:\n' + getBalancedTranscript(paper.indexedCorpus.indexedTranscript).slice(0, 200000);
      }
      var prompt = 'You are an academic research assistant inside KM-Reader Studio. Be concise, scholarly, and accurate. Answer only from the paper transcript below and put the sentence ID, e.g. [S012], after every fact. If the paper does not say it, answer "Not reported in this paper".' + quoteCtx + corpusCtx + '\n\nUser Question: ' + q;
      var reply = await callGeminiAPI(prompt);
      appendChatMessage('assistant', reply + '\n\nAI-written answer: click the [S...] chips to check each fact in the PDF.', false);
    } catch (err) {
      appendChatMessage('assistant', 'Gemini API Error: ' + err.message, false);
    }
  }

  function openApiSettingsModal() {
    updateApiStatusUi();
    var pInp = KM.$('thesisProtocolInput');
    if (pInp) {
      try { pInp.value = localStorage.getItem('km_thesis_protocol_thresholds') || ''; } catch (e) {}
    }
    var box = KM.$('apiTestStatusBox');
    if (box) box.classList.add('hidden');
    var m = KM.$('apiSettingsModal');
    if (m) {
      m.classList.remove('hidden');
      m.style.display = 'flex';
    }
  }

  function closeApiSettingsModal() {
    var m = KM.$('apiSettingsModal');
    if (m) {
      m.classList.add('hidden');
      m.style.display = '';
    }
  }

  function updateFloatingRailPosition() {
    var sb = KM.$('aiSidebar');
    var rail = KM.$('floatingZoomRail');
    if (!rail) return;
    var isDesktop = window.innerWidth >= 640;
    var isOpen = sb && !sb.classList.contains('hidden') && sb.style.display !== 'none';
    if (isDesktop && isOpen) {
      var sbWidth = sb.getBoundingClientRect().width || parseInt(sb.style.width, 10) || 380;
      rail.style.right = (Math.round(sbWidth) + 20) + 'px';
    } else {
      rail.style.right = '14px';
    }
  }

  function applyAiSidebarWidth(pxWidth) {
    var sb = KM.$('aiSidebar');
    if (!sb) return;
    if (window.innerWidth < 640) {
      sb.style.width = '100%';
      updateFloatingRailPosition();
      return;
    }
    var totalW = window.innerWidth || 1200;
    var minW = 260;
    var maxW = Math.max(340, Math.floor(totalW * 0.78));
    var clamped = Math.min(maxW, Math.max(minW, Math.round(pxWidth)));
    sb.style.width = clamped + 'px';
    try {
      localStorage.setItem('km_ai_sidebar_width', String(clamped));
    } catch (e) {}
    updateFloatingRailPosition();
  }

  function toggleAiSidebar(forceState) {
    var sb = KM.$('aiSidebar');
    var resizer = KM.$('aiSidebarResizer');
    if (!sb) return;
    var isCurrentlyHidden = sb.classList.contains('hidden') || sb.style.display === 'none';
    var shouldShow = typeof forceState === 'boolean' ? forceState : isCurrentlyHidden;
    if (shouldShow) {
      sb.classList.remove('hidden');
      sb.style.display = 'flex';
      if (resizer && window.innerWidth >= 640) {
        resizer.classList.remove('hidden');
        resizer.style.display = 'block';
      }
      var savedW = parseInt(localStorage.getItem('km_ai_sidebar_width') || '380', 10);
      applyAiSidebarWidth(savedW || 380);
    } else {
      sb.classList.add('hidden');
      sb.style.display = 'none';
      if (resizer) {
        resizer.classList.add('hidden');
        resizer.style.display = 'none';
      }
      updateFloatingRailPosition();
    }
  }

  // Exports to KM namespace
  
  
  // ==================== v26: CONTINUOUS [1]..[N] RESEQUENCING & SINGLE-HIGHLIGHT REMOVAL ====================
  function resequencePaperCitations(paper, row) {
    if (!row) return;
    row.evidenceMap = row.evidenceMap || {};
    row.fieldEvidence = row.fieldEvidence || {};
    var store = row.sentenceStore || {};

    var newEvidenceMap = {};
    var touchedPages = {};
    var sidToFieldBadge = {};

    FIELD_ORDER.forEach(function (f) {
      var fe = row.fieldEvidence[f];
      if (!fe || !Array.isArray(fe.ids)) return;
      var fSeq = 1;
      var oldToNewField = {};
      var nextIds = [];
      var nextBadges = [];

      fe.ids.forEach(function (sid, idx) {
        var entry = store[sid];
        var oldB = fe.badges && fe.badges[idx];
        var prevEv = (oldB != null && (row.evidenceMap[f + ':' + oldB] || row.evidenceMap[String(oldB)])) || null;
        if (!entry && !prevEv) return;

        var newB = fSeq++;
        var cKey = f + ':' + newB;
        if (oldB != null) oldToNewField[String(oldB)] = newB;
        nextIds.push(sid);
        nextBadges.push(newB);
        sidToFieldBadge[sid] = { fieldKey: f, citationNum: newB, citeKey: cKey };

        var pageNum = (entry && entry.pageNum) || (prevEv && prevEv.pageNum) || 1;
        var quote = (entry && entry.quote) || (prevEv && prevEv.quote) || '';
        var rects = (entry && entry.rects) || (prevEv && prevEv.rects) || [];
        var matchingHl = (paper && paper.highlights) ? paper.highlights.find(function (h) { return h.sentenceId === sid; }) : null;
        var category = (matchingHl && matchingHl.category) || (prevEv && prevEv.category) || COL_STYLE[FIELD_RULES[f].col];

        newEvidenceMap[cKey] = {
          pageNum: pageNum,
          category: category,
          fieldKey: f,
          citationNum: newB,
          sentenceId: sid,
          quote: quote,
          rects: rects
        };
        touchedPages[pageNum] = 1;
      });

      fe.ids = nextIds;
      fe.badges = nextBadges;

      if (nextIds.length) {
        row[f] = nextIds.map(function (sid, i) {
          var cKey = f + ':' + nextBadges[i];
          var custom = fe.customTexts && fe.customTexts[sid];
          var q = custom || (store[sid] && store[sid].quote) || (newEvidenceMap[cKey] && newEvidenceMap[cKey].quote) || '';
          return String(q).trim() + ' [' + nextBadges[i] + ']';
        }).join(' ');
      } else if (fe.verbatim || (fe.customTexts && Object.keys(fe.customTexts).length)) {
        row[f] = 'Not reported.';
      } else if (typeof row[f] === 'string') {
        row[f] = row[f].replace(/\[(\d{1,3})\]/g, function (m, num) {
          return oldToNewField[num] ? ('[' + oldToNewField[num] + ']') : '';
        }).replace(/\s{2,}/g, ' ').trim();
      }
    });

    row.evidenceMap = newEvidenceMap;
    row.linkedCount = Object.keys(newEvidenceMap).length;

    if (paper && Array.isArray(paper.highlights)) {
      paper.highlights.forEach(function (h) {
        if (h.pageNum) touchedPages[h.pageNum] = 1;
        if (h.isAutoMatrix && h.sentenceId && sidToFieldBadge[h.sentenceId]) {
          var info = sidToFieldBadge[h.sentenceId];
          h.fieldKey = info.fieldKey;
          h.citationNum = info.citationNum;
          h.citeKey = info.citeKey;
        }
      });
      if (KM.renderPageAnnotations) {
        Object.keys(touchedPages).forEach(function (pg) {
          KM.renderPageAnnotations(paper, parseInt(pg, 10));
        });
      }
    }
  }

  KM.setHighlightCitationNumber = function (paper, highlightId, newNum) {
    if (!paper || !highlightId) return;
    var num = parseInt(newNum, 10);
    if (isNaN(num) || num < 1) return;

    var targetHl = (paper.highlights || []).find(function (h) { return h.id === highlightId; });
    if (!targetHl) return;

    var targetSid = targetHl.sentenceId ? String(targetHl.sentenceId) : '';
    var targetFieldKey = targetHl.fieldKey || CATEGORY_TO_MATRIX_FIELD[targetHl.category] || '';
    var row = paper.matrixRow || (KM.state.matrixRows || []).find(function (r) { return r.paperId === paper.id; });

    if (row && row.fieldEvidence) {
      // Find which field owns this highlight if `fieldKey` wasn't explicitly tagged
      if (!targetFieldKey || !row.fieldEvidence[targetFieldKey]) {
        FIELD_ORDER.forEach(function (f) {
          var feCheck = row.fieldEvidence[f];
          if (feCheck && Array.isArray(feCheck.ids) && targetSid && feCheck.ids.indexOf(targetSid) !== -1) {
            targetFieldKey = f;
          }
        });
      }

      var fe = targetFieldKey ? row.fieldEvidence[targetFieldKey] : null;
      if (fe && Array.isArray(fe.ids) && fe.ids.length) {
        captureCustomSentenceTexts(row, targetFieldKey);
        var curIdx = targetSid ? fe.ids.indexOf(targetSid) : fe.badges.indexOf(targetHl.citationNum);
        if (curIdx !== -1) {
          var targetIdx = Math.max(0, Math.min(fe.ids.length - 1, num - 1));
          var movedSid = fe.ids.splice(curIdx, 1)[0];
          var movedBadge = fe.badges.splice(curIdx, 1)[0];
          fe.ids.splice(targetIdx, 0, movedSid);
          fe.badges.splice(targetIdx, 0, movedBadge);
          fe.status = 'checked';
        }
      }

      resequencePaperCitations(paper, row);
      paper.matrixRow = row;
      if (KM.upsertMatrixRow) KM.upsertMatrixRow(row);
      renderMatrixTable();
    } else {
      targetHl.citationNum = num;
      if (KM.renderPageAnnotations) KM.renderPageAnnotations(paper, targetHl.pageNum);
    }

    paper.isDirty = true;
    if (KM.renderTabs) KM.renderTabs();
    if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();
    KM.showToast('Moved highlight to [' + Math.min(num, (row && targetFieldKey && row.fieldEvidence[targetFieldKey] ? row.fieldEvidence[targetFieldKey].ids.length : num)) + '] & updated Matrix order.', 'success');
  };

  KM.removeHighlightFromMatrix = function (paper, hl) {
    if (!paper || !hl) return;
    var row = paper.matrixRow || (KM.state.matrixRows || []).find(function (r) { return r.paperId === paper.id; });
    var targetCite = hl.citationNum != null ? Number(hl.citationNum) : null;
    var targetSid = hl.sentenceId ? String(hl.sentenceId).toUpperCase() : '';
    var cleanQuote = String(hl.quote || '').replace(/\s+/g, ' ').trim();

    if (row && row.fieldEvidence) {
      FIELD_ORDER.forEach(function (f) {
        var fe = row.fieldEvidence[f];
        if (!fe || !Array.isArray(fe.ids)) return;
        var keepIds = [];
        var keepBadges = [];
        var changed = false;

        fe.ids.forEach(function (sid, i) {
          var b = fe.badges && fe.badges[i];
          var isMatch = (targetCite != null && b != null)
            ? (Number(b) === targetCite)
            : (targetSid && String(sid).toUpperCase() === targetSid);
          if (isMatch) {
            changed = true;
            if (String(sid).startsWith('S') && (row.sentenceStore || {})[sid]) {
              fe.candidates = [sid].concat((fe.candidates || []).filter(function (x) { return x !== sid; }));
            }
          } else {
            keepIds.push(sid);
            keepBadges.push(b);
          }
        });

        if (changed) {
          fe.ids = keepIds;
          fe.badges = keepBadges;
          if (!fe.verbatim && typeof row[f] === 'string' && cleanQuote) {
            row[f] = row[f].replace(cleanQuote, '').replace(/\s{2,}/g, ' ').trim() || 'Not reported.';
          }
        }
      });

      resequencePaperCitations(paper, row);
      paper.matrixRow = row;
      if (KM.upsertMatrixRow) KM.upsertMatrixRow(row);
    }

    updateMatrixCountBadge();
    renderMatrixTable();
    if (KM.renderTabs) KM.renderTabs();
    if (KM.renderPageAnnotations) KM.renderPageAnnotations(paper, hl.pageNum);
    if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();
    KM.showToast('Deleted highlight & updated Matrix numbering.', 'info');
  };

  // ==================== v25: MANUAL SEMANTIC HIGHLIGHT -> MATRIX SYNC ====================
  var CATEGORY_TO_MATRIX_FIELD = {
    objective: 'problemObjective',
    methodology: 'studyDesign',
    finding: 'mainResults',
    limitation: 'strengthsLimitations',
    citation: 'connectionRelevance'
  };

  KM.syncManualHighlightToMatrix = function (paper, hl) {
    if (!paper || !hl) return;
    var fieldKey = CATEGORY_TO_MATRIX_FIELD[hl.category] || 'problemObjective';
    var cleanQuote = String(hl.quote || '').replace(/\s+/g, ' ').trim();
    if (!cleanQuote) return;

    // 1. Ensure paper has a matrixRow (create a manual-ready row if Auto Matrix hasn't been run yet)
    var row = paper.matrixRow || (KM.state.matrixRows || []).find(function (r) { return r.paperId === paper.id; });
    if (!row) {
      var reg = (paper.indexedCorpus && paper.indexedCorpus.sentenceRegistry) || {};
      var meta = KM.parsePaperMeta ? KM.parsePaperMeta(paper, reg) : { authors: paper.title, title: paper.title };
      var emptyFe = {};
      FIELD_ORDER.forEach(function (f) {
        emptyFe[f] = { ids: [], badges: [], candidates: [], status: 'auto', verbatim: true };
      });
      row = {
        paperId: paper.id,
        paperName: paper.title,
        fileName: paper.fileName || (paper.title + '.pdf'),
        authors: meta.authors,
        title: meta.title,
        journal: '',
        doi: '',
        linkedCount: 0,
        unverifiedCount: 0,
        extractionMode: 'manual + verbatim',
        truncated: false,
        evidenceMap: {},
        fieldEvidence: emptyFe,
        sentenceStore: {},
        sectionsDetected: false,
        mendeleyKey: String(paper.fileName || paper.title || '').replace(/\.pdf$/i, '').split(' - ')[0].trim(),
        settingPopulation: 'Not reported.',
        problemObjective: 'Not reported.',
        theoreticalFramework: 'Not reported.',
        studyDesign: 'Not reported.',
        dataAnalysis: 'Not reported.',
        mainResults: 'Not reported.',
        conclusions: 'Not reported.',
        strengthsLimitations: 'Not reported.',
        connectionRelevance: 'Not reported.'
      };
    }

    row.evidenceMap = row.evidenceMap || {};
    row.fieldEvidence = row.fieldEvidence || {};
    row.sentenceStore = row.sentenceStore || {};
    if (!row.fieldEvidence[fieldKey]) {
      row.fieldEvidence[fieldKey] = { ids: [], badges: [], candidates: [], status: 'auto', verbatim: true };
    }

    captureCustomSentenceTexts(row, fieldKey);

    var fe = row.fieldEvidence[fieldKey];
    var badgeNum = (fe.ids ? fe.ids.length : 0) + 1;
    var manualId = 'M_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    var cKey = fieldKey + ':' + badgeNum;

    hl.citationNum = badgeNum;
    hl.citeKey = cKey;
    hl.fieldKey = fieldKey;
    hl.sentenceId = manualId;
    hl.isAutoMatrix = true;

    row.sentenceStore[manualId] = {
      pageNum: hl.pageNum,
      quote: cleanQuote,
      section: 'manual highlight',
      cites: false,
      rects: hl.rects || []
    };

    row.evidenceMap[cKey] = {
      pageNum: hl.pageNum,
      category: hl.category,
      fieldKey: fieldKey,
      citationNum: badgeNum,
      sentenceId: manualId,
      quote: cleanQuote,
      rects: hl.rects || []
    };

    var wasEdited = fe.verbatim === false;
    fe.ids.push(manualId);
    fe.badges.push(badgeNum);
    if (!wasEdited) {
      fe.verbatim = true;
      fe.status = 'checked';
    }

    resequencePaperCitations(paper, row);
    paper.matrixRow = row;
    paper.isDirty = true;

    if (KM.upsertMatrixRow) KM.upsertMatrixRow(row);
    updateMatrixCountBadge();
    renderMatrixTable();
    if (KM.renderTabs) KM.renderTabs();
    if (KM.renderPageAnnotations) KM.renderPageAnnotations(paper, hl.pageNum);
    if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();

    var catLabel = (KM.SEMANTIC_CATEGORIES[hl.category] && KM.SEMANTIC_CATEGORIES[hl.category].label) || hl.category;
    var fieldLabel = FIELD_LABELS[fieldKey] || fieldKey;
    KM.showToast('Added [' + hl.citationNum + '] (' + catLabel + ') to Matrix → ' + fieldLabel + '!', 'success');
  };

  // ==================== v28: IN-APP AUTO-UPDATER (DESKTOP & WEB) ====================
  function compareSemver(a, b) {
    var pa = String(a || '0').replace(/^v/i, '').split('.').map(function (n) { return parseInt(n, 10) || 0; });
    var pb = String(b || '0').replace(/^v/i, '').split('.').map(function (n) { return parseInt(n, 10) || 0; });
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  }

  async function fetchRemoteVersionInfo() {
    var ts = Date.now();
    var urls = [
      'https://drkangmunir.github.io/km-reader-studio/version.json?t=' + ts,
      'https://raw.githubusercontent.com/DrKangMunir/km-reader-studio/main/version.json?t=' + ts,
      'https://raw.githubusercontent.com/DrKangMunir/km-reader-studio/master/version.json?t=' + ts
    ];
    var lastStatus = 'Network error';
    for (var i = 0; i < urls.length; i++) {
      try {
        var r = await fetch(urls[i], { cache: 'no-store' });
        if (r.ok) {
          var data = await r.json();
          if (data && data.version) return data;
        }
        lastStatus = 'HTTP ' + r.status;
      } catch (e) {
        lastStatus = e.message || 'Offline';
      }
    }
    throw new Error(lastStatus);
  }

  async function checkForAppUpdates(silent) {
    var localVer = window.KM_APP_VERSION || '37.20';
    var isDesktopFile = window.location.protocol === 'file:';
    var subEl = KM.$('updateVersionSubtitle');
    var titleEl = KM.$('updateStatusTitle');
    var descEl = KM.$('updateStatusDesc');
    var cardEl = KM.$('updateStatusCard');
    var dotEl = KM.$('updateAvailableDot');
    var lblEl = KM.$('updateBtnLabel');
    var deskBox = KM.$('desktopAutoUpdateBox');
    var webBox = KM.$('webAutoUpdateBox');

    if (subEl) subEl.textContent = 'Installed Version: v' + localVer + (isDesktopFile ? ' (Desktop App)' : ' (Web App)');
    if (!silent && titleEl && descEl) {
      titleEl.textContent = 'Checking GitHub for updates...';
      descEl.textContent = 'Fetching latest version info from DrKangMunir/km-reader-studio...';
    }

    try {
      var remote = await fetchRemoteVersionInfo();
      var remoteVer = String(remote.version || localVer).replace(/^v/i, '');
      var hasNewer = compareSemver(remoteVer, localVer) > 0;

      if (hasNewer) {
        if (dotEl) dotEl.classList.remove('hidden');
        if (lblEl) lblEl.textContent = 'Update (v' + remoteVer + ')';
        if (cardEl) cardEl.className = 'p-3 rounded-xl bg-amber-500/15 border border-amber-500/45 space-y-1';
        if (titleEl) titleEl.innerHTML = '<span class="text-amber-300">New Update Available: v' + KM.escapeHtml(remoteVer) + '</span>';
        if (descEl) descEl.textContent = remote.notes || 'A newer version of KM-Reader Studio is ready to install.';
        if (isDesktopFile) {
          if (deskBox) deskBox.classList.remove('hidden');
          if (webBox) webBox.classList.add('hidden');
        } else {
          if (webBox) webBox.classList.remove('hidden');
          if (deskBox) deskBox.classList.add('hidden');
        }
        if (silent) {
          KM.showToast('Update v' + remoteVer + ' is available! Click "Update" in the top bar.', 'info');
        }
      } else {
        if (dotEl) dotEl.classList.add('hidden');
        if (lblEl) lblEl.textContent = 'Update';
        if (cardEl) cardEl.className = 'p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-1';
        if (titleEl) titleEl.innerHTML = '<span class="text-emerald-300">✓ You are on the latest version (v' + KM.escapeHtml(localVer) + ')</span>';
        if (descEl) descEl.textContent = remote.notes || 'All features and bug fixes are up to date.';
        if (isDesktopFile && deskBox) deskBox.classList.remove('hidden');
        if (!isDesktopFile && webBox) webBox.classList.add('hidden');
      }
    } catch (err) {
      if (!silent) {
        if (cardEl) cardEl.className = 'p-3 rounded-xl bg-[#121216] border border-zinc-800 space-y-1';
        if (titleEl) titleEl.textContent = 'Could not reach version.json on GitHub (' + err.message + ')';
        if (descEl) descEl.textContent = 'Make sure version.json is uploaded to your GitHub repository root, or click "Auto-Update Desktop App Now" below to pull the latest files directly.';
        if (isDesktopFile && deskBox) deskBox.classList.remove('hidden');
      }
    }
  }

  async function runDesktopAutoUpdate() {
    var btn = KM.$('runDesktopAutoUpdateBtn');
    var origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i><span>Downloading Latest App Files...</span>';
    }

    try {
      var base = 'https://raw.githubusercontent.com/DrKangMunir/km-reader-studio/main';
      var files = [
        'index.html',
        'styles.css',
        'manifest.json',
        'sw.js',
        'version.json',
        'js/security-lock.js',
        'js/installers.js',
        'js/auth-firebase.js',
        'js/pdf-engine.js',
        'js/matrix-ai.js'
      ];

      var fetched = {};
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var r = await fetch(base + '/' + f + '?t=' + Date.now(), { cache: 'no-store' });
        if (!r.ok) throw new Error('Failed to fetch ' + f + ' (HTTP ' + r.status + ')');
        fetched[f] = await r.text();
      }

      // If browser supports Directory Picker (Edge / Chrome Desktop), let user select their KM-Reader-Studio folder once and overwrite all files directly!
      if (window.showDirectoryPicker) {
        try {
          KM.showToast('Select your KM-Reader-Studio folder (AppData\Local\KM-Reader-Studio) to overwrite & update...', 'info');
          var dirHandle = await window.showDirectoryPicker({ id: 'km_app_install_dir', mode: 'readwrite' });
          var jsDirHandle = await dirHandle.getDirectoryHandle('js', { create: true });

          for (var k = 0; k < files.length; k++) {
            var relPath = files[k];
            var targetDir = relPath.indexOf('js/') === 0 ? jsDirHandle : dirHandle;
            var fileName = relPath.replace(/^js\//, '');
            var fh = await targetDir.getFileHandle(fileName, { create: true });
            var writable = await fh.createWritable();
            await writable.write(fetched[relPath]);
            await writable.close();
          }

          KM.showToast('Desktop app updated directly! Reloading new version...', 'success');
          setTimeout(function () { window.location.reload(); }, 900);
          return;
        } catch (dirErr) {
          if (dirErr && dirErr.name === 'AbortError') return;
        }
      }

      // Fallback: download a self-running 1-click updater .bat that updates %LOCALAPPDATA%\KM-Reader-Studio and relaunches automatically
      var oneClickBat = [
        '@echo off',
        'title Updating KM-Reader Studio...',
        'powershell -NoProfile -ExecutionPolicy Bypass -Command "' +
          "$dir = Join-Path $env:LOCALAPPDATA 'KM-Reader-Studio'; " +
          "$jsDir = Join-Path $dir 'js'; " +
          "if (-not (Test-Path $jsDir)) { New-Item -ItemType Directory -Path $jsDir -Force | Out-Null }; " +
          "$base = 'https://raw.githubusercontent.com/DrKangMunir/km-reader-studio/main'; " +
          "$files = @('index.html','styles.css','manifest.json','sw.js','version.json','js/security-lock.js','js/installers.js','js/auth-firebase.js','js/pdf-engine.js','js/matrix-ai.js'); " +
          "foreach ($f in $files) { Invoke-WebRequest -Uri ($base + '/' + $f + '?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -OutFile (Join-Path $dir ($f -replace '/','\\')) -UseBasicParsing }; " +
          "$uri = ([System.Uri](Join-Path $dir 'index.html')).AbsoluteUri; " +
          "$b = @(\"$env:ProgramFiles(x86)\\Microsoft\\Edge\\Application\\msedge.exe\",\"$env:ProgramFiles\\Microsoft\\Edge\\Application\\msedge.exe\",\"$env:ProgramFiles\\Google\\Chrome\\Application\\chrome.exe\") | Where-Object { Test-Path $_ } | Select-Object -First 1; " +
          "if ($b) { Start-Process -FilePath $b -ArgumentList ('--app=' + $uri) } else { Start-Process -FilePath (Join-Path $dir 'index.html') }" +
        '"',
        'exit /b 0'
      ].join('\r\n');

      KM.downloadBlobFile('Update-KM-Reader-Studio.bat', oneClickBat, 'application/bat');
      KM.showToast('Downloaded Update-KM-Reader-Studio.bat — double-click it to finish updating & relaunch!', 'success');
    } catch (err) {
      KM.showToast('Auto-update error: ' + err.message, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  }

  // ==================== v37: THESIS CITATION AUDIT MODE (Rule 6) ====================
  KM.runCitationAudit = async function (thesisSentence, targetPaperId) {
    var claim = String(thesisSentence || '').trim();
    if (!claim) {
      KM.showToast('Enter a sentence from your thesis to audit.', 'error');
      return null;
    }
    var paper = targetPaperId
      ? (KM.state.papers || []).find(function (p) { return p.id === targetPaperId; })
      : KM.getActivePaper();
    var mRow = targetPaperId
      ? (KM.state.matrixRows || []).find(function (r) { return r.paperId === targetPaperId; })
      : (paper && paper.matrixRow);

    if (!paper && !mRow) {
      KM.showToast('Open or extract the cited paper first.', 'error');
      return null;
    }

    var corpus = paper ? (paper.indexedCorpus || await KM.buildIndexedCorpusFromPdf(paper)) : null;
    var reg = (corpus && corpus.sentenceRegistry) || {};
    var rawPages = (corpus && corpus.rawPages) || {};

    if (!KM.state.apiKey) {
      // Offline keyword + number verification against rawPages
      var claimNums = (claim.match(/\d+(?:\.\d+)?/g) || []);
      var kws = claim.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4; });
      var bestPg = 1;
      var bestQuote = '';
      var bestHits = 0;
      Object.keys(reg).forEach(function (sid) {
        var e = reg[sid];
        var low = e.text.toLowerCase();
        var hits = kws.filter(function (w) { return low.indexOf(w) !== -1; }).length;
        if (hits > bestHits) { bestHits = hits; bestPg = e.pageNum; bestQuote = e.text; }
      });
      var numsOk = claimNums.every(function (n) { return bestQuote.indexOf(n) !== -1; });
      return {
        real: bestHits >= 2 ? 'Yes (matched in PDF)' : 'Unconfirmed',
        supports: bestHits >= 3 ? 'Partially / Check quote' : 'Weak match (add Gemini key for full semantic audit)',
        figuresCorrect: claimNums.length ? (numsOk ? 'Yes' : 'Mismatch — verify numbers') : 'N/A (no numbers)',
        page: 'p. ' + bestPg + ((corpus && corpus.pageOffsetInfo && corpus.pageOffsetInfo.hasOffset) ? (' (' + corpus.pageOffsetInfo.label + ')') : ''),
        note: bestQuote ? ('Closest PDF sentence: "' + bestQuote + '"') : 'No matching passage found in PDF.'
      };
    }

    var auditSchema = {
      type: 'OBJECT',
      properties: {
        real: { type: 'STRING' },
        supports: { type: 'STRING' },
        figures_correct: { type: 'STRING' },
        page_num: { type: 'INTEGER' },
        proving_quote: { type: 'STRING' },
        note: { type: 'STRING' }
      },
      required: ['real', 'supports', 'figures_correct', 'page_num', 'proving_quote', 'note']
    };

    var transcriptSlice = corpus
      ? getBalancedTranscript(corpus.indexedTranscript)
      : JSON.stringify(mRow || {});

    var auditPrompt = [
      'You are performing a strict Thesis Citation Audit (Chapter 3 / Literature Review verification).',
      'Compare the user\'s THESIS SENTENCE against the cited source paper below.',
      'Return a JSON object with:',
      '- "real": "Yes" if the claim/concept actually exists in the paper, or "No (Hallucinated / Not in source)" if absent.',
      '- "supports": "Yes", "Partially (Overstated / Nuance missing)", or "No (Contradicts source)".',
      '- "figures_correct": "Yes", "No (Wrong number/statistic)", or "N/A (No figures in thesis sentence)".',
      '- "page_num": Exact integer PDF page number where the proving quote appears.',
      '- "proving_quote": Exact verbatim quote (<= 30 words) copied character-for-character from that page proving your verdict.',
      '- "note": Concise explanation of any discrepancy (e.g., page offset, sample size, p-value, or misattribution).',
      'THESIS SENTENCE TO AUDIT: "' + claim + '"',
      'SOURCE PAPER TRANSCRIPT:\n' + transcriptSlice
    ].join('\n');

    var rawReply = await callGeminiAPI(auditPrompt, auditSchema);
    var cleaned = rawReply.replace(/```json/gi, '').replace(/```/g, '').trim();
    var sIdx = cleaned.indexOf('{');
    var eIdx = cleaned.lastIndexOf('}');
    var parsed = JSON.parse(cleaned.slice(sIdx, eIdx + 1));

    // Programmatic verification of the proving quote on the stated page!
    var verifiedPg = parsed.page_num || 1;
    var quoteVerifiedTag = '';
    if (corpus && corpus.rawPages && parsed.proving_quote) {
      var cleanQ = String(parsed.proving_quote).replace(/\s+/g, ' ').trim();
      var pTxt = String(corpus.rawPages[verifiedPg] || '').replace(/\s+/g, ' ');
      if (cleanQ && pTxt.indexOf(cleanQ) !== -1) {
        quoteVerifiedTag = ' [✓ Quote verified on p. ' + verifiedPg + ']';
      } else {
        var foundOther = Object.keys(corpus.rawPages).find(function (pg) {
          return String(corpus.rawPages[pg] || '').replace(/\s+/g, ' ').indexOf(cleanQ) !== -1;
        });
        if (foundOther) {
          quoteVerifiedTag = ' [⚠ Page auto-corrected: p. ' + verifiedPg + ' -> p. ' + foundOther + ']';
          verifiedPg = parseInt(foundOther, 10);
        } else {
          quoteVerifiedTag = ' [⚠ Quote wording not matched verbatim on p. ' + verifiedPg + ']';
        }
      }
    }

    return {
      real: parsed.real || 'Unknown',
      supports: parsed.supports || 'Unknown',
      figuresCorrect: parsed.figures_correct || 'N/A',
      page: 'p. ' + verifiedPg + ((corpus && corpus.pageOffsetInfo && corpus.pageOffsetInfo.hasOffset) ? (' (' + corpus.pageOffsetInfo.label + ')') : ''),
      note: (parsed.note || '') + quoteVerifiedTag + (parsed.proving_quote ? (' — Quote: "' + parsed.proving_quote + '"') : '')
    };
  };

  // ==================== v37: COMPARE AGAINST EVIDENCE_TABLE.CSV (Rule 7) ====================
  KM.compareWithEvidenceCsvText = function (csvText) {
    var rows = KM.state.matrixRows || [];
    if (!rows.length) return ['No extracted matrix rows available to compare.'];
    var lines = String(csvText || '').split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return ['Evidence CSV file is empty.'];
    var diffs = [];
    var csvBody = lines.slice(1).join('\n');
    rows.forEach(function (r) {
      var key = r.mendeleyKey || String(r.authors || '').split(/[,\s(]+/)[0];
      var nums = (String(r.mainResults || '') + ' ' + String(r.settingPopulation || '')).match(/\b\d+(?:\.\d+)?%?\b/g) || [];
      var uniqueNums = nums.filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 12);
      var missingInCsv = uniqueNums.filter(function (n) { return csvBody.indexOf(n) === -1; });
      if (missingInCsv.length) {
        diffs.push(key + ': Matrix numbers not found in evidence_table.csv -> ' + missingInCsv.join(', '));
      } else {
        diffs.push(key + ': All checked numbers match evidence_table.csv ✓');
      }
    });
    return diffs;
  };

  KM.updateApiStatusUi = updateApiStatusUi;
  KM.buildDeterministicMatrixFromCorpus = buildDeterministicMatrixFromCorpus;
  KM.callGeminiAPI = callGeminiAPI;
  KM.runAutoMatrixForPaper = runAutoMatrixForPaper;
  KM.runCrossPaperSynthesis = runCrossPaperSynthesis;
  KM.updateMatrixCountBadge = updateMatrixCountBadge;
  KM.formatMatrixCell = formatMatrixCell;
  KM.renderMatrixTable = renderMatrixTable;
  KM.openMatrixModal = openMatrixModal;
  KM.closeMatrixModal = closeMatrixModal;
  KM.formatMarkdownWithBadges = formatMarkdownWithBadges;
  KM.appendChatMessage = appendChatMessage;
  KM.handleSendChat = handleSendChat;
  KM.openApiSettingsModal = openApiSettingsModal;
  KM.closeApiSettingsModal = closeApiSettingsModal;
  KM.toggleAiSidebar = toggleAiSidebar;
  KM.updateFloatingRailPosition = updateFloatingRailPosition;

  window.runAutoMatrixForPaper = function () {
    return runAutoMatrixForPaper(KM.getActivePaper(), false);
  };
  window.openMatrixModal = openMatrixModal;
  window.closeMatrixModal = closeMatrixModal;
  window.openApiSettingsModal = openApiSettingsModal;
  window.closeApiSettingsModal = closeApiSettingsModal;
  window.toggleAiSidebar = toggleAiSidebar;

  document.addEventListener('DOMContentLoaded', function () {
    updateApiStatusUi();
    updateMatrixCountBadge();

    // Initialize saved AI sidebar width & default visibility (open on desktop >= 640px, closed drawer on small mobile)
    if (window.innerWidth < 640) {
      toggleAiSidebar(false);
    } else {
      var initW = parseInt(localStorage.getItem('km_ai_sidebar_width') || '380', 10);
      applyAiSidebarWidth(initW || 380);
    }

    // Wire up draggable split-pane resizer (#aiSidebarResizer)
    var resizerEl = KM.$('aiSidebarResizer');
    if (resizerEl) {
      var isDraggingSplit = false;
      var onPointerMove = function (clientX) {
        if (!isDraggingSplit) return;
        var newAiWidth = window.innerWidth - clientX;
        applyAiSidebarWidth(newAiWidth);

      };

      resizerEl.addEventListener('mousedown', function (e) {
        e.preventDefault();
        isDraggingSplit = true;
        resizerEl.classList.add('is-dragging');
        document.body.classList.add('is-resizing-split');
      });

      document.addEventListener('mousemove', function (e) {
        if (isDraggingSplit) onPointerMove(e.clientX);
      });

      document.addEventListener('mouseup', function () {
        if (!isDraggingSplit) return;
        isDraggingSplit = false;
        resizerEl.classList.remove('is-dragging');
        document.body.classList.remove('is-resizing-split');
      });

      resizerEl.addEventListener('touchstart', function (e) {
        isDraggingSplit = true;
        resizerEl.classList.add('is-dragging');
        document.body.classList.add('is-resizing-split');
      }, { passive: true });

      document.addEventListener('touchmove', function (e) {
        if (isDraggingSplit && e.touches && e.touches[0]) {
          onPointerMove(e.touches[0].clientX);
        }
      }, { passive: true });

      document.addEventListener('touchend', function () {
        if (!isDraggingSplit) return;
        isDraggingSplit = false;
        resizerEl.classList.remove('is-dragging');
        document.body.classList.remove('is-resizing-split');
      });
    }

    window.addEventListener('resize', function () {
      var sb = KM.$('aiSidebar');
      if (sb && !sb.classList.contains('hidden') && sb.style.display !== 'none') {
        if (window.innerWidth >= 640) {
          var curW = parseInt(sb.style.width, 10) || 380;
          applyAiSidebarWidth(curW);
        } else {
          sb.style.width = '100%';
          updateFloatingRailPosition();
        }
      }
    });

    KM.on('clearChatBtn', 'click', function () {
      var box = KM.$('chatMessages');
      if (box) box.innerHTML = '';
    });

    document.querySelectorAll('.quick-prompt-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleSendChat(btn.dataset.quickPrompt);
      });
    });

    document.querySelectorAll('.sel-cat-highlight-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        KM.applyHighlightFromSelection(btn.dataset.selCat);
      });
    });

    KM.on('dismissSelectionBannerBtn', 'click', function () {
      KM.state.pendingSelection = null;
      var b = KM.$('selectionContextBanner');
      if (b) b.classList.add('hidden');
    });

    KM.on('sendChatBtn', 'click', function () { handleSendChat(); });
    KM.on('chatInput', 'keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendChat();
      }
    });

    // Matrix Modal Actions
    KM.on('autoExtractAllMatrixBtn', 'click', async function () {
      if (!KM.state.papers.length) {
        KM.showToast('Open at least one PDF first.', 'error');
        return;
      }
      KM.showToast('Extracting Literature Matrix for all ' + KM.state.papers.length + ' open paper(s)...', 'info');
      for (var i = 0; i < KM.state.papers.length; i++) {
        if (i > 0) await new Promise(function (resolve) { setTimeout(resolve, 1200); });
        await runAutoMatrixForPaper(KM.state.papers[i], true);
      }
      var active = KM.getActivePaper();
      if (active) {
        for (var p = 1; p <= active.numPages; p++) {
          KM.renderPageAnnotations(active, p);
        }
      }
      renderMatrixTable();
      KM.showToast('Completed batch extraction for ' + KM.state.papers.length + ' paper(s)!', 'success');
    });

    KM.on('matrixSearchInput', 'input', function (e) {
      KM.state.matrixSearchQuery = e.target.value;
      renderMatrixTable();
    });
    KM.on('matrixSearchInput', 'keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        jumpToMatrixMatch(KM.state.matrixMatchIndex + (e.shiftKey ? -1 : 1));
      } else if (e.key === 'Escape') {
        KM.state.matrixSearchQuery = '';
        e.target.value = '';
        renderMatrixTable();
      }
    });
    KM.on('clearMatrixSearchBtn', 'click', function () {
      KM.state.matrixSearchQuery = '';
      var inp = KM.$('matrixSearchInput');
      if (inp) { inp.value = ''; inp.focus(); }
      renderMatrixTable();
    });
    KM.on('matrixSearchNextBtn', 'click', function () {
      jumpToMatrixMatch(KM.state.matrixMatchIndex + 1);
    });
    KM.on('matrixSearchPrevBtn', 'click', function () {
      jumpToMatrixMatch(KM.state.matrixMatchIndex - 1);
    });
    KM.on('matrixFilterOnlyMatches', 'change', function (e) {
      KM.state.matrixFilterOnly = Boolean(e.target.checked);
      renderMatrixTable();
    });
    KM.on('matrixStudyJumpSelect', 'change', function (e) {
      var targetId = e.target.value;
      if (!targetId) return;
      var container = KM.$('matrixTableContainer');
      if (!container) return;
      var tr = container.querySelector('tr[data-matrix-row-id="' + CSS.escape(targetId) + '"]');
      if (tr) {
        tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        tr.classList.add('km-matrix-row-flash');
        setTimeout(function () { tr.classList.remove('km-matrix-row-flash'); }, 1500);
      }
    });

    KM.on('synthesizeCrossPaperBtn', 'click', runCrossPaperSynthesis);
    KM.on('closeSynthesisPanelBtn', 'click', function () {
      var panel = KM.$('crossPaperSynthesisModal');
      if (panel) {
        panel.classList.add('hidden');
        panel.style.display = '';
      }
    });
    KM.on('copySynthesisBtn', 'click', async function () {
      var el = KM.$('crossPaperSynthesisContent');
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.innerText);
        KM.showToast('Copied synthesis draft to clipboard.', 'success');
      } catch (e) {
        KM.showToast('Select text and press Ctrl+C / Cmd+C to copy.', 'info');
      }
    });

    KM.on('exportMatrixJsonBtn', 'click', async function () {
      if (KM.requireAuth && !KM.getAuthUser()) {
        return KM.requireAuth('save your Matrix backup (.json)', function () { var b = KM.$('exportMatrixJsonBtn'); if (b) b.click(); });
      }
      var rows = KM.state.matrixRows || [];
      if (!rows.length) {
        KM.showToast('No matrix rows to save.', 'error');
        return;
      }
      var bundle = {
        app: 'KM-Reader-Studio',
        version: '6.0',
        exportedAt: new Date().toISOString(),
        note: 'fieldEvidence[field].status: auto = chosen by the app, checked = confirmed by the reader, edited = typed by hand (not an exact quote). sentenceStore holds the exact PDF text and page of every sentence used or offered.',
        rows: rows.map(function (r) {
          return Object.assign({ mendeleyKey: r.mendeleyKey || String(r.fileName || '').replace(/\.pdf$/i, '').split(' - ')[0].trim() }, r);
        })
      };
      var res = await KM.downloadBlobFile('KM-Reader-Matrix-Archive.json', JSON.stringify(bundle, null, 2), 'application/json;charset=utf-8');
      if (res && res.saved) {
        KM.showToast('Saved "' + (res.name || 'KM-Reader-Matrix-Archive.json') + '" (' + rows.length + ' studies)!', 'success');
      }
    });

    async function processImportedMatrixFile(file) {
      if (!file) return;
      try {
        var text = await file.text();
        var importedRows = [];
        if (file.name.toLowerCase().endsWith('.json')) {
          var data = JSON.parse(text);
          importedRows = Array.isArray(data) ? data : (Array.isArray(data.rows) ? data.rows : []);
        } else {
          var parseCsv = function (str) {
            var out = [], row = [], val = '', inQ = false;
            for (var i = 0; i < str.length; i++) {
              var c = str[i], n = str[i + 1];
              if (inQ) {
                if (c === '"' && n === '"') { val += '"'; i++; }
                else if (c === '"') { inQ = false; }
                else { val += c; }
              } else {
                if (c === '"') { inQ = true; }
                else if (c === ',') { row.push(val); val = ''; }
                else if (c === '\r' && n === '\n') { row.push(val); out.push(row); row = []; val = ''; i++; }
                else if (c === '\n') { row.push(val); out.push(row); row = []; val = ''; }
                else { val += c; }
              }
            }
            if (val.length || row.length) { row.push(val); out.push(row); }
            return out;
          };
          var grid = parseCsv(text);
          var hasKeyCol = grid[0] && String(grid[0][0] || '').trim().toLowerCase() === 'key';
          var off = hasKeyCol ? 2 : 0;
          for (var rIdx = 1; rIdx < grid.length; rIdx++) {
            var cols = grid[rIdx];
            if (!cols || cols.length < (2 + off) || !cols.join('').trim()) continue;
            importedRows.push({
              paperId: 'imported_' + Date.now() + '_' + rIdx,
              mendeleyKey: hasKeyCol ? (cols[0] || '') : '',
              paperName: cols[1 + off] || 'Imported Study',
              authors: cols[0 + off] || '',
              title: cols[1 + off] || '',
              journal: cols[2 + off] || '',
              doi: cols[3 + off] || '',
              linkedCount: 0,
              settingPopulation: cols[4 + off] || '',
              problemObjective: cols[5 + off] || '',
              theoreticalFramework: cols[6 + off] || '',
              studyDesign: cols[7 + off] || '',
              dataAnalysis: cols[8 + off] || '',
              mainResults: cols[9 + off] || '',
              conclusions: cols[10 + off] || '',
              strengthsLimitations: cols[11 + off] || '',
              connectionRelevance: cols[12 + off] || ''
            });
          }
        }

        if (!importedRows.length) {
          KM.showToast('No valid matrix rows found in file.', 'error');
        } else {
          importedRows.forEach(function (ir) {
            if (KM.upsertMatrixRow) KM.upsertMatrixRow(ir);
          });
          updateMatrixCountBadge();
          renderMatrixTable();
          KM.showToast('Merged ' + importedRows.length + ' study row(s) into Matrix!', 'success');
        }
      } catch (err) {
        KM.showToast('Import failed: ' + err.message, 'error');
      }
    }

    KM.on('importMergeMatrixBtn', 'click', async function () {
      if (window.showOpenFilePicker) {
        try {
          var handles = await window.showOpenFilePicker({
            id: 'km_matrix_downloads',
            startIn: 'downloads',
            multiple: true,
            types: [{
              description: 'Saved Matrix Files (JSON or CSV)',
              accept: {
                'application/json': ['.json'],
                'text/csv': ['.csv']
              }
            }]
          });
          for (var i = 0; i < handles.length; i++) {
            var file = await handles[i].getFile();
            await processImportedMatrixFile(file);
          }
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      var inp = KM.$('matrixImportInput');
      if (inp) inp.click();
    });

    KM.on('matrixImportInput', 'change', async function (e) {
      var file = e.target && e.target.files && e.target.files[0];
      await processImportedMatrixFile(file);
      e.target.value = '';
    });

    KM.on('clearAllMatrixRowsBtn', 'click', function () {
      if (!(KM.state.matrixRows || []).length) {
        KM.showToast('Matrix is already empty.', 'info');
        return;
      }
      if (!window.confirm('Clear all ' + KM.state.matrixRows.length + ' study row(s) from the Literature Matrix?')) {
        return;
      }
      KM.state.matrixRows = [];
      (KM.state.papers || []).forEach(function (p) { p.matrixRow = null; });
      if (KM.saveMatrixRowsToStorage) KM.saveMatrixRowsToStorage();
      if (KM.saveWorkspaceToDb) KM.saveWorkspaceToDb();
      updateMatrixCountBadge();
      renderMatrixTable();
      var synthPanel = KM.$('crossPaperSynthesisModal');
      if (synthPanel) {
        synthPanel.classList.add('hidden');
        synthPanel.style.display = '';
      }
      KM.showToast('Cleared all rows from Literature Matrix.', 'success');
    });

    KM.on('exportMatrixCsvBtn', 'click', async function () {
      if (KM.requireAuth && !KM.getAuthUser()) {
        return KM.requireAuth('export your Matrix to CSV', function () { var b = KM.$('exportMatrixCsvBtn'); if (b) b.click(); });
      }
      var rows = KM.state.matrixRows || [];
      if (!rows.length) {
        KM.showToast('No matrix rows to export.', 'error');
        return;
      }
      var lines = ['"Key","Cells checked","Author(s) & Year","Title","Journal","DOI","Setting / Population","Research Problem & Question","Theoretical Framework","Study Design","Data Collection & Analysis","Main Results","Authors Conclusions","Strengths & Limitations","Connection & Relevance"'];
      rows.forEach(function (r) {
        var rs = r.fieldEvidence ? reviewSummary(r) : null;
        var vals = [
          r.mendeleyKey || String(r.fileName || '').replace(/\.pdf$/i, '').split(' - ')[0].trim(),
          rs ? rs.checked + '/' + rs.total : '',
          r.authors, r.title, r.journal, r.doi, r.settingPopulation,
          r.problemObjective, r.theoreticalFramework, r.studyDesign, r.dataAnalysis,
          r.mainResults, r.conclusions, r.strengthsLimitations, r.connectionRelevance
        ].map(function (v) {
          return '"' + String(v || '').replace(/"/g, '""') + '"';
        });
        lines.push(vals.join(','));
      });
      var csvBom = '\uFEFF' + lines.join('\r\n');
      var res = await KM.downloadBlobFile('KM-Reader-Literature-Matrix.csv', csvBom, 'text/csv;charset=utf-8');
      if (res && res.saved) {
        KM.showToast('Saved "' + (res.name || 'KM-Reader-Literature-Matrix.csv') + '"!', 'success');
      }
    });

    KM.on('exportMatrixBibBtn', 'click', async function () {
      if (KM.requireAuth && !KM.getAuthUser()) {
        return KM.requireAuth('export BibTeX references', function () { var b = KM.$('exportMatrixBibBtn'); if (b) b.click(); });
      }
      var rows = KM.state.matrixRows || [];
      if (!rows.length) {
        KM.showToast('No matrix rows to export.', 'error');
        return;
      }
      var entries = rows.map(function (r, idx) {
        var rawAuth = String(r.authors || 'Unknown').replace(/\(\d{4}\)/g, '').replace(/et al\.?/gi, '').trim();
        var yearMatch = String(r.authors || '').match(/(19|20)\d{2}/);
        var year = yearMatch ? yearMatch[0] : '2026';
        var keyAuthor = rawAuth.split(/[\s,]+/)[0].replace(/[^a-zA-Z]/g, '').toLowerCase() || 'study';
        var citeKey = keyAuthor + year + '_' + (idx + 1);

        var fields = [
          '  author = {' + String(r.authors || 'Unknown Author').replace(/\(\d{4}\)/g, '').trim() + '}',
          '  title = {{' + String(r.title || 'Untitled Study').trim() + '}}',
          '  year = {' + year + '}'
        ];
        if (r.journal) fields.push('  journal = {' + String(r.journal).trim() + '}');
        if (r.doi) fields.push('  doi = {' + String(r.doi).trim() + '}');

        return '@article{' + citeKey + ',\n' + fields.join(',\n') + '\n}';
      });

      var res = await KM.downloadBlobFile('KM-Reader-References.bib', entries.join('\n\n'), 'application/x-bibtex;charset=utf-8');
      if (res && res.saved) {
        KM.showToast('Saved "' + (res.name || 'KM-Reader-References.bib') + '" (' + rows.length + ' citations)!', 'success');
      }
    });

    KM.on('exportMatrixPdfBtn', 'click', async function () {
      if (KM.requireAuth && !KM.getAuthUser()) {
        return KM.requireAuth('export your Matrix to PDF', function () { var b = KM.$('exportMatrixPdfBtn'); if (b) b.click(); });
      }
      var rows = KM.state.matrixRows || [];
      if (!rows.length) {
        KM.showToast('No matrix rows to export.', 'error');
        return;
      }
      if (!window.PDFLib) {
        KM.showToast('PDF engine is still loading, please retry.', 'error');
        return;
      }

      var btn = KM.$('exportMatrixPdfBtn');
      var origHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i><span>PDF...</span>';
      }

      try {
        var pdfDoc = await window.PDFLib.PDFDocument.create();
        var fontRegular = await pdfDoc.embedFont(window.PDFLib.StandardFonts.Helvetica);
        var fontBold = await pdfDoc.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
        var rgb = window.PDFLib.rgb;

        // A4 Landscape dimensions in points (842 x 595)
        var PAGE_W = 842;
        var PAGE_H = 595;
        var MARGIN_X = 24;
        var MARGIN_TOP = 28;
        var MARGIN_BOTTOM = 28;

        var colDefs = [
          { title: '1. Citation & Context', width: 158, accent: rgb(0.26, 0.22, 0.79) },
          { title: '2. Purpose & Framework', width: 158, accent: rgb(0.71, 0.43, 0.04) },
          { title: '3. Methodology', width: 152, accent: rgb(0.01, 0.41, 0.63) },
          { title: '4. Key Findings & Conclusions', width: 168, accent: rgb(0.02, 0.47, 0.34) },
          { title: '5. Evaluation & Relevance', width: 158, accent: rgb(0.74, 0.07, 0.24) }
        ];

        function sanitizeWinAnsi(str) {
          return String(str || '')
            .replace(/\[\d+\]/g, '')
            .replace(/[–—]/g, '-')
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"')
            .replace(/≤/g, '<=')
            .replace(/≥/g, '>=')
            .replace(/[^\x20-\x7E]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        }

        function wrapTextLines(text, font, fontSize, maxWidth) {
          var clean = sanitizeWinAnsi(text);
          if (!clean) return [];
          var words = clean.split(' ');
          var lines = [];
          var current = '';
          for (var i = 0; i < words.length; i++) {
            var w = words[i];
            var candidate = current ? (current + ' ' + w) : w;
            if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
              current = candidate;
            } else {
              if (current) lines.push(current);
              if (font.widthOfTextAtSize(w, fontSize) > maxWidth) {
                var chunk = '';
                for (var c = 0; c < w.length; c++) {
                  if (font.widthOfTextAtSize(chunk + w[c], fontSize) <= maxWidth) {
                    chunk += w[c];
                  } else {
                    if (chunk) lines.push(chunk);
                    chunk = w[c];
                  }
                }
                current = chunk;
              } else {
                current = w;
              }
            }
          }
          if (current) lines.push(current);
          return lines;
        }

        var FONT_SIZE = 7.4;
        var LABEL_SIZE = 6.6;
        var LINE_H = 9.4;
        var PAD_X = 5;
        var PAD_Y = 6;
        var HEADER_H = 22;

        function buildCellBlocks(r, colIdx, innerW) {
          var blocks = [];
          function addSec(label, body, isBoldBody) {
            var bTxt = sanitizeWinAnsi(body);
            if (!bTxt) return;
            if (label) {
              blocks.push({ type: 'label', text: label.toUpperCase() });
            }
            var fnt = isBoldBody ? fontBold : fontRegular;
            var wrapped = wrapTextLines(bTxt, fnt, FONT_SIZE, innerW);
            wrapped.forEach(function (ln) {
              blocks.push({ type: isBoldBody ? 'bold' : 'text', text: ln });
            });
            blocks.push({ type: 'gap' });
          }

          if (colIdx === 0) {
            addSec('Authors & Year', r.authors || 'Unknown Author', true);
            addSec('Study Title', r.title || '', false);
            if (r.journal) addSec('Journal', r.journal, false);
            if (r.doi) addSec('DOI', r.doi, false);
            addSec('Setting / Population', r.settingPopulation || '', false);
          } else if (colIdx === 1) {
            addSec('Research Problem & Question', r.problemObjective || '', false);
            addSec('Theoretical Framework', r.theoreticalFramework || '', false);
          } else if (colIdx === 2) {
            addSec('Study Design', r.studyDesign || '', false);
            addSec('Data Collection & Analysis', r.dataAnalysis || '', false);
          } else if (colIdx === 3) {
            addSec('Main Results', r.mainResults || '', false);
            addSec("Authors' Conclusions", r.conclusions || '', false);
          } else if (colIdx === 4) {
            addSec('Strengths & Limitations', r.strengthsLimitations || '', false);
            addSec('Connection & Relevance', r.connectionRelevance || '', false);
            if (Array.isArray(r.internalInconsistencies) && r.internalInconsistencies.length) {
              addSec('Internal Inconsistencies Flagged', r.internalInconsistencies.map(function (inc) { return '- ' + inc; }).join(' '), false);
            }
            if (r.modelAppraisal) {
              addSec('Appraisal (Model, Not the Authors)', r.modelAppraisal, false);
            }
            if (Array.isArray(r.forWriting) && r.forWriting.length) {
              addSec('For Writing (Thesis Mapping)', r.forWriting.map(function (fw) { return '- ' + fw; }).join(' '), false);
            }
          }
          if (blocks.length && blocks[blocks.length - 1].type === 'gap') blocks.pop();
          return blocks;
        }

        function measureBlocksHeight(blocks) {
          var h = PAD_Y * 2;
          for (var i = 0; i < blocks.length; i++) {
            var b = blocks[i];
            if (b.type === 'gap') h += 3.5;
            else if (b.type === 'label') h += 8.5;
            else h += LINE_H;
          }
          return Math.max(36, h);
        }

        function drawPageBannerAndHeader(page, isFirstPage) {
          var yCursor = PAGE_H - MARGIN_TOP;
          if (isFirstPage) {
            page.drawText('Literature Review Synthesis Matrix', {
              x: MARGIN_X,
              y: yCursor - 11,
              size: 13,
              font: fontBold,
              color: rgb(0.11, 0.12, 0.17)
            });
            var metaStr = 'Generated by KM-Reader Studio  |  Total Studies: ' + rows.length + '  |  ' + new Date().toLocaleDateString();
            page.drawText(metaStr, {
              x: MARGIN_X,
              y: yCursor - 22,
              size: 7.5,
              font: fontRegular,
              color: rgb(0.42, 0.44, 0.50)
            });
            yCursor -= 30;
          }

          var xCursor = MARGIN_X;
          for (var c = 0; c < colDefs.length; c++) {
            var col = colDefs[c];
            page.drawRectangle({
              x: xCursor,
              y: yCursor - HEADER_H,
              width: col.width,
              height: HEADER_H,
              color: col.accent
            });
            page.drawText(col.title, {
              x: xCursor + PAD_X,
              y: yCursor - 14.5,
              size: 8,
              font: fontBold,
              color: rgb(1, 1, 1)
            });
            xCursor += col.width;
          }
          return yCursor - HEADER_H;
        }

        var page = pdfDoc.addPage([PAGE_W, PAGE_H]);
        var cursorY = drawPageBannerAndHeader(page, true);

        for (var rIdx = 0; rIdx < rows.length; rIdx++) {
          var r = rows[rIdx];
          var cellBlocksList = [];
          var rowH = 36;

          for (var c = 0; c < colDefs.length; c++) {
            var blks = buildCellBlocks(r, c, colDefs[c].width - PAD_X * 2);
            cellBlocksList.push(blks);
            var h = measureBlocksHeight(blks);
            if (h > rowH) rowH = h;
          }

          // If a detailed study row is taller than standard A4 Landscape, expand that page's height dynamically so zero lines are clipped or overlapped
          var minNeededPageH = rowH + MARGIN_TOP + HEADER_H + MARGIN_BOTTOM + 36;
          if (minNeededPageH > PAGE_H) {
            if (rIdx === 0) {
              pdfDoc.removePage(0);
              page = pdfDoc.addPage([PAGE_W, minNeededPageH]);
              var origPageH = PAGE_H;
              PAGE_H = minNeededPageH;
              cursorY = drawPageBannerAndHeader(page, true);
              PAGE_H = origPageH;
            } else {
              page = pdfDoc.addPage([PAGE_W, minNeededPageH]);
              var origPageH2 = PAGE_H;
              PAGE_H = minNeededPageH;
              cursorY = drawPageBannerAndHeader(page, false);
              PAGE_H = origPageH2;
            }
          } else if (cursorY - rowH < MARGIN_BOTTOM) {
            page = pdfDoc.addPage([PAGE_W, PAGE_H]);
            cursorY = drawPageBannerAndHeader(page, false);
          }

          var rowBottomY = cursorY - rowH;
          var isAlt = rIdx % 2 === 1;
          var xPos = MARGIN_X;

          for (var c = 0; c < colDefs.length; c++) {
            var colW = colDefs[c].width;
            page.drawRectangle({
              x: xPos,
              y: rowBottomY,
              width: colW,
              height: rowH,
              color: isAlt ? rgb(0.975, 0.98, 0.99) : rgb(1, 1, 1),
              borderColor: rgb(0.82, 0.84, 0.88),
              borderWidth: 0.6
            });

            var textY = cursorY - PAD_Y - 6.5;
            var blks = cellBlocksList[c];
            for (var bIdx = 0; bIdx < blks.length; bIdx++) {
              var blk = blks[bIdx];
              if (textY < rowBottomY + 4) break;
              if (blk.type === 'gap') {
                textY -= 3.5;
              } else if (blk.type === 'label') {
                page.drawText(blk.text, {
                  x: xPos + PAD_X,
                  y: textY,
                  size: LABEL_SIZE,
                  font: fontBold,
                  color: colDefs[c].accent
                });
                textY -= 8.5;
              } else {
                page.drawText(blk.text, {
                  x: xPos + PAD_X,
                  y: textY,
                  size: FONT_SIZE,
                  font: blk.type === 'bold' ? fontBold : fontRegular,
                  color: rgb(0.11, 0.12, 0.15)
                });
                textY -= LINE_H;
              }
            }
            xPos += colW;
          }

          cursorY = rowBottomY;
        }

        var allPages = pdfDoc.getPages();
        for (var pIdx = 0; pIdx < allPages.length; pIdx++) {
          allPages[pIdx].drawText('Page ' + (pIdx + 1) + ' of ' + allPages.length, {
            x: PAGE_W - MARGIN_X - 55,
            y: 12,
            size: 7.5,
            font: fontRegular,
            color: rgb(0.45, 0.47, 0.52)
          });
        }

        var pdfBytes = await pdfDoc.save();
        var res = await KM.downloadBlobFile('KM-Reader-Literature-Matrix.pdf', new Blob([pdfBytes], { type: 'application/pdf' }));
        if (res && res.saved) {
          KM.showToast('Saved "' + (res.name || 'KM-Reader-Literature-Matrix.pdf') + '" (' + rows.length + ' studies)!', 'success');
        }
      } catch (err) {
        console.error('PDF Matrix export error:', err);
        KM.showToast('PDF export error: ' + err.message, 'error');
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }
      }
    });

    // API Settings Modal Handlers
    KM.on('pasteApiKeyBtn', 'click', async function () {
      var inp = KM.$('geminiApiKeyInput');
      if (!inp) return;
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          var txt = await navigator.clipboard.readText();
          if (txt) {
            inp.value = txt.trim();
            KM.showToast('Pasted API key from clipboard.', 'success');
            return;
          }
        }
      } catch (e) {}
      inp.focus();
      KM.showToast('Press Ctrl+V / Cmd+V to paste your API key.', 'info');
    });

    KM.on('testApiConnBtn', 'click', async function () {
      var keyInp = KM.$('geminiApiKeyInput');
      var modSel = KM.$('geminiModelSelect');
      var box = KM.$('apiTestStatusBox');
      var tempKey = keyInp ? keyInp.value.trim() : '';
      var tempModel = modSel ? modSel.value : 'gemini-3.5-flash-lite';
      if (!tempKey) {
        if (box) {
          box.className = 'p-2.5 rounded-xl text-xs border bg-amber-500/15 border-amber-500/40 text-amber-200';
          box.textContent = 'Please paste a Gemini API key first or click "Get Free API Key ↗".';
          box.classList.remove('hidden');
        }
        return;
      }
      var prevKey = KM.state.apiKey;
      var prevMod = KM.state.model;
      KM.state.apiKey = tempKey;
      KM.state.model = tempModel;
      if (box) {
        box.className = 'p-2.5 rounded-xl text-xs border bg-zinc-800 border-zinc-700 text-zinc-300';
        box.textContent = 'Testing connection to ' + tempModel + '...';
        box.classList.remove('hidden');
      }
      try {
        var res = await callGeminiAPI('Reply with exactly: Connected OK.');
        if (box) {
          box.className = 'p-2.5 rounded-xl text-xs border bg-emerald-500/15 border-emerald-500/40 text-emerald-300';
          box.textContent = 'Success: ' + res.trim();
        }
      } catch (err) {
        KM.state.apiKey = prevKey;
        KM.state.model = prevMod;
        if (box) {
          box.className = 'p-2.5 rounded-xl text-xs border bg-rose-500/15 border-rose-500/40 text-rose-300';
          box.textContent = 'Connection failed: ' + err.message;
        }
      }
    });

    function setExtractionMode(useVerbatim) {
      KM.state.strictVerbatim = Boolean(useVerbatim);
      try { localStorage.setItem('km_strict_verbatim', KM.state.strictVerbatim ? '1' : '0'); } catch (e) {}
      updateApiStatusUi();
      KM.showToast(
        KM.state.strictVerbatim
          ? 'Mode: Verbatim (100% exact PDF sentences)'
          : 'Mode: GLLME (Grounded LLM Extraction — polarity & causal guarded)',
        'info'
      );
    }
    KM.setExtractionMode = setExtractionMode;
    KM.on('modeVerbatimBtn', 'click', function () { setExtractionMode(true); });
    KM.on('modeGllmeBtn', 'click', function () { setExtractionMode(false); });
    KM.on('strictVerbatimToggle', 'change', function (e) { setExtractionMode(Boolean(e.target.checked)); });

    KM.on('saveApiSettingsBtn', 'click', function () {
      var keyInp = KM.$('geminiApiKeyInput');
      var modSel = KM.$('geminiModelSelect');
      KM.state.apiKey = keyInp ? keyInp.value.trim() : '';
      KM.state.model = modSel ? modSel.value : 'gemini-3.5-flash-lite';
      localStorage.setItem('km_gemini_api_key', KM.state.apiKey);
      localStorage.setItem('km_gemini_model', KM.state.model);
      var strictBox = KM.$('strictVerbatimToggle');
      if (strictBox) {
        KM.state.strictVerbatim = strictBox.checked;
        try { localStorage.setItem('km_strict_verbatim', strictBox.checked ? '1' : '0'); } catch (e) {}
      }
      var protoInp = KM.$('thesisProtocolInput');
      if (protoInp) {
        try { localStorage.setItem('km_thesis_protocol_thresholds', protoInp.value.trim()); } catch (e) {}
      }
      updateApiStatusUi();
      closeApiSettingsModal();
      KM.showToast('Saved Gemini settings (' + KM.state.model + ')', 'success');
    });

    // v28: In-App Update Button & Modal Handlers
    KM.on('checkUpdateBtn', 'click', function () {
      var m = KM.$('appUpdateModal');
      if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
      checkForAppUpdates(false);
    });
    KM.on('closeUpdateModalBtn', 'click', function () {
      var m = KM.$('appUpdateModal');
      if (m) { m.classList.add('hidden'); m.style.display = ''; }
    });
    KM.on('recheckUpdateNowBtn', 'click', function () { checkForAppUpdates(false); });
    KM.on('runDesktopAutoUpdateBtn', 'click', runDesktopAutoUpdate);
    KM.on('runWebReloadUpdateBtn', 'click', async function () {
      try {
        if ('caches' in window) {
          var keys = await caches.keys();
          await Promise.all(keys.map(function (k) { return caches.delete(k); }));
        }
        if ('serviceWorker' in navigator) {
          var regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(function (r) { return r.unregister(); }));
        }
      } catch (e) {}
      window.location.reload(true);
    });

    // v37: Citation Audit Modal & Batch Audit Log Handlers
    KM.on('openCitationAuditBtn', 'click', function () {
      var sel = KM.$('auditPaperSelect');
      if (sel) {
        sel.innerHTML = '';
        var seen = {};
        (KM.state.papers || []).forEach(function (p) {
          seen[p.id] = 1;
          var opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.title + ' (Open PDF)';
          sel.appendChild(opt);
        });
        (KM.state.matrixRows || []).forEach(function (r) {
          if (r.paperId && !seen[r.paperId]) {
            var opt = document.createElement('option');
            opt.value = r.paperId;
            opt.textContent = (r.authors || '') + ' — ' + (r.title || 'Matrix Row');
            sel.appendChild(opt);
          }
        });
      }
      var resBox = KM.$('citationAuditResultBox');
      if (resBox) resBox.classList.add('hidden');
      var m = KM.$('citationAuditModal');
      if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
    });
    KM.on('closeCitationAuditBtn', 'click', function () {
      var m = KM.$('citationAuditModal');
      if (m) { m.classList.add('hidden'); m.style.display = ''; }
    });
    KM.on('runCitationAuditBtn', 'click', async function () {
      var btn = KM.$('runCitationAuditBtn');
      var sel = KM.$('auditPaperSelect');
      var ta = KM.$('auditThesisSentenceInput');
      var box = KM.$('citationAuditResultBox');
      if (!ta || !box) return;
      var orig = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="ph-bold ph-spinner animate-spin"></i><span>Auditing...</span>'; }
      try {
        var res = await KM.runCitationAudit(ta.value, sel ? sel.value : '');
        if (res) {
          box.innerHTML =
            '<div><strong class="text-zinc-400">Real?:</strong> <span class="text-emerald-300 font-bold">' + KM.escapeHtml(res.real) + '</span></div>' +
            '<div><strong class="text-zinc-400">Supports?:</strong> <span class="text-sky-300 font-bold">' + KM.escapeHtml(res.supports) + '</span></div>' +
            '<div><strong class="text-zinc-400">Figures correct?:</strong> <span class="text-amber-300 font-bold">' + KM.escapeHtml(res.figuresCorrect) + '</span></div>' +
            '<div><strong class="text-zinc-400">Page:</strong> <span class="text-indigo-300 font-bold">' + KM.escapeHtml(res.page) + '</span></div>' +
            '<div class="pt-1 border-t border-zinc-800 text-zinc-200"><strong class="text-zinc-400">Note &amp; Proving Quote:</strong> ' + KM.escapeHtml(res.note) + '</div>';
          box.classList.remove('hidden');
        }
      } catch (err) {
        box.innerHTML = '<div class="text-rose-400">Audit error: ' + KM.escapeHtml(err.message) + '</div>';
        box.classList.remove('hidden');
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = orig; }
      }
    });

    KM.on('openAuditLogBtn', 'click', function () {
      var listEl = KM.$('auditLogEntriesList');
      if (listEl) {
        var logs = [];
        try { logs = JSON.parse(localStorage.getItem('km_extraction_audit_log') || '[]'); } catch (e) {}
        if (!logs.length) {
          listEl.innerHTML = '<div class="text-zinc-500 italic">No extractions logged yet. Run 1-Click Auto Matrix on a paper to record audit logs.</div>';
        } else {
          listEl.innerHTML = logs.map(function (lg) {
            return '<div class="p-2.5 rounded-xl bg-[#121216] border border-zinc-800 space-y-1">' +
              '<div class="flex items-center justify-between"><span class="font-bold text-zinc-200">' + KM.escapeHtml(lg.paper) + '</span><span class="text-[10px] text-zinc-500">' + KM.escapeHtml(String(lg.date || '').slice(0, 19).replace('T', ' ')) + '</span></div>' +
              '<div class="text-[11px] text-zinc-400">Coverage: <span class="text-sky-300">' + KM.escapeHtml(lg.readCoverage) + '</span> · Offset: <span class="text-amber-300">' + KM.escapeHtml(lg.pageOffset) + '</span> · Kept: <span class="text-emerald-300">' + lg.quotesKept + '</span> · Dropped: <span class="text-rose-300">' + lg.quotesDropped + '</span></div>' +
              ((lg.problems && lg.problems.length)
                ? '<ul class="list-disc pl-4 text-[10.5px] text-amber-200/90">' + lg.problems.map(function (p) { return '<li>' + KM.escapeHtml(p) + '</li>'; }).join('') + '</ul>'
                : '<div class="text-[10.5px] text-emerald-400">✓ Zero page or glyph anomalies detected.</div>') +
            '</div>';
          }).join('');
        }
      }
      var m = KM.$('auditLogModal');
      if (m) { m.classList.remove('hidden'); m.style.display = 'flex'; }
    });
    KM.on('closeAuditLogBtn', 'click', function () {
      var m = KM.$('auditLogModal');
      if (m) { m.classList.add('hidden'); m.style.display = ''; }
    });
    KM.on('selectEvidenceCsvBtn', 'click', function () {
      var inp = KM.$('evidenceCsvInput');
      if (inp) inp.click();
    });
    KM.on('evidenceCsvInput', 'change', async function (e) {
      var f = e.target && e.target.files && e.target.files[0];
      var out = KM.$('evidenceDiffOutput');
      if (!f || !out) return;
      var txt = await f.text();
      var diffs = KM.compareWithEvidenceCsvText(txt);
      out.innerHTML = '<ul class="list-disc pl-4 space-y-0.5 text-zinc-200">' + diffs.map(function (d) { return '<li>' + KM.escapeHtml(d) + '</li>'; }).join('') + '</ul>';
      e.target.value = '';
    });

    // Silently check for newer GitHub release 3 seconds after startup
    setTimeout(function () { checkForAppUpdates(true); }, 3000);

    // Delegated Click Handler for [1]-[10] Citation Badges in Matrix Modal & AI Chat
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;

      var matrixCiteBtn = e.target.closest('[data-matrix-cite]');
      if (matrixCiteBtn) {
        var cNum = String(matrixCiteBtn.dataset.matrixCite || '').trim();
        var pId = matrixCiteBtn.dataset.matrixPaper;
        var fKey = matrixCiteBtn.dataset.matrixField || '';
        closeMatrixModal();
        if (KM.jumpToCitation) KM.jumpToCitation(cNum, pId, fKey);
        return;
      }

      var chatCiteBtn = e.target.closest('[data-chat-cite]');
      if (chatCiteBtn) {
        var chatNum = String(chatCiteBtn.dataset.chatCite || '').trim();
        if (window.innerWidth < 640) {
          toggleAiSidebar(false);
        }
        if (KM.jumpToCitation) KM.jumpToCitation(chatNum, KM.state.activePaperId);
        return;
      }
    });
  });
})();