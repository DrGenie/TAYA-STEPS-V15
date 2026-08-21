(function () {
  'use strict';

  const M = window.TAYA_MODEL;
  const R = window.TAYA_RESEARCH;
  const C = window.TAYA_CONFIG;
  const PUBLIC_RESOURCES = window.TAYA_PUBLIC_RESOURCES || [];
  const SM = window.TAYA_SERVICE_MATCHER;
  const app = document.getElementById('app');
  const statusMessage = document.getElementById('status-message');
  const homeLink = document.getElementById('home-link');
  const researchButton = document.getElementById('research-view-button');
  const studyLeaveButton = document.getElementById('study-leave-button');
  const quickExitButton = document.getElementById('quick-exit-action');
  const ADAPTIVE_TASKS = 5;
  const VALIDATION_TASKS = 3;

  const state = {
    viewMode: 'participant',
    person: 'adolescent',
    activeScenarioId: 'balanced',
    adolescent: freshProfile('adolescent'),
    parent: freshProfile('parent'),
    filters: { adolescent: null, parent: null },
    selectedPlanType: 'service',
    selectedPlanOptionId: null,
    selectedPlanReason: 'first_recommended',
    acknowledgementComplete: false,
    featureGuideSeen: false,
    feedback: null,
    matchedServiceId: null,
    simulator: {
      activeTab: 'build',
      current: { wait: 'one_week', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'same', cost: 'zero' },
      comparison: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'twenty' },
      constraints: { wait: 'any', mode: 'any', support: 'any', parent: 'any', continuity: 'any', cost: 'any' }
    },
    actionPlan: {
      action: null,
      followUpDate: null,
      resourceId: null,
      note: ''
    }
  };

  function freshProfile(role) {
    return {
      role: role || 'adolescent',
      posterior: M.prior(role || 'adolescent'),
      usedTaskIds: [],
      answers: [],
      validationAnswers: [],
      currentTask: null,
      currentTaskStartedAt: null,
      completed: false,
      validationCompleted: false,
      recommendationSnapshot: null,
      validationOrder: [],
      currentPresentation: null,
      pendingAnswer: null
    };
  }

  function resetState() {
    state.viewMode = 'participant';
    state.person = 'adolescent';
    state.activeScenarioId = 'balanced';
    state.adolescent = freshProfile('adolescent');
    state.parent = freshProfile('parent');
    state.filters = { adolescent: null, parent: null };
    state.selectedPlanType = 'service';
    state.selectedPlanOptionId = null;
    state.selectedPlanReason = 'first_recommended';
    state.acknowledgementComplete = false;
    state.featureGuideSeen = false;
    state.feedback = null;
    state.matchedServiceId = null;
    state.simulator = { activeTab: 'build', current: { wait: 'one_week', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'same', cost: 'zero' }, comparison: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'twenty' }, constraints: { wait: 'any', mode: 'any', support: 'any', parent: 'any', continuity: 'any', cost: 'any' } };
    state.actionPlan = { action: null, followUpDate: null, resourceId: null, note: '' };
    R.resetForNewSession();
    R.setScenario(state.activeScenarioId);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char];
    });
  }

  function pct(value, digits) {
    if (value == null || !Number.isFinite(value)) return 'Not available';
    return (value * 100).toFixed(digits == null ? 0 : digits) + '%';
  }

  function msToSeconds(ms) {
    return Math.max(0, Math.round(ms / 100) / 10);
  }

  function announce(message) {
    if (!statusMessage) return;
    statusMessage.textContent = '';
    window.setTimeout(function () { statusMessage.textContent = message; }, 10);
  }

  function requestedMode() {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') || C.defaultMode || 'demo';
  }

  function evaluationMode() {
    const params = new URLSearchParams(window.location.search);
    return requestedMode() === 'study' || params.get('evaluation') === '1';
  }

  function studyParams() {
    const params = new URLSearchParams(window.location.search);
    const study = C.study || {};
    return {
      role: params.get(study.roleParameter || 'role'),
      token: params.get(study.tokenParameter || 'study_token')
    };
  }

  function studyModeReady() {
    const study = C.study || {};
    const params = studyParams();
    const allowedRoles = Array.isArray(study.allowedRoles) ? study.allowedRoles : [];
    const scenarioExists = Boolean(study.scenarioId && M.getScenario(study.scenarioId));
    return Boolean(
      study.enabled &&
      study.approvedEthicsReference &&
      study.participantInformationVersion &&
      study.consentVersion &&
      (study.endpoint || C.studyEndpoint) &&
      C.dataMode === 'secure-submit' &&
      M.MODEL_DATA_STATUS === 'APPROVED STUDY MODEL' &&
      M.SERVICE_DATA_STATUS === 'APPROVED STUDY SCENARIO' &&
      scenarioExists &&
      params.token &&
      allowedRoles.indexOf(params.role) !== -1
    );
  }

  function currentFilter(role) {
    return state.filters[role] || null;
  }

  function icon(name) {
    const paths = {
      check: '<path d="m9.55 18.2-5.75-5.75 2.1-2.1 3.65 3.65 8.55-8.55 2.1 2.1L9.55 18.2Z"/>',
      info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z"/>',
      lock: '<path d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V6Zm3 10.73V18h-2v-1.27a2 2 0 1 1 2 0Z"/>',
      compare: '<path d="M7 3h2v18H7V3Zm8 0h2v18h-2V3ZM3 7h4v2H3V7Zm14 8h4v2h-4v-2ZM9 12h6v2H9v-2Z"/>',
      download: '<path d="M11 3h2v10.17l3.59-3.58L18 11l-6 6-6-6 1.41-1.41L11 13.17V3Zm-6 16h14v2H5v-2Z"/>',
      arrow: '<path d="m13 5 7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6L13 5Z"/>',
      eye: '<path d="M12 5c-5.5 0-9.5 5.4-9.67 5.63L1.5 12l.83 1.37C2.5 13.6 6.5 19 12 19s9.5-5.4 9.67-5.63L22.5 12l-.83-1.37C21.5 10.4 17.5 5 12 5Zm0 12c-3.73 0-6.8-3.3-8.12-5C5.2 10.3 8.27 7 12 7s6.8 3.3 8.12 5C18.8 13.7 15.73 17 12 17Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>'
    };
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' + (paths[name] || paths.info) + '</svg>';
  }

  function setMode(mode) {
    const canResearch = C.allowResearcherView !== false && requestedMode() !== 'study';
    state.viewMode = mode === 'researcher' && canResearch ? 'researcher' : 'participant';
    document.body.dataset.viewMode = state.viewMode;
    if (researchButton) {
      researchButton.hidden = !canResearch;
      researchButton.textContent = state.viewMode === 'participant' ? 'Methods' : 'Return to tool';
      researchButton.setAttribute('aria-pressed', state.viewMode === 'researcher' ? 'true' : 'false');
    }
    if (studyLeaveButton) studyLeaveButton.hidden = requestedMode() !== 'study';
  }

  function scrollToMain() {
    const main = document.getElementById('main-content');
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function activeProfile() {
    return state.person === 'parent' ? state.parent : state.adolescent;
  }

  function roleLabel() {
    return state.person === 'parent' ? 'Parent or carer' : 'Young person';
  }

  function logProfile(role) {
    R.saveProfile(role, role === 'parent' ? state.parent : state.adolescent);
  }

  function researchStatusStrip() {
    if (state.viewMode !== 'researcher') return '';
    const record = R.getRecord();
    const scenario = M.getScenario(state.activeScenarioId);
    return [
      '<aside class="research-strip" aria-label="Methods view status">',
        '<div class="container research-strip__grid">',
          '<div><span>Build</span><strong>' + esc(C.build) + '</strong></div>',
          '<div><span>Model</span><strong>' + esc(M.MODEL_VERSION) + '</strong></div>',
          '<div><span>Scenario</span><strong>' + esc(scenario.version) + '</strong></div>',
          '<div><span>Session events</span><strong>' + record.events.length + '</strong></div>',
          '<button class="au-btn au-btn--secondary au-btn--small" type="button" id="research-download-inline">Download record</button>',
        '</div>',
      '</aside>'
    ].join('');
  }

  function wireResearchStrip() {
    const button = document.getElementById('research-download-inline');
    if (button) button.addEventListener('click', function () { R.download(); });
  }

  function renderStudyRoleEntry() {
    const params = studyParams();
    const isParent = params.role === 'parent-carer';
    state.person = isParent ? 'parent' : 'adolescent';
    state.activeScenarioId = C.study.scenarioId;
    R.setScenario(state.activeScenarioId);
    app.innerHTML = [
      '<section class="page-shell"><div class="container measure">',
        '<p class="eyebrow">Independent preference assessment</p>',
        '<h1>' + (isParent ? 'Parent or carer preference assessment' : 'Young person preference assessment') + '</h1>',
        '<p class="au-introduction">This secure role link opens only your part of TAYA-STEPS. The approved study information, eligibility and consent or assent process must be completed before this link is issued.</p>',
        '<div class="au-callout"><h2>Your answers are independent</h2><p>' + (isParent ? 'Your responses are kept separate from the young person responses. Dyad linkage and concordance are handled through the approved study system after both roles complete.' : 'Your responses are kept separate from the parent or carer responses. The parent or carer receives a different role link through the approved study system.') + '</p></div>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="study-role-start" type="button">Start my preference section</button></div>',
      '</div></section>'
    ].join('');
    document.getElementById('study-role-start').addEventListener('click', function () {
      R.log('study_role_started', { role: params.role });
      if (isParent) renderParentFeatureGuide();
      else renderDecisionAndFeatureGuide();
    });
    scrollToMain();
  }

  function renderHome() {
    if (requestedMode() === 'study' && !studyModeReady()) { renderStudyModeUnavailable(); return; }
    if (requestedMode() === 'study') { setMode('participant'); renderStudyRoleEntry(); return; }
    setMode(state.viewMode);
    const scenario = M.getScenario(state.activeScenarioId);
    const national = M.populationSummary();
    app.innerHTML = researchStatusStrip() + [
      '<section class="health-hero health-hero--purpose">',
        '<div class="health-hero__bg" aria-hidden="true"></div>',
        '<div class="container health-hero__content">',
          '<p class="eyebrow">From preferences to practical support</p>',
          '<h1>Find a way into early anxiety support that feels more workable</h1>',
          '<p class="au-introduction">TAYA-STEPS helps young people aged 12 to 15 work out what would make early anxiety support easier to approach, compare and discuss. It then connects that preference profile with trusted Australian support pathways whose published features appear to fit, while showing what still needs to be checked with the service.</p>',
          '<p class="purpose-line"><strong>What you get:</strong> a clear picture of what matters to you, a preference-aligned way of organising support, trusted services that may fit that pattern, a fallback, questions to ask, and a support summary you can take into a real conversation.</p>',
          '<div class="youth-promise" aria-label="What to expect"><span>5 preference choices</span><span>No right answers</span><span>Not sure is okay</span><span>About 5 minutes</span></div>',
          '<div class="action-row">',
            '<button class="au-btn au-btn--large" id="start-flow" type="button">Explore my support preferences</button>',
            '<button class="au-btn au-btn--secondary" id="open-clinical-pathway" type="button">See how it fits into care</button>',
            '<button class="au-btn au-btn--tertiary" id="open-evidence" type="button">Design a support pathway</button>',
          '</div>',
          '<p class="hero-note"><strong>Simulation demonstration.</strong> The preference estimates and service configurations are synthetic. The Australian support links shown later are real public resources. TAYA-STEPS does not diagnose anxiety, decide which treatment is clinically appropriate, or predict treatment outcomes.</p>',
        '</div>',
      '</section>',

      '<section class="section section--compact"><div class="container">',
        '<div class="decision-focus">',
          '<div><p class="eyebrow">The decision TAYA-STEPS supports</p><h2>Among clinically appropriate ways of organising early anxiety support, which available configuration best fits this young person’s preferences?</h2></div>',
          '<p>The clinical decision remains with the young person, family and qualified practitioner. TAYA-STEPS adds a structured <strong>preference layer</strong> to that conversation.</p>',
        '</div>',
      '</div></section>',


      '<section class="section section--entry"><div class="container">',
        '<div class="section-heading"><p class="eyebrow">Choose where to start</p><h2>One platform, different questions</h2><p>TAYA-STEPS separates population service design from individual support navigation so each user can go straight to the part they need.</p></div>',
        '<div class="entry-grid">',
          '<article class="entry-card entry-card--primary"><p class="eyebrow">Young person</p><h3>Find support that fits me</h3><p>Make five short choices, see what matters most to you, compare feasible support arrangements and explore trusted Australian pathways.</p><button class="au-btn" id="entry-young" type="button">Start my preference check</button></article>',
          '<article class="entry-card"><p class="eyebrow">Parent or carer</p><h3>Understand different family preferences</h3><p>See why a young person and parent may value different service features, then complete an independent profile if you use the full pathway together.</p><button class="au-btn au-btn--secondary" id="entry-parent" type="button">Explore family preferences</button></article>',
          '<article class="entry-card"><p class="eyebrow">Service or practitioner</p><h3>Design a support pathway</h3><p>Configure waiting time, contact mode, professional support, family involvement, continuity and cost. See predicted adolescent support and parent/carer endorsement.</p><button class="au-btn au-btn--secondary" id="entry-service" type="button">Open service simulator</button></article>',
          '<article class="entry-card"><p class="eyebrow">Evidence</p><h3>Explore the national preference model</h3><p>Compare separate simulated adolescent and parent/carer DCE results, preference patterns, predicted support and model uncertainty.</p><button class="au-btn au-btn--tertiary" id="entry-evidence" type="button">Explore DCE results</button></article>',
        '</div>',
      '</div></section>',

      '<section class="section"><div class="container">',
        '<div class="section-heading"><p class="eyebrow">Three connected engines</p><h2>Evidence → design → personalisation → service → action</h2><p>The platform keeps population service design, individual preference estimation and real-service navigation distinct, then connects them at the points where each adds value.</p></div>',
        '<div class="logic-flow">',
          logicCard('A','Population simulator','National DCE estimates → configure a service → predicted adolescent support → separate parent/carer endorsement → service-design trade-offs.'),
          logicCard('B','Personal navigator','National preference model + five individual choices → individual preference profile → personalised ranking of feasible support configurations.'),
          logicCard('C','Service navigator','Preferred configuration + provider-published service characteristics → trusted pathways → what matches → what to check → next action.'),
        '</div>',
      '</div></section>',

      '<section class="section section--promise"><div class="container">',
        '<div class="section-heading"><p class="eyebrow">What you leave with</p><h2>A result you can actually use after closing the website</h2><p>TAYA-STEPS turns a short preference check into five practical outputs.</p></div>',
        '<div class="promise-grid">',
          valueCard('My priorities', 'A plain-language summary of the delivery features that matter most to me.', 'Useful when it is hard to explain what would make support feel manageable.'),
          valueCard('My best-fit arrangement', 'A preference-ranked delivery configuration plus a fallback if the first option is not available.', 'Trade-offs remain visible instead of being hidden.'),
          valueCard('Trusted pathways that may fit', 'Real Australian services are compared using only features their providers currently publish.', 'The tool shows matches, partial matches and details that still need checking.'),
          valueCard('My conversation prompts', 'Questions generated from my strongest preferences.', 'Take them to a GP, youth service, psychologist, school wellbeing contact or family conversation.'),
          valueCard('My support passport', 'A printable or downloadable summary of the result, chosen pathway and next step.', 'The preference information can travel with me instead of being explained again from scratch.'),
        '</div>',
      '</div></section>',

      '<section class="section">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">Why this could be useful</p><h2>One preference assessment, four practical uses</h2><p>The same short preference profile can support the young person, family, practitioner and service without becoming another treatment program.</p></div>',
          '<div class="value-grid">',
            valueCard('Young person', 'Put into words what would make support easier to start and continue.', 'Leaves with a ranked option, fallback, questions to ask and a next-step plan.'),
            valueCard('Parent or carer', 'Complete a separate preference profile and see where priorities agree or differ.', 'Creates a focused discussion instead of assuming the family wants the same thing.'),
            valueCard('Practitioner', 'See the young person’s priorities before or during intake and discuss realistic compromises.', 'Clinical suitability is still assessed through normal care.'),
            valueCard('Service', 'See which delivery features repeatedly matter and where the available service menu does not fit.', 'Future aggregated, de-identified use could inform service design and capacity decisions.'),
          '</div>',
        '</div>',
      '</section>',

      '<section class="section section--evidence-context">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">Why this design is worth testing</p><h2>The tool addresses a practical gap between offering support and making support workable</h2><p>The evidence does not establish that TAYA-STEPS will improve clinical outcomes. It does support testing a tool that makes adolescent preferences explicit, supports shared discussion and works alongside stepped-care entry points.</p></div>',
          '<div class="evidence-link-grid">',
            evidenceLinkCard('Adolescents want meaningful involvement', 'A 2024 systematic review found shared decision-making, two-way communication and trust were central to adolescents’ involvement in mental healthcare. Quantitative evidence remains limited.', 'Read the systematic review', 'https://link.springer.com/article/10.1186/s12913-024-11892-2'),
            evidenceLinkCard('Early support needs flexible access pathways', 'Australian 2026 PHN guidance places low-intensity mental health services for mild or emerging conditions within a stepped-care approach.', 'Read the Australian guidance', 'https://www.health.gov.au/resources/publications/phn-primary-mental-health-care-guidance-low-intensity-mental-health-services-2026?language=en'),
            evidenceLinkCard('Preferences can be taken into a real appointment', 'healthdirect advises people preparing for mental health care to consider whether they feel comfortable with the doctor and notes that services may offer remote and face-to-face appointments.', 'Read healthdirect guidance', 'https://www.healthdirect.gov.au/talking-to-your-doctor-gp-about-mental-health'),
          '</div>',
        '</div>',
      '</section>',

      '<section class="section section--alt">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">The part that makes the result useful</p><h2>The recommendation is not the end of the pathway</h2><p>TAYA-STEPS is designed to carry the preference result into a real support conversation and then into a practical action.</p></div>',
          '<div class="action-pathway">',
            actionPathStep('1', 'Understand what matters', 'Five short choices estimate which service-delivery features matter most to this young person.'),
            actionPathStep('2', 'Compare feasible options', 'Only configurations in the available service menu are ranked, with reasons, compromises and uncertainty shown.'),
            actionPathStep('3', 'Prepare the conversation', 'The tool turns the profile into plain-language questions that can be taken to a GP, youth service, psychologist or other practitioner.'),
            actionPathStep('4', 'Choose a next step', 'The tool compares the preference result with verified features of established Australian services, then the young person can choose a pathway to explore, discuss the result with someone they trust, or save it for later.'),
            actionPathStep('5', 'Use the fallback if needed', 'If the first preference-aligned configuration is unavailable, the next-ranked option and the trade-off between them remain visible.'),
          '</div>',
        '</div>',
      '</section>',

      '<section class="section">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">How it could sit alongside existing services</p><h2>A decision layer, not another treatment service</h2><p>TAYA-STEPS is designed to work before or alongside existing Australian pathways. It does not replace a GP, headspace, a psychologist, school support, BRAVE or another clinically appropriate service.</p></div>',
          '<div class="use-model-grid">',
            useModelCard('Public use', 'A young person or family completes the preference check at home, saves the summary and takes it to the next support conversation.', 'Explore preferences → find support → bring summary'),
            useModelCard('Clinical use', 'A service sends TAYA-STEPS before intake or opens it during intake. The practitioner supplies the clinically appropriate and currently available delivery options.', 'Assess clinically → rank feasible delivery options → shared decision'),
            useModelCard('Service learning', 'With appropriate governance, de-identified aggregate data can show which service features matter and where “none of these” or fallback choices occur.', 'Learn from preference gaps → redesign service menu'),
          '</div>',
          '<div class="action-row"><button class="au-btn au-btn--secondary" id="clinical-pathway-secondary" type="button">Open the clinical workflow</button><button class="au-btn au-btn--tertiary" id="public-support-home" type="button">See Australian support entry points</button></div>',
        '</div>',
      '</section>',

      simulatedDceSummarySection(national, true),

      '<section class="section">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">From population evidence to an individual recommendation</p><h2>How personalisation works</h2><p>The national DCE supplies the starting preference model. The young person’s own choices update that model before any service configurations are ranked.</p></div>',
          '<div class="logic-flow">',
            logicCard('1', 'Population preference evidence', 'The simulated matched national DCE uses separate adolescent and parent/carer models, each with four preference patterns across the same six service features.'),
            logicCard('2', 'Five individual choices', 'Each answer updates which preference patterns are most consistent with the young person’s choices.'),
            logicCard('3', 'Feasible service menu', 'The ranking is restricted to clinically appropriate delivery configurations that a service has made available.'),
            logicCard('4', 'Recommendation plus action', 'The result includes leading options, reasons, compromises, fallback options, questions to ask and a next-step plan.'),
          '</div>',
        '</div>',
      '</section>',

      '<section class="section section--alt">',
        '<div class="container">',
          '<div class="section-heading"><h2>What you will do in this demonstration</h2><p>The pathway shows the complete journey from simulated national preference evidence to a practical support action.</p></div>',
          '<div class="steps-grid">',
            stepCard('1', 'Explore population preferences', 'See separate adolescent and parent/carer DCE results or configure a service and predict modelled support.'),
            stepCard('2', 'Make five short personal choices', 'The public navigator uses five adaptive choices. Hold-out validation tasks are reserved for evaluation mode.'),
            stepCard('3', 'Review and compare options', 'See your profile, leading support configurations, reasons, trade-offs and uncertainty.'),
            stepCard('4', 'Optionally add a parent or carer', 'Their preferences are assessed independently using the separate parent/carer model.'),
            stepCard('5', 'Connect the design to real pathways', 'See what published service features match, partly match or still need to be checked.'),
            stepCard('6', 'Turn the result into action', 'Create questions for a support conversation, choose a practical next step and carry a support preference passport.'),
          '</div>',
        '</div>',
      '</section>',

      '<section class="section">',
        '<div class="container">',
          '<div class="section-heading"><h2>Demonstration service menu</h2><p>Recommendations are conditional on the options that are available. Availability shown here is simulated.</p></div>',
          '<div class="scenario-summary">',
            '<div><span class="metadata-label">Current menu</span><strong>' + esc(scenario.label.replace(' simulated service menu','')) + '</strong><p>' + esc(scenario.description) + '</p></div>',
            '<div><span class="metadata-label">Configurations included</span><strong>' + M.feasibleServices(scenario.id).length + ' of ' + M.serviceOptions.length + '</strong><p>The ranking engine cannot recommend a configuration that is excluded from the active menu.</p></div>',
          '</div>',
          (state.viewMode === 'researcher' ? researcherScenarioControls() : ''),
        '</div>',
      '</section>'
    ].join('');

    document.getElementById('start-flow').addEventListener('click', renderAcknowledgement);
    document.getElementById('entry-young').addEventListener('click', renderAcknowledgement);
    document.getElementById('entry-parent').addEventListener('click', function(){ renderPopulationSimulator('difference'); });
    document.getElementById('entry-service').addEventListener('click', function(){ renderPopulationSimulator('build'); });
    document.getElementById('entry-evidence').addEventListener('click', function(){ renderPopulationSimulator('young'); });
    document.getElementById('open-clinical-pathway').addEventListener('click', renderClinicalPathway);
    document.getElementById('clinical-pathway-secondary').addEventListener('click', renderClinicalPathway);
    document.getElementById('public-support-home').addEventListener('click', renderPublicSupportResources);
    document.getElementById('open-evidence').addEventListener('click', function(){ renderPopulationSimulator('build'); });
    const evidenceMore = document.getElementById('evidence-more'); if (evidenceMore) evidenceMore.addEventListener('click', renderSimulatedEvidence);
    wireResearchStrip();
    wireScenarioControls();
    scrollToMain();
  }

  function valueCard(title, text, outcome) {
    return '<article class="value-card"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><p class="value-card__outcome">' + esc(outcome) + '</p></article>';
  }

  function actionPathStep(number, title, text) {
    return '<div class="action-pathway__step"><span class="action-pathway__step-number">' + esc(number) + '</span><div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div></div>';
  }

  function useModelCard(title, text, flow) {
    return '<article class="use-model-card"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><div class="use-model-card__flow">' + esc(flow) + '</div></article>';
  }

  function evidenceLinkCard(title, text, linkText, url) {
    return '<article class="evidence-link-card"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(linkText) + '</a></article>';
  }


  function resourceById(id) {
    return PUBLIC_RESOURCES.find(function (item) { return item.id === id; }) || null;
  }

  function supportResourceCard(resource, compact) {
    if (!resource) return '';
    return '<article class="support-resource-card' + (compact ? ' support-resource-card--compact' : '') + '">' +
      '<div class="support-resource-card__meta"><span>' + esc(resource.provider) + '</span><span>' + esc(resource.sourceStatus) + '</span></div>' +
      '<h3>' + esc(resource.title) + '</h3>' +
      (resource.badges && resource.badges.length ? '<div class="service-badges">' + resource.badges.slice(0, compact ? 3 : 4).map(function (badge) { return '<span>' + esc(badge) + '</span>'; }).join('') + '</div>' : '') +
      '<p>' + esc(resource.description) + '</p>' +
      '<p class="small muted"><strong>Who it is for:</strong> ' + esc(resource.audience) + '</p>' +
      '<a class="au-btn au-btn--secondary resource-link" data-resource-id="' + esc(resource.id) + '" href="' + esc(resource.url) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(resource.provider) + '</a>' +
    '</article>';
  }

  function wireResourceLinks() {
    document.querySelectorAll('.resource-link[data-resource-id]').forEach(function (link) {
      link.addEventListener('click', function () {
        R.log('support_resource_opened', { resourceId: link.dataset.resourceId });
      });
    });
  }

  function selectedSimulatedOption() {
    return state.selectedPlanType === 'service'
      ? M.serviceOptions.find(function (item) { return item.id === state.selectedPlanOptionId; }) || null
      : null;
  }

  function fitStatusLabel(status) {
    return { strong: 'Good match', partial: 'Partial match', none: 'Does not match', unknown: 'Check with service' }[status] || 'Check with service';
  }

  function fitStatusClass(status) {
    return { strong: 'fit-strong', partial: 'fit-partial', none: 'fit-none', unknown: 'fit-unknown' }[status] || 'fit-unknown';
  }

  function supportStyleSummary(profile) {
    const phrases = {
      wait: {
        one_week: 'getting started quickly',
        two_weeks: 'a reasonably quick start',
        four_weeks: 'being able to wait if other features fit better'
      },
      mode: {
        choice: 'having a say in how you meet',
        video: 'remote contact',
        in_person: 'meeting in person'
      },
      support: {
        self_guided: 'having more independence',
        brief_weekly: 'brief regular professional support',
        structured: 'more structured practitioner support'
      },
      parent: {
        youth_choice: 'having a say in family involvement',
        first_review: 'involving family at key points',
        regular: 'regular family involvement'
      },
      continuity: {
        same: 'seeing the same practitioner',
        team: 'being able to work with a consistent team'
      },
      cost: {
        zero: 'keeping family cost at zero',
        twenty: 'keeping family cost low',
        fifty: 'accepting some cost if other features fit better'
      }
    };
    const top = topPriorities(profile).map(function (row) {
      const pref = preferredLevelFor(profile, row.attr);
      return (phrases[row.attr] && phrases[row.attr][pref.level]) || pref.label.toLowerCase();
    });
    if (!top.length) return '';
    if (top.length === 1) return 'You seem to place the most weight on ' + top[0] + '.';
    return 'You seem to place the most weight on ' + top.slice(0, -1).join(', ') + ' and ' + top[top.length - 1] + '.';
  }

  function serviceInfoCheckedLabel() {
    const raw = (SM && SM.verifiedDate) || '';
    if (!raw) return 'Check provider for current details';
    const parts = raw.split('-').map(Number);
    if (parts.length !== 3 || parts.some(function (x) { return !Number.isFinite(x); })) return 'Service information checked ' + raw;
    const formatted = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(parts[0], parts[1] - 1, parts[2]));
    return 'Information checked ' + formatted;
  }

  function serviceFitComparisonTable(matches) {
    if (!matches || !matches.length) return '';
    const priorities = topPriorities(state.adolescent).slice(0, 3);
    const head = '<tr><th scope="col">What matters to you</th>' + matches.slice(0, 3).map(function (match) { return '<th scope="col">' + esc(match.service.title) + '</th>'; }).join('') + '</tr>';
    const body = priorities.map(function (priority) {
      return '<tr><th scope="row">' + esc(priority.label) + '</th>' + matches.slice(0, 3).map(function (match) {
        const row = match.rows.find(function (item) { return item.attr === priority.attr; });
        return '<td><span class="fit-pill ' + fitStatusClass(row.status) + '">' + esc(fitStatusLabel(row.status)) + '</span><span class="service-compare-note">' + esc(row.note) + '</span></td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="service-compare-wrap"><table class="service-compare"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }

  function trustedServiceMatchCard(match, compact) {
    const service = match.service;
    const positives = match.topRows.filter(function (row) { return row.status === 'strong' || row.status === 'partial'; });
    const checks = match.topRows.filter(function (row) { return row.status === 'unknown' || row.status === 'none'; });
    const facts = (service.facts || []).slice(0, compact ? 2 : 4);
    return '<article class="trusted-match-card' + (compact ? ' trusted-match-card--compact' : '') + '">' +
      '<div class="trusted-match-card__top"><div><p class="eyebrow">' + esc(match.label) + '</p><h3>' + esc(service.title) + '</h3><p class="trusted-match-card__provider">' + esc(service.provider) + '</p></div><span class="verified-chip">' + esc(serviceInfoCheckedLabel()) + '</span></div>' +
      '<div class="service-badges">' + (service.badges || []).map(function (badge) { return '<span>' + esc(badge) + '</span>'; }).join('') + '</div>' +
      '<p>' + esc(service.description) + '</p>' +
      (positives.length ? '<div class="match-block"><h4>Why it may fit you</h4><ul>' + positives.map(function (row) { return '<li><span class="fit-dot ' + fitStatusClass(row.status) + '"></span><strong>' + esc(row.label) + ':</strong> ' + esc(row.note) + '</li>'; }).join('') + '</ul></div>' : '') +
      (checks.length ? '<div class="match-block match-block--check"><h4>What to check</h4><ul>' + checks.map(function (row) { return '<li><span class="fit-dot ' + fitStatusClass(row.status) + '"></span><strong>' + esc(row.label) + ':</strong> ' + esc(row.note) + '</li>'; }).join('') + '</ul></div>' : '') +
      (!compact && facts.length ? '<details class="service-facts"><summary>Published service features</summary><ul>' + facts.map(function (fact) { return '<li>' + esc(fact) + '</li>'; }).join('') + '</ul><p><a class="service-source-link" href="' + esc(service.sourceUrl || service.url) + '" target="_blank" rel="noopener noreferrer">Check the provider source used for this match</a></p></details>' : '') +
      '<div class="trusted-match-card__actions"><a class="au-btn au-btn--secondary resource-link" data-resource-id="' + esc(service.id) + '" href="' + esc(service.url) + '" target="_blank" rel="noopener noreferrer">Open service</a><button class="au-btn au-btn--tertiary choose-trusted-service" data-resource-id="' + esc(service.id) + '" type="button">Add to my support plan</button></div>' +
      '<p class="small muted">Service fit is based only on published service features. It is not a clinical recommendation, and live waiting time or local capacity may differ.</p>' +
    '</article>';
  }

  function trustedMatchIntro(option) {
    return option
      ? 'Your selected simulated configuration is <strong>' + esc(option.name) + '</strong>. The services below are ranked by how closely their provider-published features align with that configuration, weighted by what mattered most in your preference profile.'
      : 'No simulated configuration was selected. The services below are ranked using your preference profile alone, so you can still see which published service features appear most compatible.';
  }

  function trustedMatchPreviewHtml(limit) {
    if (!SM) return '';
    const option = selectedSimulatedOption();
    const matches = SM.matches(state.adolescent, option).slice(0, limit || 3);
    if (!matches.length) return '';
    return '<section class="trusted-service-preview top-gap-48 no-print"><div class="section-heading"><p class="eyebrow">From recommendation to real services</p><h2>Trusted Australian pathways that may fit your preferences</h2><p>' + trustedMatchIntro(option) + '</p></div><div class="trusted-match-grid">' + matches.map(function (match) { return trustedServiceMatchCard(match, true); }).join('') + '</div><div class="au-callout top-gap-24"><h3>What this matching does not assume</h3><p>Current waiting time, local capacity, exact appointment format and clinical suitability can change. Those details are shown as things to check, not filled in by the model.</p></div><div class="action-row"><button class="au-btn au-btn--secondary" id="open-full-service-match" type="button">Compare trusted service pathways</button></div></section>';
  }

  function localFinderAdvice(profile) {
    const priorities = topPriorities(profile).slice(0, 3);
    return priorities.map(function (row) {
      const pref = preferredLevelFor(profile, row.attr);
      if (row.attr === 'mode' && pref.level === 'in_person') return { label: row.label, text: 'Look for a local youth mental health service or headspace centre, then confirm that in-person appointments are currently available.' };
      if (row.attr === 'mode' && (pref.level === 'video' || pref.level === 'choice')) return { label: row.label, text: 'Use a telehealth filter where available, then check whether the service offers video specifically rather than only phone or webchat.' };
      if (row.attr === 'cost') return { label: row.label, text: 'Use bulk-billing or cost information where the finder provides it, then confirm any fees with the service before booking.' };
      if (row.attr === 'wait') return { label: row.label, text: 'Ask the service for its current intake or appointment wait. Directory opening hours do not tell you how long the clinical wait is.' };
      if (row.attr === 'continuity') return { label: row.label, text: 'Ask whether the same practitioner can usually be retained. National directories do not reliably publish continuity arrangements.' };
      if (row.attr === 'parent') return { label: row.label, text: 'Ask how parent or carer involvement works for someone your age and whether the young person can help decide when family joins.' };
      if (row.attr === 'support') return { label: row.label, text: 'Ask how much practitioner contact is normally offered and whether the support is self-guided, brief or more structured.' };
      return { label: row.label, text: 'Use this preference as a question when contacting the service.' };
    });
  }

  function renderTrustedServiceMatches() {
    if (!SM) { renderPublicSupportResources(); return; }
    const option = selectedSimulatedOption();
    const matches = SM.matches(state.adolescent, option);
    const navigation = SM.navigationResources();
    const family = SM.familyResources();
    const finderAdvice = localFinderAdvice(state.adolescent);
    R.log('trusted_service_matching_opened', { optionId: option ? option.id : null, services: matches.map(function (m) { return m.service.id; }) });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Personalised service matching</p>',
        '<h1>Turn your preference result into places you can actually explore</h1>',
        '<p class="au-introduction">' + trustedMatchIntro(option) + '</p>',
        '<div class="service-match-boundary top-gap-24"><div><strong>What TAYA-STEPS can match</strong><p>Age range, published contact mode, professional support, family support, continuity information and cost where a provider publishes them.</p></div><div><strong>What still needs checking</strong><p>Clinical suitability, current waiting time, local capacity, exact appointment schedule and any details the provider does not publish nationally.</p></div></div>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Closest published service pathways</h2><p>These are not treatment recommendations. They are practical starting points whose published features overlap with your preference pattern.</p></div><div class="trusted-match-grid">' + matches.map(function (match) { return trustedServiceMatchCard(match, false); }).join('') + '</div></section>',
        '<section class="top-gap-56"><div class="section-heading"><p class="eyebrow">Compare the top matches</p><h2>See how real services line up with your three strongest priorities</h2><p>A service can still be worth exploring when some details need checking. TAYA-STEPS does not turn missing public information into a guessed match.</p></div>' + serviceFitComparisonTable(matches) + '<div class="fit-legend"><span><i class="fit-dot fit-strong"></i>Good match</span><span><i class="fit-dot fit-partial"></i>Partial match</span><span><i class="fit-dot fit-unknown"></i>Check with service</span><span><i class="fit-dot fit-none"></i>Does not match</span></div></section>',
        '<section class="top-gap-56"><div class="section-heading"><h2>Find something local</h2><p>If a local service is important, use an official directory rather than relying on a static list. These tools can show current local service information.</p></div><div class="support-resource-grid">' + navigation.map(function (resource) { return supportResourceCard(resource, false); }).join('') + '</div><div class="finder-advice top-gap-24"><h3>Use the finder with your priorities in mind</h3><ul>' + finderAdvice.map(function (item) { return '<li><strong>' + esc(item.label) + ':</strong> ' + esc(item.text) + '</li>'; }).join('') + '</ul></div></section>',
        '<section class="top-gap-56"><div class="section-heading"><h2>Support for parents and carers</h2><p>Families can need support in their own right. These pathways are separate from the young person recommendation.</p></div><div class="support-resource-grid">' + family.map(function (resource) { return supportResourceCard(resource, false); }).join('') + '</div></section>',
        '<div class="au-callout top-gap-40"><h2>Why the match is deliberately transparent</h2><p>A real service can fit some priorities and not others. TAYA-STEPS shows both sides so a young person or family knows what to ask before assuming a service will provide the preferred arrangement.</p></div>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="service-match-back" type="button">Back to my support summary</button><button class="au-btn au-btn--secondary" id="service-match-action" type="button">Choose my next step</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    wireResourceLinks();
    document.querySelectorAll('.choose-trusted-service').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.resourceId;
        const service = resourceById(id);
        state.matchedServiceId = id;
        state.actionPlan = { action: 'matched_service', followUpDate: null, resourceId: id, note: service ? 'Explore ' + service.title + ' and check the details that TAYA-STEPS could not verify.' : '' };
        R.saveActionPlan(state.actionPlan);
        announce('The service pathway has been added to your support plan.');
        renderPlanSummary();
      });
    });
    document.getElementById('service-match-back').addEventListener('click', renderPlanSummary);
    document.getElementById('service-match-action').addEventListener('click', renderActionHub);
    scrollToMain();
  }

  function renderPublicSupportResources() {
    const direct = PUBLIC_RESOURCES.filter(function (item) { return item.category === 'direct-support'; });
    const navigation = PUBLIC_RESOURCES.filter(function (item) { return item.category === 'navigation'; });
    const family = PUBLIC_RESOURCES.filter(function (item) { return item.category === 'family-support'; });
    const prepare = ['healthdirect-gp'].map(resourceById).filter(Boolean);
    const urgent = resourceById('healthdirect-crisis');
    R.log('public_support_resources_opened', {});
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Trusted Australian pathways</p>',
        '<h1>See what real support options already exist</h1>',
        '<p class="au-introduction">These services are not ranked until a young person completes the preference check. This page shows the verified public pathways that TAYA-STEPS can compare with a personalised result.</p>',
        '<div class="au-callout top-gap-24"><h2>Service matching is separate from clinical suitability</h2><p>TAYA-STEPS can compare published service features with a preference profile. A qualified practitioner or service still determines assessment, treatment and safeguarding, and local availability can change.</p></div>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Direct support pathways</h2><p>The current demonstration catalogue includes youth-specific services with provider-published information that can be mapped, at least partly, to the TAYA-STEPS service features.</p></div><div class="support-resource-grid">' + direct.map(function (x) { return supportResourceCard(x, false); }).join('') + '</div></section>',
        '<section class="top-gap-48"><div class="section-heading"><h2>Find something local</h2><p>Waiting time and local capacity change too quickly to hard-code safely. Use these official directories to check current services near you.</p></div><div class="support-resource-grid">' + navigation.map(function (x) { return supportResourceCard(x, false); }).join('') + '</div></section>',
        '<section class="top-gap-48"><div class="section-heading"><h2>Support for parents and carers</h2><p>Family support is kept separate from the young person recommendation so the needs of both can be visible.</p></div><div class="support-resource-grid">' + family.map(function (x) { return supportResourceCard(x, false); }).join('') + '</div></section>',
        '<section class="top-gap-48"><div class="section-heading"><h2>Prepare for a health conversation</h2></div><div class="support-resource-grid">' + prepare.map(function (x) { return supportResourceCard(x, false); }).join('') + '</div></section>',
        (urgent ? '<section class="urgent-support top-gap-48"><div><p class="eyebrow">If help is needed urgently</p><h2>Do not wait for a preference tool</h2><p>TAYA-STEPS is not a crisis service. Use official urgent mental health guidance if there is immediate concern.</p></div><a class="au-btn au-btn--secondary resource-link" data-resource-id="' + esc(urgent.id) + '" href="' + esc(urgent.url) + '" target="_blank" rel="noopener noreferrer">Open healthdirect crisis guidance</a></section>' : ''),
        '<div class="action-row top-gap-40"><button class="au-btn au-btn--large" id="resources-start" type="button">Find what matters to me</button><button class="au-btn au-btn--secondary" id="resources-care" type="button">See how it fits into care</button><button class="au-btn au-btn--tertiary" id="resources-home" type="button">Back to overview</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    wireResourceLinks();
    document.getElementById('resources-start').addEventListener('click', renderAcknowledgement);
    document.getElementById('resources-care').addEventListener('click', renderClinicalPathway);
    document.getElementById('resources-home').addEventListener('click', renderHome);
    scrollToMain();
  }

  function renderClinicalPathway() {
    R.log('clinical_pathway_opened', {});
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Real-world use</p>',
        '<h1>How TAYA-STEPS could fit into early anxiety support</h1>',
        '<p class="au-introduction">The tool is designed to sit between clinical assessment and service delivery. It does not decide whether a young person needs treatment. It helps translate their delivery preferences into a more focused shared decision about the clinically appropriate options that are actually available.</p>',

        '<div class="clinical-boundary top-gap-32"><div><span>Clinical responsibility</span><strong>Assessment, diagnosis, risk, clinical suitability and treatment choice</strong><p>Remain with qualified practitioners and existing services.</p></div><div><span>TAYA-STEPS contribution</span><strong>Preference elicitation, delivery-option ranking and decision preparation</strong><p>Makes the service-delivery trade-offs visible and portable.</p></div></div>',

        '<section class="top-gap-48"><div class="section-heading"><h2>A realistic care workflow</h2><p>The same model can be used before an appointment, during intake or after clinical assessment once the relevant delivery options are known.</p></div><div class="clinical-flow">' +
          clinicalStep('1','Young person completes TAYA-STEPS','At home before intake, in a waiting room, or with support during the appointment. Five adaptive choices produce a short preference profile.') +
          clinicalStep('2','Practitioner completes normal clinical assessment','Clinical need, safety, diagnosis where relevant, and the appropriate level or type of care are determined separately from the DCE preference model.') +
          clinicalStep('3','Service provides the feasible delivery menu','The service supplies the delivery configurations it can genuinely offer, such as waiting time, video or in-person contact, professional support, parent involvement, continuity and cost.') +
          clinicalStep('4','TAYA-STEPS ranks only those feasible configurations','The algorithm combines the individual preference profile with the service menu. If the top two options are close, that uncertainty is shown rather than hidden.') +
          clinicalStep('5','Match the preference pattern to real pathways','Where trusted provider information is available, TAYA-STEPS can show which established services have published features that align with the preference result and which details still need checking.') +
          clinicalStep('6','Young person, family and practitioner discuss the result','The summary shows the leading option, fallback option, trusted pathways to explore, priorities, compromises and any parent-young-person differences. The final decision remains shared and can override the ranking.') +
          clinicalStep('7','Existing systems carry out the action','The practitioner or service uses its normal referral, booking, care-planning or digital-support pathway. TAYA-STEPS does not need to become the booking system.') +
          clinicalStep('8','Follow-through can be checked','A later implementation can record whether contact occurred, whether the chosen delivery features were provided and whether a fallback was needed.') +
        '</div></section>',

        '<section class="top-gap-56"><div class="section-heading"><p class="eyebrow">What the practitioner receives</p><h2>A compact preference handoff</h2><p>The output is designed to make the first conversation more specific, not longer.</p></div><div class="handoff-preview">',
          '<div><span class="metadata-label">Top priorities</span><strong>Start time · continuity · parent involvement</strong><p>Shown in plain language, with the preferred level for each feature.</p></div>',
          '<div><span class="metadata-label">Leading configuration</span><strong>Preference-ranked option + fallback</strong><p>Reasons and the main compromise are visible.</p></div>',
          '<div><span class="metadata-label">Conversation prompts</span><strong>Questions the young person can ask</strong><p>For example, whether the service can start sooner or maintain the same practitioner.</p></div>',
          '<div><span class="metadata-label">Decision status</span><strong>Option · none · not ready · discuss first</strong><p>No participant is forced to accept the algorithm’s first-ranked option.</p></div>',
        '</div></section>',

        '<section class="top-gap-56"><div class="section-heading"><p class="eyebrow">Why this is different from another anxiety program</p><h2>It can work across existing pathways</h2><p>A preference layer can be reused wherever clinically appropriate early support is delivered. The intervention itself can remain BRAVE, a headspace pathway, GP-referred psychological care, another digital intervention or another evidence-based service.</p></div><div class="value-grid value-grid--three">' +
          valueCard('Before care', 'Help the young person understand which aspects of access and delivery may matter before the first appointment.', 'Output: preference summary and questions to ask.') +
          valueCard('During care allocation', 'Rank only the delivery options the service can actually provide after clinical assessment.', 'Output: leading configuration, alternative and trade-offs.') +
          valueCard('For service improvement', 'Aggregate de-identified patterns to identify persistent gaps between what young people value and what services can offer.', 'Output: evidence for redesign, capacity planning and commissioning.') +
        '</div></section>',


        '<section class="top-gap-56"><div class="section-heading"><p class="eyebrow">A realistic route to live local matching</p><h2>Connect to the National Health Services Directory rather than maintain a private directory</h2><p>Healthdirect publishes an integration pathway for the National Health Services Directory using FHIR APIs. A mature TAYA-STEPS service layer could use that infrastructure, after formal onboarding, to retrieve current local service details and combine them with the preference profile. The demonstration does not call that API.</p></div><div class="action-row"><a class="au-btn au-btn--secondary" href="https://about.healthdirect.gov.au/what-we-do/portfolio/nhsd/integration-hub" target="_blank" rel="noopener noreferrer">See the NHSD integration pathway</a><a class="au-btn au-btn--tertiary" href="https://www.medicarementalhealth.gov.au/find-a-mental-health-centre" target="_blank" rel="noopener noreferrer">Open the current mental health finder</a></div></section>',
        '<section class="evidence-context top-gap-56"><div><p class="eyebrow">Australian service context</p><h2>Compatible with stepped and low-intensity care</h2><p>Current Australian PHN guidance describes low-intensity mental health services for people with mild or emerging conditions within a stepped-care approach. TAYA-STEPS is designed to support a preference-informed discussion about service delivery alongside such pathways, not to replace the clinical intervention.</p></div><a class="au-btn au-btn--secondary" href="https://www.health.gov.au/resources/publications/primary-health-networks-phn-primary-mental-health-care-guidance-low-intensity-mental-health-services-for-early-intervention?language=en" target="_blank" rel="noopener noreferrer">Open Australian PHN guidance</a></section>',

        '<div class="action-row top-gap-40"><button class="au-btn au-btn--large" id="clinical-start" type="button">Try the full pathway</button><button class="au-btn au-btn--secondary" id="clinical-resources" type="button">See public support entry points</button><button class="au-btn au-btn--tertiary" id="clinical-home" type="button">Back to overview</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('clinical-start').addEventListener('click', renderAcknowledgement);
    document.getElementById('clinical-resources').addEventListener('click', renderPublicSupportResources);
    document.getElementById('clinical-home').addEventListener('click', renderHome);
    scrollToMain();
  }

  function clinicalStep(number, title, text) {
    return '<div class="clinical-flow__step"><div class="clinical-flow__number">' + esc(number) + '</div><div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div></div>';
  }

  function logicCard(number, title, text) {
    return '<div class="logic-card"><span class="logic-card__number">' + esc(number) + '</span><div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div></div>';
  }

  function segmentSummary(classId) {
    const summaries = {
      flexible_autonomy: 'Places the strongest emphasis on choosing how support is delivered and on the young person having more say in parent or carer involvement.',
      fast_start: 'Places the strongest emphasis on starting support quickly, while still favouring low cost and some practitioner contact.',
      guided_continuity: 'Places the strongest emphasis on structured practitioner support and seeing the same practitioner over time.',
      family_partnership: 'Places the strongest emphasis on regular parent or carer involvement, structured support and practitioner continuity.'
    };
    return summaries[classId] || 'A distinct simulated pattern of preferences across the six service features.';
  }

  function nationalImportanceBar(row) {
    return '<div class="evidence-bar"><div class="evidence-bar__label"><strong>' + esc(row.label) + '</strong><span>' + row.percent + '%</span></div><div class="evidence-bar__track" aria-hidden="true"><div class="evidence-bar__fill" style="width:' + Math.max(2,row.percent) + '%"></div></div></div>';
  }

  function simulatedDceSummarySection(national, compact) {
    const youth = national || M.populationSummary('adolescent');
    const parent = M.populationSummary('parent');
    const youthTop = youth.attributeImportance.slice(0, 3);
    const parentTop = parent.attributeImportance.slice(0, 3);
    return [
      '<section class="section section--evidence">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">Simulated matched national discrete choice experiment</p><h2>What the two population models say in this demonstration</h2><p>These synthetic results show how a matched adolescent-parent/carer DCE can support both service design and individual personalisation. They are not survey findings.</p></div>',
          '<div class="evidence-metrics">',
            '<div class="evidence-metric"><span>Simulated sample</span><strong>' + esc(youth.dyads || '1,500') + '</strong><p>matched adolescent-parent/carer dyads</p></div>',
            '<div class="evidence-metric"><span>Service features</span><strong>' + Object.keys(M.attributes).length + '</strong><p>shared across both DCE models</p></div>',
            '<div class="evidence-metric"><span>Preference patterns</span><strong>4 + 4</strong><p>four adolescent and four parent/carer patterns</p></div>',
          '</div>',
          '<div class="two-column-analysis top-gap-32">',
            '<div><h3>Young people</h3><p class="small muted">Highest relative-importance features in the synthetic adolescent model.</p><div class="evidence-bars top-gap-16">' + (compact ? youthTop : youth.attributeImportance).map(nationalImportanceBar).join('') + '</div></div>',
            '<div><h3>Parents and carers</h3><p class="small muted">Highest relative-importance features in the separate synthetic parent/carer model.</p><div class="evidence-bars top-gap-16">' + (compact ? parentTop : parent.attributeImportance).map(nationalImportanceBar).join('') + '</div></div>',
          '</div>',
          '<div class="evidence-insight top-gap-24"><h3>Why separate models matter</h3><p>A pathway can have high predicted adolescent support but a different level of parent/carer endorsement. TAYA-STEPS keeps those predictions separate, shows where they differ and uses the relevant model when a young person or parent/carer completes an individual preference check.</p></div>',
          (compact ? '<div class="action-row top-gap-24"><button class="au-btn au-btn--secondary" id="evidence-more" type="button">Explore DCE results and predict support</button></div>' : ''),
        '</div>',
      '</section>'
    ].join('');
  }


  function simPercent(value, digits) {
    return value == null || !Number.isFinite(value) ? 'Not available' : (value * 100).toFixed(digits == null ? 0 : digits) + '%';
  }

  function percentagePoint(value, digits) {
    if (value == null || !Number.isFinite(value)) return 'Not available';
    const number = value * 100;
    return (number > 0 ? '+' : '') + number.toFixed(digits == null ? 1 : digits) + ' pp';
  }

  function simulatorSelect(attr, values, prefix, allowAny) {
    const options = [];
    if (allowAny) options.push('<option value="any"' + (values[attr] === 'any' ? ' selected' : '') + '>Can vary</option>');
    Object.keys(M.attributes[attr].levels).forEach(function (level) {
      options.push('<option value="' + esc(level) + '"' + (values[attr] === level ? ' selected' : '') + '>' + esc(M.attributes[attr].levels[level]) + '</option>');
    });
    return '<div class="au-form__item simulator-field"><label for="' + esc(prefix + '-' + attr) + '">' + esc(M.attributes[attr].short) + '</label><select class="au-select" id="' + esc(prefix + '-' + attr) + '" data-sim-prefix="' + esc(prefix) + '" data-sim-attr="' + esc(attr) + '">' + options.join('') + '</select><p class="small muted">' + esc(M.attributes[attr].help) + '</p></div>';
  }

  function configurationMiniSummary(values) {
    return '<dl class="configuration-mini">' + Object.keys(M.attributes).map(function (attr) {
      return '<div><dt>' + esc(M.attributes[attr].short) + '</dt><dd>' + esc(M.attributes[attr].levels[values[attr]]) + '</dd></div>';
    }).join('') + '</dl>';
  }

  function supportMetricCard(label, result, note) {
    return '<div class="sim-support-card"><span class="metadata-label">' + esc(label) + '</span><strong class="sim-support-card__value">' + simPercent(result.mean, 0) + '</strong><div class="sim-support-card__interval">Simulated 95% interval ' + simPercent(result.lower, 0) + ' to ' + simPercent(result.upper, 0) + '</div><p>' + esc(note) + '</p></div>';
  }

  function supportReferenceLabel(youth, parent) {
    const y = youth.mean >= 0.5;
    const p = parent.mean >= 0.5;
    if (y && p) return { label: 'Above the 50% reference for both groups', text: 'Both simulated predictions are above the visual majority reference. This is not a clinical or progression threshold.' };
    if (y && !p) return { label: 'Higher youth support than parent endorsement', text: 'The simulated model suggests a potential family preference tension for this configuration.' };
    if (!y && p) return { label: 'Higher parent endorsement than youth support', text: 'The simulated model suggests the young person perspective may need particular attention.' };
    return { label: 'Below the 50% reference for both groups', text: 'The configuration has relatively weak simulated support in both separate population models.' };
  }

  function familySupportMatrix(youth, parent) {
    const reference = supportReferenceLabel(youth, parent);
    return [
      '<div class="family-matrix-wrap">',
        '<div class="family-matrix" role="img" aria-label="Predicted adolescent support ' + simPercent(youth.mean,0) + ' and parent or carer endorsement ' + simPercent(parent.mean,0) + '. Fifty percent lines are visual reference lines only.">',
          '<div class="family-matrix__label family-matrix__label--top">Parent/carer endorsement higher</div>',
          '<div class="family-matrix__label family-matrix__label--bottom">Parent/carer endorsement lower</div>',
          '<div class="family-matrix__label family-matrix__label--left">Adolescent support lower</div>',
          '<div class="family-matrix__label family-matrix__label--right">Adolescent support higher</div>',
          '<div class="family-matrix__vline" aria-hidden="true"></div><div class="family-matrix__hline" aria-hidden="true"></div>',
          '<div class="family-matrix__point" style="left:' + Math.max(2,Math.min(98,youth.mean*100)) + '%;bottom:' + Math.max(2,Math.min(98,parent.mean*100)) + '%" aria-hidden="true"></div>',
        '</div>',
        '<div class="au-callout au-callout--subtle"><h3>' + esc(reference.label) + '</h3><p>' + esc(reference.text) + '</p><p class="small muted">The two predictions are kept separate. They are not averaged into a family score.</p></div>',
      '</div>'
    ].join('');
  }

  function effectList(values, role, limit) {
    const rows = M.configurationEffects(values, role).filter(function (row) { return row.bestAlternative && row.bestAlternative.delta > 0.002; }).slice(0, limit || 4);
    if (!rows.length) return '<p>No one-feature change increases the simulated prediction within the current attribute levels.</p>';
    return '<div class="effect-list">' + rows.map(function (row) {
      return '<div class="effect-row"><div><strong>Change ' + esc(row.label.toLowerCase()) + '</strong><p>' + esc(row.currentLabel) + ' → ' + esc(row.bestAlternative.label) + '</p></div><span class="effect-row__delta">' + percentagePoint(row.bestAlternative.delta,1) + '</span></div>';
    }).join('') + '</div>';
  }

  function segmentSupportTable(values, role) {
    const rows = M.segmentSupport(values, role);
    return '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Simulated preference pattern</th><th>Population share</th><th>' + esc(role === 'parent' ? 'Predicted endorsement' : 'Predicted support') + '</th></tr></thead><tbody>' + rows.map(function (row) {
      return '<tr><th scope="row">' + esc(row.label) + '</th><td>' + simPercent(row.share,0) + '</td><td><strong>' + simPercent(row.support,0) + '</strong></td></tr>';
    }).join('') + '</tbody></table></div>';
  }

  function simulatorDrivers(values, role) {
    const rows = M.configurationDrivers(values, role);
    return '<div class="driver-list">' + rows.map(function (row) {
      return '<div class="driver-row"><div class="driver-row__label"><strong>' + esc(row.label) + '</strong><span>' + esc(row.currentLabel) + '</span></div><div class="driver-track" aria-hidden="true"><div class="driver-fill" style="width:' + Math.max(2,Math.round(row.relative*100)) + '%"></div></div></div>';
    }).join('') + '</div>';
  }

  function configServiceMatchCard(match) {
    const visible = match.rows.slice().sort(function (a,b) {
      const order = { strong:0, partial:1, unknown:2, none:3 };
      return order[a.status] - order[b.status];
    });
    return '<article class="trusted-match-card"><div class="trusted-match-card__head"><div><p class="eyebrow">' + esc(match.service.provider) + '</p><h3>' + esc(match.service.title) + '</h3><p>' + esc(match.service.description) + '</p></div><span class="service-fit-label">' + esc(match.label) + '</span></div><div class="service-fit-rows">' + visible.map(function (row) {
      return '<div class="service-fit-row"><span class="fit-status fit-status--' + fitStatusClass(row.status) + '">' + esc(fitStatusLabel(row.status)) + '</span><div><strong>' + esc(row.label) + ': ' + esc(row.targetLabel) + '</strong><p>' + esc(row.note) + '</p></div></div>';
    }).join('') + '</div><p class="small muted">' + esc(serviceInfoCheckedLabel()) + '</p><div class="action-row"><a class="au-btn au-btn--secondary" href="' + esc(match.service.url) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(match.service.provider) + '</a><a class="au-btn au-btn--tertiary" href="' + esc(match.service.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Provider information</a></div></article>';
  }

  function serviceGapSummary(values) {
    if (!SM || !SM.configurationMatches) return '';
    const matches = SM.configurationMatches(values);
    const rows = Object.keys(M.attributes).map(function (attr) {
      const statuses = matches.map(function (match) { const row = match.rows.find(function (x) { return x.attr === attr; }); return row ? row.status : 'unknown'; });
      let status = 'unknown';
      if (statuses.indexOf('strong') !== -1) status = 'strong';
      else if (statuses.indexOf('partial') !== -1) status = 'partial';
      else if (statuses.indexOf('none') !== -1 && statuses.indexOf('unknown') === -1) status = 'none';
      const text = status === 'strong' ? 'At least one mapped national pathway publishes a strong match.' : status === 'partial' ? 'Mapped pathways show partial overlap, not the exact configured feature.' : status === 'none' ? 'No mapped pathway publishes this configured feature as a match.' : 'This feature needs local confirmation or better service data.';
      return { attr: attr, label: M.attributes[attr].short, target: M.attributes[attr].levels[values[attr]], status: status, text: text };
    });
    return '<div class="service-gap-grid">' + rows.map(function (row) { return '<div class="service-gap-row"><span class="fit-status fit-status--' + fitStatusClass(row.status) + '">' + esc(fitStatusLabel(row.status)) + '</span><div><strong>' + esc(row.label) + '</strong><p>' + esc(row.target) + '</p><p class="small muted">' + esc(row.text) + '</p></div></div>'; }).join('') + '</div>';
  }

  function configurationResultSummary(values) {
    const youth = M.predictedSupportUncertainty(values, 'adolescent');
    const parent = M.predictedSupportUncertainty(values, 'parent');
    return [
      '<div class="simulator-result-grid">',
        supportMetricCard('Predicted adolescent support', youth, 'Modelled preference for this support configuration compared with the simulated opt-out benchmark. It is not observed uptake.'),
        supportMetricCard('Predicted parent/carer endorsement', parent, 'Calculated from the separate simulated parent/carer preference model. It is not an average of youth and parent preferences.'),
        '<div class="sim-support-card"><span class="metadata-label">Adolescent-parent difference</span><strong class="sim-support-card__value">' + Math.abs((youth.mean-parent.mean)*100).toFixed(0) + ' pp</strong><div class="sim-support-card__interval">Direction: ' + (youth.mean >= parent.mean ? 'higher adolescent support' : 'higher parent/carer endorsement') + '</div><p>The difference helps identify configurations that may need more family discussion.</p></div>',
      '</div>',
      familySupportMatrix(youth,parent)
    ].join('');
  }

  function renderBuildPathwayTab() {
    const values = state.simulator.current;
    const youth = M.predictedSupportUncertainty(values, 'adolescent');
    const parent = M.predictedSupportUncertainty(values, 'parent');
    const matches = SM && SM.configurationMatches ? SM.configurationMatches(values) : [];
    return [
      '<section class="simulator-build">',
        '<div class="simulator-workbench">',
          '<div class="simulator-controls">',
            '<div class="section-heading"><p class="eyebrow">Build a pathway</p><h2>Configure an early anxiety support model</h2><p>Change any feature. The separate simulated adolescent and parent/carer predictions update immediately.</p></div>',
            '<div class="simulator-form">' + Object.keys(M.attributes).map(function (attr) { return simulatorSelect(attr, values, 'sim-current', false); }).join('') + '</div>',
          '</div>',
          '<div class="simulator-live" aria-live="polite">',
            '<p class="eyebrow">Live simulated prediction</p><h2>Your configured pathway</h2>',
            configurationMiniSummary(values),
            configurationResultSummary(values),
            '<p class="small muted">Predictions are choice-model outputs from synthetic coefficients. They are not observed uptake, clinical effectiveness, or a forecast of treatment completion.</p>',
          '</div>',
        '</div>',

        '<section class="top-gap-48"><div class="section-heading"><p class="eyebrow">What is driving the predictions?</p><h2>See which features help and which changes could improve support</h2></div><div class="two-column-analysis"><div><h3>Adolescents</h3>' + simulatorDrivers(values,'adolescent') + '<h4 class="top-gap-24">Highest one-feature gains</h4>' + effectList(values,'adolescent',4) + '</div><div><h3>Parents and carers</h3>' + simulatorDrivers(values,'parent') + '<h4 class="top-gap-24">Highest one-feature gains</h4>' + effectList(values,'parent',4) + '</div></div></section>',

        '<section class="top-gap-48"><div class="section-heading"><p class="eyebrow">Preference heterogeneity</p><h2>Who is this configuration more or less likely to work for?</h2><p>The predicted percentages below are class-specific modelled preference, not clinical outcomes.</p></div><div class="two-column-analysis"><div><h3>Adolescent preference patterns</h3>' + segmentSupportTable(values,'adolescent') + '</div><div><h3>Parent/carer preference patterns</h3>' + segmentSupportTable(values,'parent') + '</div></div></section>',

        '<section class="top-gap-48"><div class="section-heading"><p class="eyebrow">Existing Australian pathways</p><h2>How closely do published service features resemble this design?</h2><p>This is a feature comparison, not an endorsement. Missing or local information is shown as something to check rather than guessed.</p></div>' + (matches.length ? '<div class="trusted-match-list">' + matches.slice(0,4).map(configServiceMatchCard).join('') + '</div>' : '<p>No trusted-service catalogue is available.</p>') + '</section>',

        '<section class="top-gap-48"><div class="section-heading"><p class="eyebrow">Service design gap</p><h2>Which parts of the preferred design are clearly represented in existing pathways?</h2><p>This highlights where national provider information shows a match and where a future local-service data connection would be needed.</p></div>' + serviceGapSummary(values) + '<div class="au-callout top-gap-24"><h3>Route to live local matching</h3><p>Healthdirect Australia supports standards-based FHIR integration with the National Health Services Directory. A mature TAYA-STEPS deployment could use that infrastructure after formal onboarding rather than maintaining a separate private directory.</p><a class="au-btn au-btn--secondary" href="https://about.healthdirect.gov.au/what-we-do/portfolio/nhsd/integration-hub" target="_blank" rel="noopener noreferrer">NHSD integration information</a></div></section>',
      '</section>'
    ].join('');
  }

  function renderCompareDesignsTab() {
    const a = state.simulator.current;
    const b = state.simulator.comparison;
    const result = M.compareConfigurations(a,b);
    return [
      '<section class="simulator-compare">',
        '<div class="section-heading"><p class="eyebrow">Compare two designs</p><h2>Current design versus proposed design</h2><p>Change the proposed configuration and see the predicted change in adolescent support and parent/carer endorsement.</p></div>',
        '<div class="design-compare-grid">',
          '<div class="design-config-card"><h3>Design A</h3><p class="small muted">Uses the current pathway from the Build tab.</p>' + configurationMiniSummary(a) + '</div>',
          '<div class="design-config-card"><h3>Design B</h3><div class="simulator-form simulator-form--compact">' + Object.keys(M.attributes).map(function (attr) { return simulatorSelect(attr,b,'sim-compare',false); }).join('') + '</div></div>',
        '</div>',
        '<div class="compare-outcome-table top-gap-32"><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Outcome</th><th>Design A</th><th>Design B</th><th>Predicted change</th></tr></thead><tbody>',
          '<tr><th scope="row">Adolescent support</th><td>' + simPercent(result.a.youth.mean,0) + '</td><td>' + simPercent(result.b.youth.mean,0) + '</td><td><strong>' + percentagePoint(result.change.youth,1) + '</strong></td></tr>',
          '<tr><th scope="row">Parent/carer endorsement</th><td>' + simPercent(result.a.parent.mean,0) + '</td><td>' + simPercent(result.b.parent.mean,0) + '</td><td><strong>' + percentagePoint(result.change.parent,1) + '</strong></td></tr>',
        '</tbody></table></div></div>',
        '<div class="au-callout top-gap-24"><h3>What changed?</h3><p>' + (result.changedAttributes.length ? result.changedAttributes.map(function(attr){ return M.attributes[attr].short + ': ' + M.attributes[attr].levels[a[attr]] + ' → ' + M.attributes[attr].levels[b[attr]]; }).join('; ') : 'The two configurations are currently identical.') + '</p></div>',
        '<div class="action-row"><button class="au-btn au-btn--secondary" id="copy-comparison-to-current" type="button">Use Design B as my current design</button></div>',
      '</section>'
    ].join('');
  }

  function optimiserResultCard(title, row, purpose, buttonId) {
    if (!row) return '<div class="optimiser-card"><h3>' + esc(title) + '</h3><p>No configuration satisfies the selected constraints.</p></div>';
    return '<article class="optimiser-card"><p class="eyebrow">' + esc(purpose) + '</p><h3>' + esc(title) + '</h3>' + configurationMiniSummary(row.values) + '<div class="optimiser-metrics"><span>Adolescent <strong>' + simPercent(row.youth,0) + '</strong></span><span>Parent/carer <strong>' + simPercent(row.parent,0) + '</strong></span><span>Gap <strong>' + Math.abs((row.youth-row.parent)*100).toFixed(0) + ' pp</strong></span></div><button class="au-btn au-btn--secondary au-btn--small" id="' + esc(buttonId) + '" type="button">Use this design</button></article>';
  }

  function renderOptimiseTab() {
    const c = state.simulator.constraints;
    const opt = M.optimiseConfigurations(c);
    return [
      '<section class="simulator-optimise">',
        '<div class="section-heading"><p class="eyebrow">Improve a service under constraints</p><h2>Fix the features the service cannot change</h2><p>TAYA-STEPS searches all 486 combinations in this six-attribute demonstration. The family-balance result maximises the lower of the two separate predictions, so neither perspective is averaged away.</p></div>',
        '<div class="constraint-panel"><div class="simulator-form">' + Object.keys(M.attributes).map(function(attr){ return simulatorSelect(attr,c,'sim-constraint',true); }).join('') + '</div><div class="constraint-count"><strong>' + esc(String(opt.count)) + '</strong><span>configurations satisfy the current constraints</span></div></div>',
        '<div class="optimiser-grid top-gap-32">',
          optimiserResultCard('Highest adolescent support',opt.youthBest,'Youth-priority design','use-opt-youth'),
          optimiserResultCard('Highest parent/carer endorsement',opt.parentBest,'Parent-priority design','use-opt-parent'),
          optimiserResultCard('Highest support across both groups',opt.balanced,'Family balance without averaging','use-opt-balanced'),
        '</div>',
        '<div class="au-callout top-gap-24"><h3>How to use this responsibly</h3><p>These optimisation outputs show modelled preference under synthetic coefficients. A real service still needs clinical, workforce, equity, cost and safety constraints before any configuration is considered implementable.</p></div>',
      '</section>'
    ].join('');
  }

  function nationalDifferenceTable() {
    const rows = M.populationComparison();
    return '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Service feature</th><th>Adolescent importance</th><th>Parent/carer importance</th><th>Absolute difference</th></tr></thead><tbody>' + rows.map(function(row){ return '<tr><th scope="row">' + esc(row.label) + '</th><td>' + row.adolescent + '%</td><td>' + row.parent + '%</td><td><strong>' + row.gap + ' pp</strong></td></tr>'; }).join('') + '</tbody></table></div>';
  }

  function renderPopulationEvidenceTab(role) {
    const national = M.populationSummary(role);
    return [
      '<section class="population-tab">',
        '<div class="section-heading"><p class="eyebrow">' + esc(role === 'parent' ? 'Parent/carer DCE model' : 'Adolescent DCE model') + '</p><h2>' + esc(role === 'parent' ? 'What parents and carers value in the simulated model' : 'What young people value in the simulated model') + '</h2><p>This is synthetic matched-DCE evidence for demonstration only. The two population models are estimated and displayed separately.</p></div>',
        '<div class="evidence-bars evidence-bars--wide">' + national.attributeImportance.map(nationalImportanceBar).join('') + '</div>',
        '<section class="top-gap-40"><h3>Highest and lowest valued levels</h3><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Feature</th><th>Highest valued level</th><th>Lowest valued level</th></tr></thead><tbody>' + national.levelSummary.map(function(row){ return '<tr><th scope="row">' + esc(row.short) + '</th><td>' + esc(row.preferred.label) + '</td><td>' + esc(row.leastPreferred.label) + '</td></tr>'; }).join('') + '</tbody></table></div></section>',
        '<section class="top-gap-40"><h3>Simulated preference patterns</h3><div class="segment-grid">' + national.classShares.map(function(row){ return '<article class="segment-card"><div class="segment-card__share">' + simPercent(row.probability,0) + '</div><h3>' + esc(row.label) + '</h3><p>' + esc(segmentSummaryV15(row.id,role)) + '</p></article>'; }).join('') + '</div></section>',
      '</section>'
    ].join('');
  }

  function segmentSummaryV15(classId, role) {
    const youth = {
      flexible_autonomy:'Places greater weight on choice of contact mode and on the young person having more control over parent or carer involvement.',
      fast_start:'Places particularly strong weight on starting support quickly.',
      guided_continuity:'Places greater weight on structured practitioner support and seeing the same practitioner.',
      family_partnership:'Places greater weight on regular parent or carer involvement, structured support and continuity.'
    };
    const parent = {
      guided_reassurance:'Places greater weight on structured professional support, continuity and regular family involvement.',
      balanced_partnership:'Values professional support, continuity and involvement at key points while retaining some flexibility.',
      rapid_access_parent:'Places particularly strong weight on rapid access and low cost.',
      autonomy_supportive_parent:'Places greater weight on the young person having choice over contact and family involvement.'
    };
    return (role === 'parent' ? parent[classId] : youth[classId]) || 'A distinct synthetic preference pattern across the six service features.';
  }

  function renderDifferenceTab() {
    const values = state.simulator.current;
    const youth = M.predictedSupportUncertainty(values,'adolescent');
    const parent = M.predictedSupportUncertainty(values,'parent');
    return [
      '<section class="population-tab">',
        '<div class="section-heading"><p class="eyebrow">Matched perspectives</p><h2>Where adolescent and parent/carer preferences differ</h2><p>The two simulated DCE models are kept separate. Differences are visible rather than hidden inside a combined score.</p></div>',
        nationalDifferenceTable(),
        '<div class="top-gap-40"><h3>For the configuration currently built</h3>' + configurationMiniSummary(values) + configurationResultSummary(values) + '</div>',
        '<div class="au-callout top-gap-24"><h3>Why the distinction matters</h3><p>A service feature can increase adolescent support while having a smaller or opposite effect on parent/carer endorsement. TAYA-STEPS uses that difference to identify where a family discussion or alternative configuration may be useful.</p></div>',
      '</section>'
    ].join('');
  }

  function renderPopulationSimulator(tab) {
    state.simulator.activeTab = tab || state.simulator.activeTab || 'build';
    const t = state.simulator.activeTab;
    const tabs = [
      {id:'build',label:'Build a pathway'},
      {id:'young',label:'Young people'},
      {id:'parent',label:'Parents and carers'},
      {id:'difference',label:'Where they differ'},
      {id:'compare',label:'Compare designs'},
      {id:'optimise',label:'Improve a design'}
    ];
    let content = '';
    if (t === 'young') content = renderPopulationEvidenceTab('adolescent');
    else if (t === 'parent') content = renderPopulationEvidenceTab('parent');
    else if (t === 'difference') content = renderDifferenceTab();
    else if (t === 'compare') content = renderCompareDesignsTab();
    else if (t === 'optimise') content = renderOptimiseTab();
    else content = renderBuildPathwayTab();

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container">',
        '<div class="results-header"><div><p class="eyebrow">National Preference &amp; Service Design Simulator</p><h1>Turn simulated DCE results into service-design decisions</h1><p class="au-introduction">Configure a support pathway and see separate predicted adolescent support and parent/carer endorsement, uncertainty, preference heterogeneity, likely gains from redesign and overlap with existing Australian pathways.</p></div><div class="results-header__meta"><p><strong>Simulated dyads:</strong> ' + esc(String(M.simulatedNationalDyads || 1500)) + '</p><p><strong>Adolescent model:</strong> 4 preference patterns</p><p><strong>Parent/carer model:</strong> 4 separate preference patterns</p><p><strong>Possible configurations:</strong> 486</p></div></div>',
        '<div class="au-callout"><h2>How to read the predictions</h2><p>“Predicted support” and “predicted endorsement” are modelled choice probabilities against synthetic opt-out benchmarks. They are not observed uptake, clinical effectiveness or treatment outcomes. All DCE numbers on this page are simulated.</p></div>',
        '<nav class="simulator-tabs" aria-label="DCE simulator sections">' + tabs.map(function(row){ return '<button class="simulator-tab' + (row.id===t?' simulator-tab--active':'') + '" type="button" data-simulator-tab="' + esc(row.id) + '" aria-pressed="' + (row.id===t?'true':'false') + '">' + esc(row.label) + '</button>'; }).join('') + '</nav>',
        '<div class="simulator-tab-content">' + content + '</div>',
        '<div class="action-row top-gap-48"><button class="au-btn au-btn--large" id="sim-personal" type="button">Find my best-fit support</button><button class="au-btn au-btn--secondary" id="sim-home" type="button">Back to overview</button></div>',
      '</div></section>'
    ].join('');

    wireResearchStrip();
    document.querySelectorAll('[data-simulator-tab]').forEach(function(button){ button.addEventListener('click',function(){ renderPopulationSimulator(button.dataset.simulatorTab); }); });
    document.querySelectorAll('[data-sim-prefix="sim-current"]').forEach(function(select){ select.addEventListener('change',function(){ state.simulator.current[select.dataset.simAttr]=select.value; renderPopulationSimulator('build'); }); });
    document.querySelectorAll('[data-sim-prefix="sim-compare"]').forEach(function(select){ select.addEventListener('change',function(){ state.simulator.comparison[select.dataset.simAttr]=select.value; renderPopulationSimulator('compare'); }); });
    document.querySelectorAll('[data-sim-prefix="sim-constraint"]').forEach(function(select){ select.addEventListener('change',function(){ state.simulator.constraints[select.dataset.simAttr]=select.value; renderPopulationSimulator('optimise'); }); });
    const copy = document.getElementById('copy-comparison-to-current'); if (copy) copy.addEventListener('click',function(){ state.simulator.current=Object.assign({},state.simulator.comparison); renderPopulationSimulator('build'); });
    [['use-opt-youth','youthBest'],['use-opt-parent','parentBest'],['use-opt-balanced','balanced']].forEach(function(pair){ const b=document.getElementById(pair[0]); if(b) b.addEventListener('click',function(){ const opt=M.optimiseConfigurations(state.simulator.constraints)[pair[1]]; if(opt){ state.simulator.current=Object.assign({},opt.values); renderPopulationSimulator('build'); } }); });
    document.getElementById('sim-personal').addEventListener('click',renderAcknowledgement);
    document.getElementById('sim-home').addEventListener('click',renderHome);
    scrollToMain();
  }

  function renderSimulatedEvidence() { renderPopulationSimulator('young'); }

  function renderStudyModeUnavailable() {
    setMode('participant');
    app.innerHTML = [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Live research deployment</p><h1>This public demonstration is not configured for participant data collection</h1>',
        '<div class="study-disabled top-gap-24"><h2>What a live deployment requires</h2><p>A live research deployment requires an approved participant pathway, a locked empirical DCE model, a locked service scenario, secure data submission and a valid participant role link. Those controls are intentionally disabled in this public demonstration.</p></div>',
        '<div class="action-row"><a class="au-btn" href="' + esc(location.pathname) + '">Return to demonstration</a></div>',
      '</div></section>'
    ].join('');
    scrollToMain();
  }

  function renderFeasibilityEvaluation() {
    R.log('feasibility_evaluation_opened', {});
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Prospective online feasibility evaluation</p>',
        '<h1>How the personalised recommendation process will be tested</h1>',
        '<p class="au-introduction">The first prospective evaluation is designed to answer a focused question: can population DCE evidence be converted into a short, understandable and sufficiently predictive personalised recommendation process for new adolescents and their parents or carers?</p>',
        '<div class="evaluation-summary top-gap-24">',
          '<div><span>Planned sample</span><strong>80 dyads</strong><p>new adolescent-parent/carer dyads, aged 12 to 15</p></div>',
          '<div><span>Delivery</span><strong>Online</strong><p>the recommendation process can be tested without a clinic delivering the simulated configurations</p></div>',
          '<div><span>Primary focus</span><strong>Feasibility</strong><p>completion, burden, prediction, acceptability and family decision workflow</p></div>',
        '</div>',
        '<div class="study3-bridge top-gap-32"><h2>How the research programme connects</h2><div class="study3-bridge__grid"><div><strong>1. Define the decision</strong><p>Co-design establishes the service features, realistic levels, feasible combinations and age-appropriate wording.</p></div><div><strong>2. Estimate national preferences</strong><p>A national DCE estimates adolescent and parent/carer preferences, heterogeneity and parameter uncertainty.</p></div><div><strong>3. Test personalisation</strong><p>The fixed DCE model is then applied prospectively to 80 new dyads using the short TAYA-STEPS pathway.</p></div></div></div>',
        '<div class="study3-flow top-gap-32">',
          studyStep('1','Independent young-person entry','After the approved eligibility and consent or assent pathway, the young person opens a private role link.'),
          studyStep('2','Five adaptive preference choices','The national DCE model is the starting point. Each confirmed response updates the individual preference profile.'),
          studyStep('3','Three hold-out validation choices','These final comparisons do not update the profile. They test whether the abbreviated model predicts choices it has not already used.'),
          studyStep('4','Personalised recommendation','Only configurations in the locked service scenario are ranked. The young person sees leading options, reasons, compromises and recommendation uncertainty.'),
          studyStep('5','Independent parent or carer assessment','The parent or carer completes the same process through a separate role link. Their answers remain independent.'),
          studyStep('6','Concordance and decision status','The two profiles are compared without averaging them. The dyad can select an option, select none, say they are not ready, or prefer further discussion.'),
          studyStep('7','Feasibility outcomes','The evaluation records completion, time, uncertain responses, prediction performance, recommendation stability, acceptability, decision usefulness and dyad completion.'),
          studyStep('8','Progression decision','Progression criteria are specified before recruitment. The results determine whether the tool is ready for service-embedded evaluation or requires further modification.'),
        '</div>',
        '<div class="au-callout top-gap-32"><h2>What this evaluation will not establish</h2><p>It will not test whether TAYA-STEPS improves anxiety symptoms, determine treatment effectiveness, or show that the simulated service configurations are currently available in a real service.</p></div>',
        '<div class="action-row"><button class="au-btn" id="evaluation-start-demo" type="button">Run the demonstration pathway</button><button class="au-btn au-btn--secondary" id="evaluation-back" type="button">Back to overview</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('evaluation-start-demo').addEventListener('click', renderAcknowledgement);
    document.getElementById('evaluation-back').addEventListener('click', renderHome);
    scrollToMain();
  }

  function studyStep(number, title, text) {
    return '<div class="study3-step"><div class="study3-step__number">' + esc(number) + '</div><div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div></div>';
  }

  function stepCard(number, title, text) {
    return '<div class="step-card"><span class="step-number">' + number + '</span><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div>';
  }

  function researcherScenarioControls() {
    return [
      '<div class="research-panel top-gap-24">',
        '<h3>Simulation service-menu control</h3>',
        '<p>Changing the scenario changes which service configurations can enter the recommendation set. It does not change the simulated DCE coefficients.</p>',
        '<div class="au-form__item top-gap-16">',
          '<label for="scenario-select">Active service menu</label>',
          '<select class="au-select" id="scenario-select">',
            M.scenarios.map(function (scenario) { return '<option value="' + esc(scenario.id) + '"' + (scenario.id === state.activeScenarioId ? ' selected' : '') + '>' + esc(scenario.label) + '</option>'; }).join(''),
          '</select>',
        '</div>',
      '</div>'
    ].join('');
  }

  function wireScenarioControls() {
    const select = document.getElementById('scenario-select');
    if (!select) return;
    select.addEventListener('change', function () {
      state.activeScenarioId = select.value;
      state.filters = { adolescent: null, parent: null };
      R.setScenario(state.activeScenarioId);
      renderHome();
    });
  }

  function renderResearcherOverview() {
    if (requestedMode() === 'study' || C.allowResearcherView === false) { renderHome(); return; }
    setMode('researcher');
    const record = R.getRecord();
    const scenario = M.getScenario(state.activeScenarioId);
    const national = M.populationSummary();
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container">',
        '<div class="results-header"><div><p class="eyebrow">Methods and simulation details</p><h1>How TAYA-STEPS produces a personalised ranking</h1><p class="au-introduction">This view exposes the simulated population model, adaptive choice logic, service-menu constraints, uncertainty analysis, validation design and research record used by the demonstration.</p></div><div class="results-header__meta"><p><strong>Build:</strong> ' + esc(C.build) + '</p><p><strong>Model:</strong> ' + esc(M.MODEL_VERSION) + '</p><p><strong>Service menu:</strong> ' + esc(scenario.version) + '</p><p><strong>Data mode:</strong> ' + esc(C.dataMode) + '</p></div></div>',
        '<div class="research-grid">',
          researchCard('Population priors', 'The simulated matched DCE contains separate adolescent and parent/carer models. Each starts with four preference patterns whose class shares form the relevant prior for a new user.'),
          researchCard('Adaptive elicitation', 'Five tasks are selected sequentially using class-specific choice probabilities and posterior-weighted task discrimination. An unsure response is recorded without changing the posterior.'),
          researchCard('Held-out validation', 'Three comparisons are withheld from personalisation. They are used only to assess how well the short model predicts subsequent choices.'),
          researchCard('Service-menu constraint', 'Only configurations marked available in the active service menu are ranked. An optional must-have requirement can narrow the set further.'),
          researchCard('Recommendation uncertainty', 'Repeated parameter draws show how often the leading options retain their rank when the simulated DCE coefficients vary.'),
          researchCard('Dyad separation', 'Young-person and parent/carer profiles are estimated independently. Concordance is displayed without averaging the two preference profiles.'),
        '</div>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Simulated national DCE summary</h2><p>The participant-facing evidence page shows the same source model in plain language.</p></div><div class="metric-grid">' + metricCard('Simulated dyads', String(national.dyads)) + metricCard('Attributes', String(Object.keys(M.attributes).length)) + metricCard('Preference patterns', '4 adolescent + 4 parent/carer') + metricCard('Parameter draws', String(M.SIMULATED_DRAWS)) + '</div><div class="action-row"><button class="au-btn au-btn--secondary" id="methods-evidence" type="button">Open simulated DCE results</button></div></section>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Latent preference-pattern prior</h2><p>These are synthetic model inputs, not empirical estimates.</p></div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Simulated preference pattern</th><th>Prior probability</th><th>Interpretation</th></tr></thead><tbody>' + national.classShares.map(function(row){ return '<tr><td>' + esc(row.label) + '</td><td>' + pct(row.probability,0) + '</td><td>' + esc(segmentSummary(row.id)) + '</td></tr>'; }).join('') + '</tbody></table></div></section>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Service-menu constraint</h2><p>' + esc(scenario.description) + '</p></div>' + researcherScenarioControls() + '<div class="compare-table-wrap top-gap-24"><table class="compare-table"><thead><tr><th>Configuration</th><th>Included</th><th>Reason</th></tr></thead><tbody>' + M.serviceOptions.map(function(option){ const entry=scenario.availability[option.id]; return '<tr><td><strong>' + esc(option.name) + '</strong></td><td>' + (entry.available ? 'Yes' : 'No') + '</td><td>' + esc(entry.reason) + '</td></tr>'; }).join('') + '</tbody></table></div></section>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Current demonstration record</h2><p>The record remains in browser memory unless it is downloaded. The public demonstration has no remote research endpoint.</p></div><div class="metric-grid">' + metricCard('Session ID', record.sessionId) + metricCard('Dyad ID', record.dyadId) + metricCard('Events logged', String(record.events.length)) + metricCard('Remote endpoint', C.studyEndpoint ? 'Configured' : 'Not configured') + '</div><div class="action-row"><button class="au-btn" id="research-download" type="button">Download JSON record</button><button class="au-btn au-btn--secondary" id="research-start" type="button">Start personalised demonstration</button><button class="au-btn au-btn--tertiary" id="research-home" type="button">Back to overview</button></div></section>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    wireScenarioControls();
    document.getElementById('methods-evidence').addEventListener('click', renderSimulatedEvidence);
    document.getElementById('research-download').addEventListener('click', function () { R.download(); });
    document.getElementById('research-start').addEventListener('click', function () { setMode('participant'); renderAcknowledgement(); });
    document.getElementById('research-home').addEventListener('click', function(){ setMode('participant'); renderHome(); });
    scrollToMain();
  }

  function researchCard(title, text) {
    return '<article class="research-card"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></article>';
  }

  function metricCard(label, value) {
    return '<div class="metric-card"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
  }

  function renderAcknowledgement() {
    R.log('acknowledgement_opened', { role: 'adolescent' });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure">',
        '<p class="eyebrow">Before you begin</p>',
        '<h1>This demonstration uses simulated preference evidence</h1>',
        '<p class="au-introduction">You can explore the full personalised recommendation pathway without entering identifying information. Nothing you choose here requests or books care.</p>',
        '<div class="au-callout au-callout--warning"><h2>What is simulated</h2><p>The national DCE results, preference patterns, service configurations, service availability and resulting recommendations are synthetic. They demonstrate the method and user experience only.</p></div>',
        '<fieldset class="au-fieldset top-gap-32" id="ack-fieldset"><legend>Before continuing, please confirm:</legend>',
          checkbox('ack-1', 'I understand that the DCE results and service options in this demonstration are simulated.'),
          checkbox('ack-2', 'I understand that the output ranks preference fit, not clinical effectiveness.'),
          checkbox('ack-3', 'I understand that the demonstration does not diagnose anxiety or book a service.'),
          checkbox('ack-4', 'I understand that a non-identifying session record is kept in browser memory so the demonstration workflow can be reviewed.'),
        '</fieldset>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="ack-continue" type="button" disabled>Continue</button><button class="au-btn au-btn--tertiary" id="ack-back" type="button">Back</button></div>',
      '</div></section>'
    ].join('');
    const boxes = ['ack-1','ack-2','ack-3','ack-4'].map(function(id){ return document.getElementById(id); });
    const continueButton = document.getElementById('ack-continue');
    boxes.forEach(function(box){ box.addEventListener('change', function(){ continueButton.disabled = !boxes.every(function(x){ return x.checked; }); }); });
    continueButton.addEventListener('click', function(){ state.acknowledgementComplete = true; R.log('acknowledgement_completed', { role: 'adolescent' }); renderDecisionAndFeatureGuide(); });
    document.getElementById('ack-back').addEventListener('click', renderHome);
    scrollToMain();
  }

  function checkbox(id, text) {
    return '<div class="au-form__item-type--checkbox"><div class="au-control-input"><input class="au-control-input__input" type="checkbox" id="' + id + '"><label class="au-control-input__text" for="' + id + '">' + esc(text) + '</label></div></div>';
  }

  function renderDecisionAndFeatureGuide() {
    R.log('feature_guide_opened', { role: 'adolescent' });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="decision-banner">',
            '<p class="eyebrow">The decision</p>',
            '<h1>Which way of receiving early anxiety support would work best for you?</h1>',
            '<p>The options in this demonstration compare <strong>how support is organised and delivered</strong>. TAYA-STEPS does not decide whether you need treatment or which treatment is clinically best.</p>',
          '</div>',
          '<div class="section-heading top-gap-40"><h2>Six features you will compare</h2><p>Open any feature for a short explanation. The same six features appear in every choice so you can compare options consistently.</p></div>',
          '<div class="feature-guide">',
            Object.keys(M.attributes).map(function (attr) {
              const a = M.attributes[attr];
              return '<details class="feature-guide__item"><summary><span>' + esc(a.label) + '</span><span class="summary-hint">What does this mean?</span></summary><div><p>' + esc(a.help) + '</p><ul>' + Object.keys(a.levels).map(function (level) { return '<li>' + esc(a.levels[level]) + '</li>'; }).join('') + '</ul></div></details>';
            }).join(''),
          '</div>',
          '<div class="au-callout"><h2>How to answer</h2><p>Choose the option that would work better for you. If both would work about the same, say so. If you cannot decide or do not understand enough to choose, select <strong>I am not sure</strong>. Those responses are handled differently in the model.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="features-continue" type="button">Start my five choices</button><button class="au-btn au-btn--tertiary" id="features-back" type="button">Back</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('features-continue').addEventListener('click', function () {
      state.featureGuideSeen = true;
      R.log('feature_guide_completed', { role: 'adolescent' });
      state.person = 'adolescent';
      startAdaptiveTask();
    });
    document.getElementById('features-back').addEventListener('click', renderAcknowledgement);
    scrollToMain();
  }

  function randomFlip() {
    if (window.crypto && window.crypto.getRandomValues) {
      const value = new Uint32Array(1); window.crypto.getRandomValues(value); return (value[0] & 1) === 1;
    }
    return Math.random() < 0.5;
  }

  function preparePresentation(task, isValidation) {
    const profile = activeProfile();
    if (profile.currentPresentation && profile.currentPresentation.taskId === task.id && profile.currentPresentation.isValidation === isValidation) return profile.currentPresentation;
    const flipped = randomFlip();
    const presentation = { taskId: task.id, isValidation: isValidation, flipped: flipped };
    profile.currentPresentation = presentation;
    return presentation;
  }

  function displayTask(task, presentation) {
    return presentation.flipped ? { id: task.id, a: task.b, b: task.a } : task;
  }

  function mapDisplayedAnswer(answer, presentation) {
    if (!presentation.flipped) return answer;
    if (answer === 'a') return 'b';
    if (answer === 'b') return 'a';
    return answer;
  }

  function startAdaptiveTask() {
    const profile = activeProfile();
    if (profile.answers.length >= ADAPTIVE_TASKS) { if (evaluationMode()) renderValidationIntro(); else { profile.validationCompleted = true; finishProfile(); } return; }
    const task = M.selectNextTask(profile.posterior, profile.usedTaskIds, state.person);
    if (!task) { if (evaluationMode()) renderValidationIntro(); else { profile.validationCompleted = true; finishProfile(); } return; }
    profile.currentTask = task;
    profile.currentTaskStartedAt = performance.now();
    profile.currentPresentation = null;
    const presentation = preparePresentation(task, false);
    R.log('adaptive_task_presented', { role: state.person, taskNumber: profile.answers.length + 1, taskId: task.id, flipped: presentation.flipped, differingAttributes: M.differentAttributes(task) });
    renderChoiceTask(task, false);
  }

  function renderChoiceTask(task, isValidation) {
    const profile = activeProfile();
    const number = isValidation ? profile.validationAnswers.length + 1 : profile.answers.length + 1;
    const total = isValidation ? VALIDATION_TASKS : ADAPTIVE_TASKS;
    const presentation = preparePresentation(task, isValidation);
    const shownTask = displayTask(task, presentation);
    const differing = M.differentAttributes(shownTask);
    const progressText = isValidation ? 'Final comparison ' + number + ' of ' + total : 'Preference choice ' + number + ' of ' + total;
    const intro = isValidation ? 'These final comparisons check how well the short preference model predicts choices. They do not change your preference profile.' : 'Focus on the features that matter to you. Features with different levels are highlighted.';
    app.innerHTML = researchStatusStrip() + [
      '<div class="progress-region"><div class="container progress-wrap"><div class="progress-meta"><strong>' + esc(progressText) + '</strong><span>' + number + '/' + total + '</span></div><div class="progress-track" aria-hidden="true"><div class="progress-bar" style="width:' + Math.round(number / total * 100) + '%"></div></div></div></div>',
      '<section class="page-shell page-shell--compact"><div class="container">',
        '<div class="choice-heading"><p class="eyebrow">' + (isValidation ? 'Validation check' : roleLabel() + ' preference check') + '</p><h1>Which support setup would work better for you?</h1><p>' + esc(intro) + '</p></div>',
        '<div class="choice-grid">' + choiceCard('a','Option A',shownTask.a,differing) + choiceCard('b','Option B',shownTask.b,differing) + '</div>',
        '<div class="choice-secondary" aria-label="Other response options"><button class="au-btn au-btn--secondary" type="button" data-answer="same">These would work about the same</button><button class="au-btn au-btn--secondary" type="button" data-answer="unsure">I am not sure</button></div>',
        '<p class="choice-note">“About the same” means you see little preference between the two. “I am not sure” means you do not have enough confidence to choose. An unsure response is recorded but does not change your preference profile.</p>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    document.querySelectorAll('[data-answer]').forEach(function (button) {
      button.addEventListener('click', function () { renderAnswerConfirmation(task, button.dataset.answer, isValidation, presentation); });
    });
    scrollToMain();
  }

  function choiceCard(side, title, values, differing) {
    return ['<article class="choice-card" aria-label="' + esc(title) + '">','<div class="choice-card__header"><h2>' + esc(title) + '</h2></div>','<div class="choice-card__body"><dl>',Object.keys(M.attributes).map(function (attr) { const different = differing.indexOf(attr) !== -1; return '<div class="attribute-row' + (different ? ' attribute-row--different' : '') + '"><dt>' + esc(M.attributes[attr].short) + (different ? '<span class="difference-badge">Different</span>' : '') + '</dt><dd>' + esc(M.attributes[attr].levels[values[attr]]) + '</dd></div>'; }).join(''),'</dl></div>','<div class="choice-card__footer"><button class="au-btn au-btn--large" type="button" data-answer="' + side + '">Choose ' + esc(title) + '</button></div>','</article>'].join('');
  }

  function answerLabel(answer) {
    return { a: 'Option A', b: 'Option B', same: 'These would work about the same', unsure: 'I am not sure' }[answer] || answer;
  }

  function renderAnswerConfirmation(task, displayedAnswer, isValidation, presentation) {
    const profile = activeProfile();
    const underlyingAnswer = mapDisplayedAnswer(displayedAnswer, presentation);
    profile.pendingAnswer = {
      taskId: task.id,
      displayedAnswer: displayedAnswer,
      underlyingAnswer: underlyingAnswer,
      isValidation: isValidation,
      presentation: presentation,
      decisionSeconds: msToSeconds(performance.now() - profile.currentTaskStartedAt),
      confirmationStartedAt: performance.now()
    };
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell page-shell--compact"><div class="container measure">',
        '<p class="eyebrow">Check your answer</p><h1>Is this what you meant?</h1>',
        '<div class="confirm-panel"><span class="metadata-label">Your answer</span><p class="confirm-choice"><strong>' + esc(answerLabel(displayedAnswer)) + '</strong></p></div>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="confirm-answer" type="button">Confirm and continue</button><button class="au-btn au-btn--secondary" id="change-answer" type="button">Change my answer</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('confirm-answer').addEventListener('click', function () { handleChoiceAnswer(task, underlyingAnswer, displayedAnswer, isValidation, presentation); });
    document.getElementById('change-answer').addEventListener('click', function () { profile.pendingAnswer = null; R.log('answer_change_requested', { role: state.person, taskId: task.id, isValidation: isValidation }); renderChoiceTask(task, isValidation); });
    scrollToMain();
  }

  function handleChoiceAnswer(task, answer, displayedAnswer, isValidation, presentation) {
    const profile = activeProfile();
    const pending = profile.pendingAnswer || {};
    const elapsed = Number.isFinite(pending.decisionSeconds) ? pending.decisionSeconds : msToSeconds(performance.now() - profile.currentTaskStartedAt);
    const confirmationSeconds = pending.confirmationStartedAt ? msToSeconds(performance.now() - pending.confirmationStartedAt) : 0;
    profile.pendingAnswer = null;
    profile.currentPresentation = null;
    if (isValidation) {
      const prediction = M.predictTask(profile.posterior, task, state.person);
      profile.validationAnswers.push({ taskId: task.id, answer: answer, displayedAnswer: displayedAnswer, flipped: presentation.flipped, responseSeconds: elapsed, confirmationSeconds: confirmationSeconds, prediction: prediction });
      R.log('validation_answer', { role: state.person, taskId: task.id, answer: answer, displayedAnswer: displayedAnswer, flipped: presentation.flipped, responseSeconds: elapsed, confirmationSeconds: confirmationSeconds, prediction: prediction });
      announce('Your answer has been recorded.');
      logProfile(state.person);
      if (profile.validationAnswers.length >= VALIDATION_TASKS) { profile.validationCompleted = true; logProfile(state.person); finishProfile(); } else startValidationTask();
      return;
    }
    const before = profile.posterior.slice();
    const after = M.updatePosterior(before, task, answer, state.person);
    profile.posterior = after;
    profile.usedTaskIds.push(task.id);
    profile.answers.push({ taskId: task.id, answer: answer, displayedAnswer: displayedAnswer, flipped: presentation.flipped, responseSeconds: elapsed, confirmationSeconds: confirmationSeconds, posteriorBefore: before, posteriorAfter: after });
    R.log('adaptive_answer', { role: state.person, taskId: task.id, answer: answer, displayedAnswer: displayedAnswer, flipped: presentation.flipped, responseSeconds: elapsed, confirmationSeconds: confirmationSeconds, posteriorBefore: before, posteriorAfter: after, posteriorChanged: answer !== 'unsure' });
    announce('Your answer has been recorded.');
    logProfile(state.person);
    startAdaptiveTask();
  }

  function renderValidationIntro() {
    const profile = activeProfile();
    profile.currentTask = null;
    R.log('validation_intro_opened', { role: state.person });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Final comparisons</p>',
          '<h1>Three quick checks before your results</h1>',
          '<p class="au-introduction">Your preference profile is now fixed. The next three comparisons are used only to check how well the short preference model predicts choices it has not used to learn your profile.</p>',
          '<div class="au-callout"><h2>They will not change your result</h2><p>The recommendation engine will continue to use the preference profile estimated from your five adaptive choices. The three validation choices are stored separately.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="start-validation" type="button">Start final comparisons</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('start-validation').addEventListener('click', startValidationTask);
    scrollToMain();
  }

  function shuffledValidationOrder(profile) {
    if (profile.validationOrder && profile.validationOrder.length) return profile.validationOrder;
    const ids = M.validationTasks.map(function (task) { return task.id; });
    for (let i = ids.length - 1; i > 0; i -= 1) {
      let r = 0;
      if (window.crypto && window.crypto.getRandomValues) { const v = new Uint32Array(1); window.crypto.getRandomValues(v); r = v[0] / 4294967296; } else r = Math.random();
      const j = Math.floor(r * (i + 1));
      const tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp;
    }
    profile.validationOrder = ids;
    R.log('validation_order_created', { role: state.person, taskIds: ids.slice() });
    return ids;
  }

  function startValidationTask() {
    const profile = activeProfile();
    const order = shuffledValidationOrder(profile);
    const taskId = order[profile.validationAnswers.length];
    const task = M.validationTasks.find(function (row) { return row.id === taskId; });
    if (!task) { profile.validationCompleted = true; finishProfile(); return; }
    profile.currentTask = task;
    profile.currentTaskStartedAt = performance.now();
    profile.currentPresentation = null;
    const presentation = preparePresentation(task, true);
    R.log('validation_task_presented', { role: state.person, taskNumber: profile.validationAnswers.length + 1, taskId: task.id, flipped: presentation.flipped, order: order.slice() });
    renderChoiceTask(task, true);
  }

  function finishProfile() {
    const profile = activeProfile();
    profile.completed = true;
    profile.validationCompleted = true;
    const ranking = M.rankServices(profile.posterior, state.activeScenarioId, null, state.person);
    profile.recommendationSnapshot = recommendationSnapshot(ranking);
    logProfile(state.person);
    R.log('profile_completed', {
      role: state.person,
      validation: M.validationSummary(profile, profile.role),
      recommendation: profile.recommendationSnapshot
    });
    state.filters[state.person] = null;
    if (state.person === 'parent') renderParentResults();
    else renderResults();
  }

  function recommendationSnapshot(ranking) {
    if (!ranking.length) return null;
    const uncertainty = M.rankingUncertainty(activeProfile().posterior, state.activeScenarioId, currentFilter(state.person), state.person);
    return {
      scenarioId: state.activeScenarioId,
      optionIds: ranking.map(function (x) { return x.id; }),
      topOptionId: ranking[0].id,
      choiceShares: ranking.map(function (x) { return { id: x.id, share: x.choiceShare }; }),
      strength: ranking[0].rankingStrength,
      uncertainty: uncertainty
    };
  }

  function topPriorities(profile) {
    return M.attributeImportance(profile.posterior, profile.role || 'adolescent').slice(0, 3);
  }

  function renderResults() {
    state.person = 'adolescent';
    renderProfileResults('adolescent');
  }

  function renderParentResults() {
    state.person = 'parent';
    renderProfileResults('parent');
  }

  function renderProfileResults(role) {
    const profile = role === 'parent' ? state.parent : state.adolescent;
    const rankings = M.rankServices(profile.posterior, state.activeScenarioId, currentFilter(role), role);
    const unfiltered = M.rankServices(profile.posterior, state.activeScenarioId, null, role);
    const importance = M.attributeImportance(profile.posterior, role);
    const validation = M.validationSummary(profile, profile.role);
    const scenario = M.getScenario(state.activeScenarioId);
    const roleTitle = role === 'parent' ? 'Your parent or carer preference results' : 'Your preference results';
    const roleIntro = role === 'parent'
      ? 'These results were calculated from the parent or carer answers independently. The young person results remained hidden while this profile was completed.'
      : (profile.validationAnswers.length ? 'These results use your five adaptive choices. The three final validation comparisons did not change your preference profile.' : 'These results use your five adaptive choices. The public pathway stops here so you can get to your results quickly.');

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="results-header">',
            '<div><p class="eyebrow">' + esc(role === 'parent' ? 'Independent parent or carer profile' : 'Personalised preference profile') + '</p><h1>' + esc(roleTitle) + '</h1><p class="au-introduction">' + esc(roleIntro) + '</p></div>',
            '<div class="results-header__meta"><p><strong>Service menu:</strong> ' + esc(scenario.label) + '</p><p><strong>Feasible options before filtering:</strong> ' + unfiltered.length + '</p><p><strong>Adaptive choices:</strong> ' + profile.answers.length + '</p>' + (profile.validationAnswers.length ? '<p><strong>Validation choices:</strong> ' + profile.validationAnswers.length + '</p>' : '<p><strong>Validation:</strong> Not added in public mode</p>') + '</div>',
          '</div>',

          recommendationStrengthCallout(unfiltered),
          uncertaintyCallout(profile, role),

          populationToPersonalSection(profile),

          '<section class="support-style-card top-gap-32"><div><p class="eyebrow">Your support priorities in one sentence</p><h2>' + esc(supportStyleSummary(profile)) + '</h2><p>This is a preference summary, not a label or diagnosis. It is generated from the three service features carrying the most relative importance in your current profile.</p></div></section>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>What seems most important to you</h2><p>The first three features have the greatest relative importance after your five choices update the simulated population model.</p></div>',
            '<div class="preference-grid">',
              '<div class="preference-bars">' + importance.slice(0, 3).map(preferenceBar).join('') + '</div>',
              '<div class="profile-summary"><h3>Your top three</h3><ol>' + importance.slice(0, 3).map(function (row) { return '<li>' + esc(row.label) + '</li>'; }).join('') + '</ol><details><summary>See all six features</summary><div class="preference-bars top-gap-16">' + importance.map(preferenceBar).join('') + '</div></details></div>',
            '</div>',
          '</section>',

          '<section class="top-gap-48" id="recommendation-section">',
            '<div class="section-heading"><h2>' + (currentFilter(role) ? 'Recommendations after your must-have filter' : 'Your personalised support options') + '</h2><p>These are preference rankings within the active simulated service menu. They are not clinical recommendations.</p></div>',
            rankings.length ? '<div class="recommendations">' + rankings.slice(0, 3).map(function (option, index) { return recommendationCard(option, index, profile.posterior, rankings); }).join('') + '</div>' : noFilteredOptions(),
          '</section>',

          rankings.length ? compareSection(rankings.slice(0, 3), importance) : '',
          mustHaveExplorer(role),

          (profile.validationAnswers.length ? '<section class="top-gap-48"><div class="au-callout"><h2>How the short model performed on your final comparisons</h2><p>For this evaluation-mode session, ' + validationText(validation) + ' This is an individual simulation output, not evidence of the tool’s predictive validity.</p></div>' + (state.viewMode === 'researcher' ? validationResearchDetails(validation, profile) : '') + '</section>' : ''),

          role === 'adolescent' ? adolescentNextActions() : parentNextActions(),
        '</div>',
      '</section>'
    ].join('');

    wireResearchStrip();
    wireResultActions(role);
    scrollToMain();
  }

  function populationToPersonalSection(profile) {
    const profileRole = profile.role || 'adolescent';
    const national = M.populationSummary(profileRole).attributeImportance;
    const personal = M.attributeImportance(profile.posterior, profileRole);
    const nationalMap = {}; const personalMap = {};
    national.forEach(function(row){ nationalMap[row.attr] = row; });
    personal.forEach(function(row){ personalMap[row.attr] = row; });
    const ordered = personal.slice();
    const ranking = M.rankServices(profile.posterior, state.activeScenarioId, currentFilter(profileRole), profileRole);
    const top = ranking[0] || null;
    const populationSupport = top ? M.predictedSupport(top.values, profileRole) : null;
    const individualSupport = top ? M.predictedSupport(top.values, profileRole, profile.posterior) : null;
    return [
      '<section class="top-gap-40 population-personal">',
        '<div class="section-heading"><p class="eyebrow">Where personalisation happens</p><h2>Population preferences compared with your profile</h2><p>The national model is the starting point. Your five choices change the relative importance profile used to rank service configurations.</p></div>',
        '<div class="profile-compare-legend"><span><i class="legend-swatch legend-swatch--national"></i>Simulated population</span><span><i class="legend-swatch legend-swatch--personal"></i>Your profile</span></div>',
        '<div class="profile-compare-bars">' + ordered.map(function(row){ const n=nationalMap[row.attr]; const pr=personalMap[row.attr]; return '<div class="profile-compare-row"><div class="profile-compare-row__label"><strong>' + esc(row.label) + '</strong><span>' + n.percent + '% → ' + pr.percent + '%</span></div><div class="dual-track"><div class="dual-track__national" style="width:' + Math.max(2,n.percent) + '%"></div><div class="dual-track__personal" style="width:' + Math.max(2,pr.percent) + '%"></div></div></div>'; }).join('') + '</div>',
        (top ? '<div class="population-personal__bridge top-gap-24"><div><span class="metadata-label">For your leading configuration</span><strong>' + esc(top.name) + '</strong></div><div><span class="metadata-label">Population model</span><strong>' + simPercent(populationSupport,0) + '</strong><p>Modelled ' + (profileRole === 'parent' ? 'endorsement' : 'support') + ' before your individual choices.</p></div><div><span class="metadata-label">Your updated profile</span><strong>' + simPercent(individualSupport,0) + '</strong><p>The same configuration evaluated using your updated preference weights.</p></div></div>' : ''),
        '<p class="small muted top-gap-12">Importance percentages are utility-range summaries. The support probabilities compare a configuration with a synthetic opt-out benchmark. Neither is a probability of treatment success.</p>',
      '</section>'
    ].join('');
  }

  function uncertaintyCallout(profile, role) {
    const uncertainty = M.rankingUncertainty(profile.posterior, state.activeScenarioId, currentFilter(role), role);
    if (!uncertainty.rows.length) return '';
    const top = uncertainty.rows[0];
    let heading = 'Recommendation remains uncertain';
    let text = 'Across the simulated parameter draws, no single available option consistently ranks first.';
    if (uncertainty.clearTop) { heading = 'The leading option is relatively stable'; text = top.name + ' ranks first in most of the simulated parameter draws used for this demonstration.'; }
    else if (uncertainty.noClearFit) { heading = 'There is no clear single fit'; text = 'The model uncertainty and the available options do not support presenting one option as a clearly dominant recommendation.'; }
    else { heading = 'More than one option remains plausible'; text = 'The leading option changes across some simulated parameter draws, so the alternatives remain important to compare.'; }
    const detail = state.viewMode === 'researcher' ? '<details class="top-gap-12"><summary>Uncertainty details</summary><div class="compare-table-wrap top-gap-12"><table class="compare-table uncertainty-table"><thead><tr><th>Option</th><th>Ranks first</th><th>Ranks in top two</th></tr></thead><tbody>' + uncertainty.rows.map(function (row) { return '<tr><td>' + esc(row.name) + '</td><td>' + pct(row.firstShare,0) + '</td><td>' + pct(row.topTwoShare,0) + '</td></tr>'; }).join('') + '<tr><td>Simulated none-of-these benchmark</td><td>' + pct(uncertainty.optOutFirstShare,0) + '</td><td>Not applicable</td></tr></tbody></table></div><p class="small muted">These figures use ' + uncertainty.draws + ' deterministic simulation draws around the simulated class coefficients. An empirical national DCE would replace this with its estimated covariance structure or bootstrap draws.</p></details>' : '';
    return '<div class="au-callout top-gap-24"><h2>' + esc(heading) + '</h2><p>' + esc(text) + '</p>' + detail + '</div>';
  }

  function recommendationStrengthCallout(rankings) {
    if (!rankings.length) return '';
    const strength = rankings[0].rankingStrength;
    const title = strength.code === 'close' ? 'Two options are very close' : strength.label;
    return '<div class="au-callout ' + (strength.code === 'close' ? 'au-callout--warning' : '') + '"><h2>' + esc(title) + '</h2><p>' + esc(strength.detail) + '</p>' + (strength.code === 'close' ? '<p><strong>Compare the first two carefully.</strong> The tool does not force a stronger distinction than the simulated model supports.</p>' : '') + '</div>';
  }

  function preferenceBar(row) {
    return '<div class="preference-bar"><div class="preference-bar__label"><strong>' + esc(row.label) + '</strong><span>' + row.percent + '% relative importance</span></div><div class="preference-bar__track" aria-hidden="true"><div class="preference-bar__fill" style="width:' + Math.max(2, row.percent) + '%"></div></div></div>';
  }

  function recommendationCard(option, index, posterior, comparisonOptions) {
    const explanation = M.optionExplanation(option, posterior, comparisonOptions, state.person);
    const rankText = index === 0 ? 'Best fit for your preferences' : (index === 1 ? 'Close alternative' : 'Another available option');
    const positives = explanation.positives.length ? explanation.positives : M.serviceFeatureRows(option).slice(0, 2).map(function (row) { return { text: row.value }; });
    const tradeoff = explanation.negatives.length
      ? '<div class="tradeoff"><strong>Main compromise:</strong> ' + esc(explanation.negatives[0].text) + ' is less aligned with the pattern estimated from your choices.</div>'
      : '<div class="tradeoff tradeoff--neutral"><strong>Main compromise:</strong> No single feature is markedly below the average contribution of the other feasible options in this simulated model.</div>';
    return [
      '<article class="recommendation' + (index === 0 ? ' recommendation--top' : '') + '">',
        '<div class="recommendation__topline">',
          '<div><p class="recommendation__rank">' + esc(rankText) + '</p><h3>' + esc(option.name) + '</h3><p>' + esc(option.summary) + '</p></div>',
          '<div class="rank-chip" aria-label="Rank ' + option.rank + '"><span>Rank</span><strong>' + option.rank + '</strong></div>',
        '</div>',
        '<div class="recommendation__body">',
          '<div><h4>Why this option ranked here</h4><p class="small">Your answers suggest greater preference for features such as:</p><ul class="reason-list">',
            positives.map(function (row) { return '<li>' + icon('check') + '<span>' + esc(row.text) + '</span></li>'; }).join(''),
          '</ul>' + tradeoff + '</div>',
          '<div><h4>Key features</h4><dl class="mini-feature-list">' + M.serviceFeatureRows(option).slice(0, 4).map(function (row) { return '<div><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></div>',
        '</div>',
        '<details class="service-details"><summary>See all six service features</summary><dl>' + M.serviceFeatureRows(option).map(function (row) { return '<div class="attribute-row"><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></details>',
      '</article>'
    ].join('');
  }

  function compareSection(options, importance) {
    const attrOrder = importance.map(function (row) { return row.attr; });
    return [
      '<section class="top-gap-48">',
        '<div class="section-heading"><h2>Compare your top options</h2><p>Your most important features are shown first. This makes the trade-offs easier to see.</p></div>',
        '<div class="compare-table-wrap"><table class="compare-table compare-table--options">',
          '<thead><tr><th>Feature</th>' + options.map(function (o, i) { return '<th>' + (i === 0 ? '<span class="table-best">Best fit</span>' : '') + esc(o.name) + '</th>'; }).join('') + '</tr></thead>',
          '<tbody>' + attrOrder.map(function (attr, idx) {
            return '<tr><th scope="row">' + esc(M.attributes[attr].short) + (idx < 3 ? '<span class="priority-tag">Top priority</span>' : '') + '</th>' + options.map(function (o) { return '<td>' + esc(M.attributes[attr].levels[o.values[attr]]) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody>',
        '</table></div>',
      '</section>'
    ].join('');
  }

  function mustHaveExplorer(role) {
    const filter = currentFilter(role);
    return [
      '<section class="top-gap-48"><div class="section-heading"><h2>Is there one feature you must have?</h2><p>This optional explorer re-ranks only the simulated options that meet your selected requirement. It does not alter your estimated preference profile.</p></div>',
      '<div class="filter-panel"><div class="filter-grid"><div class="au-form__item"><label for="must-attr">Feature</label><select class="au-select" id="must-attr"><option value="">Choose a feature</option>' + Object.keys(M.attributes).map(function (attr) { return '<option value="' + attr + '">' + esc(M.attributes[attr].label) + '</option>'; }).join('') + '</select></div><div class="au-form__item"><label for="must-level">Must-have level</label><select class="au-select" id="must-level" disabled><option value="">Choose a feature first</option></select></div></div><div class="action-row"><button class="au-btn au-btn--secondary" id="apply-filter" type="button" disabled>Apply must-have</button></div>',
      filter ? '<div class="filter-active top-gap-16"><strong>Current must-have:</strong> ' + esc(M.attributes[filter.attr].levels[filter.level]) + '<button class="au-btn au-btn--tertiary au-btn--small" type="button" id="clear-filter">Clear filter</button></div>' : '',
      '</div></section>'
    ].join('');
  }

  function noFilteredOptions() {
    return '<div class="au-callout au-callout--warning"><h3>No simulated option meets that must-have feature</h3><p>The active service menu contains no available configuration with that level. Clear the filter or choose a different requirement.</p></div>';
  }

  function validationText(summary) {
    if (!summary.total) return 'no validation choices were recorded.';
    if (!summary.evaluable) return 'none of the final comparisons produced a directional choice that can be scored.';
    return summary.matches + ' of ' + summary.evaluable + ' directional validation choice' + (summary.evaluable === 1 ? '' : 's') + ' matched the option given the higher modelled probability. The mean probability assigned to the chosen option was ' + pct(summary.meanChosenProbability, 0) + '.';
  }

  function validationResearchDetails(summary, profile) {
    return [
      '<details class="research-panel top-gap-16"><summary>Validation details</summary><div class="top-gap-16"><div class="metric-grid">' + metricCard('Directional accuracy', summary.agreement == null ? 'Not estimable' : pct(summary.agreement,0)) + metricCard('Mean chosen probability', summary.meanChosenProbability == null ? 'Not estimable' : pct(summary.meanChosenProbability,0)) + metricCard('Brier score', summary.brierScore == null ? 'Not estimable' : summary.brierScore.toFixed(3)) + metricCard('Log loss', summary.logLoss == null ? 'Not estimable' : summary.logLoss.toFixed(3)) + '</div>',
        '<div class="metric-grid">',
          metricCard('Evaluable choices', String(summary.evaluable)),
          metricCard('Directional agreement', summary.agreement == null ? 'Not estimable' : pct(summary.agreement, 0)),
          metricCard('Mean probability of chosen option', summary.meanChosenProbability == null ? 'Not estimable' : pct(summary.meanChosenProbability, 1)),
          metricCard('Same / unsure', summary.same + ' / ' + summary.unsure),
        '</div>',
        '<div class="compare-table-wrap top-gap-16"><table class="compare-table"><thead><tr><th>Task</th><th>Response</th><th>Predicted higher option</th><th>P(A)</th><th>Response time</th></tr></thead><tbody>' + profile.validationAnswers.map(function (row) {
          return '<tr><td>' + esc(row.taskId) + '</td><td>' + esc(row.answer) + '</td><td>' + esc(row.prediction.predicted) + '</td><td>' + pct(row.prediction.pA, 1) + '</td><td>' + row.responseSeconds + ' s</td></tr>';
        }).join('') + '</tbody></table></div>',
      '</div></details>'
    ].join('');
  }

  function adolescentNextActions() {
    if (requestedMode() === 'study') return studyRoleNextActions('adolescent');
    return [
      '<section class="top-gap-48">',
        '<div class="next-step-panel">',
          '<div><p class="eyebrow">Next step</p><h2>Would you like to add a parent or carer?</h2><p>If you do, your results will be hidden while they complete the same preference process independently.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="add-parent" type="button">Add parent or carer</button><button class="au-btn au-btn--secondary" id="plan-without-parent" type="button">Continue without parent or carer</button></div>',
        '</div>',
      '</section>'
    ].join('');
  }

  function parentNextActions() {
    if (requestedMode() === 'study') return studyRoleNextActions('parent');
    return [
      '<section class="top-gap-48">',
        '<div class="next-step-panel">',
          '<div><p class="eyebrow">Independent profiles complete</p><h2>Now compare the two preference profiles</h2><p>The comparison keeps the young person and parent or carer profiles separate. It does not combine them into one score.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="compare-dyad" type="button">Compare our preferences</button></div>',
        '</div>',
      '</section>'
    ].join('');
  }

  function studyRoleNextActions(role) {
    return [
      '<section class="top-gap-48"><div class="next-step-panel">',
        '<div><p class="eyebrow">Your role assessment is complete</p><h2>Record what you would take forward</h2><p>This remains a preference decision within the locked service menu. It does not book or provide a service.</p></div>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="study-role-decision" type="button">Record my decision</button></div>',
      '</div></section>'
    ].join('');
  }

  function wireResultActions(role) {
    const attrSelect = document.getElementById('must-attr');
    const levelSelect = document.getElementById('must-level');
    const applyButton = document.getElementById('apply-filter');
    if (attrSelect && levelSelect && applyButton) {
      attrSelect.addEventListener('change', function () {
        const attr = attrSelect.value;
        levelSelect.innerHTML = '<option value="">Choose a level</option>';
        if (!attr) { levelSelect.disabled = true; applyButton.disabled = true; return; }
        Object.keys(M.attributes[attr].levels).forEach(function (level) {
          const option = document.createElement('option');
          option.value = level;
          option.textContent = M.attributes[attr].levels[level];
          levelSelect.appendChild(option);
        });
        levelSelect.disabled = false;
        applyButton.disabled = true;
      });
      levelSelect.addEventListener('change', function () { applyButton.disabled = !levelSelect.value; });
      applyButton.addEventListener('click', function () {
        state.filters[role] = { attr: attrSelect.value, level: levelSelect.value };
        R.log('must_have_filter_applied', { role: role, filter: state.filters[role] });
        renderProfileResults(role);
      });
    }
    const clear = document.getElementById('clear-filter');
    if (clear) clear.addEventListener('click', function () { state.filters[role] = null; R.log('must_have_filter_cleared', { role: role }); renderProfileResults(role); });
    const addParent = document.getElementById('add-parent');
    if (addParent) addParent.addEventListener('click', renderParentHandoff);
    const planNoParent = document.getElementById('plan-without-parent');
    if (planNoParent) planNoParent.addEventListener('click', function () { renderPlanChoice(false); });
    const compareDyad = document.getElementById('compare-dyad');
    if (compareDyad) compareDyad.addEventListener('click', renderConcordance);
    const studyDecision = document.getElementById('study-role-decision');
    if (studyDecision) studyDecision.addEventListener('click', function () { renderStudyRoleDecision(role); });
  }

  function renderStudyRoleDecision(role) {
    const profile = role === 'parent' ? state.parent : state.adolescent;
    const rankings = M.rankServices(profile.posterior, state.activeScenarioId, currentFilter(role), role);
    state.selectedPlanType = rankings.length ? 'service' : 'none';
    state.selectedPlanOptionId = rankings.length ? rankings[0].id : null;
    app.innerHTML = [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Decision outcome</p><h1>What would you take forward?</h1>',
        '<p class="au-introduction">Choose an available simulated option, or say that none feels right, you are not ready, or you would prefer to discuss the options first.</p>',
        '<fieldset class="au-fieldset plan-options" id="study-role-plan"><legend>Your decision</legend>',
          rankings.map(function (option, index) {
            return '<div class="au-form__item-type--radio"><div class="au-control-input"><input class="au-control-input__input" type="radio" name="study-role-option" id="sr-' + esc(option.id) + '" value="service:' + esc(option.id) + '"' + (index === 0 ? ' checked' : '') + '><label class="au-control-input__text" for="sr-' + esc(option.id) + '"><span class="option-title">' + esc(option.name) + '</span><span class="option-summary">Rank ' + option.rank + ' for this independent profile. ' + esc(option.summary) + '</span></label></div></div>';
          }).join(''),
          specialDecisionRadio('study-none','none','None of these feels right for me', !rankings.length),
          specialDecisionRadio('study-not-ready','not_ready','I am not ready to choose yet', false),
          specialDecisionRadio('study-discuss','discuss_first','I want to talk about the options before deciding', false),
        '</fieldset>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="study-role-save" type="button">Save and continue</button><button class="au-btn au-btn--secondary" id="study-role-back" type="button">Back to results</button></div>',
      '</div></section>'
    ].join('');
    document.getElementById('study-role-save').addEventListener('click', function () {
      const selected = document.querySelector('input[name="study-role-option"]:checked');
      if (!selected) return;
      const parts = selected.value.split(':');
      const decisionType = parts[0] === 'service' ? 'service' : parts[0];
      const optionId = parts[0] === 'service' ? parts[1] : null;
      state.selectedPlanType = decisionType;
      state.selectedPlanOptionId = optionId;
      R.saveRoleDecision({ role: role, decisionType: decisionType, optionId: optionId });
      R.log('study_role_decision_saved', { role: role, decisionType: decisionType, optionId: optionId });
      if (role === 'adolescent') renderStudyActionability();
      else renderFeedback();
    });
    document.getElementById('study-role-back').addEventListener('click', function () { renderProfileResults(role); });
    scrollToMain();
  }

  function renderStudyActionability() {
    const option = state.selectedPlanType === 'service' ? M.serviceOptions.find(function (x) { return x.id === state.selectedPlanOptionId; }) : null;
    const questions = conversationQuestions(state.adolescent);
    const fallback = fallbackOption();
    R.log('study_actionability_opened', { decisionType: state.selectedPlanType, optionId: option ? option.id : null });
    app.innerHTML = [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Taking the result forward</p>',
        '<h1>Would this result help you know what to do next?</h1>',
        '<p class="au-introduction">This section tests whether the preference result can be converted into a practical support handoff. It does not ask whether you actually accessed care.</p>',
        '<div class="action-handoff top-gap-32"><div><span class="metadata-label">Decision to take forward</span><h2>' + (option ? esc(option.name) : esc(decisionTypeLabel(state.selectedPlanType))) + '</h2><p>' + (option ? esc(option.summary) : 'Your main preference priorities can still be carried into a discussion without selecting a configuration.') + '</p></div>' + (fallback ? '<div><span class="metadata-label">Fallback if needed</span><h3>' + esc(fallback.name) + '</h3><p>' + esc(fallback.summary) + '</p></div>' : '') + '</div>',
        '<section class="top-gap-40"><div class="section-heading"><h2>Questions generated from your preference profile</h2></div><ol class="question-cards">' + questions.map(function (row) { return '<li><strong>' + esc(row.label) + '</strong><span>' + esc(row.question) + '</span></li>'; }).join('') + '</ol></section>',
        '<form id="study-action-form" class="top-gap-48"><fieldset class="au-fieldset"><legend>If this were a real support decision, what would you be most likely to do next?</legend>',
          actionRadio('practitioner','Take the summary to a GP or practitioner','Use the summary to prepare for an appointment or intake.'),
          actionRadio('find_service','Find a service and make contact','Look for an appropriate support entry point.'),
          actionRadio('family','Talk it through with a parent, carer or trusted adult','Use the summary to explain what feels workable.'),
          actionRadio('online','Explore an established online support option','Look at an existing online support pathway.'),
          actionRadio('school','Take the summary to a school counsellor or wellbeing contact','Use it as a conversation starter at school.'),
          actionRadio('revisit','Save the summary and revisit the decision later','Do not force a decision today.'),
        '</fieldset><div id="study-action-error" class="form-error hidden" role="alert" tabindex="-1">Choose the next step you would be most likely to take.</div><div class="action-row"><button class="au-btn au-btn--large" type="submit">Save and continue</button></div></form>',
      '</div></section>'
    ].join('');
    document.getElementById('study-action-form').addEventListener('submit', function (event) {
      event.preventDefault();
      const selected = document.querySelector('input[name="next-action"]:checked');
      if (!selected) { const error = document.getElementById('study-action-error'); error.classList.remove('hidden'); error.focus(); return; }
      state.actionPlan = { action: selected.value, followUpDate: null, resourceId: null, note: '' };
      R.saveActionPlan(state.actionPlan);
      R.log('study_actionability_saved', { action: selected.value });
      renderFeedback();
    });
    scrollToMain();
  }

  function renderParentHandoff() {
    R.log('parent_handoff_started', { dyadId: R.getRecord().dyadId });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<div class="handoff-lock">' + icon('lock') + '<div><p class="eyebrow">Private handover</p><h1>Young person results are now hidden</h1><p>Hand the device to your parent or carer. They should answer from their own point of view without reviewing your results first.</p></div></div>',
          '<div class="au-callout"><h2>For the parent or carer</h2><p>Please complete the questions independently. The young person’s preference profile and recommendations will remain hidden until you finish your own results.</p></div>',
          '<fieldset class="au-fieldset top-gap-32"><legend>Before continuing</legend>',
            checkbox('parent-ready', 'I am the parent or carer completing this section, and I will answer based on my own preferences for how support could be organised.'),
          '</fieldset>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="parent-start" type="button" disabled>Start parent or carer section</button><button class="au-btn au-btn--tertiary" id="parent-cancel" type="button">Cancel and return to young person results</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    const ready = document.getElementById('parent-ready');
    const start = document.getElementById('parent-start');
    ready.addEventListener('change', function () { start.disabled = !ready.checked; });
    start.addEventListener('click', function () {
      state.person = 'parent';
      state.parent = freshProfile('parent');
      state.filters.parent = null;
      R.log('parent_independent_section_started', {});
      renderParentFeatureGuide();
    });
    document.getElementById('parent-cancel').addEventListener('click', renderResults);
    scrollToMain();
  }

  function renderParentFeatureGuide() {
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Parent or carer section</p>',
          '<h1>Think about what would make support workable for the young person and family</h1>',
          '<p class="au-introduction">You will see the same six service features and make five independent choices' + (evaluationMode() ? ', followed by three final validation comparisons.' : '. The public pathway then takes you directly to the parent or carer results.') + '</p>',
          '<div class="feature-list top-gap-24">' + Object.keys(M.attributes).map(function (attr) { return '<div class="feature-item">' + icon('check') + '<div><strong>' + esc(M.attributes[attr].label) + '</strong><span>' + esc(M.attributes[attr].help) + '</span></div></div>'; }).join('') + '</div>',
          '<div class="au-callout"><h2>Your answers stay separate</h2><p>TAYA-STEPS will not combine your preference scores with the young person’s. The comparison screen will show where priorities and option rankings differ.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="parent-feature-continue" type="button">Start parent or carer choices</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('parent-feature-continue').addEventListener('click', startAdaptiveTask);
    scrollToMain();
  }

  function familyConversationPrompts(comparisons) {
    return comparisons.slice().sort(function (a, b) { return b.difference - a.difference; }).slice(0, 3).map(function (row) {
      const youthPref = preferredLevelFor(state.adolescent, row.attr);
      const parentPref = preferredLevelFor(state.parent, row.attr);
      if (row.difference < 5) {
        return { label: row.label, text: 'You place a similar amount of importance on ' + row.label.toLowerCase() + '. What would a workable version look like for both of you?' };
      }
      return { label: row.label, text: 'The young person currently leans towards “' + youthPref.label + '”, while the parent or carer leans towards “' + parentPref.label + '”. What matters most behind those preferences?' };
    });
  }

  function renderConcordance() {
    const comparisons = M.compareProfiles(state.adolescent.posterior, state.parent.posterior);
    const aRank = M.rankServices(state.adolescent.posterior, state.activeScenarioId, null, 'adolescent');
    const pRank = M.rankServices(state.parent.posterior, state.activeScenarioId, null, 'parent');
    const pMap = {}; pRank.forEach(function (row) { pMap[row.id] = row.rank; });
    const common = aRank.map(function (option) {
      return { option: option, aRank: option.rank, pRank: pMap[option.id], maxRank: Math.max(option.rank, pMap[option.id]), sumRank: option.rank + pMap[option.id] };
    }).sort(function (x, y) { return x.maxRank - y.maxRank || x.sumRank - y.sumRank; });
    const familyPrompts = familyConversationPrompts(comparisons);
    R.log('dyad_concordance_viewed', { priorityDifferences: comparisons, rankings: common.map(function (x) { return { optionId: x.option.id, adolescentRank: x.aRank, parentRank: x.pRank }; }) });

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">Young person and parent or carer</p><h1>Where your preferences align and differ</h1><p>The two profiles remain separate. Differences are shown directly as percentage-point gaps in relative attribute importance rather than being forced into similarity categories.</p></div>',

          '<section class="top-gap-32">',
            '<div class="section-heading"><h2>Priority comparison</h2><p>Larger gaps identify features that may be especially useful to discuss together.</p></div>',
            '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Service feature</th><th>Young person</th><th>Parent or carer</th><th>Absolute gap</th></tr></thead><tbody>' + comparisons.map(function (row) {
              return '<tr><td><strong>' + esc(row.label) + '</strong></td><td>' + row.adolescent + '%</td><td>' + row.parent + '%</td><td><strong>' + row.difference + ' percentage points</strong></td></tr>';
            }).join('') + '</tbody></table></div>',
          '</section>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>How you rank the same feasible options</h2><p>The first row minimises the worse rank across the two independent profiles. It is shown as a conversation starter, not as a combined recommendation.</p></div>',
            '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Simulated option</th><th>Young person rank</th><th>Parent or carer rank</th><th>Discussion use</th></tr></thead><tbody>' + common.map(function (row, index) {
              const note = index === 0 ? 'Conversation starter with the best worst-rank position' : (row.maxRank <= 3 ? 'In both top-three sets' : 'Lower for at least one profile');
              return '<tr><td><strong>' + esc(row.option.name) + '</strong><br><span class="small muted">' + esc(row.option.summary) + '</span></td><td><span class="rank-pill">' + row.aRank + '</span></td><td><span class="rank-pill">' + row.pRank + '</span></td><td>' + esc(note) + '</td></tr>';
            }).join('') + '</tbody></table></div>',
          '</section>',

          '<section class="top-gap-40 family-conversation"><div class="section-heading"><p class="eyebrow">Talk it through together</p><h2>Conversation starters based on your two profiles</h2><p>These prompts focus on the features where the two profiles differ most. They are designed to open a conversation, not settle it.</p></div><div class="family-prompt-grid">' + familyPrompts.map(function (prompt) { return '<article><strong>' + esc(prompt.label) + '</strong><p>' + esc(prompt.text) + '</p></article>'; }).join('') + '</div></section>',
          '<div class="au-callout top-gap-40"><h2>Your preferences stay separate</h2><p>TAYA-STEPS does not decide whose preferences count more. This screen makes agreement and disagreement visible before a shared discussion.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="make-plan" type="button">Choose a shared discussion plan</button><button class="au-btn au-btn--secondary" id="back-young-results" type="button">Review young person results</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('make-plan').addEventListener('click', function () { renderPlanChoice(true); });
    document.getElementById('back-young-results').addEventListener('click', renderResults);
    scrollToMain();
  }

  function planOptions(includeParent) {
    const youth = M.rankServices(state.adolescent.posterior, state.activeScenarioId, (!includeParent || !state.parent.completed) ? currentFilter('adolescent') : null, 'adolescent');
    if (!includeParent || !state.parent.completed) return youth;
    const parent = M.rankServices(state.parent.posterior, state.activeScenarioId, null, 'parent');
    const pMap = {}; parent.forEach(function (x) { pMap[x.id] = x.rank; });
    return youth.slice().sort(function (x, y) {
      const xMax = Math.max(x.rank, pMap[x.id]);
      const yMax = Math.max(y.rank, pMap[y.id]);
      return xMax - yMax || (x.rank + pMap[x.id]) - (y.rank + pMap[y.id]);
    });
  }

  function renderPlanChoice(includeParent) {
    const options = planOptions(includeParent);
    const youthRank = M.rankServices(state.adolescent.posterior, state.activeScenarioId, null, 'adolescent');
    const parentRank = state.parent.completed ? M.rankServices(state.parent.posterior, state.activeScenarioId, null, 'parent') : [];
    const yMap = {}; youthRank.forEach(function (x) { yMap[x.id] = x.rank; });
    const pMap = {}; parentRank.forEach(function (x) { pMap[x.id] = x.rank; });
    state.selectedPlanType = options[0] ? 'service' : 'none';
    state.selectedPlanOptionId = options[0] ? options[0].id : null;
    state.selectedPlanReason = state.selectedPlanOptionId === (youthRank[0] && youthRank[0].id) ? 'first_recommended' : 'alternative_after_comparison';
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">Discussion plan</p><h1>What would you take forward from these results?</h1>',
        '<p class="au-introduction">The ranking is a starting point, not a requirement to choose. You can select an available simulated option, say that none feels right, say you are not ready, or choose to discuss the options first.</p>',
        '<fieldset class="au-fieldset plan-options" id="plan-options"><legend>Available simulated options</legend>' + options.map(function (option,index) { const rankLine = state.parent.completed ? 'Young person rank ' + yMap[option.id] + ', parent or carer rank ' + pMap[option.id] : 'Young person rank ' + yMap[option.id]; const youthFilter = currentFilter('adolescent'); const parentFilter = currentFilter('parent'); const filterNotes = []; if (youthFilter) filterNotes.push(option.values[youthFilter.attr] === youthFilter.level ? 'Meets young person must-have' : 'Does not meet young person must-have'); if (state.parent.completed && parentFilter) filterNotes.push(option.values[parentFilter.attr] === parentFilter.level ? 'Meets parent or carer must-have' : 'Does not meet parent or carer must-have'); return '<div class="au-form__item-type--radio"><div class="au-control-input"><input class="au-control-input__input" type="radio" name="plan-option" id="plan-' + option.id + '" value="service:' + option.id + '"' + (index===0 && state.selectedPlanType === 'service'?' checked':'') + '><label class="au-control-input__text" for="plan-' + option.id + '"><span class="option-title">' + esc(option.name) + '</span><span class="option-summary">' + esc(option.summary) + '</span><span class="option-ranks">' + esc(rankLine) + (filterNotes.length ? '<br>' + esc(filterNotes.join(' | ')) : '') + '</span></label></div></div>'; }).join('') + '</fieldset>',
        '<div class="no-choice-panel"><h2>It is also okay not to choose an option</h2><div class="no-choice-options">',
          specialPlanRadio('none','None of these feels right for me','The current options do not feel workable enough to take forward.'),
          specialPlanRadio('not_ready','I am not ready to choose yet','I would prefer more time before deciding.'),
          specialPlanRadio('discuss_first','I want to talk about the options first','I would like a discussion before deciding whether any option fits.'),
        '</div></div>',
        '<div class="au-form__item top-gap-24" id="plan-reason-wrap"' + (state.selectedPlanType === 'service' ? '' : ' hidden') + '><label for="plan-reason">Why are you taking this option forward?</label><select class="au-select" id="plan-reason"><option value="first_recommended">It is the young person’s first-ranked option</option><option value="alternative_after_comparison">Another option felt more workable after comparing trade-offs</option><option value="parent_discussion">The parent or carer discussion changed which option felt workable</option><option value="must_have_feature">A must-have service feature influenced the choice</option><option value="other_preference_reason">Another preference-related reason</option></select></div>',
        '<div class="au-callout au-callout--warning"><h2>Before you use this result</h2><p>This step creates a preference summary. It does not book care or confirm that a particular delivery arrangement is available. The next screen compares the result with trusted Australian pathways using provider-published information.</p></div>',
        '<div class="action-row"><button class="au-btn au-btn--large" id="confirm-plan" type="button">Create discussion summary</button><button class="au-btn au-btn--secondary" id="cancel-plan" type="button">Back</button></div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    document.querySelectorAll('input[name="plan-option"]').forEach(function (input) {
      input.addEventListener('change', function () {
        const parts = input.value.split(':');
        state.selectedPlanType = parts[0];
        state.selectedPlanOptionId = parts[0] === 'service' ? parts[1] : null;
        document.getElementById('plan-reason-wrap').hidden = state.selectedPlanType !== 'service';
      });
    });
    document.getElementById('plan-reason').addEventListener('change', function (event) { state.selectedPlanReason = event.target.value; });
    document.getElementById('confirm-plan').addEventListener('click', function () {
      R.saveSharedDecision({ decisionType: state.selectedPlanType, optionId: state.selectedPlanOptionId, reason: state.selectedPlanType === 'service' ? state.selectedPlanReason : state.selectedPlanType, parentIncluded: state.parent.completed });
      renderPlanSummary();
    });
    document.getElementById('cancel-plan').addEventListener('click', function () { state.parent.completed ? renderConcordance() : renderResults(); });
    scrollToMain();
  }

  function specialPlanRadio(code, title, text) {
    return '<div class="decision-status"><div class="au-control-input"><input class="au-control-input__input" type="radio" name="plan-option" id="plan-' + code + '" value="' + code + '"' + (state.selectedPlanType === code ? ' checked' : '') + '><label class="au-control-input__text" for="plan-' + code + '"><strong>' + esc(title) + '</strong><span class="option-summary">' + esc(text) + '</span></label></div></div>';
  }

  function decisionTypeLabel(code) {
    return { none: 'None of these feels right', not_ready: 'Not ready to choose yet', discuss_first: 'Talk about the options first' }[code] || 'Option selected for discussion';
  }

  function preferredLevelFor(profile, attr) {
    const best = M.bestLevelForAttribute(profile.posterior, attr, profile.role || 'adolescent');
    return { level: best.level, label: M.attributes[attr].levels[best.level] };
  }

  function conversationQuestion(attr, profile) {
    const preferred = preferredLevelFor(profile, attr);
    const questions = {
      wait: 'How soon could support start if this type of care is clinically appropriate? My preference is ' + preferred.label.toLowerCase() + '.',
      mode: 'What contact options can I choose from? My preference is: ' + preferred.label + '.',
      support: 'How much practitioner contact is available? My preference is: ' + preferred.label + '.',
      parent: 'Can we agree how my parent or carer will be involved? My preference is: ' + preferred.label + '.',
      continuity: 'Who would I usually see? My preference is: ' + preferred.label + '.',
      cost: 'What would my family need to pay for appointments? My preference is: ' + preferred.label + '.'
    };
    return questions[attr] || ('Can we discuss whether this service can provide: ' + preferred.label + '?');
  }

  function conversationQuestions(profile) {
    return topPriorities(profile).map(function (row) {
      return { attr: row.attr, label: row.label, question: conversationQuestion(row.attr, profile), preferred: preferredLevelFor(profile, row.attr).label };
    });
  }

  function fallbackOption() {
    const rankings = M.rankServices(state.adolescent.posterior, state.activeScenarioId, currentFilter('adolescent'), 'adolescent');
    if (!rankings.length) return null;
    const chosenId = state.selectedPlanType === 'service' ? state.selectedPlanOptionId : null;
    if (chosenId) return rankings.find(function (option) { return option.id !== chosenId; }) || null;
    return rankings[0] || null;
  }

  function actionPlanLabel(code) {
    const labels = {
      find_service: 'Find a service and make contact',
      practitioner: 'Take my summary to a GP or practitioner',
      family: 'Talk it through with a parent, carer or trusted adult',
      online: 'Explore an established online support option',
      matched_service: 'Explore the trusted service pathway I added to my plan',
      school: 'Take my summary to a school counsellor or wellbeing contact',
      revisit: 'Save my summary and revisit the decision later'
    };
    return labels[code] || 'No next step selected yet';
  }

  function buildShareSummary(option, youthTop, questions, fallback) {
    const lines = ['TAYA-STEPS support preference passport'];
    if (option) lines.push('Preference-aligned arrangement: ' + option.name + '.');
    lines.push('My main delivery priorities: ' + youthTop.map(function (row) { return row.label + ' (' + preferredLevelFor(state.adolescent, row.attr).label + ')'; }).join('; ') + '.');
    if (fallback) lines.push('Fallback to discuss: ' + fallback.name + '.');
    if (state.actionPlan.resourceId) {
      const service = resourceById(state.actionPlan.resourceId);
      if (service) lines.push('Trusted pathway I plan to explore: ' + service.title + ' (' + service.provider + ').');
    }
    if (questions && questions.length) lines.push('A question I want to ask: ' + questions[0].question);
    lines.push('This is a preference summary, not a diagnosis or treatment recommendation.');
    return lines.join('\n');
  }

  async function shareSupportSummary(option, youthTop, questions, fallback) {
    if (!navigator.share) return false;
    try {
      await navigator.share({ title: 'My TAYA-STEPS support preference passport', text: buildShareSummary(option, youthTop, questions, fallback) });
      R.log('support_summary_shared', { resourceId: state.actionPlan.resourceId || null });
      return true;
    } catch (error) {
      if (error && error.name === 'AbortError') return false;
      return false;
    }
  }

  function renderPlanSummary() {
    const option = state.selectedPlanType === 'service' ? M.serviceOptions.find(function (x) { return x.id === state.selectedPlanOptionId; }) : null;
    const youthTop = topPriorities(state.adolescent);
    const parentTop = state.parent.completed ? topPriorities(state.parent) : [];
    const questions = conversationQuestions(state.adolescent);
    const fallback = fallbackOption();
    const hasAction = Boolean(state.actionPlan && state.actionPlan.action);
    R.log('support_summary_viewed', { decisionType: state.selectedPlanType, optionId: option ? option.id : null, actionPlanned: hasAction });
    const decisionBody = option ? '<section class="plan-section"><p class="eyebrow">Option selected for discussion</p><h3>' + esc(option.name) + '</h3><p>' + esc(option.summary) + '</p><dl class="plan-grid">' + M.serviceFeatureRows(option).map(function (row) { return '<div><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></section>' : '<section class="plan-section"><p class="eyebrow">Decision status</p><h3>' + esc(decisionTypeLabel(state.selectedPlanType)) + '</h3><p>This is a valid outcome. The preference profile can still be used to prepare a conversation even when no service configuration is selected.</p></section>';
    const fallbackBody = fallback ? '<section class="plan-section"><h3>If the first option is not available</h3><p><strong>Preference-aligned fallback:</strong> ' + esc(fallback.name) + '. ' + esc(fallback.summary) + '</p><p>The fallback is not a clinical recommendation. It shows the next-ranked configuration within the simulated service menu so the trade-off can be discussed rather than starting again.</p></section>' : '';
    const actionResource = hasAction && state.actionPlan.resourceId ? resourceById(state.actionPlan.resourceId) : null;
    const actionBody = hasAction ? '<section class="plan-section plan-section--action"><p class="eyebrow">Practical next step</p><h3>' + esc(actionPlanLabel(state.actionPlan.action)) + '</h3>' + (state.actionPlan.followUpDate ? '<p><strong>Follow-up date:</strong> ' + esc(formatDateForDisplay(state.actionPlan.followUpDate)) + '</p>' : '') + (state.actionPlan.note ? '<p><strong>My note:</strong> ' + esc(state.actionPlan.note) + '</p>' : '') + (actionResource ? '<p><a class="resource-link" data-resource-id="' + esc(actionResource.id) + '" href="' + esc(actionResource.url) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(actionResource.title) + '</a></p>' : '') + '</section>' : '';
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide"><p class="eyebrow no-print">Preference handoff</p><h1 class="no-print">Your TAYA-STEPS support summary</h1><p class="au-introduction no-print">Use this summary to explain what matters about how support is delivered. It is not a treatment plan and does not replace professional assessment.</p>',
      '<article class="plan-sheet top-gap-32" id="plan-sheet"><div class="plan-sheet__header"><h2>TAYA-STEPS support preference summary</h2><p>Simulation demonstration using synthetic preference and service data</p></div><div class="plan-sheet__body">',
        decisionBody,
        '<section class="plan-section"><h3>Young person’s main delivery priorities</h3><ol>' + youthTop.map(function (row) { const pref = preferredLevelFor(state.adolescent, row.attr); return '<li><strong>' + esc(row.label) + ':</strong> ' + esc(pref.label) + '</li>'; }).join('') + '</ol></section>',
        (state.parent.completed ? '<section class="plan-section"><h3>Parent or carer main delivery priorities</h3><ol>' + parentTop.map(function (row) { const pref = preferredLevelFor(state.parent, row.attr); return '<li><strong>' + esc(row.label) + ':</strong> ' + esc(pref.label) + '</li>'; }).join('') + '</ol><p>The two profiles were estimated separately and were not averaged.</p></section>' : ''),
        (option ? '<section class="plan-section"><h3>Why this option was taken forward</h3><p>' + esc(planReasonText(state.selectedPlanReason)) + '</p></section>' : ''),
        fallbackBody,
        '<section class="plan-section"><h3>Questions to take to the next support conversation</h3><ol class="conversation-list">' + questions.map(function (row) { return '<li>' + esc(row.question) + '</li>'; }).join('') + '</ol></section>',
        actionBody,
        '<section class="plan-section"><h3>How a practitioner can use this</h3><p>First check clinical suitability and actual service availability. Then use the preference priorities, first option and fallback to discuss what is realistically workable. The final care decision can differ from the ranking.</p></section>',
        '<section class="plan-section"><h3>Important</h3><p>TAYA-STEPS does not diagnose anxiety, estimate treatment effectiveness or predict clinical outcomes. All preference estimates and service configurations in this demonstration are simulated.</p></section>',
      '</div></article>',
      trustedMatchPreviewHtml(3),
      '<div class="action-row no-print"><button class="au-btn" id="print-plan" type="button">Print or save as PDF</button><button class="au-btn au-btn--secondary" id="download-summary" type="button">Download text summary</button>' + (navigator.share ? '<button class="au-btn au-btn--secondary" id="share-summary" type="button">Share my support passport</button>' : '') + (hasAction && state.actionPlan.followUpDate ? '<button class="au-btn au-btn--secondary" id="download-reminder" type="button">Add follow-up reminder</button>' : '') + (hasAction ? '<button class="au-btn au-btn--secondary" id="change-action" type="button">Change next step</button><button class="au-btn au-btn--large" id="continue-feedback" type="button">Continue</button>' : '<button class="au-btn au-btn--large" id="build-action" type="button">Choose a practical next step</button>') + '</div>',
      '</div></section>'
    ].join('');
    wireResearchStrip();
    wireResourceLinks();
    document.getElementById('print-plan').addEventListener('click', function () { window.print(); });
    document.getElementById('download-summary').addEventListener('click', function () { downloadSummary(option, youthTop, parentTop, questions, fallback); });
    const shareButton = document.getElementById('share-summary'); if (shareButton) shareButton.addEventListener('click', function () { shareSupportSummary(option, youthTop, questions, fallback); });
    const buildAction = document.getElementById('build-action'); if (buildAction) buildAction.addEventListener('click', renderActionHub);
    const reminder = document.getElementById('download-reminder'); if (reminder) reminder.addEventListener('click', downloadReminder);
    const changeAction = document.getElementById('change-action'); if (changeAction) changeAction.addEventListener('click', renderActionHub);
    const continueFeedback = document.getElementById('continue-feedback'); if (continueFeedback) continueFeedback.addEventListener('click', renderFeedback);
    const fullServiceMatch = document.getElementById('open-full-service-match'); if (fullServiceMatch) fullServiceMatch.addEventListener('click', renderTrustedServiceMatches);
    document.querySelectorAll('.choose-trusted-service').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.resourceId;
        const service = resourceById(id);
        state.matchedServiceId = id;
        state.actionPlan = { action: 'matched_service', followUpDate: null, resourceId: id, note: service ? 'Explore ' + service.title + ' and check the details that TAYA-STEPS could not verify.' : '' };
        R.saveActionPlan(state.actionPlan);
        announce('The service pathway has been added to your support plan.');
        renderPlanSummary();
      });
    });
    scrollToMain();
  }

  function planReasonText(code) {
    const map = { first_recommended: 'It was the young person’s first-ranked preference option.', alternative_after_comparison: 'Another option felt more workable after comparing the trade-offs.', parent_discussion: 'The parent or carer discussion changed which option felt workable.', must_have_feature: 'A must-have service feature influenced the option taken forward.', other_preference_reason: 'Another preference-related reason influenced the option taken forward.' };
    return map[code] || map.other_preference_reason;
  }

  function formatDateForDisplay(value) {
    if (!value) return '';
    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(function (x) { return !Number.isFinite(x); })) return value;
    return new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(parts[0], parts[1] - 1, parts[2]));
  }

  function downloadSummary(option, youthTop, parentTop, questions, fallback) {
    const lines = ['TAYA-STEPS support preference summary','Simulation demonstration using synthetic preference and service data',''];
    if (option) {
      lines.push('Option selected for discussion: ' + option.name, option.summary, '', 'Service features:');
      M.serviceFeatureRows(option).forEach(function (row) { lines.push('- ' + row.label + ': ' + row.value); });
    } else {
      lines.push('Decision status: ' + decisionTypeLabel(state.selectedPlanType));
    }
    lines.push('', 'Young person priorities:');
    youthTop.forEach(function (row,index) { lines.push((index+1) + '. ' + row.label + ': ' + preferredLevelFor(state.adolescent, row.attr).label); });
    if (parentTop.length) { lines.push('', 'Parent or carer priorities:'); parentTop.forEach(function (row,index) { lines.push((index+1) + '. ' + row.label + ': ' + preferredLevelFor(state.parent, row.attr).label); }); }
    if (option) lines.push('', 'Reason for taking this option forward: ' + planReasonText(state.selectedPlanReason));
    if (fallback) lines.push('', 'Preference-aligned fallback if the first option is unavailable: ' + fallback.name + ' - ' + fallback.summary);
    lines.push('', 'Questions for the next support conversation:');
    questions.forEach(function (row,index) { lines.push((index+1) + '. ' + row.question); });
    if (state.actionPlan.resourceId) {
      const matchedResource = resourceById(state.actionPlan.resourceId);
      if (matchedResource) lines.push('', 'Trusted pathway to explore: ' + matchedResource.title + ' (' + matchedResource.provider + ')', 'Provider page: ' + matchedResource.url);
    }
    if (state.actionPlan.action) {
      lines.push('', 'Practical next step: ' + actionPlanLabel(state.actionPlan.action));
      if (state.actionPlan.followUpDate) lines.push('Follow-up date: ' + formatDateForDisplay(state.actionPlan.followUpDate));
      if (state.actionPlan.note) lines.push('Note: ' + state.actionPlan.note);
    }
    lines.push('', 'Important: This is not a treatment plan. TAYA-STEPS does not diagnose anxiety, estimate treatment effectiveness or predict clinical outcomes. All preference estimates and service configurations in this demonstration are simulated.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'taya-steps-support-summary.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  function actionRadio(code, title, text) {
    return '<div class="action-choice"><div class="au-control-input"><input class="au-control-input__input" type="radio" name="next-action" id="next-' + esc(code) + '" value="' + esc(code) + '"' + (state.actionPlan.action === code ? ' checked' : '') + '><label class="au-control-input__text" for="next-' + esc(code) + '"><strong>' + esc(title) + '</strong><span class="option-summary">' + esc(text) + '</span></label></div></div>';
  }

  function bestMatchedOnlineResourceId() {
    if (!SM) return 'eheadspace';
    const onlineIds = new Set(['kids-helpline', 'eheadspace', 'brave-self-help']);
    const option = selectedSimulatedOption();
    const match = SM.matches(state.adolescent, option).find(function (row) { return onlineIds.has(row.service.id); });
    return match ? match.service.id : 'eheadspace';
  }

  function renderActionHub() {
    const option = state.selectedPlanType === 'service' ? M.serviceOptions.find(function (x) { return x.id === state.selectedPlanOptionId; }) : null;
    const fallback = fallbackOption();
    const questions = conversationQuestions(state.adolescent);
    const isPublicDemo = requestedMode() !== 'study';
    R.log('next_step_planner_opened', { decisionType: state.selectedPlanType, optionId: option ? option.id : null });
    const supportCards = ['kids-helpline','eheadspace','brave-self-help','headspace-centres'].map(resourceById).filter(Boolean);
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell"><div class="container measure-wide">',
        '<p class="eyebrow">From recommendation to action</p>',
        '<h1>Choose what you want to do next</h1>',
        '<p class="au-introduction">The preference result is most useful when it helps with a real conversation or a real next step. You can choose an action without accepting the first-ranked option.</p>',

        '<div class="action-handoff top-gap-32">',
          '<div><span class="metadata-label">What to carry forward</span><h2>' + (option ? esc(option.name) : esc(decisionTypeLabel(state.selectedPlanType))) + '</h2><p>' + (option ? esc(option.summary) : 'Your top preference priorities and conversation questions can still be used even without selecting a service configuration.') + '</p></div>',
          (fallback ? '<div><span class="metadata-label">If that is not available</span><h3>' + esc(fallback.name) + '</h3><p>' + esc(fallback.summary) + '</p></div>' : ''),
        '</div>',

        '<section class="top-gap-40"><div class="section-heading"><h2>Three questions you can take with you</h2><p>These are generated from the features that matter most in your preference profile.</p></div><ol class="question-cards">' + questions.map(function (row) { return '<li><strong>' + esc(row.label) + '</strong><span>' + esc(row.question) + '</span></li>'; }).join('') + '</ol></section>',

        trustedMatchPreviewHtml(2),

        '<section class="top-gap-48"><div class="section-heading"><h2>My next step</h2><p>Choose the action that feels most realistic. This is not a clinical instruction.</p></div><form id="next-step-form">',
          actionRadio('find_service','Find a service and make contact','Use a national directory or youth service to identify an appropriate entry point.'),
          actionRadio('practitioner','Take my summary to a GP or practitioner','Use the preference summary and questions to prepare for an appointment or intake.'),
          actionRadio('family','Talk it through with a parent, carer or trusted adult','Use the summary to explain what would make support feel more workable.'),
          actionRadio('online','Explore an established online support option','Read about established Australian online support and discuss suitability if needed.'),
          actionRadio('school','Take my summary to a school counsellor or wellbeing contact','Use the summary as a conversation starter if school-based support is available.'),
          actionRadio('revisit','Save my summary and revisit the decision later','Keep the result without forcing a decision today.'),
          '<div class="action-plan-fields top-gap-24"><div class="au-form__item"><label for="follow-up-date">Optional follow-up date <span class="form-hint">Choose a date when you want to check whether you have taken the next step.</span></label><div class="date-input-wrap"><input type="date" id="follow-up-date" class="au-date-input" value="' + esc(state.actionPlan.followUpDate || '') + '"></div></div><div class="au-form__item"><label for="action-note">Optional note <span class="form-hint">For example: ask whether video appointments are available.</span></label><textarea class="au-text-input" id="action-note" rows="3" maxlength="300">' + esc(state.actionPlan.note || '') + '</textarea></div></div>',
          '<div id="next-step-error" class="form-error hidden" role="alert" tabindex="-1">Choose a next step before saving your plan.</div>',
          '<div class="action-row"><button class="au-btn au-btn--large" type="submit">Save my next-step plan</button><button class="au-btn au-btn--secondary" id="action-back" type="button">Back to summary</button></div>',
        '</form></section>',

        (isPublicDemo ? '<section class="top-gap-56"><div class="section-heading"><p class="eyebrow">Other trusted entry points</p><h2>Keep other routes visible too</h2><p>The personalised service match is a starting point, not a gatekeeper. You can still explore any established service that feels appropriate.</p></div><div class="support-resource-grid support-resource-grid--four">' + supportCards.map(function(x){ return supportResourceCard(x,true); }).join('') + '</div><p class="small muted top-gap-16">Age, access and eligibility differ between services. Check the provider’s current information.</p></section>' : ''),

        (isPublicDemo ? '<section class="urgent-support top-gap-48"><div><p class="eyebrow">If help is needed urgently</p><h2>Do not wait for a preference tool</h2><p>TAYA-STEPS is not a crisis service. Use official urgent mental health guidance if there is immediate concern.</p></div>' + (resourceById('healthdirect-crisis') ? '<a class="au-btn au-btn--secondary resource-link" data-resource-id="healthdirect-crisis" href="' + esc(resourceById('healthdirect-crisis').url) + '" target="_blank" rel="noopener noreferrer">Open healthdirect crisis guidance</a>' : '') + '</section>' : ''),
      '</div></section>'
    ].join('');
    wireResearchStrip();
    wireResourceLinks();
    const fullServiceMatch = document.getElementById('open-full-service-match'); if (fullServiceMatch) fullServiceMatch.addEventListener('click', renderTrustedServiceMatches);
    document.querySelectorAll('.choose-trusted-service').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.resourceId;
        const service = resourceById(id);
        state.matchedServiceId = id;
        state.actionPlan = { action: 'matched_service', followUpDate: null, resourceId: id, note: service ? 'Explore ' + service.title + ' and check the details that TAYA-STEPS could not verify.' : '' };
        R.saveActionPlan(state.actionPlan);
        renderPlanSummary();
      });
    });
    document.getElementById('action-back').addEventListener('click', renderPlanSummary);
    document.getElementById('next-step-form').addEventListener('submit', function (event) {
      event.preventDefault();
      const selected = document.querySelector('input[name="next-action"]:checked');
      if (!selected) {
        const error = document.getElementById('next-step-error');
        error.classList.remove('hidden');
        error.focus();
        return;
      }
      state.actionPlan = {
        action: selected.value,
        followUpDate: document.getElementById('follow-up-date').value || null,
        resourceId: selected.value === 'find_service' ? 'healthdirect-service-finder' : (selected.value === 'practitioner' ? 'healthdirect-gp' : (selected.value === 'online' ? bestMatchedOnlineResourceId() : (selected.value === 'family' ? 'eheadspace-family' : null))),
        note: document.getElementById('action-note').value.trim()
      };
      R.saveActionPlan(state.actionPlan);
      announce('Your next-step plan has been saved.');
      renderPlanSummary();
    });
    scrollToMain();
  }

  function downloadReminder() {
    if (!state.actionPlan.followUpDate) return;
    const date = state.actionPlan.followUpDate.replace(/-/g, '');
    const next = new Date(state.actionPlan.followUpDate + 'T00:00:00');
    next.setDate(next.getDate() + 1);
    const end = next.toISOString().slice(0,10).replace(/-/g,'');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TAYA-STEPS//Support follow-up//EN', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@taya-steps', 'DTSTART;VALUE=DATE:' + date, 'DTEND;VALUE=DATE:' + end,
      'SUMMARY:Follow up on my early anxiety support plan',
      'DESCRIPTION:' + actionPlanLabel(state.actionPlan.action).replace(/,/g,'\\,'),
      'END:VEVENT', 'END:VCALENDAR'
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'taya-steps-follow-up.ics'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    R.log('follow_up_reminder_downloaded', { followUpDate: state.actionPlan.followUpDate });
  }

  function renderFeedback() {
    R.log('feedback_opened', {});
    const studyMode = requestedMode() === 'study';
    const feedbackEyebrow = studyMode ? 'Feasibility feedback' : 'Help us improve TAYA-STEPS';
    const feedbackIntro = studyMode ? 'These items assess usability, understanding, personal relevance, decision support and willingness to use the tool.' : 'Tell us whether the preference result, explanation and next-step plan were clear and useful. These demonstration questions are not a clinical assessment.';
    const items = [
      { id: 'easy_use', text: 'The tool was easy to use.' },
      { id: 'questions_clear', text: 'The choice questions were easy to understand.' },
      { id: 'results_fit', text: 'The results reflected what seemed important to me.' },
      { id: 'why_helped', text: 'The explanations helped me understand why options were ranked.' },
      { id: 'compare_helped', text: 'The comparison helped me understand the trade-offs between options.' },
      { id: 'service_match_useful', text: 'The trusted-service matching made it clearer which real support pathways I could explore.' },
      { id: 'next_step_useful', text: 'The next-step plan made it clearer what I could do after seeing my preference result.' },
      { id: 'would_use', text: 'I would be willing to use a tool like this when considering early anxiety support.' }
    ];
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">' + esc(feedbackEyebrow) + '</p>',
          '<h1>Tell us how the tool worked for you</h1>',
          '<p class="au-introduction">' + esc(feedbackIntro) + '</p>',
          '<form id="feedback-form" class="au-form top-gap-32">',
            items.map(function (item, index) { return feedbackItem(item, index + 1); }).join(''),
            '<div class="au-form__item"><label for="confidence">How confident are you that you could explain why you chose the final option?</label><select class="au-select" id="confidence" required><option value="">Choose one</option><option value="1">1, not confident</option><option value="2">2</option><option value="3">3, somewhat confident</option><option value="4">4</option><option value="5">5, very confident</option></select></div>',
            '<div class="au-form__item"><label for="most-useful">Which part was most useful?</label><select class="au-select" id="most-useful" required><option value="">Choose one</option><option value="adaptive_choices">The five preference choices</option><option value="priority_profile">The priority profile</option><option value="recommendations">The ranked recommendations</option><option value="why_tradeoffs">The reasons and trade-offs</option><option value="comparison">The side-by-side comparison</option><option value="parent_comparison">The parent or carer comparison</option><option value="support_summary">The support summary</option><option value="next_step_plan">The next-step plan and support links</option></select></div>',
            '<div id="feedback-error" class="form-error hidden" role="alert" tabindex="-1">Please answer all feedback questions before continuing.</div>',
            '<div class="action-row"><button class="au-btn au-btn--large" type="submit">' + (requestedMode() === 'study' ? 'Submit my preference section' : 'Complete demonstration') + '</button></div>',
          '</form>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('feedback-form').addEventListener('submit', function (event) {
      event.preventDefault();
      const form = event.currentTarget;
      const values = {};
      let complete = true;
      items.forEach(function (item) {
        const checked = form.querySelector('input[name="' + item.id + '"]:checked');
        if (!checked) complete = false;
        else values[item.id] = Number(checked.value);
      });
      const confidence = document.getElementById('confidence').value;
      const mostUseful = document.getElementById('most-useful').value;
      if (!confidence || !mostUseful) complete = false;
      if (!complete) {
        const error = document.getElementById('feedback-error');
        error.classList.remove('hidden');
        error.focus();
        return;
      }
      values.confidence = Number(confidence);
      values.mostUseful = mostUseful;
      values.parentIncluded = state.parent.completed;
      state.feedback = values;
      R.saveFeedback(values);
      R.complete();
      if (requestedMode() === 'study') submitStudyRecord();
      else renderCompletion();
    });
    scrollToMain();
  }

  function feedbackItem(item, index) {
    const labels = ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree'];
    return '<fieldset class="au-fieldset feedback-item"><legend>' + index + '. ' + esc(item.text) + '</legend><div class="likert-row">' + labels.map(function (label, i) {
      const value = i + 1;
      const id = item.id + '-' + value;
      return '<div class="likert-option"><input type="radio" id="' + id + '" name="' + item.id + '" value="' + value + '"><label for="' + id + '"><span>' + value + '</span><small>' + esc(label) + '</small></label></div>';
    }).join('') + '</div></fieldset>';
  }

  async function submitStudyRecord() {
    app.innerHTML = '<section class="page-shell"><div class="container measure"><p class="eyebrow">Secure submission</p><h1>Submitting your preference section</h1><p class="au-introduction">Your role record is being sent to the approved study endpoint.</p></div></section>';
    scrollToMain();
    try {
      const result = await R.submit();
      if (!result.ok) throw new Error(result.reason || 'Submission failed.');
      renderStudySubmissionComplete();
    } catch (error) {
      app.innerHTML = '<section class="page-shell"><div class="container measure"><p class="eyebrow">Submission problem</p><h1>Your preference section has not been confirmed as received</h1><div class="au-callout au-callout--warning"><p>' + esc(error && error.message ? error.message : 'The secure endpoint could not confirm receipt.') + '</p></div><p>Keep this page open and follow the study team instructions supplied with the approved participant information. Use the contact instructions supplied with the approved participant information.</p><div class="action-row"><button class="au-btn" id="study-submit-retry" type="button">Try again</button></div></div></section>';
      document.getElementById('study-submit-retry').addEventListener('click', submitStudyRecord);
      scrollToMain();
    }
  }

  function renderStudySubmissionComplete() {
    const role = studyParams().role;
    app.innerHTML = '<section class="page-shell"><div class="container measure"><div class="completion-mark">' + icon('check') + '</div><p class="eyebrow">Preference section complete</p><h1>Your preference section has been received</h1><p class="au-introduction">' + (role === 'parent-carer' ? 'Your parent or carer record remains separate from the young person record. The approved study system links the two records for dyad analysis.' : 'Your young person record remains separate from the parent or carer record. The approved study system links the two records for dyad analysis.') + '</p><p>You can now close this page.</p></div></section>';
    scrollToMain();
  }

  function renderCompletion() {
    const record = R.getRecord();
    const validation = M.validationSummary(state.adolescent, 'adolescent');
    const action = state.actionPlan && state.actionPlan.action ? actionPlanLabel(state.actionPlan.action) : 'No next step selected';
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure-wide">',
          '<div class="completion-mark">' + icon('check') + '</div>',
          '<p class="eyebrow">Preference pathway complete</p>',
          '<h1>Your preference summary and next-step plan are ready</h1>',
          '<p class="au-introduction">The useful output is not just the ranking. You now have a plain-language summary of what matters, an option and fallback to discuss, questions to ask, and a practical next step.</p>',
          '<div class="completion-next top-gap-32"><div><span class="metadata-label">My next step</span><h2>' + esc(action) + '</h2>' + (state.actionPlan.followUpDate ? '<p>Follow up on ' + esc(formatDateForDisplay(state.actionPlan.followUpDate)) + '.</p>' : '<p>You can change or add a next step from your support summary.</p>') + '</div><div><span class="metadata-label">What to remember</span><p>The preference result supports a conversation about how care is delivered. A practitioner still determines clinical suitability, and actual options depend on the service.</p></div></div>',
          '<div class="action-row top-gap-32"><button class="au-btn au-btn--large" id="complete-summary" type="button">View my support summary</button><button class="au-btn au-btn--secondary" id="complete-support" type="button">Australian support entry points</button><button class="au-btn au-btn--tertiary" id="complete-restart" type="button">Start a new session</button></div>',
          '<details class="au-accordion top-gap-40"><summary>About the demonstration and evaluation record</summary><div class="au-accordion__body"><p>The preference check used ' + esc(String(state.adolescent.answers.length)) + ' adaptive choices' + (state.adolescent.validationAnswers.length ? ' and ' + esc(String(state.adolescent.validationAnswers.length)) + ' hold-out comparisons. Hold-out choice accuracy was ' + esc(validation.accuracy == null ? 'not estimable' : pct(validation.accuracy, 0)) + ' for this session.' : '. The public pathway does not add hold-out validation tasks.') + '</p><p>No remote endpoint is configured in this public demonstration. The local non-identifying event record contains ' + esc(String(record.events.length)) + ' events and can be downloaded from Methods.</p></div></details>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('complete-summary').addEventListener('click', renderPlanSummary);
    document.getElementById('complete-support').addEventListener('click', renderPublicSupportResources);
    document.getElementById('complete-restart').addEventListener('click', function () { resetState(); renderHome(); });
    scrollToMain();
  }

  function renderLeaveStudy() {
    if (requestedMode() !== 'study') return;
    app.innerHTML = [
      '<section class="page-shell"><div class="container measure">',
        '<p class="eyebrow">Study participation</p><h1>Leave this TAYA-STEPS study session?</h1>',
        '<p class="au-introduction">Leaving here stops this preference session and clears the current local choice record without submitting it.</p>',
        '<div class="au-callout au-callout--warning"><h2>This is different from withdrawing research data</h2><p>If any research data were submitted earlier, this button does not request deletion or withdrawal of those data. Follow the withdrawal instructions in the ethics-approved participant information supplied by the study team.</p></div>',
        '<div class="action-row"><button class="au-btn" id="leave-study-confirm" type="button">Leave this session</button><button class="au-btn au-btn--secondary" id="leave-study-cancel" type="button">Continue my session</button></div>',
      '</div></section>'
    ].join('');
    document.getElementById('leave-study-confirm').addEventListener('click', function () {
      R.discardLocalSession();
      state.adolescent = freshProfile();
      state.parent = freshProfile('parent');
      state.filters = { adolescent: null, parent: null };
      app.innerHTML = '<section class="page-shell"><div class="container measure"><p class="eyebrow">Session stopped</p><h1>Your current TAYA-STEPS session has been cleared</h1><p>No final preference record from this session has been submitted by this action. You may close this page. For formal study withdrawal or questions about data already submitted, use the instructions in the approved participant information.</p></div></section>';
      scrollToMain();
    });
    document.getElementById('leave-study-cancel').addEventListener('click', renderHome);
    scrollToMain();
  }

  function quickExit() {
    const destination = C.quickExitUrl;
    try {
      document.documentElement.innerHTML = '<head><title>Leaving</title></head><body></body>';
    } catch (_error) {
      if (app) app.innerHTML = '';
    }
    window.location.replace(destination);
  }

  homeLink.addEventListener('click', function (event) {
    event.preventDefault();
    renderHome();
  });

  if (researchButton) researchButton.addEventListener('click', function () {
    if (state.viewMode === 'participant') renderResearcherOverview();
    else { setMode('participant'); renderHome(); }
  });
  if (studyLeaveButton) studyLeaveButton.addEventListener('click', renderLeaveStudy);

  quickExitButton.addEventListener('click', quickExit);
  const quickExitBanner = document.getElementById('quickexit');
  if (quickExitBanner) quickExitBanner.addEventListener('click', function (event) {
    if (event.target.closest('.quick-exit__info') || event.target.closest('#quick-exit-action')) return;
    quickExit();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') quickExit();
  });

  resetState();
  renderHome();
}());
