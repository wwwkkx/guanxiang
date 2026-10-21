(function () {
  'use strict';

  // The provider mixes inhabited places and administrative reference points.
  // Normalize display/search identity, not the source WGS84 coordinates or
  // country codes. A region centroid must never become a guessed birthplace.
  const timezones = new Map();
  const textFields = ['name', 'admin1', 'admin2', 'admin3', 'admin4', 'country', 'country_code'];
  const idFields = ['admin1_id', 'admin2_id', 'admin3_id', 'admin4_id', 'country_id'];
  const cleanText = value => typeof value === 'string'
    ? value.normalize('NFKC').trim().replace(/\s+/g, ' ') : '';
  const validText = value => value.length <= 120 && !/[<>\u0000-\u001f\u007f]/.test(value);
  // Deliberately geographic spelling aliases, not a general translator.
  const spelling = {'臺': '台', '灣': '湾', '門': '门', '龍': '龙', '島': '岛', '區': '区', '國': '国', '園': '园', '義': '义', '蓮': '莲', '蘭': '兰', '東': '东', '縣': '县', '鄉': '乡', '鎮': '镇', '連': '连', '馬': '马', '廣': '广', '寧': '宁', '雲': '云', '貴': '贵', '陝': '陕', '肅': '肃', '遼': '辽', '別': '别', '維': '维', '爾': '尔'};
  const displayText = value => cleanText(value).replace(/[臺灣門龍島區國園義蓮蘭東縣鄉鎮連馬廣寧雲貴陝肅遼別維爾]/g, char => spelling[char]);
  const key = value => displayText(value).toLocaleLowerCase('en').replace(/\s+/g, ' ');
  const administrativeKey = value => {
    const normalized = key(value);
    return /[\u3400-\u9fff]/.test(normalized)
      ? normalized.replace(/(?:特别行政区|自治区|自治州|地区|省|市)$/u, '') : normalized;
  };
  const sameName = (a, b) => administrativeKey(a) === administrativeKey(b);
  const regionAliases = {
    HK: ['香港', '香港特别行政区', 'Hong Kong', 'Hong Kong SAR', 'HK'],
    MO: ['澳门', '澳门特别行政区', 'Macao', 'Macau', 'Macao SAR', 'Macau SAR', 'MO'],
    TW: ['台湾', '台湾省', 'Taiwan', 'Taiwan Province', 'TW']
  };
  const regionNames = {HK: '香港', MO: '澳门', TW: '台湾'};
  const chinaAliases = new Set(['中国', '中华人民共和国', 'China', 'CN'].map(administrativeKey));
  const regionKeys = new Map(Object.entries(regionAliases).flatMap(([code, aliases]) =>
    aliases.map(alias => [administrativeKey(alias), code])));
  const chineseCodes = new Set(['CN', 'HK', 'MO', 'TW']);
  // Verified GeoNames place IDs, preserving separate city/island identities.
  const canonicalCities = [
    {id: 1821274, name: '澳门', code: 'MO', aliases: ['澳门', '澳門', 'Macao', 'Macau', '澳门特别行政区']},
    {id: 1819729, name: '香港', code: 'HK', aliases: ['香港', 'Hong Kong', '香港特别行政区', 'Hong Kong SAR']},
    {id: 1819727, name: '香港岛', code: 'HK', aliases: ['香港岛', '香港島', 'Hong Kong Island']},
    {id: 1819609, name: '九龙', code: 'HK', aliases: ['九龙', '九龍', 'Kowloon']},
    {id: 1668341, name: '台北', code: 'TW', aliases: ['台北', '臺北', 'Taipei']},
    {id: 12908892, name: '新北', code: 'TW', aliases: ['新北', 'New Taipei', 'New Taipei City']},
    {id: 1668399, name: '台中', code: 'TW', aliases: ['台中', '臺中', 'Taichung']},
    {id: 1668355, name: '台南', code: 'TW', aliases: ['台南', '臺南', 'Tainan']},
    {id: 1673820, name: '高雄', code: 'TW', aliases: ['高雄', 'Kaohsiung']},
    {id: 1675151, name: '新竹', code: 'TW', aliases: ['新竹', 'Hsinchu']},
    {id: 6696918, name: '桃园', code: 'TW', aliases: ['桃园', '桃園', 'Taoyuan', '桃园区']},
    {id: 1678228, name: '基隆', code: 'TW', aliases: ['基隆', 'Keelung']},
    {id: 1678836, name: '嘉义', code: 'TW', aliases: ['嘉义', '嘉義', 'Chiayi']},
    {id: 1679136, name: '彰化', code: 'TW', aliases: ['彰化', 'Changhua']},
    {id: 1674199, name: '宜兰', code: 'TW', aliases: ['宜兰', '宜蘭', 'Yilan']},
    {id: 1674504, name: '花莲', code: 'TW', aliases: ['花莲', '花蓮', 'Hualien']},
    {id: 1668295, name: '台东', code: 'TW', aliases: ['台东', '臺東', 'Taitung']},
    {id: 1670481, name: '屏东', code: 'TW', aliases: ['屏东', '屏東', 'Pingtung']},
    {id: 1671566, name: '南投', code: 'TW', aliases: ['南投', 'Nantou']},
    {id: 1671971, name: '苗栗', code: 'TW', aliases: ['苗栗', 'Miaoli']},
    {id: 1672228, name: '马公', code: 'TW', aliases: ['马公', '馬公', 'Magong'], parents: ['澎湖']},
    {id: 1678008, name: '金城', code: 'TW', aliases: ['金城', 'Kin Cheng', 'Jincheng'], parents: ['金门'], qualifiers: ['金门', '金门县', 'Kinmen'], requireQualifier: true},
    {id: 7552914, name: '南竿', code: 'TW', aliases: ['南竿', 'Nangan'], parents: ['马祖'], qualifiers: ['马祖', '连江县', 'Matsu']}
  ];
  const cityById = new Map(canonicalCities.map(city => [city.id, city]));
  const cityAliases = new Map(canonicalCities.flatMap(city => city.aliases.map(alias => [administrativeKey(alias), city])));
  const regionalTargets = [
    {id: 1668284, name: '台湾', code: 'TW', aliases: regionAliases.TW, cities: [1668341, 12908892, 1668399, 1668355, 1673820, 1675151]},
    {id: 1670651, name: '澎湖', code: 'TW', aliases: ['澎湖', '澎湖县', 'Penghu', 'Penghu County'], cities: [1672228]},
    {id: 1676511, name: '金门', code: 'TW', aliases: ['金门', '金门县', 'Kinmen', 'Kinmen County'], cities: [1678008]},
    {id: 6724655, name: '马祖', code: 'TW', aliases: ['马祖', 'Matsu', 'Matsu Islands', '连江', '连江县', 'Lienchiang'], cities: [7552914]}
  ];
  // GeoNames admin1CodesASCII identities, verified against provider GET.
  // Four municipalities remain city searches; provinces require a city.
  const provinceIdentities = [
    [1279685, '西藏', 'Tibet'], [1280239, '青海', 'Qinghai'], [1529047, '新疆', 'Xinjiang'],
    [1784764, '浙江', 'Zhejiang'], [1785694, '云南', 'Yunnan'], [1794299, '四川', 'Sichuan'],
    [1795912, '山西', 'Shanxi'], [1796328, '山东', 'Shandong'], [1796480, '陕西', 'Shaanxi'],
    [1799355, '宁夏', 'Ningxia'], [1806222, '江西', 'Jiangxi'], [1806260, '江苏', 'Jiangsu'],
    [1806691, '湖南', 'Hunan'], [1806949, '湖北', 'Hubei'], [1808520, '河南', 'Henan'],
    [1808773, '河北', 'Hebei'], [1809054, '海南', 'Hainan'], [1809445, '贵州', 'Guizhou'],
    [1809867, '广西', 'Guangxi'], [1809935, '广东', 'Guangdong'], [1810676, '甘肃', 'Gansu'],
    [1811017, '福建', 'Fujian'], [1818058, '安徽', 'Anhui'], [2035607, '内蒙古', 'Inner Mongolia'],
    [2036115, '辽宁', 'Liaoning'], [2036500, '吉林', 'Jilin'], [2036965, '黑龙江', 'Heilongjiang']
  ];
  const autonomousAliases = {'新疆': ['新疆维吾尔自治区'], '广西': ['广西壮族自治区'], '宁夏': ['宁夏回族自治区']};
  regionalTargets.push(...provinceIdentities.map(([id, name, english]) => ({
    id, name, code: 'CN', province: true, cities: [],
    aliases: [name, name + '省', name + '自治区', english, english + ' Province', ...(autonomousAliases[name] || [])]
  })));
  const regionalById = new Map(regionalTargets.map(region => [region.id, region]));
  const regionalAliases = new Map(regionalTargets.flatMap(region => region.aliases.map(alias => [administrativeKey(alias), region])));

  function queryParts(query) {
    const parts = cleanText(query).split(/[,，·]/).map(cleanText).filter(Boolean);
    if (!parts.length) return parts;
    if (parts.length > 1 && chinaAliases.has(administrativeKey(parts[0]))) {
      const root = parts.shift();
      const leaf = parts.pop();
      parts.unshift(leaf);
      parts.push(root);
    } else if (parts.length > 1 && regionKeys.get(administrativeKey(parts[0])) === 'TW' &&
        (cityAliases.get(administrativeKey(parts.at(-1)))?.code === 'TW' || regionalAliases.has(administrativeKey(parts.at(-1))))) {
      const root = parts.shift();
      const leaf = parts.pop();
      parts.unshift(leaf);
      parts.push(root);
    }
    // Recognize the China-first hierarchy displayed by this application.
    const first = displayText(parts[0]);
    if (/^中国\s*.+/.test(first)) {
      parts[0] = first.replace(/^中国\s*/, '');
      parts.push('中国');
    }
    const regionalPrefix = displayText(parts[0]).match(/^台湾\s*(.+)$/);
    if (regionalPrefix && (cityAliases.get(administrativeKey(regionalPrefix[1]))?.code === 'TW' || regionalAliases.has(administrativeKey(regionalPrefix[1])))) {
      parts[0] = regionalPrefix[1];
      parts.push('台湾');
    }
    return parts;
  }

  function canonicalQuery(parts) {
    const city = cityAliases.get(administrativeKey(parts[0] || ''));
    if (!city) return null;
    const cityQualifiers = new Set([...(city.qualifiers || []), ...(city.parents || [])].map(administrativeKey));
    if (city.requireQualifier && !parts.slice(1).some(part => regionKeys.get(administrativeKey(part)) === city.code || cityQualifiers.has(administrativeKey(part)))) return null;
    return parts.slice(1).every(part => {
      const normalized = administrativeKey(part);
      return chinaAliases.has(normalized) || regionKeys.get(normalized) === city.code || cityQualifiers.has(normalized);
    }) ? city : null;
  }

  function regionalQuery(parts) {
    const requested = administrativeKey(parts[0] || '');
    const region = regionalAliases.get(requested);
    if (!region) return null;
    if (region.province && /市$/.test(displayText(parts[0]))) return null;
    if (/^(?:连江|连江县|lienchiang)$/.test(requested) && !parts.slice(1).some(part => regionKeys.get(administrativeKey(part)) === 'TW')) return null;
    return parts.slice(1).every(part => chinaAliases.has(administrativeKey(part)) ||
      regionKeys.get(administrativeKey(part)) === region.code || regionalAliases.get(administrativeKey(part)) === region) ? region : null;
  }

  function requestPlan(query) {
    const parts = queryParts(query);
    if (!parts.length || !parts.every(validText)) return {mode: 'search', requests: []};
    const city = canonicalQuery(parts);
    if (city) return {mode: 'city', requests: [{type: 'get', id: city.id, language: 'zh'}]};
    const target = regionalQuery(parts);
    if (target) return {
      mode: 'region', requests: [target.id, ...target.cities]
        .map(id => ({type: 'get', id, language: 'zh'}))
    };
    const region = parts.slice(1).map(part => regionKeys.get(administrativeKey(part))).find(Boolean);
    const language = /[\u3400-\u9fff]/.test(parts[0]) ? 'zh' : 'en';
    // Do not use countryCode=CN for the China display parent: provider HK,
    // MO and TW codes stay intact and China qualifiers are verified locally.
    const request = {type: 'search', name: parts[0], language};
    if (region) request.countryCode = region;
    else {
      const explicitCode = parts.slice(1).find(part => /^[A-Z]{2}$/i.test(cleanText(part)) &&
        !chinaAliases.has(administrativeKey(part)));
      if (explicitCode) request.countryCode = cleanText(explicitCode).toUpperCase();
    }
    return {mode: 'search', requests: [request]};
  }

  function validTimezone(zone) {
    if (!zone || zone.length > 80 || !/^[A-Za-z0-9_+\-/]+$/.test(zone)) return false;
    if (!timezones.has(zone)) {
      try {
        new Intl.DateTimeFormat('en', {timeZone: zone}).format(0);
        timezones.set(zone, true);
      } catch { timezones.set(zone, false); }
    }
    return timezones.get(zone);
  }

  function validate(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!Number.isFinite(raw.latitude) || Math.abs(raw.latitude) > 90 ||
        !Number.isFinite(raw.longitude) || Math.abs(raw.longitude) > 180) return null;
    const place = {};
    for (const field of textFields) {
      if (raw[field] != null && typeof raw[field] !== 'string') return null;
      const value = cleanText(raw[field]);
      if (!validText(value)) return null;
      if (value) place[field] = value;
    }
    if (!place.name || !validTimezone(raw.timezone)) return null;
    if (place.country_code && !/^[A-Z]{2}$/.test(place.country_code)) return null;
    place.latitude = raw.latitude;
    place.longitude = raw.longitude;
    place.timezone = raw.timezone;
    if (raw.id != null) {
      if (!Number.isSafeInteger(raw.id) || raw.id <= 0) return null;
      place.id = raw.id;
    }
    for (const field of idFields) {
      if (raw[field] != null && (!Number.isSafeInteger(raw[field]) || raw[field] < 0)) return null;
      if (raw[field] > 0) place[field] = raw[field];
    }
    if (Number.isFinite(raw.population) && raw.population >= 0 && raw.population <= 1e10) place.population = raw.population;
    if (Number.isFinite(raw.elevation) && raw.elevation >= -500 && raw.elevation <= 10000) place.elevation = raw.elevation;
    if (typeof raw.feature_code === 'string' && /^[A-Z]{2,6}\d?$/.test(raw.feature_code)) place.feature_code = raw.feature_code;
    const canonical = cityById.get(place.id);
    const canonicalRegion = regionalById.get(place.id);
    place.displayName = canonical && canonical.code === place.country_code ? canonical.name :
      canonicalRegion && canonicalRegion.code === place.country_code ? canonicalRegion.name : displayText(place.name);
    place.canonicalKey = place.id ? 'geonames:' + place.id :
      ['point', place.country_code || '', administrativeKey(place.name), ...idFields.map(field => place[field] || ''),
        place.latitude.toFixed(6), place.longitude.toFixed(6)].join(':');
    return place;
  }

  function isSettlement(place) { return /^PPL(?:A[2-5]?|C|G|F|L|X|S)?$/.test(place?.feature_code || ''); }
  function isBroadRegion(place) { return /^(?:PCL[A-Z]*|ADM1|ADMD)$/.test(place?.feature_code || ''); }
  function isLocalAdministration(place) { return /^ADM[2-5]$/.test(place?.feature_code || ''); }
  function selectable(place) {
    // Parks, airports and country centroids are not city-level birthplaces.
    return !place.feature_code || isSettlement(place) || isLocalAdministration(place) || /^ISL(?:S)?$/.test(place.feature_code);
  }
  function coordinateKind(place) {
    if (isBroadRegion(place)) return '区域代表点';
    if (isLocalAdministration(place)) return '行政区代表点';
    if (/^ISL(?:S)?$/.test(place?.feature_code || '')) return '岛屿代表点';
    return '城市/聚落参考点';
  }

  function featureWeight(place) {
    const code = place.feature_code || '';
    if (code === 'PPLC') return 60;
    if (code === 'PPLA') return 50;
    if (/^PPLA\d$/.test(code)) return 48 - Number(code.slice(-1)) * 3;
    if (code === 'PPL' || code === 'PPLG') return 20;
    if (code === 'PPLX' || code === 'PPLS') return 15;
    return 10;
  }

  function qualifierMatches(place, qualifier) {
    const normalized = administrativeKey(qualifier);
    if (chinaAliases.has(normalized)) return chineseCodes.has(place.country_code) || sameName(place.country, '中国');
    const region = regionKeys.get(normalized);
    if (region) return place.country_code === region;
    const subdivision = regionalAliases.get(normalized);
    if (subdivision) return place.country_code === subdivision.code &&
      (place.id === subdivision.id || idFields.slice(0, 4).some(field => place[field] === subdivision.id));
    return textFields.some(field => administrativeKey(place[field] || '') === normalized);
  }

  function metadata(place, parts) {
    const normalizedName = administrativeKey(place.name);
    const normalizedQuery = administrativeKey(parts[0] || '');
    const city = canonicalQuery(parts);
    const aliasExact = Boolean(city && city.code === place.country_code &&
      (place.id === city.id || city.aliases.some(alias => sameName(alias, place.name))));
    const exact = Boolean(normalizedQuery && normalizedName === normalizedQuery) || aliasExact;
    const nameScore = exact ? 120 : normalizedQuery && normalizedName.startsWith(normalizedQuery)
      ? 35 : normalizedQuery && normalizedName.includes(normalizedQuery) ? 15 : 0;
    const hierarchy = textFields.map(field => administrativeKey(place[field] || '')).filter(Boolean);
    const matchedQualifiers = parts.slice(1).filter(part => qualifierMatches(place, part)).length;
    const qualified = parts.length > 1 && matchedQualifiers === parts.length - 1;
    const population = place.population || 0;
    const feature = featureWeight(place);
    return {
      place, exact, qualified, matchedQualifiers, feature, population,
      canonical: Boolean(aliasExact && place.id === city?.id),
      score: nameScore + feature + (population ? Math.log10(population + 1) * 6 : 0),
      completeness: hierarchy.length + idFields.filter(field => place[field]).length + (population ? 2 : 0) + (place.feature_code ? 1 : 0)
    };
  }

  function compare(a, b) {
    return Number(b.qualified) - Number(a.qualified) || b.matchedQualifiers - a.matchedQualifiers ||
      Number(b.exact) - Number(a.exact) || Number(b.canonical) - Number(a.canonical) ||
      b.score - a.score || b.completeness - a.completeness ||
      label(a.place).localeCompare(label(b.place), 'zh-Hans') ||
      a.place.latitude - b.place.latitude || a.place.longitude - b.place.longitude;
  }

  function dominantCity(first, peers) {
    if (!first.exact || first.population < 100000 || first.feature < 20) return false;
    return peers.every(other => {
      if (other.population > 0) return first.population >= other.population * 5 && first.feature >= other.feature;
      return first.feature >= other.feature + 15 || first.population >= 500000 && other.feature <= 20;
    });
  }

  function compatibleAdministration(a, b) {
    if (a.country_code && b.country_code && a.country_code !== b.country_code) return false;
    if (a.timezone !== b.timezone) return false;
    for (const field of idFields) if (a[field] && b[field] && a[field] !== b[field]) return false;
    for (const field of ['admin1', 'admin2', 'admin3', 'admin4']) {
      if (a[field] && b[field] && !sameName(a[field], b[field])) return false;
    }
    return true;
  }

  function administrationDuplicatesCity(administration, city) {
    if (!isSettlement(city) || !sameName(administration.name, city.name) ||
        administration.country_code !== city.country_code) return false;
    if (isBroadRegion(administration)) {
      return city.feature_code === 'PPLC' &&
        (city.country_id === administration.id || administration.country_id === administration.id ||
          Boolean(cityById.get(city.id) && cityById.get(city.id).code === city.country_code));
    }
    // Same name or proximity alone cannot establish administrative identity.
    return isLocalAdministration(administration) && /^PPL(?:C|A[2-5]?)$/.test(city.feature_code || '') &&
      Boolean(administration.id && idFields.slice(0, 4).some(field => city[field] === administration.id));
  }

  function prepare(query, raw) {
    const source = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
    const parts = queryParts(query);
    const empty = {primary: [], secondary: [], all: [], regions: [], region: null, hint: '', confident: false};
    if (!parts.length || !parts.every(validText)) return empty;
    const target = regionalQuery(parts);
    const regionalCandidate = place => isBroadRegion(place) || Boolean(target && place.id === target.id);
    const validated = source.map(validate).filter(Boolean);
    const withoutAdministrativeAliases = validated.filter(place =>
      !(isBroadRegion(place) || isLocalAdministration(place)) ||
      !validated.some(city => administrationDuplicatesCity(place, city)));
    const regions = withoutAdministrativeAliases.filter(regionalCandidate).map(place => metadata(place, parts)).sort(compare).map(item => item.place);
    const candidates = withoutAdministrativeAliases.filter(place => !regionalCandidate(place) && selectable(place)).map(place => metadata(place, parts)).sort(compare);
    const unique = [];
    for (const candidate of candidates) {
      const place = candidate.place;
      const duplicate = unique.some(existing => {
        const other = existing.place;
        return Boolean(place.id && other.id === place.id) ||
          sameName(place.name, other.name) && place.latitude.toFixed(6) === other.latitude.toFixed(6) &&
          place.longitude.toFixed(6) === other.longitude.toFixed(6) && compatibleAdministration(place, other);
      });
      if (!duplicate) unique.push(candidate);
    }
    const qualified = unique.filter(candidate => candidate.qualified);
    const relevant = parts.length > 1 && qualified.length ? qualified : unique;
    const first = relevant[0];
    const exact = relevant.filter(candidate => candidate.exact);
    const qualifiersSatisfied = parts.length === 1 || Boolean(first?.qualified);
    // Guard a small exact English homonym against an untranslated capital.
    // An explicit island/district is a different feature type, not this risk.
    const localizedNameRisk = Boolean(first && isSettlement(first.place) && relevant.some(candidate =>
      !candidate.exact && candidate.feature >= 40 && candidate.feature >= first.feature + 15 &&
      candidate.population >= Math.max(100000, first.population * 5)));
    const regionSearch = Boolean(target);
    const weakSettlement = Boolean(first && isSettlement(first.place) && first.feature <= 20 &&
      !first.population && parts.length === 1 && !/(?:村|镇|乡)$/.test(displayText(parts[0])));
    const confident = Boolean(!regionSearch && first?.exact && qualifiersSatisfied && !localizedNameRisk &&
      !weakSettlement && !isLocalAdministration(first.place) && (exact.length === 1 || dominantCity(first, exact.slice(1))));
    const primaryCandidates = regionSearch ? relevant.filter(candidate => candidate.place.country_code === target.code &&
      (target.id === 1668284 || target.cities.includes(candidate.place.id))) :
      confident ? [first] : relevant.slice(0, 3);
    const primarySet = new Set(primaryCandidates);
    const region = regions.find(place => sameName(place.name, parts[0]) ||
      regionKeys.get(administrativeKey(parts[0])) === place.country_code) || null;
    return {
      primary: primaryCandidates.map(candidate => candidate.place),
      secondary: unique.filter(candidate => !primarySet.has(candidate)).map(candidate => candidate.place),
      all: unique.map(candidate => candidate.place), regions, region,
      hint: regionSearch ? target.name + '是地区，请继续选择出生城市，不能用整个地区的中心坐标代替出生地。' :
        region && !unique.length ? '这是行政区域，请输入更具体的出生城市或地区，或手动填写出生地点坐标。' : '',
      confident
    };
  }

  function distinctHierarchy(place, includeName) {
    const code = place?.country_code;
    const specialRegion = regionNames[code];
    const name = place?.displayName || displayText(place?.name);
    if (specialRegion) {
      const values = ['中国', specialRegion];
      const seen = new Set(values.map(administrativeKey));
      const nameKey = administrativeKey(name);
      const canonicalCity = cityById.get(place?.id);
      if (canonicalCity && canonicalCity.code === code) {
        for (const parent of canonicalCity.parents || []) {
          const normalized = administrativeKey(parent);
          if (!seen.has(normalized)) { seen.add(normalized); values.push(parent); }
        }
        if (includeName && name && !seen.has(nameKey)) values.push(name);
        return values.join(' · ');
      }
      const canonicalRegion = regionalById.get(place?.id);
      if (canonicalRegion && canonicalRegion.code === code) {
        if (includeName && name && !seen.has(nameKey)) values.push(name);
        return values.join(' · ');
      }
      for (const field of ['admin1', 'admin2', 'admin3', 'admin4']) {
        const value = displayText(place?.[field]);
        const normalized = administrativeKey(value);
        // A provider field containing two spellings is the Taiwan parent,
        // not an additional subdivision to expose in the address.
        if (code === 'TW' && (field === 'admin1' && /(?:省|Province)$/i.test(value) || /^(?:台湾省\s+or\s+台湾省|Taiwan\s+Province)$/i.test(value))) continue;
        if (value && normalized !== nameKey && !seen.has(normalized) && regionKeys.get(normalized) !== code) {
          seen.add(normalized); values.push(value);
        }
      }
      if (includeName && name && !seen.has(nameKey)) values.push(name);
      return values.join(' · ');
    }
    const values = includeName ? [name] : [];
    const seen = new Set([administrativeKey(name)]);
    // Preserve the existing close-to-wide mainland/global presentation.
    for (const field of ['admin4', 'admin3', 'admin2', 'admin1', 'country']) {
      const value = cleanText(place?.[field]);
      const normalized = administrativeKey(value);
      if (value && !seen.has(normalized)) { seen.add(normalized); values.push(value); }
    }
    return values.filter(Boolean).join(' · ');
  }

  function label(place) { return distinctHierarchy(place, true); }
  function adminLabel(place) { return distinctHierarchy(place, false); }
  function isUnambiguous(result) { return Boolean(result?.confident && result.primary?.length === 1); }
  window.GuanxiangPlaces = Object.freeze({prepare, label, adminLabel, isUnambiguous, requestPlan, coordinateKind});
})();
