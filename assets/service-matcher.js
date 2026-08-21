(function () {
  'use strict';

  const M = window.TAYA_MODEL;
  const services = (window.TAYA_PUBLIC_RESOURCES || []).filter(function (item) { return item.category === 'direct-support'; });
  const weights = { strong: 1, partial: 0.55, none: 0, unknown: 0.15 };

  function importanceMap(profile) {
    const out = {};
    M.attributeImportance(profile.posterior, profile.role || 'adolescent').forEach(function (row) { out[row.attr] = row.percent / 100; });
    return out;
  }

  function preferredLevels(profile) {
    const out = {};
    Object.keys(M.attributes).forEach(function (attr) { out[attr] = M.bestLevelForAttribute(profile.posterior, attr, profile.role || 'adolescent').level; });
    return out;
  }

  function targetLevels(profile, selectedOption) {
    if (selectedOption && selectedOption.values) return Object.assign({}, selectedOption.values);
    return preferredLevels(profile);
  }

  function fitFor(service, attr, level) {
    if (!service.fit || !service.fit[attr] || !service.fit[attr][level]) {
      return { status: 'unknown', note: 'This service does not publish enough information to map this feature reliably.' };
    }
    return service.fit[attr][level];
  }

  function matchOne(service, profile, selectedOption) {
    const importance = importanceMap(profile);
    const target = targetLevels(profile, selectedOption);
    let weighted = 0;
    let knownWeight = 0;
    const rows = Object.keys(M.attributes).map(function (attr) {
      const fit = fitFor(service, attr, target[attr]);
      const w = importance[attr] || 0;
      weighted += w * (weights[fit.status] == null ? weights.unknown : weights[fit.status]);
      if (fit.status !== 'unknown') knownWeight += w;
      return {
        attr: attr,
        label: M.attributes[attr].short,
        targetLevel: target[attr],
        targetLabel: M.attributes[attr].levels[target[attr]],
        status: fit.status,
        note: fit.note,
        importance: w
      };
    });
    const topAttrs = M.attributeImportance(profile.posterior, profile.role || 'adolescent').slice(0, 3).map(function (row) { return row.attr; });
    const topRows = topAttrs.map(function (attr) { return rows.find(function (row) { return row.attr === attr; }); }).filter(Boolean);
    const strong = topRows.filter(function (row) { return row.status === 'strong'; });
    const partial = topRows.filter(function (row) { return row.status === 'partial'; });
    const needsCheck = topRows.filter(function (row) { return row.status === 'unknown' || row.status === 'none'; });
    const score = weighted;
    const coverage = Object.keys(M.attributes).reduce(function (sum, attr) { return sum + ((fitFor(service, attr, target[attr]).status === 'unknown') ? 0 : (importance[attr] || 0)); }, 0);
    let label = 'Worth checking';
    if (strong.length >= 1 && partial.length >= 1 && needsCheck.length <= 1) label = 'Some good overlap';
    if (strong.length >= 2 && needsCheck.length === 0) label = 'Good published fit';
    if (strong.length === 3) label = 'Strong published fit';
    return {
      service: service,
      score: score,
      coverage: coverage,
      rows: rows,
      topRows: topRows,
      strong: strong,
      partial: partial,
      needsCheck: needsCheck,
      label: label
    };
  }

  function matches(profile, selectedOption) {
    return services.map(function (service) { return matchOne(service, profile, selectedOption); }).sort(function (a, b) {
      return b.score - a.score || b.coverage - a.coverage || a.service.title.localeCompare(b.service.title);
    });
  }


  function configurationMatchOne(service, values) {
    const rows = Object.keys(M.attributes).map(function (attr) {
      const fit = fitFor(service, attr, values[attr]);
      return {
        attr: attr,
        label: M.attributes[attr].short,
        targetLevel: values[attr],
        targetLabel: M.attributes[attr].levels[values[attr]],
        status: fit.status,
        note: fit.note
      };
    });
    const counts = { strong: 0, partial: 0, unknown: 0, none: 0 };
    rows.forEach(function (row) { counts[row.status] = (counts[row.status] || 0) + 1; });
    const ordering = counts.strong * 4 + counts.partial * 2 + counts.unknown * 0.5;
    let label = 'Limited published overlap';
    if (counts.strong >= 2 && counts.none <= 1) label = 'Good published overlap';
    else if (counts.strong + counts.partial >= 3 && counts.none <= 2) label = 'Some published overlap';
    if (counts.unknown >= 3) label += ', with several details to check';
    return { service: service, rows: rows, counts: counts, ordering: ordering, label: label };
  }

  function configurationMatches(values) {
    return services.map(function (service) { return configurationMatchOne(service, values); }).sort(function (a, b) {
      return b.ordering - a.ordering || b.counts.strong - a.counts.strong || a.service.title.localeCompare(b.service.title);
    });
  }

  function familyResources() {
    return (window.TAYA_PUBLIC_RESOURCES || []).filter(function (item) { return item.category === 'family-support'; });
  }

  function navigationResources() {
    return (window.TAYA_PUBLIC_RESOURCES || []).filter(function (item) { return item.category === 'navigation'; });
  }

  window.TAYA_SERVICE_MATCHER = Object.freeze({
    matches: matches,
    matchOne: matchOne,
    familyResources: familyResources,
    navigationResources: navigationResources,
    configurationMatches: configurationMatches,
    configurationMatchOne: configurationMatchOne,
    verifiedDate: (window.TAYA_TRUSTED_SERVICE_DATA && window.TAYA_TRUSTED_SERVICE_DATA.verifiedDate) || null
  });
}());
