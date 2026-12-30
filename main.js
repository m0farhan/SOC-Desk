/* SOC Desk. Source: soc-desk project. Includes MIT-licensed code from Responder and icons from Phosphor, see THIRD-PARTY.md */
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key8 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key8) && key8 !== except)
        __defProp(to, key8, { get: () => from[key8], enumerable: !(desc = __getOwnPropDesc(from, key8)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => SocDesk
});
module.exports = __toCommonJS(main_exports);
var import_obsidian17 = require("obsidian");

// src/util.ts
var DAY = 864e5;
var str = (v) => v == null ? "" : typeof v === "string" ? v : v instanceof Date ? v.toISOString() : typeof v === "number" || typeof v === "boolean" ? String(v) : JSON.stringify(v) ?? "";
var BARE = /(?:\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b.*\b\d{4}|\d{4}.*\d:\d\d(?::\d\d)?(?: ?[ap]m)?)$/i;
var ZONED = /\d:\d\d(?:\.\d+)?(?: ?[ap]m)? ?[+-]\d|\b(?:UTC|GMT|Z|[ECMPA][SD]T|AKST|AKDT|HST|CES?T|EES?T|WES?T|MSK|BST|IST|JST|KST|SGT|HKT|AE[SD]T|NZ[SD]T)\b/i;
var ms = (v) => {
  const t = str(v).trim().replace(/^([^()]*\d:\d\d[^()]*?) ?\(([^()]*)\)$/, (all, a, zone) => ZONED.test(a) ? all : `${a} ${zone}`.trim()), m2 = t.match(/^(\d{4}-\d\d-\d\d)[ T](\d\d?)(:\d\d(?::\d\d(?:\.\d+)?)?)$/);
  return Date.parse(m2 ? `${m2[1]}T${m2[2].padStart(2, "0")}${m2[3]}Z` : BARE.test(t) && !ZONED.test(t) ? `${t} UTC` : t) || 0;
};
var iso = (t) => new Date(t).toISOString();
var day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC", ...new Date(d).getUTCFullYear() === (/* @__PURE__ */ new Date()).getUTCFullYear() ? {} : { year: "numeric" } });
var hm = (d) => new Date(d).toISOString().slice(11, 16);
var when = (d) => `${day(d)}, ${hm(d)} UTC`;
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var date = (v) => {
  const t = ms(v), d = new Date(t);
  return t ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${d.getUTCFullYear()}` : "";
};
var stamp = (v) => {
  const t = ms(v), d = new Date(t), h = d.getUTCHours();
  return t ? `${date(v)} ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` : "";
};
function dur(t, seconds = false) {
  t = Math.floor(Math.abs(t) / 1e3);
  const h = Math.floor(t / 3600), m2 = Math.floor(t / 60) % 60;
  return h >= 48 ? `${Math.floor(h / 24)}d ${h % 24}h` : h ? `${h}h ${String(m2).padStart(2, "0")}m` : seconds ? `${m2}m ${String(t % 60).padStart(2, "0")}s` : m2 ? `${m2}m` : "under 1m";
}
var span = (mins) => mins < 60 ? `${mins} min` : mins === 60 ? "1 hour" : mins % 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins / 60} hours`;
function parseTime(text5, now3 = Date.now()) {
  const v = text5.replace(/[\s\u200e\u200f]+/g, " ").trim();
  if (!v) return "";
  const two3 = (n) => String(n).padStart(2, "0");
  const m2 = v.match(/^(?:(?:(\d{4}-\d\d-\d\d)|(?:(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\.?,? )?(?:([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?|(\d{1,2})(?:st|nd|rd|th)? ([a-z]{3,9})\.?),? (\d{4}))(?:T|,? at |,? ))?(\d{1,2}):(\d\d)(?::\d\d(?:[.,]\d+)?)?(?: ?([ap])\.?m\.?)? ?(?:Z|\(?(?:UTC|GMT)\)?|([+-]\d\d):?(\d\d))?$/i);
  if (!m2) return null;
  const name2 = (m2[2] ?? m2[5] ?? "").toLowerCase(), month = MONTHS.findIndex((x) => name2.startsWith(x.toLowerCase()) && (name2.length === 3 || name2 === "sept" || name2 === FULL[MONTHS.indexOf(x)])) + 1;
  if (name2 && !month) return null;
  let h = +m2[7];
  if (m2[9]) {
    if (h < 1 || h > 12) return null;
    h = h % 12 + (/p/i.test(m2[9]) ? 12 : 0);
  }
  const day3 = m2[1] ?? (name2 ? `${m2[6]}-${two3(month)}-${two3(m2[3] ?? m2[4])}` : iso(now3 - (m2[10] ? Date.parse(`1970-01-01T00:00:00${m2[10]}:${m2[11]}`) : 0)).slice(0, 10)), d = Date.parse(day3), t = Date.parse(`${day3}T${two3(h)}:${m2[8]}:00${m2[10] ? `${m2[10]}:${m2[11]}` : "Z"}`);
  return t && d && iso(d).startsWith(day3) ? iso(t) : null;
}
var FULL = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function ordered(all, saved) {
  const out2 = [...new Set(saved)].filter((x) => all.includes(x));
  all.forEach((x, i) => {
    if (!out2.includes(x)) out2.splice(i ? out2.indexOf(all[i - 1]) + 1 : 0, 0, x);
  });
  return out2;
}
var oneLine = (s) => str(s).replace(/\s*\n\s*/g, " ").trim();
var reason = (e) => e instanceof Error ? e.message : String(e);
var many = (n, one2, more4 = one2 + "s") => `${n} ${n === 1 ? one2 : more4}`;

// src/vendor/responder/soc/ioc.ts
function defangIoc(value2, type2) {
  let out2 = value2.replace(BIDI_CONTROLS, "");
  out2 = out2.replace(/^([\s\p{Cc}]*)https?/iu, (m2) => m2.replace(/http/i, (h) => h === "HTTP" ? "HXXP" : "hxxp"));
  out2 = out2.replace(DOT_SEPARATORS, "[.]");
  if (!ipv6(value2.trim())) {
    out2 = out2.replace(
      LEADING_SCHEME,
      (m2, ws, scheme) => WEB_SCHEME.test(scheme) ? m2 : `${ws}${scheme}[:]`
    );
  }
  out2 = out2.replace(/^([\s\p{Cc}]*)\\\\/u, "$1[\\\\]");
  if (type2 === "email" || type2 === "url") out2 = out2.replace(/@/g, "[at]");
  return out2;
}
var DOT_SEPARATORS = /[.\u3002\uFF0E\uFF61]/g;
var BIDI_CONTROLS = /[\u202A-\u202E\u2066-\u2069\u061C]/g;
var LEADING_SCHEME = /^([\s\p{Cc}]*)([a-z][a-z0-9+.\t\n\r-]*):/iu;
var WEB_SCHEME = /^h(tt|xx)ps?$/i;
function visibleName(s) {
  return s.replace(INVISIBLE, (c) => `<U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}>`);
}
var INVISIBLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;
function refangIoc(value2) {
  return value2.trim().replace(/^hxxp/i, (h) => h === "HXXP" ? "HTTP" : "http").replace(/\[:\/\/\]/g, "://").replace(/[[(]\.[\])]/g, ".").replace(/([\p{L}\p{N}-])[[(]dot[\])](?=[\p{L}\p{N}-])/giu, "$1.").replace(/[[(]at[\])]/gi, "@").replace(/\[@\]/g, "@").replace(/\[:\]/g, ":").replace(/^\[\\\\\]/, "\\\\");
}
function iocKey(ioc) {
  return `${ioc.type}:${ioc.type === "url" ? ioc.value : ioc.value.toLowerCase()}`;
}
var PROSE_TAIL = "),.;:!?'\"]\u2019\u201D\xBB\u203A`";
function stripProseTail(s) {
  let end = s.length;
  while (end > 0 && PROSE_TAIL.includes(s[end - 1])) end--;
  return s.slice(0, end);
}
var OWN_ASSET_SUFFIX = " (own asset)";
function formatIocLine(ioc, owned) {
  const line4 = `${ioc.type}: ${defangIoc(ioc.value, ioc.type)}`;
  const note = ioc.note ? `${line4} \u2014 ${ioc.note}` : line4;
  return assetRule(ioc.value, owned) ? note + OWN_ASSET_SUFFIX : note;
}
var VT_PACE_MS = 15500;
function detectIocType(value2) {
  const v = value2.trim();
  if (/^[0-9a-f]{32}$|^[0-9a-f]{40}$|^[0-9a-f]{64}$/i.test(v)) return "hash";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) return "url";
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(v)) return "ip";
  if (v.includes(":") && /^[0-9a-f:]+$/i.test(v)) return "ip";
  if (v.includes("@")) return "email";
  return "domain";
}
var RE_URL = /\bh(?:xx|tt)ps?(?:\[:\/\/\]|(?:\[:\]|:)\/\/)(?:\((?:\.|dot)\)|[^\s\p{Cc}<>"'){}\\\uFFFD])+/giu;
var RE_IP = /\b\d{1,3}(?:(?:\[(?:\.|dot)\]|\((?:\.|dot)\)|\.)\d{1,3}){3}\b/gi;
var RE_HASH = /\b[a-f0-9]{64}\b|\b[a-f0-9]{40}\b|\b[a-f0-9]{32}\b/gi;
var RE_EMAIL = /(?:^|[^\w.+-])[.+-]*\b([\w.+-]+(?:@|\[at\]|\(at\))[\w-]+(?:(?:\[(?:\.|dot)\]|\((?:\.|dot)\)|\.)[\w-]+)+)\b/gi;
var RE_DEFANGED_DOMAIN = /(?:^|[^\w-])-*\b([\w-]+(?:(?:\[(?:\.|dot)\]|\((?:\.|dot)\))[\w-]+)+)\b/gi;
var BARE_DOMAIN_TLDS = /* @__PURE__ */ new Set([
  "com",
  "net",
  "org",
  "io",
  "ru",
  "cn",
  "info",
  "biz",
  "co",
  "uk",
  "de",
  "fr",
  "xyz",
  "top",
  "online",
  "site",
  "club",
  "live",
  "pw",
  "cc",
  "su",
  "tk",
  "ws"
]);
var RE_BARE_DOMAIN = /(?:^|[^\w-])-*\b([\w-]+(?:\.[\w-]+)+)\b/g;
function validIp(v) {
  return v.split(".").every((o) => Number(o) <= 255);
}
function extractIocsFromText(text5, existingValues) {
  const keyOf5 = (value2) => iocKey({ type: detectIocType(value2), value: value2 });
  const seen3 = new Set(existingValues.map((v) => keyOf5(refangIoc(v))));
  const out2 = [];
  const found4 = [];
  const collect = (re2, filter) => {
    for (const m2 of text5.matchAll(re2)) {
      const hit2 = m2[1] ?? m2[0];
      const value2 = refangIoc(stripProseTail(hit2));
      if (filter && !filter(value2)) continue;
      found4.push({ index: (m2.index ?? 0) + m2[0].length - hit2.length, value: value2 });
    }
  };
  collect(RE_URL);
  collect(RE_IP, validIp);
  collect(RE_HASH);
  collect(RE_EMAIL);
  collect(RE_DEFANGED_DOMAIN, (v) => v.includes(".") && !/^\d+(\.\d+)*$/.test(v));
  collect(RE_BARE_DOMAIN, (v) => {
    const labels = v.toLowerCase().split(".");
    return labels.length >= 2 && BARE_DOMAIN_TLDS.has(labels[labels.length - 1]);
  });
  found4.sort((a, b) => a.index - b.index);
  for (const f of found4) {
    const key8 = keyOf5(f.value);
    if (seen3.has(key8)) continue;
    seen3.add(key8);
    out2.push({ type: detectIocType(f.value), value: f.value });
  }
  return out2;
}
var BUILT_IN_V4 = ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8", "169.254.0.0/16"];
var RE_HOST_SHAPE = /^(?=.{1,253}$)[^\s./:@\\<>]+(?:\.[^\s./:@\\<>]+)*\.(?:[a-z¡-￿]{2,}|xn--[a-z0-9-]{2,})$/i;
var RE_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;
function ipv4(value2) {
  const parts4 = value2.split(".");
  if (parts4.length !== 4) return null;
  let n = 0;
  for (const octet of parts4) {
    if (!/^\d{1,3}$/.test(octet)) return null;
    const b = Number(octet);
    if (b > 255) return null;
    n = n * 256 + b;
  }
  return n >>> 0;
}
function ipv4Text(n) {
  return [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255].join(".");
}
function ipv6(value2) {
  const v = value2.toLowerCase();
  if (!v.includes(":") || !/^[0-9a-f:.]+$/.test(v)) return null;
  let body2 = v;
  const quad = /^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(body2);
  if (quad) {
    const n = ipv4(quad[2]);
    if (n === null) return null;
    body2 = `${quad[1]}${(n >>> 16 & 65535).toString(16)}:${(n & 65535).toString(16)}`;
  } else if (body2.includes(".")) return null;
  const halves = body2.split("::");
  if (halves.length > 2) return null;
  const head2 = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill2 = halves.length === 2 ? 8 - head2.length - tail.length : 0;
  if (fill2 < 0) return null;
  const groups = [...head2, ...Array(fill2).fill("0"), ...tail];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return groups.map((g) => parseInt(g, 16));
}
function mappedV4(g) {
  if (g.slice(0, 5).some((x) => x !== 0) || g[5] !== 65535) return null;
  return g[6] * 65536 + g[7] >>> 0;
}
function builtInV6(g) {
  if (g.every((x, i) => i < 7 ? x === 0 : x === 1)) return "IPv6 loopback ::1";
  const top2 = g[0] >>> 8;
  if (top2 === 252 || top2 === 253) return "IPv6 unique-local fc00::/7";
  if ((g[0] & 65472) === 65152) return "IPv6 link-local fe80::/10";
  return null;
}
function hostOf(value2) {
  let v = refangIoc(value2).toLowerCase();
  const unc = /^\\\\([^\\/@]*)/.exec(v);
  if (unc) v = unc[1];
  if (RE_SCHEME.test(v)) {
    try {
      v = new URL(v).hostname;
    } catch {
      v = v.replace(RE_SCHEME, "").replace(/^[^/@]*@/, "").replace(/[/?#].*$/, "");
    }
  } else {
    const at2 = v.lastIndexOf("@");
    if (at2 >= 0) v = v.slice(at2 + 1);
    v = v.replace(/[/?#].*$/, "");
  }
  v = v.split(/\s/)[0];
  v = v.replace(/^\[([^\]]*)\](?::\d+)?$/, "$1");
  const port = /^(.*):\d+$/.exec(v);
  if (port && !port[1].includes(":")) v = port[1];
  v = v.split("%")[0];
  if (/[^\p{ASCII}]/u.test(v)) {
    try {
      const canon = new URL(`http://${v}`).hostname;
      const written3 = v.normalize("NFKC").replace(/\u3002/g, ".").replace(/\.$/, "");
      if (ipv4(canon) === null || canon === written3) v = canon;
    } catch {
    }
  }
  v = v.replace(/\.$/, "");
  const g = ipv6(v);
  if (!g) return v;
  const m2 = mappedV4(g);
  return m2 === null ? g.map((x) => x.toString(16)).join(":") : ipv4Text(m2);
}
function parseAssetRule(raw2) {
  const text5 = raw2.trim().toLowerCase().replace(/^\*\./, "");
  if (!text5 || text5.startsWith("#")) return null;
  const slash = text5.indexOf("/");
  if (slash >= 0) {
    const net = ipv4(text5.slice(0, slash));
    const bits = text5.slice(slash + 1);
    if (net === null || !/^\d{1,2}$/.test(bits) || Number(bits) > 32) return null;
    const n = Number(bits);
    return { kind: "v4", net, mask: n === 0 ? 0 : -1 << 32 - n >>> 0 };
  }
  const host = hostOf(text5);
  const quad = ipv4(host);
  if (quad !== null) return { kind: "v4", net: quad, mask: 4294967295 };
  if (host.includes(":")) return ipv6(host) ? { kind: "v6", addr: host } : null;
  return RE_HOST_SHAPE.test(host) ? { kind: "host", host } : null;
}
function inV4(addr, rule2) {
  const spec2 = parseAssetRule(rule2);
  return spec2?.kind === "v4" && (addr & spec2.mask) >>> 0 === (spec2.net & spec2.mask) >>> 0;
}
function assetRule(value2, owned) {
  const host = hostOf(value2);
  if (!host) return null;
  const quad = ipv4(host);
  const g = quad === null ? ipv6(host) : null;
  if (quad !== null) {
    for (const rule2 of BUILT_IN_V4) if (inV4(quad, rule2)) return { rule: rule2, builtIn: true };
  } else if (g) {
    const built = builtInV6(g);
    if (built) return { rule: built, builtIn: true };
  }
  for (const raw2 of owned) {
    const spec2 = parseAssetRule(raw2);
    if (!spec2) continue;
    const hit2 = spec2.kind === "v4" ? quad !== null && (quad & spec2.mask) >>> 0 === (spec2.net & spec2.mask) >>> 0 : spec2.kind === "v6" ? host === spec2.addr : (
      // Label boundary, and never against an IP literal: corp.example
      // matches mail.corp.example, not evilcorp.example.
      quad === null && !g && (host === spec2.host || host.endsWith("." + spec2.host))
    );
    if (hit2) return { rule: raw2.trim(), builtIn: false };
  }
  return null;
}
function unmatchableAssetRules(owned) {
  return owned.filter((raw2) => {
    const text5 = raw2.trim();
    return text5 && !text5.startsWith("#") && !parseAssetRule(raw2);
  });
}
function hasIocShape(value2) {
  const v = refangIoc(value2);
  if (!v) return false;
  if (/^[0-9a-f]{32,128}$/i.test(v) && v.length % 2 === 0) return true;
  if (/^[a-z][a-z0-9+.-]*:\/\/\S/i.test(v)) return true;
  const host = hostOf(v);
  if (!host) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return validIp(host);
  if (ipv6(host)) return true;
  return RE_HOST_SHAPE.test(host);
}

// src/vendor/responder/soc/emailHeaders.ts
function parseHeaderBlock(raw2) {
  const out2 = [];
  for (const line4 of raw2.replace(/\r\n?/g, "\n").split("\n")) {
    if (!line4.trim()) {
      if (out2.length) break;
      continue;
    }
    if (/^[ \t]/.test(line4) && out2.length) {
      out2[out2.length - 1].value += " " + line4.trim();
      continue;
    }
    const match = /^([!-9;-~]+):[ \t]*(.*)$/.exec(line4);
    if (match) out2.push({ name: match[1], value: match[2].trim() });
  }
  return out2;
}
var ENCODED_WORD = /=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g;
var ENCODED_RUN = /=\?[^?]+\?[bBqQ]\?[^?]*\?=(?:[ \t]+=\?[^?]+\?[bBqQ]\?[^?]*\?=)*/g;
function decodeEncodedWords(value2) {
  return value2.replace(ENCODED_RUN, (run) => {
    const words5 = [...run.matchAll(ENCODED_WORD)].map((m2) => ({
      start: m2.index ?? 0,
      end: (m2.index ?? 0) + m2[0].length,
      charset: m2[1].toLowerCase(),
      bytes: wordBytes(m2[2], m2[3])
    }));
    let out2 = "";
    let end = 0;
    let decodedBefore = false;
    for (let i = 0; i < words5.length; ) {
      const chunks = [];
      let j = i;
      for (; j < words5.length; j++) {
        const bytes2 = words5[j].bytes;
        if (!bytes2 || words5[j].charset !== words5[i].charset) break;
        chunks.push(bytes2);
      }
      if (!chunks.length) j = i + 1;
      const text5 = chunks.length ? decodeCharset(words5[i].charset, chunks) : null;
      if (text5 === null || !decodedBefore) out2 += run.slice(end, words5[i].start);
      out2 += text5 ?? run.slice(words5[i].start, words5[j - 1].end);
      decodedBefore = text5 !== null;
      end = words5[j - 1].end;
      i = j;
    }
    return out2;
  });
}
function wordBytes(encoding, payload) {
  if (encoding.toLowerCase() === "q") return quotedPrintableBytes(payload.replace(/_/g, " "));
  try {
    return Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}
function decodeCharset(charset, chunks) {
  const bytes2 = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at2 = 0;
  for (const chunk of chunks) {
    bytes2.set(chunk, at2);
    at2 += chunk.length;
  }
  try {
    return new TextDecoder(charset).decode(bytes2).replace(/[\r\n\u2028\u2029]+/g, " ");
  } catch {
    return null;
  }
}
function quotedPrintableBytes(text5) {
  const src = new TextEncoder().encode(text5);
  const out2 = new Uint8Array(src.length);
  let n = 0;
  for (let i = 0; i < src.length; i++) {
    const high = src[i] === 61 && i + 2 < src.length ? hexDigit(src[i + 1]) : -1;
    const low2 = high < 0 ? -1 : hexDigit(src[i + 2]);
    if (low2 < 0) {
      out2[n++] = src[i];
    } else {
      out2[n++] = high * 16 + low2;
      i += 2;
    }
  }
  return out2.slice(0, n);
}
function hexDigit(byte) {
  if (byte >= 48 && byte <= 57) return byte - 48;
  const lower = byte | 32;
  return lower >= 97 && lower <= 102 ? lower - 87 : -1;
}
function addressOf(value2) {
  const unquoted2 = stripComments(stripQuoted(value2));
  let angled = null;
  for (let open2 = unquoted2.indexOf("<"); open2 >= 0; ) {
    const close = unquoted2.indexOf(">", open2 + 1);
    if (close < 0) break;
    angled = unquoted2.slice(open2 + 1, close);
    open2 = unquoted2.indexOf("<", close + 1);
  }
  return (angled ?? unquoted2).trim().replace(/^mailto:/i, "");
}
function stripQuoted(value2) {
  let out2 = "";
  let kept3 = 0;
  for (let open2 = value2.indexOf('"'); open2 >= 0; open2 = value2.indexOf('"', kept3)) {
    let i = open2 + 1;
    while (i < value2.length && value2[i] !== '"') i += value2[i] === "\\" ? 2 : 1;
    if (i >= value2.length) break;
    out2 += value2.slice(kept3, open2);
    kept3 = i + 1;
  }
  return out2 + value2.slice(kept3);
}
function stripComments(value2) {
  let text5 = value2;
  for (let pass = 0; pass < 6; pass++) {
    let out2 = "";
    let kept3 = 0;
    let open2 = text5.indexOf("(");
    while (open2 >= 0) {
      let i = open2 + 1;
      while (i < text5.length && text5[i] !== "(" && text5[i] !== ")") i += text5[i] === "\\" ? 2 : 1;
      if (i >= text5.length) break;
      if (text5[i] === "(") {
        open2 = i;
        continue;
      }
      out2 += text5.slice(kept3, open2) + " ";
      kept3 = i + 1;
      open2 = text5.indexOf("(", kept3);
    }
    const next = out2 + text5.slice(kept3);
    if (next === text5) break;
    text5 = next;
  }
  return text5;
}
function domainOf(address) {
  const at2 = address.lastIndexOf("@");
  if (at2 < 0) return "";
  const domain2 = address.slice(at2 + 1).toLowerCase();
  let end = domain2.length;
  while (end > 0 && (domain2[end - 1] === ">" || domain2[end - 1] === ".")) end--;
  return domain2.slice(0, end);
}
var FROM_CLAUSE = /\bfrom\s+([^\s;()]+)(\s*\((?:[^()\\]|\\.|\((?:[^()\\]|\\.){0,4096}\)){0,4096}\))?/i;
function parseHop(value2, n) {
  const bare4 = stripComments(value2);
  const fromClause = /\bfrom\s/i.test(bare4) ? FROM_CLAUSE.exec(value2) : null;
  const by2 = /\bby\s+([^\s;()]+)/i.exec(bare4);
  const via = /\bwith\s+([^\s;()]+)/i.exec(bare4);
  const id = /\bid\s+([^\s;()]+)/i.exec(bare4);
  const forWhom = /\bfor\s+<?([^\s;()<>]+)>?/i.exec(bare4);
  const trailing = value2.slice(value2.lastIndexOf(";") + 1).trimEnd();
  const open2 = trailing.endsWith(")") ? trailing.indexOf("(", trailing.lastIndexOf(")", trailing.length - 2) + 1) : -1;
  const tail = (open2 < 0 ? trailing : trailing.slice(0, open2)).trim();
  const ms2 = value2.includes(";") ? Date.parse(tail) : Number.NaN;
  return {
    n,
    from: fromClause ? fromClause[1] + (fromClause[2] ?? "") : "not recorded",
    by: by2?.[1] ?? "not recorded",
    via: via?.[1] ?? "not recorded",
    id: id?.[1] ?? "",
    forWhom: forWhom?.[1] ?? "",
    at: Number.isNaN(ms2) ? null : new Date(ms2).toISOString(),
    delaySec: null
  };
}
function authSegments(value2) {
  const chars = value2.split("");
  const cuts = [-1];
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (depth) chars[i] = " ";
    if (c === "\\") {
      if (depth && i + 1 < chars.length) chars[i + 1] = " ";
      i++;
    } else if (quoted) {
      quoted = c !== '"';
    } else if (c === "(") {
      depth++;
      chars[i] = " ";
    } else if (c === ")") {
      if (depth) depth--;
    } else if (!depth && c === '"') {
      quoted = true;
    } else if (!depth && c === ";") {
      cuts.push(i);
    }
  }
  cuts.push(value2.length);
  const bare4 = chars.join("");
  return cuts.slice(1).map((cut6, k) => ({ raw: value2.slice(cuts[k] + 1, cut6), bare: bare4.slice(cuts[k] + 1, cut6) }));
}
function parseAuth(value2, arc = false) {
  const segments = authSegments(value2);
  if (arc && /^\s*i\s*=\s*\d+\s*$/i.test(segments[0].bare)) segments.shift();
  const head2 = segments[0]?.bare.trim() ?? "";
  const servid = !head2 || /^[^\s=]+\s*=/.test(head2) ? "no asserting host stated" : head2.split(/\s+/)[0];
  const out2 = [];
  for (const segment of segments) {
    const hit2 = /^\s*(spf|dkim|dmarc|arc|compauth)\s*=\s*(\w+)/i.exec(segment.bare);
    if (!hit2) continue;
    out2.push({
      mechanism: hit2[1].toLowerCase(),
      result: hit2[2].toLowerCase(),
      detail: segment.raw.slice(hit2[0].length).trim(),
      assertedBy: servid
    });
  }
  return out2;
}
function trustedAuth(fields) {
  const is = (f, n) => f.name.toLowerCase() === n;
  const top2 = fields.findIndex((f) => is(f, "authentication-results"));
  if (top2 < 0) return [];
  const next = fields.findIndex((f, i) => i > top2 && is(f, "received"));
  const near2 = fields.slice(top2, next < 0 ? void 0 : next).filter((f) => is(f, "authentication-results"));
  const host = (v) => {
    const w = authSegments(v)[0]?.bare.trim().split(/\s+/)[0] ?? "";
    return w.includes("=") ? "" : w.toLowerCase();
  };
  const ours = near2.filter((f, i) => !i || host(f.value) && host(f.value) === host(near2[0].value));
  const rest = fields.filter((f) => is(f, "authentication-results") && !ours.includes(f)).flatMap((f) => parseAuth(f.value));
  return [...ours.flatMap((f) => parseAuth(f.value)), ...rest.filter((r) => !/pass/.test(r.result))];
}
function analyseHeaders(input7) {
  const fields = typeof input7 === "string" ? parseHeaderBlock(input7) : input7;
  const rawOf = (name2) => fields.find((f) => f.name.toLowerCase() === name2)?.value ?? "";
  const first = (name2) => decodeEncodedWords(rawOf(name2));
  const addressIn = (name2) => addressOf(rawOf(name2).replace(ENCODED_WORD, " "));
  const all = (name2) => fields.filter((f) => f.name.toLowerCase() === name2).map((f) => f.value);
  const identities = [];
  for (const [label, key8] of [
    ["Subject", "subject"],
    ["From", "from"],
    // `Sender:` is who actually submitted it when that differs from the author,
    // and a mail carrying one is saying so out loud.
    ["Sender", "sender"],
    ["Return-Path", "return-path"],
    ["Reply-To", "reply-to"],
    ["To", "to"],
    ["Cc", "cc"],
    ["Date", "date"],
    ["Message-ID", "message-id"],
    // The thread headers. A reply that claims a parent is the shape of a
    // hijacked thread, and until now nothing read them at all.
    ["In-Reply-To", "in-reply-to"],
    ["References", "references"]
  ]) {
    identities.push({ label, value: first(key8) || "not recorded" });
  }
  const received = all("received");
  const hops = received.map((v, i) => parseHop(v, i)).reverse().map((hop, i) => ({ ...hop, n: i + 1 }));
  for (let i = 1; i < hops.length; i++) {
    const prev = hops[i - 1].at;
    const here2 = hops[i].at;
    if (prev && here2) hops[i].delaySec = Math.round((Date.parse(here2) - Date.parse(prev)) / 1e3);
  }
  const auth = [
    ...trustedAuth(fields),
    ...all("arc-authentication-results").flatMap(
      (v) => parseAuth(v, true).map((r) => ({ ...r, assertedBy: `${r.assertedBy} (ARC \u2014 relayed claim)` }))
    )
  ];
  const receivedSpf = first("received-spf");
  if (receivedSpf && !auth.some((a) => a.mechanism === "spf")) {
    const word3 = /^\s*(\w+)/.exec(receivedSpf);
    if (word3) {
      auth.push({
        mechanism: "spf",
        result: word3[1].toLowerCase(),
        detail: receivedSpf.slice(word3[0].length).trim(),
        assertedBy: "Received-SPF, no asserting host stated"
      });
    }
  }
  const fromAddr = addressIn("from");
  const returnAddr = addressIn("return-path");
  const replyAddr = addressIn("reply-to");
  const observations = [];
  const decodedFrom = addressOf(first("from"));
  if (decodedFrom !== fromAddr) {
    const names2 = (address) => domainOf(address) ? `it is ${address}` : "it names no complete address";
    observations.push({
      text: `Decoding the encoded words in From changes the address it names: read as written ${names2(fromAddr)}; decoded ${names2(decodedFrom)}.`,
      aligned: false
    });
  }
  const compare = (aLabel, a, bLabel, b) => {
    if (!a || !b) return;
    const da = domainOf(a);
    const db = domainOf(b);
    if (!da || !db) return;
    observations.push(
      da === db ? { text: `${aLabel} and ${bLabel} are both at ${da}.`, aligned: true } : { text: `${aLabel} is at ${da}; ${bLabel} is at ${db}. They differ.`, aligned: false }
    );
  };
  compare("From", fromAddr, "Return-Path", returnAddr);
  compare("From", fromAddr, "Reply-To", replyAddr);
  const fromDomain = domainOf(fromAddr);
  for (const result of auth) {
    if (result.result !== "pass" || !fromDomain) continue;
    const signed = /(?:header\.d|smtp\.mailfrom|header\.from|envelope-from)=<?([^\s;>]+)/i.exec(result.detail);
    if (!signed) continue;
    const signedDomain = domainOf(signed[1].includes("@") ? signed[1] : `x@${signed[1]}`);
    if (!signedDomain) continue;
    observations.push(
      signedDomain === fromDomain ? {
        text: `${result.mechanism.toUpperCase()} passed for ${signedDomain}, which is the From domain.`,
        aligned: true
      } : {
        text: `${result.mechanism.toUpperCase()} passed for ${signedDomain}; From is at ${fromDomain}. They differ.`,
        aligned: false
      }
    );
  }
  for (const key8 of ["from", "return-path", "reply-to", "authentication-results", "subject"]) {
    const count2 = all(key8).length;
    if (count2 > 1) {
      observations.push({
        text: `There are ${count2} ${key8} headers. Identities show the first; authentication results take a pass only from the receiving side. Mail clients do not agree on which one wins.`,
        aligned: false
      });
    }
  }
  const fromRaw = rawOf("from");
  const lastAngle = fromRaw.lastIndexOf("<");
  const displayPart = lastAngle > 0 ? decodeEncodedWords(fromRaw.slice(0, lastAngle)) : "";
  const hidden2 = /(?:^|[^\w.+-])([\w.+-]+@[\w.-]+)/.exec(displayPart);
  const hiddenDomain = hidden2 ? domainOf(hidden2[1]) : "";
  if (hiddenDomain && hiddenDomain !== domainOf(fromAddr)) {
    observations.push({
      text: `The display name contains an address at ${hiddenDomain}, which is not the sending domain.`,
      aligned: false
    });
  }
  const inReplyTo = first("in-reply-to");
  if (inReplyTo) {
    observations.push({
      text: `This message claims to reply to ${inReplyTo}. Nothing in the headers tells a genuine reply apart from a thread someone else joined \u2014 check whether that conversation is yours.`,
      aligned: false
    });
  }
  const notes = [];
  if (!fields.length) notes.push("No headers found in this paste.");
  if (!received.length) notes.push("No Received headers \u2014 the delivery path is not recorded.");
  if (!auth.length) notes.push("No Authentication-Results or Received-SPF \u2014 SPF, DKIM and DMARC are not recorded.");
  const returnRaw = rawOf("return-path");
  if (!returnRaw) notes.push("No Return-Path \u2014 the envelope sender is not recorded.");
  else if (!returnAddr) {
    notes.push(
      /^\s*<\s*>\s*$/.test(returnRaw) ? "Return-Path is <>, a null envelope sender (the form RFC 5321 gives bounces and delivery notices), so there is no envelope domain to compare with From." : "Return-Path names no address, so there is no envelope domain to compare with From."
    );
  }
  if (hops.some((h) => !h.at)) notes.push("One or more hops stated no time, so those gaps are not measurable.");
  return { identities, auth, hops, observations, notes, fromAddress: fromAddr };
}
function quoteUntrusted(value2) {
  const flat2 = visibleName(value2.replace(/[\r\n\u2028\u2029]+/g, " ")).replace(/^(\s*\$?)=/, "$1<U+003D>");
  if (!flat2) return "(empty)";
  let longest = 0;
  for (const run of flat2.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  const fence2 = "`".repeat(longest + 1);
  const pad = flat2.startsWith("`") || flat2.endsWith("`") ? " " : "";
  return `${fence2}${pad}${flat2}${pad}${fence2}`;
}

// src/vendor/responder/soc/eml.ts
function headerValue(headers, name2) {
  return headers.find((h) => h.name.toLowerCase() === name2)?.value ?? "";
}
function params(value2) {
  const out2 = [];
  const head2 = /;\s*([^\s=;"]+)\s*=\s*/g;
  const plain4 = /[^"\\]*/y;
  const bare4 = /[^;\s]*/y;
  for (let m2 = head2.exec(value2); m2; m2 = head2.exec(value2)) {
    let at2 = head2.lastIndex;
    let text5 = "";
    if (value2[at2] === '"') {
      at2++;
      for (; ; ) {
        plain4.lastIndex = at2;
        plain4.test(value2);
        text5 += value2.slice(at2, plain4.lastIndex);
        at2 = plain4.lastIndex;
        if (value2[at2] !== "\\" || at2 + 1 >= value2.length) break;
        text5 += value2[at2 + 1];
        at2 += 2;
      }
      if (value2[at2] === '"') at2++;
    } else {
      bare4.lastIndex = at2;
      bare4.test(value2);
      text5 = value2.slice(at2, bare4.lastIndex);
      at2 = bare4.lastIndex;
    }
    out2.push({ name: m2[1].toLowerCase(), value: text5 });
    head2.lastIndex = at2;
  }
  return out2;
}
function param(value2, key8) {
  const all = params(value2);
  return extendedParam(all, key8) || (all.find((p) => p.name === key8)?.value ?? "");
}
function extendedParam(all, key8) {
  const pieces = [];
  const pieceName = new RegExp(`^${key8}\\*(\\d+)?(\\*)?$`);
  for (const p of all) {
    const m2 = pieceName.exec(p.name);
    if (!m2) continue;
    pieces.push({
      index: m2[1] ? Number(m2[1]) : 0,
      // A continuation piece is percent-encoded only when its own name ends
      // with `*`; an unmarked piece is literal and must not be decoded.
      encoded: Boolean(m2[2]) || m2[1] === void 0,
      // Untrimmed: `"invoice.pdf          "` is padding the sender chose, to
      // push `.exe` out of sight, and trimming it showed a name nobody sent.
      text: p.value
    });
  }
  if (!pieces.length) return "";
  pieces.sort((a, b) => a.index - b.index);
  let charset = "";
  const first = pieces[0];
  const tag = first.index === 0 && first.encoded ? /^([^']*)'[^']*'/.exec(first.text) : null;
  if (tag) {
    charset = tag[1];
    first.text = first.text.slice(tag[0].length);
  }
  const utf82 = new TextEncoder();
  let out2 = "";
  let run = [];
  const flush = () => {
    if (run.length) out2 += (decoderFor(charset) ?? new TextDecoder("utf-8")).decode(Uint8Array.from(run));
    run = [];
  };
  for (const piece of pieces) {
    if (!piece.encoded) {
      flush();
      out2 += piece.text;
      continue;
    }
    for (const chunk of piece.text.split(/(%[0-9A-Fa-f]{2})/)) {
      if (/^%[0-9A-Fa-f]{2}$/.test(chunk)) run.push(parseInt(chunk.slice(1), 16));
      else for (const byte of utf82.encode(chunk)) run.push(byte);
    }
  }
  flush();
  return out2;
}
function splitHeadersAndBody(raw2) {
  const text5 = raw2.replace(/\r\n?/g, "\n");
  if (text5.startsWith("\n")) return { headers: [], body: text5.slice(1) };
  const blank2 = /\n[ \t]*\n/.exec(text5);
  if (!blank2) return { headers: parseHeaderBlock(text5), body: "" };
  return {
    headers: parseHeaderBlock(text5.slice(0, blank2.index)),
    body: text5.slice(blank2.index + blank2[0].length)
  };
}
function splitParts(body2, boundary) {
  const open2 = `--${boundary}`;
  const close = `--${boundary}--`;
  const out2 = [];
  let current = null;
  for (const line4 of body2.split("\n")) {
    const delimiter = line4.trimEnd();
    if (delimiter === open2) {
      if (current) out2.push(current.join("\n"));
      current = [];
      continue;
    }
    if (delimiter === close) {
      if (current) out2.push(current.join("\n"));
      return out2;
    }
    if (current) current.push(line4);
  }
  if (current) out2.push(current.join("\n"));
  return out2;
}
function latin1Bytes(text5) {
  const out2 = new Uint8Array(text5.length);
  for (let i = 0; i < text5.length; i++) out2[i] = text5.charCodeAt(i) & 255;
  return out2;
}
function decodeBody(body2, encoding) {
  const enc = encoding.toLowerCase().trim();
  if (enc === "base64") {
    const cleaned = body2.replace(/[^A-Za-z0-9+/=]/g, "");
    let end = cleaned.length;
    while (end > 0 && cleaned.charCodeAt(end - 1) === 61) end--;
    const padded = cleaned.slice(0, end);
    if (/\S/.test(body2) && padded.length === 0) {
      return { bytes: new Uint8Array(), exact: true, failed: true };
    }
    try {
      return {
        bytes: latin1Bytes(padded.split(/=+/).map((b) => atob(b.length % 4 === 1 ? b.slice(0, -1) : b)).join("")),
        exact: true,
        failed: false
      };
    } catch {
      return { bytes: new Uint8Array(), exact: true, failed: true };
    }
  }
  if (enc === "quoted-printable") {
    const joined3 = body2.replace(/=[ \t]*\n/g, "");
    return {
      bytes: quotedPrintableBytes(joined3),
      exact: true,
      failed: false,
      // A hard line break stands for CRLF (RFC 2045 §6.7), which the reader has
      // already rewritten as LF, and a raw non-ASCII character came through the
      // file read's UTF-8 decoding: either way these are not the bytes that
      // were sent, and a hash of them would be quoted at a sandbox as if they were.
      hashExact: !/[\u0080-\uffff]/.test(joined3) && !joined3.includes("\n")
    };
  }
  return { bytes: new TextEncoder().encode(body2), exact: false, failed: false };
}
function decoderFor(charset) {
  try {
    return new TextDecoder(charset || "utf-8");
  } catch {
    return null;
  }
}
function decodeText(bytes2, charset, exact2, raw2, out2, mime) {
  if (!exact2) return raw2;
  const decoder = decoderFor(charset);
  if (!decoder) {
    out2.notes.push(
      `A ${mime} part declared charset ${charset}, which this reader cannot decode; it is shown as UTF-8, so its text, links and indicators may be wrong or missing.`
    );
  }
  return (decoder ?? new TextDecoder("utf-8")).decode(bytes2);
}
function withoutLeadingBlankLines(raw2) {
  const first = raw2.search(/\S/);
  if (first < 0) return raw2;
  const start3 = Math.max(raw2.lastIndexOf("\n", first), raw2.lastIndexOf("\r", first)) + 1;
  return /^[!-9;-~]+:/.test(raw2.slice(start3, start3 + 1e3)) ? raw2.slice(start3) : raw2;
}
function parseEml(raw2) {
  const root = splitHeadersAndBody(withoutLeadingBlankLines(raw2));
  const out2 = { headers: root.headers, text: "", html: "", forwarded: [], attachments: [], notes: [] };
  walk(root, out2, 0, null);
  out2.forwarded = out2.forwarded.filter((f) => f.text || f.html);
  if (!out2.text && !out2.html && !out2.forwarded.length && !out2.attachments.length && !out2.notes.length) {
    out2.notes.push(
      out2.headers.length ? "No message body in this paste \u2014 headers only." : "No headers and no body \u2014 is this an email?"
    );
  }
  return out2;
}
function walk(part2, out2, depth, into) {
  if (depth > 12) {
    out2.notes.push("Stopped at 12 levels of nesting \u2014 deeper parts were not read.");
    return;
  }
  const contentType = headerValue(part2.headers, "content-type");
  const mime = (contentType.split(";")[0] || "text/plain").toLowerCase().trim();
  if (mime.startsWith("multipart/")) {
    const boundary = param(contentType, "boundary");
    if (!boundary) {
      out2.notes.push(`A ${mime} part declared no boundary, so its contents were not read.`);
      return;
    }
    const parts4 = splitParts(part2.body, boundary);
    if (!parts4.length && /\S/.test(part2.body)) {
      out2.notes.push(
        `A ${mime} part has no line opening a part with its declared boundary, so its contents were not read.`
      );
    }
    for (const chunk of parts4) walk(splitHeadersAndBody(chunk), out2, depth + 1, into);
    return;
  }
  const encoding = headerValue(part2.headers, "content-transfer-encoding");
  const disposition = headerValue(part2.headers, "content-disposition");
  const filename = decodeEncodedWords(param(disposition, "filename")) || decodeEncodedWords(param(contentType, "name"));
  const inline3 = /^inline/i.test(disposition) || Boolean(headerValue(part2.headers, "content-id"));
  const attached = /^attachment/i.test(disposition);
  const isAttachment = attached || Boolean(filename) && (!inline3 || !/\.(txt|html?)$/i.test(filename));
  const charset = param(contentType, "charset");
  const { bytes: bytes2, exact: exact2, failed, hashExact = exact2 } = decodeBody(part2.body, encoding);
  if (failed) {
    out2.notes.push(
      `A ${encoding.trim() || "transfer-encoded"} part${filename ? ` named ${filename}` : ""} could not be decoded, so its size and hashes are not recorded.`
    );
  }
  const attachment = {
    filename: filename || "(no filename given)",
    contentType: mime,
    ...exact2 && charset ? { charset } : {},
    size: bytes2.length,
    bytes: bytes2,
    inline: inline3,
    attached,
    undecodable: failed,
    exact: hashExact,
    ...into ? { origin: into.origin } : {}
  };
  if (mime === "message/rfc822") {
    out2.attachments.push(attachment);
    const name2 = filename || "an attached message";
    const entry2 = { origin: into ? `${into.origin} \u203A ${name2}` : name2, text: "", html: "" };
    out2.forwarded.push(entry2);
    walk(
      splitHeadersAndBody(decodeText(bytes2, param(contentType, "charset"), exact2, part2.body, out2, mime)),
      out2,
      depth + 1,
      entry2
    );
    return;
  }
  if (isAttachment || !mime.startsWith("text/")) {
    out2.attachments.push(attachment);
    return;
  }
  const read3 = decodeText(bytes2, charset, exact2, part2.body, out2, mime);
  const text5 = mime === "text/calendar" ? read3.replace(/\r?\n[ \t]/g, "") : read3;
  if (!exact2 && charset && charset.toLowerCase() !== "utf-8") {
    out2.notes.push(`A ${mime} part declared charset ${charset} but was not transfer-encoded, so it may be mangled.`);
  }
  const body2 = into ?? out2;
  if (mime === "text/html") body2.html += (body2.html ? "\n" : "") + text5;
  else body2.text += (body2.text ? "\n" : "") + text5;
}
async function hashBytes(bytes2, algorithm = "SHA-256") {
  const buffer = new ArrayBuffer(bytes2.byteLength);
  new Uint8Array(buffer).set(bytes2);
  const digest = await crypto.subtle.digest(algorithm, buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// src/vendor/responder/soc/toolbox.ts
function readsAsText(s) {
  if (!s) return false;
  const chars = [...s];
  let ascii = 0;
  for (const ch of chars) {
    const c = ch.codePointAt(0) ?? 0;
    if (c === 9 || c === 10 || c === 13 || c >= 32 && c <= 126) ascii++;
  }
  return ascii / chars.length >= 0.85;
}
function decodeBytes(bytes2, encoding) {
  try {
    const text5 = new TextDecoder(encoding).decode(bytes2);
    return readsAsText(text5) ? text5 : null;
  } catch {
    return null;
  }
}
var B64_CHARS = /^[A-Za-z0-9+/\-_]+={0,2}$/;
function decodeBase64(input7) {
  const clean5 = input7.replace(/\s+/g, "");
  if (clean5.length < 8 || !B64_CHARS.test(clean5)) return [];
  const padded = clean5.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - clean5.length % 4) % 4);
  let bytes2;
  try {
    bytes2 = latin1Bytes(atob(padded));
  } catch {
    return [];
  }
  const out2 = [];
  const utf82 = decodeBytes(bytes2, "utf-8");
  const utf162 = decodeBytes(bytes2, "utf-16le");
  if (utf82) out2.push({ as: "UTF-8", text: utf82 });
  if (utf162 && utf162 !== utf82) out2.push({ as: "UTF-16LE", text: utf162 });
  return out2;
}
function decodePercentEscapes(input7, max = 5) {
  let text5 = input7;
  for (let i = 0; i < max; i++) {
    const next = text5.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        return run.replace(/%[0-7][0-9a-f]/gi, (e) => decodeURIComponent(e));
      }
    });
    if (next === text5) return text5;
    text5 = next;
  }
  return text5;
}
function decodeHex(input7) {
  const clean5 = input7.replace(/0x/gi, "").replace(/[\s,:-]/g, "");
  if (clean5.length < 4 || clean5.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(clean5)) return null;
  const bytes2 = new Uint8Array(clean5.length / 2);
  for (let i = 0; i < bytes2.length; i++) bytes2[i] = Number.parseInt(clean5.slice(i * 2, i * 2 + 2), 16);
  return decodeBytes(bytes2, "utf-8");
}
var MS_1601_TO_1970 = 116444736e5;
var LOCAL = "as written (no zone \u2014 read as this machine\u2019s local time)";
var ISO_STAMP = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?)(\.\d+)?\s?(Z|UTC|GMT|[+-]\d{2}:?\d{2})?)?$/i;
var MONTH_NAME = /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;
var STATED_ZONE = /(?:\dZ|(?:\s|GMT|UTC)[+-]\d{1,2}(?::?\d{2})?|\b(?:UTC?|GMT|Z|[ECMP][SD]T))(?:\s*\([^)]*\))?$/i;
function readTimestamp(input7) {
  const raw2 = input7.trim();
  if (!raw2) return [];
  const out2 = [];
  const add2 = (assumption, ms2) => {
    const iso4 = plausibleIso(ms2);
    if (iso4) out2.push({ assumption, iso: iso4 });
  };
  if (/^\d+$/.test(raw2)) {
    const n = Number(raw2);
    add2("seconds since 1970 (Unix)", n * 1e3);
    add2("milliseconds since 1970", n);
    add2("microseconds since 1970", n / 1e3);
    if (raw2.length >= 17) {
      const ticks = BigInt(raw2);
      add2("100ns ticks since 1601 (Windows FILETIME)", Number(ticks / 10000n) - MS_1601_TO_1970);
      add2("microseconds since 1601 (WebKit/Chrome)", Number(ticks / 1000n) - MS_1601_TO_1970);
    }
    return out2;
  }
  if (raw2.length > 80) return out2;
  const iso3 = ISO_STAMP.exec(raw2);
  if (iso3) {
    const [, date4, time, frac, zone] = iso3;
    if (plausibleIso(Date.parse(`${date4}T00:00Z`))?.slice(0, 10) !== date4) return out2;
    const offset = !zone ? "" : /^[+-]/.test(zone) ? `${zone.slice(0, 3)}:${zone.slice(-2)}` : "Z";
    const strict = time ? `${date4}T${time}${frac ? frac.slice(0, 4).padEnd(4, "0") : ""}${offset}` : date4;
    add2(!time ? "date only (read as UTC midnight)" : zone ? "as written (zone stated)" : LOCAL, Date.parse(strict));
    return out2;
  }
  const month = MONTH_NAME.exec(raw2);
  if (!month || !/\b\d{4}\b/.test(raw2) || !/\b\d{1,2}\b/.test(raw2)) return out2;
  const wall = new Date(Date.parse(raw2.replace(STATED_ZONE, (z) => /^\d/.test(z) ? z[0] : "")));
  const named2 = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(month[0].slice(0, 3).toLowerCase());
  if (wall.getMonth() * 3 !== named2) return out2;
  add2(STATED_ZONE.test(raw2) ? "as written (zone stated)" : LOCAL, Date.parse(raw2));
  return out2;
}
function plausibleIso(ms2) {
  if (!Number.isFinite(ms2)) return null;
  const d = new Date(ms2);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getUTCFullYear();
  if (year < 1990 || year > 2100) return null;
  return d.toISOString();
}
function refangSelection(text5) {
  return text5.replace(/\S+/g, (t) => refangIoc(t)).replace(/\bhxxp(?=s?:\/\/)/gi, (h) => h === "HXXP" ? "HTTP" : "http");
}
function derivedCallout(title, body2) {
  const text5 = body2.replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  const fence2 = fenceFor(text5);
  return [
    `> [!note] Derived \xB7 ${title}`,
    `> ${fence2}`,
    ...text5.split("\n").map((line4) => line4 ? `> ${line4}` : ">"),
    `> ${fence2}`
  ].join("\n");
}
function fenceFor(text5) {
  let longest = 0;
  for (const run of text5.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  return "`".repeat(Math.max(3, longest + 1));
}

// src/lookup/ioc.ts
var refang = (s) => s.trim().replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, ".").replace(/hxxp(?=s?[:[])/gi, "http").replace(/\[:\/?\/?\]/g, (m2) => m2.slice(1, -1)).replace(/\[@\]|\[at\]|\(at\)/gi, "@").replace(/[,;]$/, "");
var defang = (s) => /^[a-f0-9]{32,64}$/i.test(s) ? s : s.replace(/\[\.\]/g, ".").replace(/http(?=s?:\/\/)/gi, "hxxp").replace(/^((?:\w+:\/\/)?[^/]+)/, (m2) => m2.replace(/\./g, "[.]"));
var defangAll = (t) => t.replace(/\bhttps?:\/\/[^\s<>"')\]]+/gi, (u) => defang(u)).replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (ip) => ip.replace(/\./g, "[.]"));
var FILE = /\.(?:exe|dll|sys|docx?|docm|xlsx?|xlsm|pptx?|pdf|rtf|txt|log|csv|json|xml|ya?ml|html?|php|aspx?|jsp|jsx?|ts|vbs|ps1|bat|cmd|msi|iso|img|lnk|jar|jpe?g|png|gif|svg|dmg|pkg|eml|msg|tmp|dat|bin|cfg|conf|ini|reg|rar|gz|tar|bak|plist)$/i;
function typeOf(v) {
  if (/^https?:\/\/\S+$/i.test(v)) return "URL";
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(v) && v.split(".").every((n) => +n < 256)) return "IP address";
  if (v.includes(":") && /^[0-9a-f:]+(?:\.\d+){0,3}$/i.test(v) && !/:::/.test(v) && v.split(":").length <= 8 && (v.includes("::") || v.split(":").length === 8)) return "IPv6 address";
  if (/^[a-f0-9]+$/i.test(v)) {
    if (v.length === 32) return "MD5 hash";
    if (v.length === 40) return "SHA-1 hash";
    if (v.length === 64) return "SHA-256 hash";
  }
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) return "Email address";
  if (/^([a-z0-9_-]+\.)+(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/i.test(v) && !FILE.test(v)) return "Domain";
  return "";
}
var isHash = (k) => k.endsWith("hash");
var hostOf2 = (v) => {
  if (/^https?:/i.test(v)) try {
    return new URL(v).hostname.replace(/^\[|\]$|\.$/g, "").toLowerCase();
  } catch {
  }
  return byHand(v);
};
var byHand = (v) => v.replace(/^[a-z]+:\/\//i, "").split(/[/?#]/)[0].split("@").pop().replace(/:\d+$/, "").toLowerCase();
function rule(line4) {
  const t = line4.trim().toLowerCase().replace(/^https?:\/\/([^/]*).*$/, "$1").replace(/^\*?\./, "").replace(/^\[(.*)\]$/, "$1"), star = t.match(/^((?:\d{1,3}\.){1,3})(?:\*\.?|x\.?)+$/);
  if (star) {
    const p = star[1].split(".").filter(Boolean);
    return `${[...p, 0, 0, 0].slice(0, 4).join(".")}/${p.length * 8}`;
  }
  return /^[^\d:/]*[a-z][^:/]*\/+$/.test(t) ? t.replace(/\/+$/, "") : t;
}
function inRange(v, r) {
  const h = hostOf(v), v6 = r.match(/^([0-9a-f:.]+)\/(\d{1,3})$/), span2 = r.match(/^([\d.]+)\s*-\s*([\d.]+)$/), n = (ip) => ip.split(".").reduce((a2, x) => a2 * 256 + +x, 0);
  if (span2) return typeOf(h) === "IP address" && [span2[1], span2[2]].every((x) => typeOf(x) === "IP address") && n(h) >= n(span2[1]) && n(h) <= n(span2[2]);
  const a = v6 && ipv6(v6[1]), b = a && ipv6(h), bits = v6 ? +v6[2] : 0;
  if (!a || !b || bits > 128) return false;
  return a.every((g, i) => {
    const k = Math.min(16, Math.max(0, bits - i * 16));
    return g >> 16 - k === b[i] >> 16 - k;
  });
}
var badRules = (own3) => own3.filter((l) => {
  const r = rule(l), span2 = r.match(/^([\d.]+)\s*-\s*([\d.]+)$/);
  return !!r && !r.startsWith("#") && unmatchableAssetRules([r]).length > 0 && !(span2 ? inRange(span2[1], r) : inRange(r.split("/")[0], r));
});
function ownedBy(v, own3) {
  const rules = own3.map(rule).filter(Boolean), hit2 = assetRule(v, rules);
  if (!hit2 && rules.some((r) => inRange(v, r))) return "company";
  if (hit2) return hit2.builtIn ? "internal" : "company";
  return /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$|^localhost$|\.(localhost|local|lan|internal|corp|home|intranet|localdomain|arpa)$/.test(hostOf2(v)) || /^https?:/i.test(v) && /^[a-z][a-z0-9-]*$/.test(hostOf2(v)) ? "internal" : "";
}
function carriesOwn(url, own3) {
  let t = url.toLowerCase();
  for (let i = 0; i < 10; i++) {
    const d = t.replace(/\+/g, " ").replace(/(%[0-9a-f]{2})+/gi, (m2) => {
      try {
        return decodeURIComponent(m2).toLowerCase();
      } catch {
        return m2;
      }
    });
    if (d === t) break;
    t = d;
  }
  const hex = (url.match(/(?:[0-9a-f]{2}){8,}/gi) ?? []).map((h) => h.replace(/../g, (x) => String.fromCharCode(parseInt(x, 16))).toLowerCase());
  const parts4 = [t, ...hex, ...(url.match(/[A-Za-z0-9+/_-]{12,}={0,2}/g) ?? []).flatMap((b) => [b, ...b.split("/")]).map((b) => {
    try {
      return atob(b.replace(/-/g, "+").replace(/_/g, "/")).toLowerCase();
    } catch {
      return "";
    }
  })];
  return parts4.some((p) => (p.match(/(?<![\w.+-])[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []).some((m2) => ownedBy(m2, own3) === "company") || p.split(/(?=https?:\/\/)/).some((u) => /^https?:\/\//.test(u) && ownedBy(u.split(/[\s"'<>&]/)[0], own3) === "company"));
}
var phrase = (k) => /^(IP|SHA|MD5)/.test(k) ? k : k.toLowerCase().replace("url", "URL");
var L = "\\p{L}\\p{M}\\p{N}\\p{Cf}_\\-";
var LAST = "(?![\\p{L}\\p{N}]|_[\\p{L}\\p{N}])";
var re = (r, flags = "giu") => new RegExp(r, flags);
var NAMED = `(?:[${L}]+\\.)+(?:xn--[a-z0-9-]+|[\\p{L}\\p{M}]{2,})${LAST}`;
var ANY = re(`(?<![${L}]|[${L}]\\.)${NAMED}`);
var NAME = re(`(?<![${L}]|[${L}]\\.|[\\w.~%*}$]\\/)${NAMED}`);
var IPV4 = re(`(?:(?<![\\p{L}\\p{N}]|[\\p{L}\\p{N}][._]|[\\p{L}\\p{N}.~%-]\\/)|(?<=\\.\\]?(?:[a-z]{2,24}|\\d{1,3})\\/))(?:\\d{1,3}\\.){3}\\d{1,3}(?!\\.?\\d|\\p{L}|_[\\p{L}\\p{N}])`);
var MAIL = re(`(?<![${L}.+%])[${L}.+%]+(?:@(?:(?:\\d{1,3}\\.){3}\\d{1,3}(?!\\.?[\\p{L}\\p{N}])|(?:[${L}]+\\.)+(?=[\\p{N}-]*\\p{L})[${L}]+))+`);
var VERSION = /@v?\d+\.\d+\.\d+-[^@]*$/;
var SCHEME = "(?:(?<![a-z0-9+-])(?!hxxps?:)[a-z][a-z0-9+.-]{1,30}|https?)";
var LINK = re(`${SCHEME}:\\/\\/[^\\s"'<>(){}\`\\\\|]+`);
var STARTS = re(`(${SCHEME}):(?=\\/\\/)`);
var RISKY = /(?<![\w.+-])((?:java|vb|live)script|search-ms|mhtml|view-source|ms-(?!(?:ds|mcs|exch|pki|request|client)\b)[a-z-]+|data(?=:[\w-]+\/[\w.+-]+[;,])|file(?=:[\\/])|search(?=:(?:query|displayname))|shell(?=::|:(?:startup|appsfolder|common|sendto))|ldaps?(?=:\/)):(?=\S)/gi;
var SHARE = re(`^\\\\\\\\(?=[${L}.]{2,}(?:[\\\\/\\s@$,;:.)]|$))`, "u");
var ENDS = /* @__PURE__ */ new Set([...BARE_DOMAIN_TLDS, ...`ac ad ae af ag ai al am ao app ar art asia at au autos az ba bb bd be beauty bet bf bg bh bi bid blog boats bond br bt buzz bw by bz ca casa casino cd center cf cfd cg ch chat ci ck cl click cloud cm codes cool cr cricket cu cv cx cy cyou cz day deals delivery dev digital dj dk dm download dz ec edu ee eg es et eu eus events expert express faith fi finance fit fj fm fo fun fyi ga games gd gdn ge gf gg gh gi gl global gm gn gov gp gq gr gs gt guru gy hair hk hm hn homes hr ht hu icu ie il im in ink int ir is it je jo jobs jp ke kg kh ki kim km kr kw ky kz la land lat lb lc lifestyle life link lk loan lol lr ls lt ltd lu lv ly mc me media men mg mil ml mm mn mobi mom monster mr ms mt mu museum mv mw mx my mz na nc ne news nf ng ni nl no np nr nu nz om one ooo page pages party pe pf pg ph pics pink pk pl plus pm pn press pro promo pt qa quest racing re red ren rent rest rip ro rocks rw sa sb sbs sc science sd se services sg shop si sk skin sl sm sn social solutions space sr st store stream studio support surf sv sx tc td team tech tel tg th tips tj tl tm tn to today tokyo tools tr trade travel tt tv tw tz ua ug uno us uy uz va vc vg vi vip vn wales webcam website wf wiki win wine work world wtf yachts yt za zm zw \u0440\u0444 \u0440\u0443\u0441 \u0431\u0435\u043B \u0443\u043A\u0440 \u0441\u0440\u0431 \u043C\u043A\u0434 \u049B\u0430\u0437 \u0431\u0433 \u03B5\u03BB \u0435\u044E \u043E\u043D\u043B\u0430\u0439\u043D \u0441\u0430\u0439\u0442 \u0434\u0435\u0442\u0438 \u043C\u043E\u0441\u043A\u0432\u0430 \u043E\u0440\u0433 \u043A\u043E\u043C \u4E2D\u56FD \u4E2D\u570B \u9999\u6E2F \u53F0\u6E7E \u53F0\u7063 \u516C\u53F8 \u7F51\u7EDC \u7F51\u5740 \u7F51\u7AD9 \u5728\u7EBF \u4E2D\u6587\u7F51 \u5546\u57CE \u5546\u5E97 \u65B0\u52A0\u5761 \uD55C\uAD6D \uB2F7\uCEF4 \u307F\u3093\u306A \u30B3\u30E0 \u092D\u093E\u0930\u0924 \u0E44\u0E17\u0E22 \u0645\u0635\u0631 \u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629 \u0627\u0645\u0627\u0631\u0627\u062A \u0627\u06CC\u0631\u0627\u0646 \u0639\u0645\u0627\u0646 \u0642\u0637\u0631 \u05E9\u05E8\u05D0\u05DC \u05D9\u05E9\u05E8\u05D0\u05DC`.split(" ")]);
var CAPITAL = new Set("com net org ru cn uk co de xyz biz io".split(" "));
var CODE = /^(?:(?:System|Microsoft|ASP|ADO|VB)\.(?:Net|NET|IO)|(?:console|log|logger|logging)\.info|(?:e?mail|message)\.(?:to|cc))$/;
var site = (w, next) => {
  const end = w.slice(w.lastIndexOf(".") + 1), low2 = end.toLowerCase();
  if (CODE.test(w) || low2 === "app" && (/^[A-Z][^.]*\.app$/.test(w) || next.startsWith("/Contents"))) return false;
  return /^xn--/.test(low2) || ENDS.has(low2) && (!/^[A-Z][a-z]+$/.test(end) || CAPITAL.has(low2)) || /\.(?:com?|gov?|ac|or|edu|my|web|sch)\.[a-z]{2}$|\.(?:org|net)\.(?!id$)[a-z]{2}$/i.test(w) || /^(?:sh|rs|so|ps|py)$/.test(low2) && /^\/[^/]/.test(next);
};
var defangNames = (t, sure = (w) => !/[a-z][A-Z]|[A-Z][a-z]/.test(w.slice(w.lastIndexOf("."))), dot3 = "[.]") => t.replace(NAME, (w, at2, all) => /^_*www\d?\./i.test(w) || !FILE.test(w) && sure(w, at2, all) ? w.replaceAll(".", dot3) : w);
var NOTES = /(!?\[\[(?!["'])[^[\]\n]*\]\])/;
var besideLinks = (t, f) => t.split(NOTES).map((s, i) => i % 2 ? s : f(s)).join("");
var PATTERN = /\.[*+](?=[^*\s])|\\(?:[dwsb](?![\p{L}])|\.)|https\?|\(\?[:=!<]|(?<![[\w])\^\S|\$(?=["'/)|]|$)|\[\^?(?:a-z|0-9|a-f)|(?<!\w)@["']|\bregex\(|^(?:[^\s/]*[=(!~,:"'])?\/(?:[^/\\]|\\.)+\/[dgimsuF]{0,4}["'),;|]*$/iu;
var pattern = (w, before2) => !/\w:\/\/|\[:|\[at\]|hxxp|^\[\\\\\]/i.test(w) && !SHARE.test(w) && (PATTERN.test(w) || /\b(?:regex|rlike)\s+$/i.test(before2));
var eachWord = (t, f) => t.replace(/\S+/g, (w, at2) => /[.:\\\][()]/.test(w) ? f(w, t.slice(Math.max(0, at2 - 80), at2)) : w);
var cross = (s) => s.replace(/t/g, "x").replace(/T/g, "X");
function safeWord(w, before2, all) {
  const dot3 = pattern(w, before2) ? "[dot]" : "[.]", dots = (s) => s.replace(/(?<![[(])\.(?![\])])/g, dot3), byte = (ip) => ip.split(".").every((n) => +n < 256);
  const t = w.replace(SHARE, "[\\\\]").replace(LINK, (u) => {
    const core = stripProseTail(u);
    return dots(core.replace(STARTS, (_, s) => /^https?$/i.test(s) ? `${cross(s)}:` : `${s}[:]`)).replace(/@/g, "[at]") + u.slice(core.length);
  }).replace(MAIL, (m2) => FILE.test(m2) || VERSION.test(m2) ? m2 : dots(m2).replace(/@/g, "[at]")).replace(IPV4, (ip, at2, s) => byte(ip) && !FILE.test(s.slice(at2, at2 + 80).match(/^[\w.-]+/)[0]) ? dots(ip) : ip);
  return defangNames(t, (n, at2, s) => all && !/[\w:]\\$/.test(s.slice(Math.max(0, at2 - 2), at2)) || site(n, s.slice(at2 + n.length, at2 + n.length + 12)), dot3).replace(RISKY, "$1[:]");
}
var defangIn = (t) => {
  const all = !/\s/.test(t.trim());
  return besideLinks(t, (s) => eachWord(s, (w, before2) => safeWord(w, before2, all)));
};
var leftIn = (t) => [.../* @__PURE__ */ new Set([...(t.match(ANY) ?? []).filter((w) => !FILE.test(w)), ...t.split(NOTES).flatMap((s, i) => i % 2 ? s.match(IPV4) ?? [] : [])])];
var DOT = "(?:[[(]\\.[\\])]|[[(]dot[\\])])";
var MARKED = /[[(](?:\.|:|at|@|:\/\/|dot|\\\\)[\])]|hxxps?:/i;
var WORDED = re(`(?<=[${L}])\\[dot\\]`);
var DEFANGED = re(`hxxps?(?::|\\[:)|[${L}]${DOT}|[\\w+.-]\\[:(?:\\/\\/)?\\]\\S|(?:[[(]at[\\])]|\\[@\\])(?=[${L}]+(?:\\.|${DOT}))|^\\[\\\\\\\\\\]`, "iu");
var refangIn = (t) => !MARKED.test(t) ? t : besideLinks(t, (s) => eachWord(s, (w, before2) => {
  const p = pattern(w, before2), x = w.replace(WORDED, ".");
  return p ? x : DEFANGED.test(w) ? refangSelection(x.replace(/hxxp(?=s?(?::|\[:))/gi, (h) => h === "hXXp" ? "http" : h.replace(/x/g, "t").replace(/X/g, "T"))) : w;
}));
function wordAt(line4, from, to) {
  let a = from, b = to;
  if (!/\s/.test(line4.slice(from, to))) {
    while (a > 0 && !/[\s|]/.test(line4[a - 1])) a--;
    while (b < line4.length && !/[\s|]/.test(line4[b])) b++;
  }
  for (const m2 of line4.matchAll(/!?\[[^[\]\n]*\]\((?:[^()\s]|\([^()\s]*\))*(?:\s+"[^"\n]*")?\)/g)) {
    const x = m2.index, y = x + m2[0].length;
    if (from < y && (to > x || from === to && from >= x)) {
      a = Math.min(a, x);
      b = Math.max(b, y);
    }
  }
  for (const m2 of line4.matchAll(re(NOTES.source, "g"))) {
    const x = m2.index, y = x + m2[0].length;
    if (from > x && from < y || to > x && to < y) return null;
    if (a > x && a < y) a = x;
    if (b > x && b < y) b = y;
  }
  return a < b ? [a, b] : null;
}

// src/cases/iocs.ts
var TYPES = { ip: ["IP address", "share-network"], domain: ["Domain", "globe-hemisphere-west"], url: ["URL", "link-simple"], hash: ["File hash", "hash"], email: ["Email address", "envelope-simple"] };
var TYPE = { "IP address": "ip", "IPv6 address": "ip", Domain: "domain", URL: "url", "Email address": "email" };
var UNSEEN = /[\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
var real = (v) => refangIoc(refang(v.replace(UNSEEN, "")));
var shown = (i) => defang(real(i.value));
var keyOf = (i) => real(i.value).replace(/^(?:[^/]*:\/\/)?[^/?#]*/, (m2) => m2.toLowerCase()).replace(/^([^/]*:\/\/[^/]+)\/$/, "$1");
function typeFor(v) {
  const k = typeOf(v);
  if (k) return isHash(k) ? "hash" : TYPE[k];
  if (!hasIocShape(v)) return "";
  if (/^[0-9a-f]+$/i.test(v)) return "hash";
  if (/^(\d{1,3}\.){3}\d{1,3}(?::\d+|\/\d{1,2})$|^\[?[0-9a-f:]+:[0-9a-f:.]*\]?(?::\d+)?$/i.test(v)) return "ip";
  return /[/\\]/.test(v) ? "url" : v.includes("@") ? "email" : typeOf(v.replace(/:\d+$/, "")) || /\P{ASCII}/u.test(v) ? "domain" : "";
}
var text = (v) => str(v).trim();
var listOf = (v) => Array.isArray(v) ? v : v == null || v === "" ? [] : [v];
var readIocs = (v) => listOf(v).flatMap((x) => {
  const o = x && typeof x === "object" && !(x instanceof Date) ? x : { value: x }, value2 = text(o.value);
  return value2 ? [{ type: text(o.type) || typeFor(real(value2)) || "domain", value: value2, note: text(o.note) }] : [];
});
var at = (list4, i) => {
  const all = list4.map((x) => readIocs([x])[0]), same3 = all.findIndex((x) => x && x.type === i.type && x.value === i.value && x.note === i.note);
  return same3 >= 0 ? same3 : all.findIndex((x) => x && keyOf(x) === keyOf(i));
};
var entry = (i, was) => {
  const { note: _, ...o } = was && typeof was === "object" ? was : {};
  return { ...o, type: i.type, value: i.value, ...i.note ? { note: i.note } : {} };
};
var less = (list4, i) => {
  const n = at(list4, i);
  return n < 0 ? list4 : list4.filter((_, k) => k !== n);
};
function addition(add2) {
  let mine = [];
  return [(l) => {
    mine = add2.filter((i) => at(l, i) < 0);
    return [...l, ...mine.map((i) => entry(i))];
  }, (l) => mine.reduce(less, l)];
}
function removal(i) {
  let n = -1, was;
  return [(l) => {
    n = at(l, i);
    was = l[n];
    return less(l, i);
  }, (l) => n < 0 || at(l, i) >= 0 ? l : [...l.slice(0, n), was, ...l.slice(n)]];
}
function change(was, now3) {
  const f = (a, b) => (l) => {
    const n = at(l, a);
    return n < 0 ? l : l.map((x, k) => k === n ? entry(b, x) : x);
  };
  return [f(was, now3), f(now3, was)];
}
var OPEN = { ")": "(", "]": "[", "}": "{", ">": "<" };
var count = (w, c) => w.split(c).length;
function bare(w) {
  if (w.length > 4e3) return "";
  for (let was = ""; was !== w; ) {
    was = w;
    const a = w[0] ?? "", z = w[w.length - 1] ?? "", o = OPEN[z];
    if (o && a === o) w = w.slice(1, -1);
    else if (/["'`*~•>-]/.test(a) || /[([{<]/.test(a) && count(w, a) > count(w, Object.keys(OPEN).find((k) => OPEN[k] === a))) w = w.slice(1);
    else if (/["'`*~.,;:!?]/.test(z) || o && count(w, z) > count(w, o)) w = w.slice(0, -1);
  }
  return w;
}
var words = (t) => t.replace(UNSEEN, "").split(/\s+/).flatMap((w) => /:\/\/|\[:|hxxp/i.test(w) ? w.split(/[,;|]+(?=h(?:tt|xx)ps?\b)/i) : w.split(/[,;|]+/)).map(bare).filter(Boolean);
var MEANT = /\[\.\]|\(\.\)|\[dot\]|hxxp|:\/\/|@|^\d+(?:\.\d+){3}$|^[0-9a-f]{24,}$/i;
function fromText(t, have = []) {
  const old = new Set(have.map(keyOf)), seen3 = /* @__PURE__ */ new Set(), add2 = [], twice = [], odd = /* @__PURE__ */ new Set();
  for (const w of words(t)) {
    const value2 = real(w), type2 = typeFor(value2);
    if (!type2) {
      if (MEANT.test(w)) odd.add(w);
      continue;
    }
    const i = { type: type2, value: value2, note: "" }, k = keyOf(i);
    if (seen3.has(k)) continue;
    seen3.add(k);
    (old.has(k) ? twice : add2).push(i);
  }
  return { add: add2, twice, odd: [...odd] };
}
var SAFE = /\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)|hxxp|\[:\/\/\]|\[at\]|\[@\]/i;
var SHA256 = /(?<!\w)[0-9a-f]{64}(?!\w)/i;
var SHORT = /(?<!\w)(?:[0-9a-f]{32}|[0-9a-f]{40})(?!\w)/i;
function inText(t, have, own3) {
  const seen3 = new Set(have.map(keyOf)), out2 = [];
  const take2 = (value2, type2 = typeFor(value2)) => {
    const i = { type: type2, value: value2, note: "" }, k = keyOf(i);
    if (!type2 || seen3.has(k) || ownedBy(value2, own3)) return;
    seen3.add(k);
    out2.push(i);
  };
  for (const l of t.split("\n")) {
    const said2 = /md5|sha-?1|hash/i.test(l), hot = (w) => SAFE.test(w) || SHA256.test(w) || said2 && SHORT.test(w);
    if (!hot(l)) continue;
    for (const w of words(l)) if (hot(w)) {
      const v = real(w);
      if (typeFor(v)) {
        take2(v);
        continue;
      }
      const L2 = extractIocsFromText(w, []).map((x) => x.value);
      for (const x of L2) if (!L2.some((y) => y !== x && y.includes(x))) take2(x);
    }
  }
  return out2;
}

// src/cases/model.ts
var KINDS = {
  Phishing: { icon: "fish-simple", bg: "#2f6bff", tag: "phishing", tags: /^phish/, words: /phish|\bemail\b|\bmail\b/ },
  Credentials: { icon: "key", bg: "#b03bd8", tag: "credentials", tags: /credential|password/, words: /password|credential|brute|kerbero/ },
  Identity: { icon: "fingerprint-simple", bg: "#8b47f5", tag: "identity", tags: /^(identity|okta|entra|vpn|mfa|account|root-user)$/, words: /sign-?in|log-?in|log-?on|authenticat|travel|\bmfa\b|\bvpn\b|okta|entra/ },
  "AI security": { icon: "robot", bg: "#ffb81f", fg: "#2b2003", tag: "ai", tags: /^(ai|mint|copilot|copilot-cli|claude|claude-code|aidr|seraphic)$/, words: /\bmint\b|\bai\b|prompt|copilot|claude|chatgpt|aidr/ },
  "Data loss": { icon: "paperclip", bg: "#8a5a00", tag: "dlp", tags: /^(dlp|data-loss|exfiltration)$/, words: /\bdlp\b|exfiltrat|data loss/ },
  "Third-party breach": { icon: "buildings", bg: "#96561f", tag: "third-party-breach", tags: /third-party|vendor|supplier/, words: /third.party|vendor|supplier|breach|compromise -/ },
  "Brand abuse": { icon: "user-circle", bg: "#5145cd", tag: "DRP", tags: /^(drp|brand)/, words: /impersonat|exposed (access|credential)|lookalike|bolster/ },
  "Web traffic": { icon: "globe-hemisphere-west", bg: "#10803f", tag: "web-attack", tags: /^(web|akam|waf|cart)/, words: /akam|traffic|\bbots?\b|\bwaf\b|\bcart\b|crawler|affiliate|\biis\b/ },
  Cloud: { icon: "cloud", bg: "#0b79c4", tag: "cloud", tags: /^(cloud|aws|azure|gcp|wiz|kubernetes|master-payer)$/, words: /\baws\b|azure|\bgcp\b|\bwiz\b|cloud|\bs3\b|\biam\b|kubernetes/ },
  Malware: { icon: "bug", bg: "#d42346", tag: "malware", tags: /malware|ransom|trojan/, words: /malware|trojan|ransom/ },
  "Suspicious file": { icon: "file-x", bg: "#ff7a1a", fg: "#2b1200", tag: "suspicious-file", tags: /suspicious-file/, words: /\bfile\b|macro|attachment/ },
  "Suspicious connection": { icon: "link-simple", bg: "#0b7f9c", tag: "suspicious-connection", tags: /suspicious-connection|malicious-website/, words: /connection|beacon|\bc2\b/ },
  Endpoint: { icon: "monitor", bg: "#d92e84", tag: "endpoint", tags: /^(endpoint|edr|crowdstrike|powershell|macos|winrm|psexec|persistence|remote-access-software)$/, words: /powershell|process|endpoint|\bhost\b|\bpath\b|extension|crowdstrike|psexec/ },
  Network: { icon: "share-network", bg: "#0a7d70", tag: "network", tags: /^network|scan|recon/, words: /network|port scan|firewall/ },
  Other: { icon: "question", bg: "#66717c", tag: "", tags: /$^/, words: /$^/ }
};
var kindOfTag = (t) => Object.keys(KINDS).find((k) => KINDS[k].tags.test(t.toLowerCase())) ?? "";
var guessKind = (title) => Object.keys(KINDS).find((k) => KINDS[k].words.test(title.toLowerCase())) ?? "";
var kindOf = (tags, title) => tags.map(kindOfTag).find(Boolean) || guessKind(title) || "Other";
function cleanTag(t) {
  const x = t.trim().replace(/^#+/, "").replace(/\s+/g, "-").replace(/(?<=[\p{L}\p{N}])\.(?=[\p{L}\p{N}])/gu, "-").replace(/[^\p{L}\p{N}_/-]/gu, "").replace(/^[-/]+|[-/]+$/g, "");
  return /^\d+$/.test(x) ? "" : x;
}
var kindTagAt = (tags, kind3) => {
  const tag = KINDS[kind3]?.tag.toLowerCase();
  return tag ? tags.findIndex((t) => t.toLowerCase() === tag) : -1;
};
var withKind = (tags, kind3) => {
  const tag = KINDS[kind3]?.tag;
  return tag ? [tag, ...tags.filter((t) => t.toLowerCase() !== tag.toLowerCase())] : tags;
};
var holdKind = (tags, kind3, title = "") => {
  const now3 = tags.map(kindOfTag).find(Boolean) || title && guessKind(title);
  return now3 && now3 !== kind3 ? withKind(tags, kind3) : tags;
};
var STEPS = ["Triage", "Investigate", "Write up", "Close"];
var SEVERITIES = [["sev1", "Critical"], ["sev2", "High"], ["sev3", "Medium"], ["sev4", "Low"], ["sev5", "Informational"]];
var VERDICTS = [["true-positive", "True positive"], ["false-positive", "False positive"], ["security-testing", "True positive - security testing"], ["anomalous-safe", "Anomalous safe"]];
var labelOf = (list4, id) => list4.find((x) => x[0] === id)?.[1] ?? id;
var idOf = (list4, label) => list4.find((x) => x[1] === label)?.[0] ?? label;
var NUMBER = [
  /^\s*(RQ-?\d{5,})\s*[-:–|]\s*/i,
  /^\s*(RQC-[A-Z0-9]{5,8})\s*[-:–|]\s*/,
  /^\s*((?:INC|SIR|CHG)\d{5,})\s*[-:–|]\s*/i,
  /^\s*(F-CS-\d{5,})\s*[-:–|]\s*/i,
  /^\s*(B[NPQ][A-Z0-9]{3})\s*[-:–|]\s*/
];
var RULE = /^([A-Z]{2}-[A-Z]{2}-\d{4,}(?:-\d+)?)\s*[-:–|]\s*/;
function splitTitle(full) {
  let title = full.replace(/\s+/g, " ").trim(), id = "", rule2 = "";
  const akamai = title.match(/^(AKAM-CASE)\s*#?\s*(F-CS-\d+)\s*[-:–|]?\s*(.*)$/i);
  if (akamai) return { id: akamai[2], rule: "", title: akamai[3] || akamai[1] };
  for (const r of NUMBER) {
    const m3 = title.match(r);
    if (m3 && title.length > m3[0].length) {
      id = m3[1];
      title = title.slice(m3[0].length);
      break;
    }
  }
  const m2 = title.match(RULE);
  if (m2 && title.length > m2[0].length) {
    rule2 = m2[1];
    title = title.slice(m2[0].length);
  }
  return { id, rule: rule2, title };
}
function joinTitle(c, next) {
  const id = (next.id ?? c.id).trim(), title = (next.title ?? c.title).replace(/\s+/g, " ").trim(), full = c.full.replace(/\s+/g, " ").trim();
  if (!id && /^RQ-?\d{5,}$/i.test(c.title) && title && !title.includes(c.title)) return `${c.title} - ${title}`;
  if (id === c.id && c.title && title && full.endsWith(c.title)) return full.slice(0, full.length - c.title.length) + title;
  return [id, c.rule, title].filter(Boolean).join(" - ");
}
function fileNameFor(title) {
  const name2 = title.replace(/[\\/:*?"<>|]/g, "-").replace(/[#^[\]|]/g, "-").trim().replace(/^[. ]+/, "").slice(0, 60).replace(/[\uD800-\uDBFF]$/, "").replace(/[. ]+$/, "");
  return /^(?:archive|attachments)$/i.test(name2) ? `${name2} (task)` : name2 || "New case";
}
var text2 = (v) => str(v).trim();
var list = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]).map(text2).filter(Boolean);
var isCase = (fm) => fm?.["pm-task"] === true;
function readCase(path, fm, statuses) {
  const full = text2(fm.title) || path.replace(/^.*\//, "").replace(/\.md$/, ""), parts4 = splitTitle(full), tags = list(fm.tags), status = text2(fm.status);
  const at2 = statuses.findIndex((s) => s.id === status), col = at2 < 0 ? 0 : at2, done2 = !!statuses[col]?.done, progress = Number(fm.progress) || 0;
  return {
    path,
    full,
    ...parts4,
    kind: kindOf(tags, parts4.title),
    tags,
    status,
    col,
    sev: labelOf(SEVERITIES, text2(fm.severity)),
    step: done2 ? 4 : Math.min(3, Math.floor(progress / 25)),
    created: text2(fm.createdAt),
    alerted: text2(fm.detectedAt),
    responded: text2(fm.respondedAt),
    resolved: text2(fm.resolvedAt),
    closed: text2(fm.completed),
    verdict: labelOf(VERDICTS, text2(fm.verdict)),
    who: list(fm.assignees),
    incident: text2(fm.issueType) === "incident",
    iocs: readIocs(fm.iocs),
    uid: text2(fm.id),
    parent: text2(fm.type) === "subtask" || text2(fm.parentId) ? text2(fm.parentId) || "?" : "",
    project: text2(fm.projectId)
  };
}
function moveFields(c, to, statuses, now3 = Date.now()) {
  const s = statuses[to], was = !!statuses[c.col]?.done, t = iso(now3), out2 = { status: s.id };
  if (c.incident && !c.responded) out2.respondedAt = t;
  if (s.done && !was) {
    out2.progress = 100;
    out2.completed = t.slice(0, 10);
    if (c.incident && !c.resolved) out2.resolvedAt = t;
  }
  if (!s.done && was) {
    out2.progress = 75;
    out2.completed = "";
    if (c.resolved) out2.resolvedAt = "";
  }
  return out2;
}
var timesOf = (c) => [[c.alerted, "Detection: the alert fired"], [c.created, "Response: the case was created"], [c.responded, "Response: the case was picked up"], [c.resolved, "Response: the case was resolved"]].flatMap(([t, x]) => ms(t) ? [[ms(t), x]] : []);
var startOf = (c) => ms(c.alerted) || ms(c.created);
var nameOf = (c) => c.id || c.title || "New case";

// src/cases/tasks.ts
var import_obsidian2 = require("obsidian");

// src/cases/sections.ts
var PROPS = /^---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/;
var HEAD = /^(#{1,2})\s+(.*?)\s*#*\s*$/;
var LINK2 = /^(?:Project|Parent): \[\[.*\]\]\s*$/;
function fences(list4) {
  const out2 = [];
  let at2 = -1, kind3 = "";
  list4.forEach((l, i) => {
    const f = l.match(/^\s*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/);
    if (!f) return;
    if (at2 < 0) {
      if (f[1][0] === "`" && f[2].includes("`")) return;
      at2 = i;
      kind3 = f[1];
    } else if (f[1][0] === kind3[0] && f[1].length >= kind3.length && !f[2].trim()) {
      out2.push([at2, i]);
      at2 = -1;
    }
  });
  return out2;
}
var level = (t) => {
  const pad = t.match(/^[ \t]*(?=(?:[-*+]|\d+[.)]) )/)?.[0].length ?? 0;
  return pad ? t.split("\n").map((l) => l.replace(new RegExp(`^[ \\t]{0,${pad}}`), "")).join("\n") : t;
};
function safe(text5) {
  const L2 = text5.replace(/\r/g, "").split("\n"), code = fences(L2), within2 = (i) => code.some(([a, b]) => i >= a && i <= b);
  const out2 = L2.map((l, i) => within2(i) ? l : l.replace(/^(\s*(?:(?:[-*+]|\d+[.)])\s+)?)(?=```(?![^`]*```)|~~~)/, "$1\\").replace(/^(?=#{1,2}\s)/, "\\").replace(/^(Project|Parent)(?=: \[\[.*\]\]\s*$)/, "$1\\"));
  const dead = (l, prev = "") => /^\s*(?:[-*+](?:\s+\[[ xX]\])?\s*|%% timeline(?: \w+)? %%\s*)?$/.test(l) || /^\s*\d+[.)](?:\s+\[[ xX]\])?\s*$/.test(l) && /^\s*\d+[.)]\s/.test(prev);
  while (out2.length && !within2(out2.length - 1) && dead(out2[out2.length - 1], out2[out2.length - 2])) out2.pop();
  return level(out2.join("\n").replace(/^\s*\n/, "")).trim().replace(/(^|\n[ \t]*\n)(?=(?:-{3,}|\*{3,}|_{3,})$)/, "$1\\");
}
function* lines(text5) {
  let at2 = text5.match(PROPS)?.[0].length ?? 0;
  const L2 = text5.slice(at2).split("\n").map((l) => l.replace(/\r$/, "")), code = fences(L2);
  let c = 0;
  for (let i = 0; i < L2.length; i++) {
    const nl = text5.indexOf("\n", at2), next = nl < 0 ? text5.length : nl + 1;
    while (code[c] && i > code[c][1]) c++;
    if (!(code[c] && i >= code[c][0])) yield { at: at2, next, line: L2[i] };
    at2 = next;
  }
}
function whole(text5, name2) {
  const want = name2.toLowerCase();
  let found4 = null;
  for (const { at: at2, next, line: line4 } of lines(text5)) {
    const h = line4.match(HEAD);
    if (found4 && (h || LINK2.test(line4))) return { ...found4, end: at2 };
    if (h?.[1] === "##" && h[2].replace(/:$/, "").trim().toLowerCase() === want) found4 = { start: at2, body: next, end: text5.length };
  }
  return found4;
}
var RULE2 = /(?:^|\n)[ \t]*\r?\n(?:-{3,}|\*{3,}|_{3,})\s*$/;
function find(text5, name2) {
  const s = whole(text5, name2), m2 = s && text5.slice(s.body, s.end).match(RULE2);
  return m2 ? { ...s, end: s.body + m2.index + m2[0].search(/[-*_]/) } : s;
}
function cutSection(text5, name2) {
  const s = find(text5, name2);
  if (!s) return text5;
  const head2 = text5.slice(0, s.start).trimEnd(), tail = text5.slice(s.end);
  return `${head2 && `${head2}
`}${tail.trim() ? `${head2 && "\n"}${tail}` : ""}`;
}
var hasSection = (text5, name2) => !!find(text5, name2);
function getSection(text5, name2) {
  const s = find(text5, name2);
  return s ? level(text5.slice(s.body, s.end).replace(/\r/g, "").replace(/^\s*\n/, "")).trim() : "";
}
var partLine = (name2, title, done2) => `- [${done2 ? "x" : " "}] [[${name2}|${plain(title)}]]`;
var plain = (title) => title.replace(/[[\]]/g, " ").replace(/\|/g, "-").replace(/\s+/g, " ").trim();
function setPart(text5, name2, line4) {
  const s = find(text5, "Subtasks"), has3 = (l) => l.includes(`[[${name2}|`) || l.includes(`[[${name2}]]`), old = getSection(text5, "Subtasks"), L2 = old.split("\n").filter((l) => !has3(l));
  while (L2.length && !L2[L2.length - 1].trim()) L2.pop();
  if (line4) L2.push(line4);
  if (!s) return line4 ? `${text5.trimEnd()}

## Subtasks
${line4}
` : text5;
  if (L2.join("\n") === old) return text5;
  return L2.length ? setSection(text5, "Subtasks", L2.join("\n")) : `${text5.slice(0, s.start).trimEnd()}
${text5.slice(s.end).trim() ? `
${text5.slice(s.end)}` : ""}`;
}
function renewPart(text5, name2, title, done2) {
  const old = getSection(text5, "Subtasks"), line4 = partLine(name2, title, done2), next = old.split("\n").map((l) => {
    const at2 = Math.max(l.indexOf(`[[${name2}|`), l.indexOf(`[[${name2}]]`));
    return at2 < 0 ? l : l.slice(0, at2).replace(/^(\s*(?:[-*+]|\d+[.)])\s+)\[[ xX]\](?!.*\[\[)/, `$1${line4.slice(2, 5)}`) + line4.slice(6) + l.slice(l.indexOf("]]", at2) + 2);
  }).join("\n");
  return next === old ? text5 : setSection(text5, "Subtasks", next);
}
function setOwner(text5, line4, drop2 = false) {
  let l = null;
  for (const x of lines(text5)) if (LINK2.test(x.line)) l = x;
  if (l && !line4 && drop2) {
    const rest = text5.slice(l.next);
    return `${text5.slice(0, l.at).trimEnd()}
${rest.trim() ? `
${rest.replace(/^\n+/, "")}` : ""}`;
  }
  return l && line4 ? text5.slice(0, l.at) + line4 + text5.slice(l.at + l.line.length) : text5;
}
function place(text5, name2) {
  const top2 = text5.match(PROPS)?.[0].length ?? 0;
  if (/^summary$/i.test(name2)) {
    const from = top2 + (text5.slice(top2).match(/^\s*(?:#\s[^\n]*(?:\n|$)\s*)?/)?.[0].length ?? 0);
    for (const l of lines(text5)) if (l.at >= from && (HEAD.test(l.line) || LINK2.test(l.line))) return l.at;
    return text5.slice(from).trim() ? text5.length : from;
  }
  const ends = [.../^close notes$/i.test(name2) ? [] : ["Conclusion", "Close Notes"], "Activity", "Handover Summary", "Comments", "Subtasks"].map((n) => find(text5, n)?.start ?? Infinity), first = Math.min(...ends);
  if (first !== Infinity) return first;
  for (const l of lines(text5)) if (LINK2.test(l.line)) return l.at;
  return text5.length;
}
function setSection(text5, name2, value2) {
  const v = safe(value2), s = find(text5, name2);
  if (s) {
    const now3 = getSection(text5, name2), old = text5.slice(s.body, s.end), tail = text5.slice(s.end);
    if (now3 === v) return text5;
    if (now3 && v) return text5.slice(0, s.body + old.match(/^(?:[ \t]*\r?\n)*/)[0].length) + v + text5.slice(s.body + old.trimEnd().length).replace(/^[ \t]+/, "");
    return `${text5.slice(0, s.body)}${s.body === text5.length && !text5.endsWith("\n") ? "\n" : ""}${v ? `
${v}
` : ""}${tail ? "\n" : ""}${tail}`;
  }
  if (!v) return text5;
  const at2 = place(text5, name2), before2 = text5.slice(0, at2), after7 = text5.slice(at2);
  const gap = !before2 || before2.endsWith("\n\n") || /^---\n[\s\S]*\n---\n$/.test(before2) ? before2.endsWith("---\n") ? "\n" : "" : before2.endsWith("\n") ? "\n" : "\n\n";
  return `${before2}${gap}## ${name2}

${v}
${after7 ? "\n" : ""}${after7.replace(/^\n+/, "")}`;
}

// src/cases/store.ts
var import_obsidian = require("obsidian");

// src/cases/files.ts
var PICTURE = /^(?:png|jpe?g|gif|webp|svg|bmp|avif)$/i;
var INSIDE = /^(?:pdf|md|canvas|base|mp3|wav|m4a|3gp|flac|ogg|oga|opus|mp4|webm|ogv|mov|mkv)$/i;
var PAPER = /^(?:docx|xlsx|pptx|csv|txt|log|json|rtf|pages|numbers|key)$/i;
var extOf = (name2) => name2.match(/\.([a-z0-9]{1,10})$/i)?.[1].toLowerCase() ?? "";
var sortOf = (ext) => PICTURE.test(ext) ? "picture" : INSIDE.test(ext) ? "inside" : PAPER.test(ext) ? "paper" : "other";
function prose(t) {
  const L2 = t.replace(/\r/g, "").split("\n");
  for (const [a, b] of fences(L2)) L2.fill("", a, b + 1);
  return L2.join("\n").replace(/(?<![\\`])(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, "");
}
function refs(note, all = false, plain4 = false) {
  const out2 = /* @__PURE__ */ new Set();
  for (const m2 of prose(note).matchAll(/!?\[\[([^[\]\n]+)\]\]|(?:!?\[[^[\]\n]*)?\]\(((?:[^()\n]|\([^()\n]*\))+)\)/g)) {
    if (m2[1] === void 0 && m2[0][0] !== "!" && !plain4) continue;
    let r = m2[1] !== void 0 ? m2[1] : m2[2].trim().replace(/^<(.*)>$/, "$1").replace(/(?<!\s)\s+"[^"]*"$/, "");
    if (m2[1] === void 0) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(r)) continue;
      try {
        r = decodeURIComponent(r);
      } catch {
      }
    }
    r = r.replace(/\\?\|.*$/, "").replace(/#.*$/, "").trim();
    const ext = extOf(r);
    if (r && (all || /[a-z]/.test(ext) && ext !== "md")) out2.add(r);
  }
  return [...out2];
}
var listed = (note) => new Set(refs(getSection(note, "Attachments"), true));
var tidyName = (name2) => {
  const e = extOf(name2), base = (e ? name2.slice(0, -e.length - 1) : name2).replace(/[\\/:*?"<>|#^[\]%`\p{Cc}]+/gu, " ").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 120).replace(/[\uD800-\uDBFF]$/, "").trim() || "File";
  return e ? `${base}.${e}` : base;
};
function withFiles(note, L2) {
  const old = getSection(note, "Attachments"), add2 = L2.map((f) => f.picture ? `![[${f.link}]]` : `- [[${f.link}]]`).join("\n");
  return setSection(note, "Attachments", old ? `${old}
${add2}` : add2);
}
function withoutFile(note, ref) {
  const old = getSection(note, "Attachments"), all = old.split("\n"), code = fences(all), L2 = all.flatMap((l, i) => {
    const x = code.some(([a, b]) => i >= a && i <= b) ? l : l.replace(/!?\[\[([^[\]\n]+)\]\]|!\[[^[\]\n]*\]\((?:[^()\n]|\([^()\n]*\))+\)/g, (m2) => refs(m2, true)[0] === ref ? "" : m2);
    return x === l ? [l] : /^\s*(?:[-*+]|\d+[.)])?\s*$/.test(x) ? [] : [x.replace(/\s+$/, "")];
  });
  const next = L2.join("\n").trim();
  return next === old ? note : next ? setSection(note, "Attachments", next) : cutSection(note, "Attachments");
}

// src/prose/merge.ts
var import_state = require("@codemirror/state");
function diff(x, y) {
  let a = 0, b = 0;
  const most = Math.min(x.length, y.length);
  while (a < most && x[a] === y[a]) a++;
  while (b < most - a && x[x.length - 1 - b] === y[y.length - 1 - b]) b++;
  return { from: a, to: x.length - b, insert: y.slice(a, y.length - b) };
}
function merge(base, ours, theirs) {
  if (ours === base || ours === theirs) return theirs;
  if (theirs === base) return ours;
  const a = diff(base, ours), b = diff(base, theirs);
  const A = parts(base, ours), C = parts(base, theirs);
  if (A.every((x) => C.every((y) => x.to < y.from || y.to < x.from))) return import_state.ChangeSet.of([...A, ...C].sort((x, y) => x.from - y.from), base.length).apply(import_state.Text.of(base.split("\n"))).toString();
  if (a.to < b.from || b.to < a.from) return import_state.ChangeSet.of([a, b].sort((x, y) => x.from - y.from), base.length).apply(import_state.Text.of(base.split("\n"))).toString();
  const [B, O, T] = [base, ours, theirs].map((t) => t.split("\n")), least = Math.min(B.length, O.length, T.length);
  let i = 0, j = 0;
  while (i < least && B[i] === O[i] && B[i] === T[i]) i++;
  while (j < least - i && B.at(-1 - j) === O.at(-1 - j) && B.at(-1 - j) === T.at(-1 - j)) j++;
  const have = /* @__PURE__ */ new Map();
  for (const L2 of [B, T]) {
    const n = /* @__PURE__ */ new Map();
    for (const l of L2.slice(i, L2.length - j)) n.set(l, (n.get(l) ?? 0) + 1);
    for (const [l, c] of n) have.set(l, Math.max(c, have.get(l) ?? 0));
  }
  const added = (l) => {
    const n = have.get(l) ?? 0;
    if (n) have.set(l, n - 1);
    return !n && !!l.trim();
  };
  return [...T.slice(0, T.length - j), ...O.slice(i, O.length - j).filter(added), ...T.slice(T.length - j)].join("\n");
}
function parts(x, y) {
  const X = x.split("\n"), Y = y.split("\n"), n = X.length, m2 = Y.length;
  if (n * m2 > 1e6) return [diff(x, y)];
  const T = Array.from({ length: n + 1 }, () => new Uint32Array(m2 + 1));
  for (let i2 = n - 1; i2 >= 0; i2--) for (let j2 = m2 - 1; j2 >= 0; j2--) T[i2][j2] = X[i2] === Y[j2] ? T[i2 + 1][j2 + 1] + 1 : Math.max(T[i2 + 1][j2], T[i2][j2 + 1]);
  const at2 = (L2, i2) => L2.slice(0, i2).reduce((s, l) => s + l.length + 1, 0), out2 = [], add2 = (a2, b, c2, e) => {
    if (a2 === b && c2 === e) return;
    const end = b === n;
    let from = at2(X, a2), to = end ? x.length : at2(X, b), t = Y.slice(c2, e).join("\n");
    if (!end) t += e > c2 ? "\n" : "";
    else if (a2 === n) {
      from = x.length;
      t = `
${t}`;
    } else if (c2 === e && a2) from--;
    const d = diff(x.slice(from, to), t);
    out2.push({ from: from + d.from, to: from + d.to, insert: d.insert });
  };
  let i = 0, j = 0, a = 0, c = 0;
  while (i < n && j < m2) if (X[i] === Y[j]) {
    add2(a, i, c, j);
    a = ++i;
    c = ++j;
  } else if (T[i + 1][j] >= T[i][j + 1]) i++;
  else j++;
  add2(a, n, c, m2);
  return out2;
}

// src/cases/store.ts
var ORDER = ["pm-task", "projectId", "parentId", "id", "title", "type", "status", "priority", "start", "due", "progress", "assignees", "tags", "subtaskIds", "dependencies", "createdAt", "updatedAt", "completed", "recurrence", "timeEstimate", "timeLogs", "customFields", "key", "issueType", "bucket", "severity", "verdict", "flagged", "occurredAt", "detectedAt", "respondedAt", "containedAt", "resolvedAt", "iocs", "caseDetails", "attack", "links", "activity"];
var OPTIONAL = /* @__PURE__ */ new Set(["completed", "severity", "verdict", "detectedAt", "respondedAt", "resolvedAt", "requestedBy"]);
var LOGGED = /* @__PURE__ */ new Set(["status", "due", "severity", "verdict", "assignees", "detectedAt", "respondedAt", "resolvedAt"]);
var show = (v) => Array.isArray(v) ? v.join(", ") : str(v);
function put(fm, k, v) {
  if (k in fm || !ORDER.includes(k)) {
    fm[k] = v;
    return;
  }
  const later = new Set(ORDER.slice(ORDER.indexOf(k) + 1)), all = Object.entries(fm), i = all.findIndex(([n]) => later.has(n));
  if (i < 0) {
    fm[k] = v;
    return;
  }
  for (const [n] of all.slice(i)) delete fm[n];
  fm[k] = v;
  for (const [n, x] of all.slice(i)) fm[n] = x;
}
var set = (fm, k, v) => {
  if (v === void 0 || OPTIONAL.has(k) && show(v) === "") delete fm[k];
  else put(fm, k, v);
};
async function quiet(u) {
  try {
    await u();
  } catch (e) {
    console.error("SOC Desk", e);
  }
}
function without(was, is, t) {
  if (t === is) return was;
  const A = parts(is, t), B = parts(is, was);
  return A.every((x) => B.every((y) => x.to < y.from || y.to < x.from)) ? [...A, ...B].sort((x, y) => y.from - x.from).reduce((s, p) => s.slice(0, p.from) + p.insert + s.slice(p.to), is) : null;
}
function log(fm, mine) {
  if (mine.length) put(fm, "activity", [...Array.isArray(fm.activity) ? fm.activity : [], ...mine]);
}
function forget(fm, mine) {
  if (!mine.length || !Array.isArray(fm.activity)) return;
  const left3 = fm.activity.filter((e) => !mine.some((m2) => m2.at === show(e?.at) && m2.field === e?.field && m2.from === show(e?.from) && m2.to === show(e?.to)));
  if (left3.length) fm.activity = left3;
  else delete fm.activity;
}
function badLine(t) {
  const n = Number(t.match(/at line (\d+)/)?.[1] ?? 0) + 1;
  return n < 2 ? "Its properties are not written correctly." : /nested mappings/i.test(t) ? `The text on line ${n} has a colon in it, so it needs quotes around it.` : `Line ${n} is not written correctly.`;
}
var CaseStore = class {
  cases = /* @__PURE__ */ new Map();
  ready = false;
  /** Case notes whose properties Obsidian cannot read, and why. Without this they would be missing from the board without a word. */
  broken = /* @__PURE__ */ new Map();
  app;
  cfg;
  changed;
  /** changed: a case is different now. textOnly: its properties are the same, so only the text of the note was edited. */
  constructor(app, cfg, changed) {
    this.app = app;
    this.cfg = cfg;
    this.changed = changed;
  }
  start(plugin) {
    const { metadataCache: mc, vault } = this.app;
    this.scan();
    this.ready = true;
    let settled = false;
    plugin.registerEvent(mc.on("resolved", () => {
      if (!settled) {
        settled = true;
        this.scan();
        this.changed("");
      }
    }));
    plugin.registerEvent(mc.on("changed", (f, _data, cache) => {
      if (!this.holds(f.path)) return;
      void this.doubt(f);
      const was = JSON.stringify(this.cases.get(f.path));
      this.keep(f.path, cache.frontmatter);
      const is = JSON.stringify(this.cases.get(f.path));
      const board = cache.frontmatter?.["pm-project"] === true;
      if (was || is || board) this.changed(f.path, was === is && !board);
    }));
    plugin.registerEvent(vault.on("delete", (f) => {
      const bad = this.broken.delete(f.path);
      if (this.cases.delete(f.path) || bad || this.holds(f.path)) this.changed(f.path);
    }));
    plugin.registerEvent(vault.on("rename", (f, old) => {
      const had = this.cases.delete(old);
      if (this.broken.delete(old)) {
        if (f instanceof import_obsidian.TFile && this.holds(f.path)) void this.doubt(f);
        this.changed(old);
      }
      if (f instanceof import_obsidian.TFile && this.holds(f.path)) this.keep(f.path, mc.getFileCache(f)?.frontmatter);
      if (had || this.cases.has(f.path) || this.holds(f.path) || this.holds(old)) this.changed(f.path);
    }));
  }
  /** The folder it looks after, and how a note in there is read. */
  root() {
    return this.cfg().cases;
  }
  read(path, fm) {
    return readCase(path, fm, this.cfg().statuses);
  }
  holds(path) {
    return path.endsWith(".md") && path.startsWith(this.root() + "/") && !/\/attachments\//i.test(path);
  }
  keep(path, fm) {
    if (isCase(fm)) this.cases.set(path, this.read(path, fm));
    else this.cases.delete(path);
  }
  scan() {
    this.cases.clear();
    this.broken.clear();
    for (const f of this.app.vault.getMarkdownFiles()) if (this.holds(f.path)) {
      this.keep(f.path, this.app.metadataCache.getFileCache(f)?.frontmatter);
      void this.doubt(f);
    }
  }
  async doubt(f) {
    let why = "";
    const was = this.broken.get(f.path) ?? "", c = this.app.metadataCache.getFileCache(f);
    if (c && !c.frontmatter) {
      const y = (await this.app.vault.cachedRead(f)).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? "";
      if (/^pm-task:[ \t]*true[ \t]*\r?$/m.test(y)) {
        const names2 = y.split("\n").map((l) => l.match(/^([\w-]+):/)?.[1] ?? ""), twice = names2.find((n, i) => n && names2.indexOf(n) < i);
        try {
          (0, import_obsidian.parseYaml)(y);
        } catch (e) {
          why = twice ? `The property "${twice}" is in it twice.` : badLine(reason(e));
        }
      }
    }
    if (why === was) return;
    if (why) this.broken.set(f.path, why);
    else this.broken.delete(f.path);
    this.changed(f.path);
  }
  all() {
    return [...this.cases.values()];
  }
  get(path) {
    return this.cases.get(path);
  }
  byNumber(id) {
    return this.all().find((c) => c.id && c.id.toUpperCase() === id.toUpperCase());
  }
  file(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof import_obsidian.TFile) return f;
    throw new Error(`The note is no longer at ${path}.`);
  }
  /** Changes some properties of one note. Everything else in the note stays as it is. */
  async save(path, next) {
    const file = this.file(path), at2 = iso(Date.now()), before2 = {}, mine = [];
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (!isCase(fm)) throw new Error(`${file.basename} is no longer a case note.`);
      for (const [k, v] of Object.entries(next)) {
        const from = show(fm[k]), to = show(v);
        if (from === to && k in fm) continue;
        before2[k] = fm[k] === void 0 ? void 0 : structuredClone(fm[k]);
        const stamped = "status" in next && /^res(ponded|olved)At$/.test(k) && to !== "";
        if (LOGGED.has(k) && from !== to && !stamped) mine.push({ at: at2, field: k, from, to });
        set(fm, k, v);
      }
      if (!Object.keys(before2).length) return;
      log(fm, mine);
      fm.updatedAt = at2;
      this.keep(file.path, fm);
    });
    if (!Object.keys(before2).length) return () => void 0;
    const listed3 = async () => {
      const c = this.get(file.path), p = c && this.parentOf(c);
      if (p && ("status" in before2 || "title" in before2)) await this.app.vault.process(this.file(p.path), (t) => renewPart(t, file.basename, c.full, this.ended(c)));
    };
    const back2 = () => this.app.fileManager.processFrontMatter(file, (fm) => {
      for (const [k, v] of Object.entries(before2)) if (show(fm[k]) === show(next[k])) set(fm, k, v);
      forget(fm, mine);
      fm.updatedAt = iso(Date.now());
      this.keep(file.path, fm);
    });
    try {
      await listed3();
    } catch (e) {
      await quiet(back2);
      throw e;
    }
    return async () => {
      await back2();
      await listed3();
    };
  }
  /* ── subtasks. A note names its parent, and the parent has a list of what is below it. Responder reads both, so both are kept ── */
  parts(c) {
    return c.uid ? this.all().filter((x) => x.parent === c.uid).sort((a, b) => ms(a.created) - ms(b.created) || a.full.localeCompare(b.full, "en", { numeric: true })) : [];
  }
  ended(c) {
    return !!this.cfg().statuses[c.col]?.done;
  }
  parentOf(c) {
    return c.parent && c.parent !== "?" ? this.all().find((x) => x.uid === c.parent) : void 0;
  }
  /** What gets a card of its own: everything but the plain steps of a case. An alert that is attached to another one keeps its card, because it has its own clock. */
  top() {
    const ids = new Set(this.all().map((c) => c.uid));
    return this.all().filter((c) => c.incident || !c.parent || !ids.has(c.parent));
  }
  /** Whether b is somewhere below a. */
  within(a, b) {
    const seen3 = /* @__PURE__ */ new Set();
    for (let p = this.parentOf(b); p && !seen3.has(p.path); p = this.parentOf(p)) {
      if (p.path === a.path) return true;
      seen3.add(p.path);
    }
    return false;
  }
  owner(p, project) {
    if (p) return `Parent: [[${this.file(p.path).basename}|${plain(p.full)}]]`;
    for (const f of this.app.vault.getMarkdownFiles()) {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm?.["pm-project"] === true && show(fm.id) === project) return `Project: [[${f.basename}|${plain(show(fm.title) || f.basename)}]]`;
    }
    return "";
  }
  /** Puts a subtask in the list of this parent, or takes it out. */
  async list(p, kid, on) {
    const f = this.file(p.path);
    let was;
    await this.app.fileManager.processFrontMatter(f, (fm) => {
      was = structuredClone(fm.subtaskIds);
      const L2 = (Array.isArray(fm.subtaskIds) ? fm.subtaskIds : []).filter((x) => x !== kid.uid);
      put(fm, "subtaskIds", on ? [...L2, kid.uid] : L2);
      fm.updatedAt = iso(Date.now());
      this.keep(f.path, fm);
    });
    try {
      await this.app.vault.process(f, (t) => setPart(t, kid.name, on ? partLine(kid.name, kid.full, kid.done) : ""));
    } catch (e) {
      await quiet(() => this.app.fileManager.processFrontMatter(f, (fm) => {
        set(fm, "subtaskIds", was);
        this.keep(f.path, fm);
      }));
      throw e;
    }
  }
  /** Whether two notes are on the same board, so that one can be part of the other. There is one board for cases. */
  joins(_a, _b) {
    return true;
  }
  /** Makes one note a subtask of another. to '' takes it out of the one it is in. */
  async link(path, to) {
    const c = this.get(path), p = to ? this.get(to) : null, old = c && this.parentOf(c);
    if (!c || p === void 0) throw new Error("That note is no longer there.");
    if (!c.uid || p && !p.uid) throw new Error("One of the notes has no id, so they cannot be joined.");
    if (p && (p.path === path || this.within(c, p))) throw new Error("Something cannot be part of itself.");
    if (p && !this.joins(p, c)) throw new Error("They are on different boards.");
    if (p?.path === old?.path && c.parent !== "?") return () => void 0;
    const now3 = (x) => {
      const y = this.get(x.path);
      return y?.uid === x.uid ? y : this.all().find((z) => z.uid === x.uid) ?? x;
    }, me = () => now3(c).path;
    const kid = () => {
      const x = this.get(me()) ?? c;
      return { uid: c.uid, name: this.file(me()).basename, full: x.full, done: this.ended(x) };
    }, body2 = (t) => t.replace(PROPS, "");
    let was = "", is = "";
    const other2 = p && p.project !== c.project ? { projectId: p.project } : null, below = other2 ? this.all().filter((x) => this.within(c, x)) : [], back2 = [];
    try {
      if (old) {
        await this.list(old, kid(), false);
        back2.push(() => this.list(now3(old), kid(), true));
      }
      back2.push(await this.save(path, { parentId: p?.uid ?? null, type: p ? "subtask" : "task", ...other2 }));
      for (const x of below) back2.push(await this.save(x.path, other2));
      const line4 = this.owner(p, c.project);
      await this.app.vault.process(this.file(me()), (t) => {
        was = body2(t);
        const n = setOwner(t, line4, !p);
        is = body2(n);
        return n;
      });
      back2.push(async () => {
        await this.app.vault.process(this.file(me()), (t) => body2(t) === is ? t.slice(0, t.length - is.length) + was : setOwner(t, this.owner(old && now3(old), c.project), !old));
      });
      if (p) {
        await this.list(p, kid(), true);
        back2.push(() => this.list(now3(p), kid(), false));
      }
    } catch (e) {
      for (const u of back2.reverse()) await quiet(u);
      throw e;
    }
    return async () => {
      for (const u of [...back2].reverse()) await u();
    };
  }
  /** Makes a new subtask, in the folder with the name of its parent, where Responder keeps them too. */
  async addPart(path, title) {
    const p = this.get(path);
    if (!p?.uid) throw new Error("This note has no id, so it cannot have subtasks.");
    const { statuses, me } = this.cfg(), at2 = iso(Date.now()), now3 = /* @__PURE__ */ new Date(), two3 = (n) => String(n).padStart(2, "0"), dir = p.path.replace(/\.md$/, ""), had = !!this.app.vault.getAbstractFileByPath(dir);
    const fm = { ...this.basics(title, p.project), parentId: p.uid, type: "subtask", status: statuses[0].id, priority: "medium", start: `${now3.getFullYear()}-${two3(now3.getMonth() + 1)}-${two3(now3.getDate())}`, due: "", progress: 0, assignees: me ? [me] : [], tags: [], subtaskIds: [], dependencies: [], createdAt: at2, updatedAt: at2 };
    const r = await this.write(dir, title, fm, { desc: "", next: "" }, this.owner(p, p.project), true), kid = { uid: show(fm.id), name: r.path.replace(/^.*\/|\.md$/g, ""), full: title, done: false };
    const tidy3 = async () => {
      const f = this.app.vault.getAbstractFileByPath(dir);
      if (!had && f instanceof import_obsidian.TFolder && !f.children.length) await this.app.fileManager.trashFile(f);
    };
    try {
      await this.list(p, kid, true);
    } catch (e) {
      await quiet(r.undo);
      await quiet(tidy3);
      throw e;
    }
    return async () => {
      await r.undo();
      await this.list(p, kid, false);
      await tidy3();
    };
  }
  /** Edits the list of indicators as it is in the note at that moment. The history gets a line for every value that came or went, as Responder writes it. back takes only this change out again. */
  async iocs(path, edit2, back2) {
    const file = this.file(path), run = async (f, old = []) => {
      const at2 = iso(Date.now()), mine2 = [];
      await this.app.fileManager.processFrontMatter(file, (fm) => {
        if (!isCase(fm)) throw new Error(`${file.basename} is no longer a case note.`);
        const was = listOf(fm.iocs), now3 = f(was);
        if (JSON.stringify(now3) === JSON.stringify(was)) return;
        const a = readIocs(was).map((i) => i.value), b = readIocs(now3).map((i) => i.value);
        if (now3.length) put(fm, "iocs", now3);
        else delete fm.iocs;
        if (old.length) forget(fm, old);
        else {
          mine2.push(...b.filter((v) => !a.includes(v)).map((to) => ({ at: at2, field: "iocs", from: "", to })), ...a.filter((v) => !b.includes(v)).map((from) => ({ at: at2, field: "iocs", from, to: "" })));
          log(fm, mine2);
        }
        fm.updatedAt = at2;
        this.keep(file.path, fm);
      });
      return mine2;
    };
    const mine = await run(edit2);
    return async () => {
      await run(back2, mine);
    };
  }
  /** all: the whole text below the properties. */
  async texts(path) {
    const t = await this.app.vault.cachedRead(this.file(path));
    return { desc: getSection(t, "Summary"), next: getSection(t, "Next steps"), all: t.replace(PROPS, "") };
  }
  /** What the two boxes of a ticket show: the Activity block once it is written and else the Summary, and under it the close note. */
  async ticket(path) {
    const t = await this.app.vault.cachedRead(this.file(path)), heads = { desc: hasSection(t, "Activity") ? "Activity" : "Summary", next: "Close Notes" };
    return { desc: getSection(t, heads.desc), next: getSection(t, heads.next), heads, all: t.replace(PROPS, "") };
  }
  /** base: the text that was being edited. When the note has another one by now, both changes are kept. */
  async saveText(path, section, value2, base = value2) {
    const file = this.file(path), next = (t2) => {
      const now3 = getSection(t2, section), v = safe(value2);
      return now3 === v || now3 === safe(base) || value2 === base ? v : safe(merge(safe(base), v, now3));
    };
    let before2 = "", after7 = "";
    const t = await this.app.vault.read(file);
    if (getSection(t, section) === next(t)) return () => void 0;
    await this.app.vault.process(file, (t2) => {
      before2 = t2;
      return after7 = setSection(t2, section, next(t2));
    });
    return async () => {
      await this.app.vault.process(file, (t2) => t2 === after7 ? before2 : setSection(t2, section, merge(getSection(after7, section), getSection(t2, section), getSection(before2, section))));
    };
  }
  /* ── files that belong to it ── */
  /** Where a new file for this note goes: the folder that is set in Obsidian, or else a folder called attachments next to the note, never the top of the vault. */
  async shelf(path) {
    const p = await this.app.fileManager.getAvailablePathForAttachment("x.png", path), dir = p.includes("/") ? p.replace(/\/[^/]*$/, "") : "", want = dir || (0, import_obsidian.normalizePath)(`${this.file(path).parent?.path ?? ""}/attachments`), low2 = want.toLowerCase();
    return this.app.vault.getAllLoadedFiles().find((f) => f instanceof import_obsidian.TFolder && f.path.toLowerCase() === low2)?.path ?? want;
  }
  /** The file a link leads to. Obsidian does not follow a link to a file without an extension, but it does write one, with the whole path. */
  dest(ref, path) {
    const f = this.app.metadataCache.getFirstLinkpathDest(ref, path) ?? this.app.vault.getAbstractFileByPath(ref);
    return f instanceof import_obsidian.TFile ? f : null;
  }
  /** The files a note names, in order, its list first. file: null when it is not in the vault any more, which is only said of what is in the list. */
  files(path, note) {
    const seen3 = /* @__PURE__ */ new Set(), own3 = listed(note);
    return [.../* @__PURE__ */ new Set([...own3, ...refs(note)])].map((ref) => ({ ref, file: this.dest(ref, path) })).filter((x) => x.file ? (own3.has(x.ref) || x.file.extension !== "md") && !seen3.has(x.file) && !!seen3.add(x.file) : own3.has(x.ref));
  }
  /** Whether a file is kept where files of these notes are kept: in the folder for new ones, or in one like it that a task left behind when it moved. A note only is in a folder that is called attachments. */
  async ours(f, note) {
    const at2 = f.parent?.path ?? "", dir = await this.shelf(note.path), home = `${note.parent?.path}/`, sub = dir.startsWith(home) ? dir.slice(home.length) : "", named2 = /(?:^|\/)attachments$/i.test(at2);
    if (f.extension === "md" && !named2) return false;
    return at2 === dir || f.path.startsWith(`${this.root()}/`) && (named2 || !!sub && at2.endsWith(`/${sub}`));
  }
  /** Whether anything still leads to a file: this note as it is now, or another note or canvas. Obsidian needs a moment to see a new link, so what was written just now is read. */
  async used(f, note, text5) {
    const { vault, metadataCache: mc } = this.app, names2 = (t, path) => refs(t, true, true).some((r) => this.dest(r, path) === f);
    if (names2(text5, note.path) || [mc.resolvedLinks, mc.unresolvedLinks].some((all) => Object.entries(all).some(([p, to]) => p !== note.path && p !== f.path && !!to[f.path]))) return true;
    for (const x of vault.getFiles()) if (x !== note && x !== f && /^(?:md|canvas)$/.test(x.extension) && x.stat.mtime > Date.now() - 6e4) {
      const t = await vault.cachedRead(x);
      if (names2(t, x.path) || x.extension === "canvas" && t.includes(JSON.stringify(f.path))) return true;
    }
    return false;
  }
  async bin(f) {
    if (await this.app.fileManager.trashFile(f) === false) throw new Error(`${f.name} could not be moved to the trash.`);
  }
  /** Saves files next to a note and lists them in it, all of them or none. */
  async attach(path, L2, wrote) {
    const { vault, metadataCache: mc } = this.app, note = this.file(path), made = [];
    let was = "", is = "";
    const gone = async (text5 = "") => {
      let bad;
      for (const f of made.splice(0)) try {
        if (vault.getAbstractFileByPath(f.path) === f && !await this.used(f, note, text5)) await this.bin(f);
      } catch (e) {
        bad ??= e;
      }
      if (bad) throw bad;
    };
    const taken = async (p) => await vault.adapter.exists(p) || vault.adapter.exists(/\.md$/i.test(p) ? p.slice(0, -3) : `${p}.md`);
    try {
      for (const { name: name2, data } of L2) {
        const dir = await this.shelf(path), n = tidyName(name2), e = extOf(n), base = e ? n.slice(0, -e.length - 1) : n;
        if (!await vault.adapter.exists(dir)) await vault.createFolder(dir);
        let to = `${dir}/${n}`;
        for (let i = 2; await taken(to); i++) to = `${dir}/${base} ${i}${e ? `.${e}` : ""}`;
        let why = new Error(`${name2} could not be saved.`);
        const f = await vault.createBinary(to, data).catch((x) => {
          why = x;
        });
        if (!f) {
          if (!/already exists/i.test(reason(why))) await quiet(async () => {
            if (await vault.adapter.exists(to)) await vault.adapter.remove(to);
          });
          throw why;
        }
        made.push(f);
      }
      const links2 = made.map((f) => ({ link: mc.fileToLinktext(f, note.path), picture: sortOf(f.extension) === "picture" })), born = made.map((f) => f.stat.mtime);
      await vault.process(note, (t) => {
        was = t;
        return is = withFiles(t, links2);
      });
      wrote?.(was, is);
      return async () => {
        const other2 = made.find((f, i) => vault.getAbstractFileByPath(f.path) === f && f.stat.mtime !== born[i]);
        if (other2) throw new Error(`${other2.name} was changed after it was attached, so it is kept.`);
        await gone(await vault.process(note, (t) => without(was, is, t) ?? links2.reduce((x, l) => withoutFile(x, l.link), t)));
      };
    } catch (e) {
      await quiet(gone);
      throw e;
    }
  }
  /** Takes a file out of the list. The file itself goes to the trash when it was kept for notes like this one and nothing uses it any more. */
  async detach(path, ref) {
    const { vault } = this.app, note = this.file(path), f = this.dest(ref, path), at2 = f?.path ?? "", data = f && await this.ours(f, note) ? await vault.readBinary(f) : null;
    let was = "", is = "", binned = false;
    const list4 = (t) => getSection(t, "Attachments"), back2 = async () => {
      await vault.process(note, (t) => (hasSection(t, "Attachments") === hasSection(is, "Attachments") ? without(was, is, t) : null) ?? setSection(t, "Attachments", merge(list4(is), list4(t), list4(was))));
    };
    await vault.process(note, (t) => {
      was = t;
      return is = withoutFile(t, ref);
    });
    if (f && data) try {
      if (!await this.used(f, note, is)) {
        await this.bin(f);
        binned = true;
      }
    } catch (e) {
      await quiet(back2);
      throw e;
    }
    return async () => {
      if (binned && data && !await vault.adapter.exists(at2)) {
        const dir = at2.replace(/\/[^/]*$/, "");
        if (!await vault.adapter.exists(dir)) await vault.createFolder(dir);
        await vault.createBinary(at2, data);
      }
      await back2();
    };
  }
  /** Changes the title, and the file name with it. Links to the note follow, because Obsidian does the renaming. */
  async retitle(path, title) {
    const file = this.file(path), old = file.path, undo = await this.save(path, { title }), to = (0, import_obsidian.normalizePath)(`${file.parent?.path ?? ""}/${fileNameFor(title)}.md`);
    const name2 = to.replace(/^.*\/|\.md$/g, "").toLowerCase(), clash = !!this.get(old)?.parent && this.app.vault.getMarkdownFiles().some((f) => f !== file && f.basename.toLowerCase() === name2);
    const free = to !== old && !clash && !this.app.vault.getAbstractFileByPath(to) && !(this.app.vault.getAbstractFileByPath(old.slice(0, -3)) instanceof import_obsidian.TFolder);
    if (free) try {
      await this.app.fileManager.renameFile(file, to);
    } catch {
    }
    return { path: file.path, undo: async () => {
      await undo();
      if (file.path !== old && !this.app.vault.getAbstractFileByPath(old)) await this.app.fileManager.renameFile(file, old);
    } };
  }
  /** The board new cases belong to: the one most of the cases here are on. */
  board() {
    const n = /* @__PURE__ */ new Map();
    for (const p of this.cases.keys()) {
      const id = this.app.metadataCache.getCache(p)?.frontmatter?.projectId;
      if (typeof id === "string") n.set(id, (n.get(id) ?? 0) + 1);
    }
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  }
  async create(c, t) {
    const now3 = /* @__PURE__ */ new Date(), at2 = now3.toISOString(), title = c.full || c.title || c.id, pad = (n) => String(n).padStart(2, "0");
    const fm = {
      ...this.basics(title, this.board()),
      status: c.status,
      priority: "medium",
      start: `${now3.getFullYear()}-${pad(now3.getMonth() + 1)}-${pad(now3.getDate())}`,
      due: "",
      progress: c.step * 25,
      assignees: c.who,
      tags: withKind(c.tags, c.kind),
      subtaskIds: [],
      dependencies: [],
      createdAt: c.created || at2,
      updatedAt: at2
    };
    if (c.step === 4) fm.completed = at2.slice(0, 10);
    fm.issueType = "incident";
    for (const [k, v] of [["severity", idOf(SEVERITIES, c.sev)], ["verdict", idOf(VERDICTS, c.verdict)], ["detectedAt", c.alerted], ["respondedAt", c.responded], ["resolvedAt", c.resolved]]) if (v) fm[k] = v;
    if (c.iocs.length) fm.iocs = c.iocs.map(({ note, ...i }) => note ? { ...i, note } : i);
    const to = this.cfg().newCases;
    return this.write(this.holds(`${to}/x.md`) ? to : this.cfg().cases, title, fm, t);
  }
  basics(title, projectId) {
    return { "pm-task": true, projectId, parentId: null, id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36), title, type: "task" };
  }
  /** Puts the note in the trash. Undo writes it back as it was, so it works also when the trash is set to delete for good. */
  async remove(path) {
    const file = this.file(path), was = await this.app.vault.read(file), dir = file.parent?.path ?? "", c = this.get(path), p = c && this.parentOf(c), kid = c && { uid: c.uid, name: file.basename, full: c.full, done: this.ended(c) };
    if (p && kid) await this.list(p, kid, false);
    try {
      await this.app.fileManager.trashFile(file);
    } catch (e) {
      if (p && kid) await quiet(() => this.list(p, kid, true));
      throw e;
    }
    this.cases.delete(path);
    return async () => {
      if (dir && !await this.app.vault.adapter.exists(dir)) await this.app.vault.createFolder(dir);
      await this.app.vault.create(path, was);
      const up2 = p && this.all().find((x) => x.uid === p.uid);
      if (up2 && kid) await this.list(up2, kid, true);
    };
  }
  /** Makes the note. alone: no other note in the vault may have its name, because the link to it is only the name. */
  async write(folder, title, fm, t, foot = "", alone = false) {
    const want = (0, import_obsidian.normalizePath)(folder), have = this.app.vault.getAllLoadedFiles().find((f) => f instanceof import_obsidian.TFolder && f.path.toLowerCase() === want.toLowerCase()), dir = have?.path ?? want;
    if (!have) await this.app.vault.createFolder(dir);
    const name2 = fileNameFor(title), taken = new Set(alone ? this.app.vault.getMarkdownFiles().map((f) => f.basename.toLowerCase()) : []);
    let n = name2, path = (0, import_obsidian.normalizePath)(`${dir}/${n}.md`);
    for (let i = 2; taken.has(n.toLowerCase()) || await this.app.vault.adapter.exists(path); i++) {
      n = `${name2} ${i}`;
      path = (0, import_obsidian.normalizePath)(`${dir}/${n}.md`);
    }
    const part2 = (head2, v) => `## ${head2}

${v ? `${v}

` : ""}`;
    const file = await this.app.vault.create(path, `---
${(0, import_obsidian.stringifyYaml)(fm)}---

${part2("Summary", safe(t.desc))}${part2("Next steps", safe(t.next))}${foot ? `${foot}
` : ""}`.replace(/\n\n$/, "\n"));
    this.keep(file.path, fm);
    const made = await this.app.vault.read(file);
    return { path: file.path, undo: async () => {
      if (await this.app.vault.read(file) !== made) throw new Error(`${file.basename} was changed after it was added, so it is kept.`);
      await this.app.fileManager.trashFile(file);
      this.cases.delete(file.path);
    } };
  }
};

// src/cases/tasks.ts
var WORK = {
  Task: { icon: "check-circle", bg: "#2f6bff", many: "Tasks", tag: "", hint: "Work you have to do" },
  Request: { icon: "tray", bg: "#8b47f5", many: "Requests", tag: "request", hint: "Someone asked for it" },
  Goal: { icon: "target", bg: "#10803f", many: "Goals", tag: "goal", hint: "What you want to reach" }
};
var PRIORITIES = [["critical", "Critical"], ["high", "High"], ["medium", "Medium"], ["low", "Low"]];
var MAIN = "-";
var text3 = (v) => str(v).trim();
var date2 = (v) => text3(v).match(/^\d{4}-\d\d-\d\d/)?.[0] ?? "";
var workOfTag = (t) => Object.keys(WORK).find((k) => WORK[k].tag && WORK[k].tag === t.toLowerCase()) ?? "";
var workOf = (tags) => Object.keys(WORK).find((k) => WORK[k].tag && tags.some((t) => t.toLowerCase() === WORK[k].tag)) ?? "Task";
var tagsForWork = (tags, kind3) => {
  const all = Object.values(WORK).map((w) => w.tag).filter(Boolean), rest = tags.filter((t) => !all.includes(t.toLowerCase())), tag = WORK[kind3]?.tag;
  return tag ? [tag, ...rest] : rest;
};
var ownTags = (tags) => tagsForWork(tags, "Task");
function readTask(path, fm, statuses) {
  const c = readCase(path, fm, statuses), key8 = c.id ? null : c.title.match(/^([A-Z]{2,6}-\d+)\s*[-:–|]\s*(?=\S)/), p = Number(fm.progress);
  return { ...c, ...key8 ? { id: key8[1], title: c.title.slice(key8[0].length) } : {}, kind: workOf(c.tags), prio: PRIORITIES.find((x) => x[0] === text3(fm.priority))?.[1] ?? text3(fm.priority), due: date2(fm.due), start: date2(fm.start), progress: Math.min(100, Math.max(0, Math.round(p) || 0)), from: text3(fm.requestedBy), archived: /\/Archive\//i.test(path) };
}
var today = (now3 = Date.now()) => {
  const d = new Date(now3), two3 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two3(d.getMonth() + 1)}-${two3(d.getDate())}`;
};
var daysLeft = (t, now3 = Date.now()) => ms(t.due) ? Math.round((ms(t.due) - ms(today(now3))) / DAY) : null;
function dueText(t, now3 = Date.now()) {
  const n = daysLeft(t, now3);
  if (n === null) return "No due date";
  if (n < -1) return `${-n} days overdue`;
  if (n < 2) return ["1 day overdue", "Due today", "Due tomorrow"][n + 1];
  const d = new Date(ms(t.due)), far2 = d.getUTCFullYear() !== new Date(now3).getFullYear();
  return `Due ${d.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", ...n < 7 ? { weekday: "short" } : {}, ...far2 ? { year: "numeric" } : {} })}`;
}
var rank = (t) => {
  const i = PRIORITIES.findIndex((p) => p[1] === t.prio);
  return i < 0 ? 9 : i;
};
var ended = (t) => ms(t.closed) || ms(t.created);
var byDue = (done2) => (a, b) => done2 ? ended(b) - ended(a) : (ms(a.due) || Infinity) - (ms(b.due) || Infinity) || rank(a) - rank(b) || ms(b.created) - ms(a.created);
var isPast = (t, done2, now3 = Date.now()) => t.archived || done2 && now3 - ended(t) > 7 * DAY;
var HEADS = { Summary: ["Summary", "Description", "Background", "Jira summary"], "Next steps": ["Next steps", "To do"] };
var headIn = (note, want) => HEADS[want].find((h) => hasSection(note, h)) ?? want;
var newTask = (s, kind3, project) => ({
  path: "",
  full: "",
  id: "",
  rule: "",
  title: "",
  kind: kind3,
  tags: [],
  sev: "",
  status: s.statuses[0].id,
  col: 0,
  step: 0,
  created: iso(Date.now()),
  alerted: "",
  responded: "",
  resolved: "",
  closed: "",
  verdict: "",
  who: s.me ? [s.me] : [],
  incident: false,
  iocs: [],
  prio: "Medium",
  due: "",
  start: today(),
  progress: 0,
  from: "",
  uid: "",
  parent: "",
  project,
  archived: false
});
var TaskStore = class extends CaseStore {
  root() {
    return this.cfg().tasks;
  }
  read(path, fm) {
    return readTask(path, fm, this.cfg().statuses);
  }
  all() {
    return super.all();
  }
  get(path) {
    return super.get(path);
  }
  /** What gets a card: everything that is not a part of something else. */
  top() {
    const ids = new Set(this.all().map((t) => t.uid));
    return this.all().filter((t) => !t.parent || t.parent !== "?" && !ids.has(t.parent));
  }
  parts(t) {
    return super.parts(t);
  }
  areas() {
    const out2 = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(`${this.root()}/`)) continue;
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm?.["pm-project"] === true && text3(fm.id)) out2.push({ id: text3(fm.id), title: text3(fm.title) || f.basename, dir: `${f.parent.path}/Tasks`, path: f.path, colour: text3(fm.color).match(/^#[0-9a-f]{6}$/i)?.[0] ?? "" });
    }
    return out2.sort((a, b) => +(b.title === "Tasks") - +(a.title === "Tasks") || a.title.localeCompare(b.title));
  }
  /** Every board, the usual one first. */
  boards() {
    const L2 = this.areas(), root = this.root(), main = L2.find((a) => a.dir === `${root}/Tasks/Tasks` || a.dir === `${root}/Tasks`);
    return [main ?? { id: MAIN, title: "Tasks", dir: `${root}/Tasks`, path: "", colour: "" }, ...L2.filter((a, i) => a.id !== main?.id && L2.findIndex((b) => b.id === a.id) === i)];
  }
  /** Finds the board of a task. */
  boardOf(B = this.boards()) {
    const by2 = new Map(B.map((b) => [b.id, b]));
    return (t) => by2.get(t.project) ?? B[0];
  }
  joins(a, b) {
    const of = this.boardOf();
    return of(a) === of(b);
  }
  /** Obsidian reads a note a moment after it was written. Until then the board would not be there. */
  seen(f, ok) {
    const { metadataCache: mc } = this.app, is = () => ok(mc.getFileCache(f)?.frontmatter);
    if (is()) return Promise.resolve();
    return new Promise((go) => {
      const end = () => {
        window.clearTimeout(timer);
        mc.offref(ref);
        go();
      }, ref = mc.on("changed", (x) => {
        if (x.path === f.path && is()) end();
      }), timer = window.setTimeout(end, 3e3);
    });
  }
  at(path) {
    const p = path.toLowerCase();
    return this.app.vault.getAllLoadedFiles().find((f) => f.path.toLowerCase() === p);
  }
  async folder(path) {
    const f = this.at(path);
    if (f) return f.path;
    await this.app.vault.createFolder(path);
    return path;
  }
  async clear(f) {
    const full = (x) => x.children.some((c) => !(c instanceof import_obsidian2.TFolder) || full(c));
    if (!full(f)) await this.app.fileManager.trashFile(f);
  }
  one(id) {
    const b = this.boards().find((x) => x.id === id);
    if (!b) throw new Error("That board is no longer there.");
    return b;
  }
  /** Why a board cannot have this name. '' when it can. */
  badName(title, id = "") {
    const t = title.trim().toLowerCase();
    return !t ? "Give the board a name" : this.boards().some((b) => b.id !== id && b.title.trim().toLowerCase() === t) ? `There already is a board called ${title.trim()}` : "";
  }
  async newBoard(title, colour) {
    const { vault, fileManager: fm } = this.app, name2 = fileNameFor(title), want = (0, import_obsidian2.normalizePath)(`${this.root()}/${name2}`), had = !!this.at(want), dir = await this.folder(want), path = `${dir}/${name2}.md`, at2 = iso(Date.now()), id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    if (this.at(path)) throw new Error(`There already is a note called ${name2} in ${dir}. Choose another name.`);
    const file = await vault.create(path, `---
${(0, import_obsidian2.stringifyYaml)({ "pm-project": true, id, title, color: colour, createdAt: at2, updatedAt: at2 })}---
`);
    await this.seen(file, (x) => x?.id === id);
    return { id, undo: async () => {
      if (this.all().some((t) => t.project === id)) throw new Error(`${title} has tasks on it now, so it is kept.`);
      const up2 = file.parent;
      await fm.trashFile(file);
      if (!had && up2) await this.clear(up2);
    } };
  }
  /** Changes the name and the colour. The note and its folder get the new name too, except for the usual board: other tools look for its folder. */
  async editBoard(id, title, colour) {
    const b = this.one(id), file = this.file(b.path), { fileManager: fm } = this.app, main = this.boards()[0].id === id;
    const write2 = async (t, c) => {
      await fm.processFrontMatter(file, (x) => {
        x.title = t;
        if (c) x.color = c;
        else delete x.color;
        x.updatedAt = iso(Date.now());
      });
      await this.seen(file, (x) => text3(x?.title) === t && text3(x?.color) === c);
    };
    const call = async (name2) => {
      const up2 = file.parent, dir = `${up2.parent.path}/${name2}`;
      if (main || up2.name !== file.basename || name2 === file.basename) return;
      const there2 = this.at(dir);
      if (there2 && there2 !== up2) return;
      await fm.renameFile(up2, dir);
      await fm.renameFile(file, `${dir}/${name2}.md`);
    };
    const was = file.basename;
    await write2(title, colour);
    await call(fileNameFor(title));
    return async () => {
      await write2(b.title, b.colour);
      await call(was);
    };
  }
  /** Takes a board away. What is on it goes to the usual board first, so nothing is deleted with it. */
  async dropBoard(id) {
    const b = this.one(id), main = this.boards()[0];
    if (main.id === id) throw new Error("The usual board stays.");
    const { vault, fileManager: fm } = this.app, back2 = [], undo = async () => {
      for (const u of back2.splice(0).reverse()) await u();
    };
    try {
      for (const t of this.all().filter((t2) => t2.project === id && !this.parentOf(t2))) back2.push(await this.move(t.path, main.id));
      const file = this.file(b.path), up2 = file.parent, dir = up2.path, was = await vault.read(file);
      await fm.trashFile(file);
      back2.push(async () => {
        await this.folder(dir);
        await this.seen(await vault.create(b.path, was), (x) => text3(x?.id) === id);
      });
      if (dir !== this.root()) await this.clear(up2);
    } catch (e) {
      await undo();
      throw e;
    }
    return undo;
  }
  /** Puts a task on another board, with everything below it. The notes go to the folder of that board. */
  async move(path, to) {
    const t = this.get(path), b = this.one(to);
    if (!t) throw new Error("That task is no longer there.");
    if (this.parentOf(t)) throw new Error("A subtask is on the board of what it is part of.");
    const { vault, fileManager: fm } = this.app, files = [t, ...this.all().filter((x) => x.path !== path && this.within(t, x))].map((x) => this.file(x.path)), id = to === MAIN ? "" : to, back2 = [], undo = async () => {
      for (const u of back2.splice(0).reverse()) await u();
    };
    const go = async (f, path2) => {
      const old = f.path;
      await fm.renameFile(f, path2);
      back2.push(async () => {
        await this.folder(old.replace(/\/[^/]+$/, ""));
        if (!this.at(old)) await fm.renameFile(f, old);
      });
    };
    try {
      for (const f of files) back2.push(await this.save(f.path, { projectId: id }));
      let was = "", now3 = "";
      const line4 = this.owner(null, id);
      await vault.process(files[0], (x) => {
        was = x;
        return now3 = setOwner(x, line4, true);
      });
      if (now3 !== was) back2.push(async () => {
        await vault.process(files[0], (x) => x === now3 ? was : x);
      });
      const dir = await this.folder(t.archived ? `${b.dir}/Archive` : b.dir);
      for (const f of files) {
        if (f.path.startsWith(`${b.dir}/`)) continue;
        const kids = vault.getAbstractFileByPath(f.path.replace(/\.md$/, ""));
        let name2 = f.basename;
        for (let i = 2; this.at(`${dir}/${name2}.md`) || kids && this.at(`${dir}/${name2}`); i++) name2 = `${f.basename} ${i}`;
        await go(f, `${dir}/${name2}.md`);
        if (kids instanceof import_obsidian2.TFolder) await go(kids, `${dir}/${name2}`);
      }
    } catch (e) {
      await undo();
      throw e;
    }
    return undo;
  }
  async texts(path) {
    const x = await super.texts(path), t = await this.app.vault.cachedRead(this.file(path));
    return { ...x, desc: getSection(t, headIn(t, "Summary")), next: getSection(t, headIn(t, "Next steps")) };
  }
  async ticket(path) {
    return this.texts(path);
  }
  async saveText(path, section, value2, base = value2) {
    return super.saveText(path, headIn(await this.app.vault.read(this.file(path)), section), value2, base);
  }
  async create(c, t) {
    const k = c, at2 = iso(Date.now()), done2 = !!this.cfg().statuses[k.col]?.done, area = this.areas().find((a) => a.id === k.project);
    return this.write(area?.dir ?? `${this.root()}/Tasks`, k.full || k.title, {
      ...this.basics(k.full || k.title, area?.id ?? ""),
      status: k.status,
      priority: PRIORITIES.find((p) => p[1] === k.prio)?.[0] ?? (k.prio || "medium"),
      start: k.start || today(),
      due: k.due,
      progress: done2 ? 100 : k.progress,
      assignees: k.who,
      tags: tagsForWork(k.tags, k.kind),
      subtaskIds: [],
      dependencies: [],
      createdAt: k.created || at2,
      updatedAt: at2,
      ...done2 ? { completed: at2.slice(0, 10) } : {},
      ...k.from ? { requestedBy: k.from } : {}
    }, t);
  }
};

// src/phishing/note.ts
var VERDICT = ["Malicious", "Suspicious", "Safe"];
var TYPES2 = ["Invoice fraud", "Credential theft", "Malware", "Impersonation", "Spam", "Other"];
var numberIn = (name2) => name2.match(/RQ-?\d{5,}/i)?.[0].toUpperCase() ?? "";
var inert = (t) => defangAll(t).replace(/\b([a-z][a-z0-9+.-]*):\/\//gi, "$1[:]//").replace(/\[(?=\[)|\](?=[\](])|!(?=\[)|<(?=[a-z/!?])|%(?=%)/gi, "$& ").replace(/`/g, "'").replace(/[$#]/g, "\\$&").replace(/\s+/g, " ").trim();
var safe2 = (t, names2) => names2.reduce((s, n) => s.split(n).join(defang(n)), t);
function line(r, domain2) {
  const names2 = [.../* @__PURE__ */ new Set([r.q ?? "", domain2, r.also ?? ""])].filter((x) => typeOf(x) === "Domain").sort((a, b) => b.length - a.length), v = safe2(r.v, names2);
  return `- ${inert(r.n)}: ${quoteUntrusted(defangAll(v))}${r.y ? `. ${inert(safe2(r.y, names2))}` : ""}`;
}
function summary(verdict, type2, rows2, domain2, note) {
  const open2 = verdict === "Safe" ? "A user reported this email. It looks safe." : `A user reported an email that looks ${type2 === "Other" || !type2 ? verdict.toLowerCase() : `like ${type2.toLowerCase()}`}.`;
  return [open2, rows2.map((r) => line(r, domain2)).join("\n"), note.trim()].filter(Boolean).join("\n\n");
}
var nextSteps = (verdict, rows2) => verdict === "Safe" ? "Tell the user it is safe." : `Block the sender${rows2.some((r) => r.tab === "URLs") ? " and the link" : ""}, and search for other people who received it.`;
function guessType(rows2, subject) {
  const bad = (t) => rows2.some((r) => r.tab === t && r.k === "bad");
  return bad("Attachments") && !/pdf/i.test(rows2.find((r) => r.tab === "Attachments" && r.k === "bad")?.v ?? "") ? "Malware" : /invoice|payment|remittance|overdue|purchase order|bank/i.test(subject) ? "Invoice fraud" : /password|passcode|account|verify|sign.?in|mailbox|expire|2fa|mfa/i.test(subject) ? "Credential theft" : rows2.some((r) => /look-?alike|hides the real/i.test(r.s ?? "")) ? "Impersonation" : bad("URLs") ? "Credential theft" : "Other";
}

// src/custom.ts
var SEV_COLOURS = { Critical: "#e5344a", High: "#f07a2a", Medium: "#e3b341", Low: "#4c8fe0" };
var BUILT = { verdicts: VERDICTS.map((v) => [...v]), steps: [...STEPS], types: [...TYPES2], kinds: Object.entries(KINDS) };
var BUILT_KINDS = BUILT.kinds.map((k) => k[0]);
var customDefaults = () => ({ verdicts: BUILT.verdicts.map((v) => [...v]), steps: [...BUILT.steps], emailTypes: [...BUILT.types], kinds: [], kindColours: {}, sevColours: {}, hiddenTabs: [] });
var str2 = (v) => typeof v === "string" && !!v.trim();
var HEX = /^#[0-9a-f]{6}$/i;
var colours = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === "string" && HEX.test(v)));
function clean(c) {
  const d = customDefaults();
  c.verdicts = c.verdicts.filter((v) => Array.isArray(v) && str2(v[0]) && str2(v[1]));
  if (!c.verdicts.length) c.verdicts = d.verdicts;
  c.steps = d.steps.map((n, i) => str2(c.steps[i]) ? c.steps[i] : n);
  c.emailTypes = c.emailTypes.filter(str2);
  if (!c.emailTypes.length) c.emailTypes = d.emailTypes;
  c.kinds = c.kinds.filter((k) => str2(k?.name) && typeof k.tag === "string" && typeof k.words === "string" && HEX.test(k.bg) && typeof k.icon === "string");
  c.hiddenTabs = c.hiddenTabs.filter(str2);
  c.kindColours = colours(c.kindColours);
  c.sevColours = colours(c.sevColours);
}
var esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var words2 = (t) => t.toLowerCase().split(",").map((x) => x.trim()).filter(Boolean);
function apply(c) {
  VERDICTS.splice(0, VERDICTS.length, ...c.verdicts.map((v) => [...v]));
  STEPS.splice(0, STEPS.length, ...c.steps);
  TYPES2.splice(0, TYPES2.length, ...c.emailTypes);
  const own3 = c.kinds.filter((k) => !BUILT_KINDS.includes(k.name) && !(k.name in WORK)).map((k) => {
    const tag = k.tag.trim().toLowerCase() || k.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""), w = words2(k.words);
    return [k.name, { icon: k.icon, bg: k.bg, tag, tags: tag ? new RegExp(`^${esc(tag)}$`) : /$^/, words: w.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${w.map(esc).join("|")})(?![\\p{L}\\p{N}])`, "u") : /$^/ }];
  });
  for (const k of Object.keys(KINDS)) delete KINDS[k];
  for (const [name2, k] of own3) KINDS[name2] = k;
  for (const [name2, k] of BUILT.kinds) KINDS[name2] = c.kindColours[name2] ? { ...k, bg: c.kindColours[name2], fg: "#fff" } : k;
}
function paint(body2, chosen) {
  for (const sev of Object.keys(SEV_COLOURS)) {
    const name2 = `--socd-sev-${sev.toLowerCase()}`;
    if (chosen[sev]) body2.style.setProperty(name2, chosen[sev]);
    else body2.style.removeProperty(name2);
  }
}

// src/handover/store.ts
var import_obsidian3 = require("obsidian");

// src/ui/icons.json with { type: 'json' }
var icons_default = {
  "app-window": '<path fill-rule="evenodd" d="M40 40h176a16 16 0 0 1 16 16v144a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Zm28 26a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm36 0a11 11 0 1 0 0 22 11 11 0 0 0 0-22ZM46 108v80a6 6 0 0 0 6 6h152a6 6 0 0 0 6-6v-80Z"/>',
  "arrow-counter-clockwise": '<path d="M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z"/>',
  "arrow-down": '<path d="M208.49,152.49l-72,72a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L116,187V40a12,12,0,0,1,24,0V187l51.51-51.52a12,12,0,0,1,17,17Z"/>',
  "arrow-left": '<path d="M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z"/>',
  "arrow-right": '<path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/>',
  "arrow-square-out": '<path d="M192,136v72a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V80A16,16,0,0,1,48,64h72a8,8,0,0,1,0,16H48V208H176V136a8,8,0,0,1,16,0Zm32-96a8,8,0,0,0-8-8H152a8,8,0,0,0-5.66,13.66L172.69,72l-42.35,42.34a8,8,0,0,0,11.32,11.32L184,83.31l26.34,26.35A8,8,0,0,0,224,104Z"/>',
  "arrow-up": '<path d="M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z"/>',
  "arrows-clockwise": '<path d="M228,48V96a12,12,0,0,1-12,12H168a12,12,0,0,1,0-24h19l-7.8-7.8a75.55,75.55,0,0,0-53.32-22.26h-.43A75.49,75.49,0,0,0,72.39,75.57,12,12,0,1,1,55.61,58.41a99.38,99.38,0,0,1,69.87-28.47H126A99.42,99.42,0,0,1,196.2,59.23L204,67V48a12,12,0,0,1,24,0ZM183.61,180.43a75.49,75.49,0,0,1-53.09,21.63h-.43A75.55,75.55,0,0,1,76.77,179.8L69,172H88a12,12,0,0,0,0-24H40a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V189l7.8,7.8A99.42,99.42,0,0,0,130,226.06h.56a99.38,99.38,0,0,0,69.87-28.47,12,12,0,0,0-16.78-17.16Z"/>',
  "arrows-in-line-horizontal": '<path d="M140,40V216a12,12,0,0,1-24,0V40a12,12,0,0,1,24,0ZM64.49,87.51a12,12,0,0,0-17,17L59,116H16a12,12,0,0,0,0,24H59L47.51,151.51a12,12,0,0,0,17,17l32-32a12,12,0,0,0,0-17ZM240,116H197l11.52-11.51a12,12,0,0,0-17-17l-32,32a12,12,0,0,0,0,17l32,32a12,12,0,0,0,17-17L197,140h43a12,12,0,0,0,0-24Z"/>',
  binoculars: '<path d="M237.22,151.9l0-.1a1.42,1.42,0,0,0-.07-.22,48.46,48.46,0,0,0-2.31-5.3L193.27,51.8a8,8,0,0,0-1.67-2.44,32,32,0,0,0-45.26,0A8,8,0,0,0,144,55V80H112V55a8,8,0,0,0-2.34-5.66,32,32,0,0,0-45.26,0,8,8,0,0,0-1.67,2.44L21.2,146.28a48.46,48.46,0,0,0-2.31,5.3,1.72,1.72,0,0,0-.07.21s0,.08,0,.11a48,48,0,0,0,90.32,32.51,47.49,47.49,0,0,0,2.9-16.59V96h32v71.83a47.49,47.49,0,0,0,2.9,16.59,48,48,0,0,0,90.32-32.51Zm-143.15,27a32,32,0,0,1-60.2-21.71l1.81-4.13A32,32,0,0,1,96,167.88V168h0A32,32,0,0,1,94.07,178.94ZM203,198.07A32,32,0,0,1,160,168h0v-.11a32,32,0,0,1,60.32-14.78l1.81,4.13A32,32,0,0,1,203,198.07Z"/>',
  braces: '<path fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="M96 44c-26 0-36 12-36 34v22c0 18-8 28-26 28 18 0 26 10 26 28v22c0 22 10 34 36 34M160 44c26 0 36 12 36 34v22c0 18 8 28 26 28-18 0-26 10-26 28v22c0 22-10 34-36 34"/>',
  bug: '<path d="M168,92a12,12,0,1,1-12-12A12,12,0,0,1,168,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216Zm-80,0a8,8,0,0,0-16,0v64a8,8,0,0,0,16,0Zm64-32a72,72,0,0,0-144,0v8H200Z"/>',
  buildings: '<path d="M239.73,208H224V96a16,16,0,0,0-16-16H164a4,4,0,0,0-4,4V208H144V32.41a16.43,16.43,0,0,0-6.16-13,16,16,0,0,0-18.72-.69L39.12,72A16,16,0,0,0,32,85.34V208H16.27A8.18,8.18,0,0,0,8,215.47,8,8,0,0,0,16,224H240a8,8,0,0,0,8-8.53A8.18,8.18,0,0,0,239.73,208ZM76,184a8,8,0,0,1-8.53,8A8.18,8.18,0,0,1,60,183.72V168.27A8.19,8.19,0,0,1,67.47,160,8,8,0,0,1,76,168Zm0-56a8,8,0,0,1-8.53,8A8.19,8.19,0,0,1,60,127.72V112.27A8.19,8.19,0,0,1,67.47,104,8,8,0,0,1,76,112Zm40,56a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.26V168.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Zm0-56a8,8,0,0,1-8.53,8,8.19,8.19,0,0,1-7.47-8.26V112.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Z"/>',
  "calendar-blank": '<path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z"/>',
  "caret-down": '<path d="M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z"/>',
  "caret-left": '<path d="M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z"/>',
  "caret-right": '<path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/>',
  "check-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/>',
  check: '<path d="M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"/>',
  "circle-dashed": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm54.59,45a8,8,0,0,1,11.29.7,88,88,0,0,1,17.6,30.47,8,8,0,0,1-15.18,5.08,71.87,71.87,0,0,0-14.4-25A8,8,0,0,1,182.59,69ZM73.41,187.05a8,8,0,0,1-11.29-.7,88,88,0,0,1-17.6-30.47A8,8,0,1,1,59.7,150.8a71.87,71.87,0,0,0,14.4,24.95A8,8,0,0,1,73.41,187.05Zm.69-106.8a71.87,71.87,0,0,0-14.4,25,8,8,0,1,1-15.18-5.08,88,88,0,0,1,17.6-30.47,8,8,0,1,1,12,10.6Zm71.49,134a87.8,87.8,0,0,1-35.18,0,8,8,0,0,1,3.18-15.68,72.08,72.08,0,0,0,28.82,0,8,8,0,0,1,3.18,15.68Zm6.25-163A8,8,0,0,1,144,57.61a7.89,7.89,0,0,1-1.6-.16,72.08,72.08,0,0,0-28.82,0,8,8,0,1,1-3.18-15.68,87.92,87.92,0,0,1,35.18,0A8,8,0,0,1,151.84,51.2Zm59.64,104.68a88,88,0,0,1-17.6,30.47,8,8,0,1,1-12-10.6,71.87,71.87,0,0,0,14.4-24.95,8,8,0,0,1,15.18,5.08Z"/>',
  circle: '<path d="M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Z"/>',
  "clipboard-text": '<path d="M200,32H163.74a47.92,47.92,0,0,0-71.48,0H56A16,16,0,0,0,40,48V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm-72,0a32,32,0,0,1,32,32H96A32,32,0,0,1,128,32Zm32,128H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Z"/>',
  "clock-countdown": '<path d="M208,96a12,12,0,1,1,12,12A12,12,0,0,1,208,96ZM196,72a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm28.66,56a8,8,0,0,0-8.63,7.31A88.12,88.12,0,1,1,120.66,40,8,8,0,0,0,119.34,24,104.12,104.12,0,1,0,232,136.66,8,8,0,0,0,224.66,128ZM128,56a72,72,0,1,1-72,72A72.08,72.08,0,0,1,128,56Zm-8,72a8,8,0,0,0,8,8h48a8,8,0,0,0,0-16H136V80a8,8,0,0,0-16,0Zm40-80a12,12,0,1,0-12-12A12,12,0,0,0,160,48Z"/>',
  cloud: '<path d="M160.06,40A88.1,88.1,0,0,0,81.29,88.67h0A87.48,87.48,0,0,0,72,127.73,8.18,8.18,0,0,1,64.57,136,8,8,0,0,1,56,128a103.66,103.66,0,0,1,5.34-32.92,4,4,0,0,0-4.75-5.18A64.09,64.09,0,0,0,8,152c0,35.19,29.75,64,65,64H160a88.09,88.09,0,0,0,87.93-91.48C246.11,77.54,207.07,40,160.06,40Z"/>',
  code: '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM92.8,145.6a8,8,0,1,1-9.6,12.8l-32-24a8,8,0,0,1,0-12.8l32-24a8,8,0,0,1,9.6,12.8L69.33,128Zm58.89-71.4-32,112a8,8,0,1,1-15.38-4.4l32-112a8,8,0,0,1,15.38,4.4Zm53.11,60.2-32,24a8,8,0,0,1-9.6-12.8L186.67,128,163.2,110.4a8,8,0,1,1,9.6-12.8l32,24a8,8,0,0,1,0,12.8Z"/>',
  copy: '<path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32Zm-8,128H176V88a8,8,0,0,0-8-8H96V48H208Z"/>',
  crosshair: '<path d="M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16Zm-32,16h7.6A80.15,80.15,0,0,1,136,207.6V200a8,8,0,0,0-16,0v7.6A80.15,80.15,0,0,1,48.4,136H56a8,8,0,0,0,0-16H48.4A80.15,80.15,0,0,1,120,48.4V56a8,8,0,0,0,16,0V48.4A80.15,80.15,0,0,1,207.6,120H200a8,8,0,0,0,0,16Zm-32-8a40,40,0,1,1-40-40A40,40,0,0,1,168,128Z"/>',
  "dots-six-vertical": '<circle cx="92" cy="60" r="14"/><circle cx="164" cy="60" r="14"/><circle cx="92" cy="128" r="14"/><circle cx="164" cy="128" r="14"/><circle cx="92" cy="196" r="14"/><circle cx="164" cy="196" r="14"/>',
  "dots-three-vertical": '<path d="M112,60a16,16,0,1,1,16,16A16,16,0,0,1,112,60Zm16,52a16,16,0,1,0,16,16A16,16,0,0,0,128,112Zm0,68a16,16,0,1,0,16,16A16,16,0,0,0,128,180Z"/>',
  "envelope-open": '<path d="M228.44,89.34l-96-64a8,8,0,0,0-8.88,0l-96,64A8,8,0,0,0,24,96V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V96A8,8,0,0,0,228.44,89.34ZM96.72,152,40,192V111.53Zm16.37,8h29.82l56.63,40H56.46Zm46.19-8L216,111.53V192Z"/>',
  "envelope-simple": '<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"/>',
  "file-x": '<path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34Zm-56,88a8,8,0,0,1-11.32,11.32L128,163.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L116.69,152,98.34,133.66a8,8,0,0,1,11.32-11.32L128,140.69l18.34-18.35a8,8,0,0,1,11.32,11.32L139.31,152ZM152,88V44l44,44Z"/>',
  file: '<path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM152,88V44l44,44Z"/>',
  "fingerprint-simple": '<path d="M126.41,24C70.72,24.85,25.21,70.07,24,125.75a103.48,103.48,0,0,0,13.51,53.5,4,4,0,0,0,7.1-.29A119.29,119.29,0,0,0,56,128,71.93,71.93,0,0,1,73.74,80.67a8.22,8.22,0,0,1,10.8-1.59A8,8,0,0,1,86,91a55.92,55.92,0,0,0-14,37,135.12,135.12,0,0,1-18.44,68.31,4,4,0,0,0,.61,4.85A104.33,104.33,0,0,0,67,212.21,4,4,0,0,0,72.82,211,159.58,159.58,0,0,0,84,189a8,8,0,1,1,14.8,6.1,176.9,176.9,0,0,1-11.85,23.54,4,4,0,0,0,1.89,5.74,103.46,103.46,0,0,0,25,6.7,4,4,0,0,0,4.07-2,206.86,206.86,0,0,0,25.57-85.61,8,8,0,1,1,15.95,1.16,222.83,222.83,0,0,1-21.58,80.75,4,4,0,0,0,4.08,5.74,103.72,103.72,0,0,0,20.6-4.95,4,4,0,0,0,2.35-2.23A247.29,247.29,0,0,0,184,129.76c.22-30.64-23.4-56.67-54-57.73a56.72,56.72,0,0,0-16,1.73,8,8,0,0,1-9.84-6.21,8.23,8.23,0,0,1,6.29-9.39A72.05,72.05,0,0,1,200,128a264.82,264.82,0,0,1-10.66,74.63,4,4,0,0,0,6.47,4.15A104,104,0,0,0,126.41,24ZM128,96a32.05,32.05,0,0,1,23.85,10.67,8,8,0,0,1-1.24,11.79,8.26,8.26,0,0,1-10.88-1.34,16,16,0,0,0-16.78-4.3,16.39,16.39,0,0,0-11,15.67,176.89,176.89,0,0,1-3.19,33A8,8,0,0,1,101,168a7.69,7.69,0,0,1-1.5-.14,8.3,8.3,0,0,1-6.31-9.66A161.12,161.12,0,0,0,96,128,32,32,0,0,1,128,96Z"/>',
  "fish-simple": '<path d="M168,76a12,12,0,1,1-12-12A12,12,0,0,1,168,76Zm42,79.08c-15.08,20.84-37.53,34.88-66.7,41.74-20.08,4.72-43.54,6-70.12,3.93q2.4,17.82,6.72,37.54a8,8,0,0,1-6.1,9.52,7.81,7.81,0,0,1-1.72.19,8,8,0,0,1-7.81-6.29q-4.89-22.36-7.41-42.62-20.22-2.51-42.58-7.41a8,8,0,0,1,3.43-15.63q19.7,4.32,37.5,6.73c-2.09-26.56-.78-50,3.93-70.06C66,83.55,80.05,61.1,100.88,46,115,35.76,140.14,23.64,179.27,24c21.19.21,40.83,4.33,43.81,6.08a8,8,0,0,1,2.83,2.83c1.75,3,5.87,22.59,6.08,43.78C232.21,98.31,228.57,129.44,210,155.08Zm2.43-111.52a175.75,175.75,0,0,0-39.22-3.51c-24.34.64-44.71,6.49-60.76,17.39a96,96,0,0,0,86.09,86.1c10.91-16,16.76-36.42,17.4-60.76A175.82,175.82,0,0,0,212.44,43.56Z"/>',
  flag: '<path d="M232,56V176a8,8,0,0,1-2.76,6c-15.28,13.23-29.89,18-43.82,18-18.91,0-36.57-8.74-53-16.85C105.87,170,82.79,158.61,56,179.77V224a8,8,0,0,1-16,0V56a8,8,0,0,1,2.77-6h0c36-31.18,68.31-15.21,96.79-1.12C167,62.46,190.79,74.2,218.76,50A8,8,0,0,1,232,56Z"/>',
  "gear-six": '<path d="M237.94,107.21a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/>',
  "globe-hemisphere-west": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Z"/>',
  hash: '<path d="M116.25,112h31.5l-8,32h-31.5ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Zm-16,56a8,8,0,0,0-8-8H168.25l7.51-30.06a8,8,0,0,0-15.52-3.88L151.75,96h-31.5l7.51-30.06a8,8,0,0,0-15.52-3.88L103.75,96H64a8,8,0,0,0,0,16H99.75l-8,32H56a8,8,0,0,0,0,16H87.75l-7.51,30.06a8,8,0,0,0,5.82,9.7,8.13,8.13,0,0,0,2,.24,8,8,0,0,0,7.75-6.06L104.25,160h31.5l-7.51,30.06a8,8,0,0,0,5.82,9.7A8.13,8.13,0,0,0,136,200a8,8,0,0,0,7.75-6.06L152.25,160H192a8,8,0,0,0,0-16H156.25l8-32H200A8,8,0,0,0,208,104Z"/>',
  "hourglass-medium": '<path d="M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM184,180.36V216H72V180l48-36v24a8,8,0,0,0,16,0V144.08Zm0-104.72L178.23,80H77.33L72,76V40H184Z"/>',
  info: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z"/>',
  kanban: '<path d="M160,56v96a8,8,0,0,1-8,8H112a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h40A8,8,0,0,1,160,56Zm64-8H184a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4h48a4,4,0,0,0,4-4V56A8,8,0,0,0,224,48Zm4,80H180a4,4,0,0,0-4,4v44a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V132A4,4,0,0,0,228,128ZM80,48H40a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4H84a4,4,0,0,0,4-4V56A8,8,0,0,0,80,48Zm4,80H36a4,4,0,0,0-4,4v76a16,16,0,0,0,16,16H72a16,16,0,0,0,16-16V132A4,4,0,0,0,84,128Z"/>',
  key: '<path d="M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM180,92a16,16,0,1,1,16-16A16,16,0,0,1,180,92Z"/>',
  "link-simple": '<path d="M87.5,151.52l64-64a12,12,0,0,1,17,17l-64,64a12,12,0,0,1-17-17Zm131-114a60.08,60.08,0,0,0-84.87,0L103.51,67.61a12,12,0,0,0,17,17l30.07-30.06a36,36,0,0,1,50.93,50.92L171.4,135.52a12,12,0,1,0,17,17l30.08-30.06A60.09,60.09,0,0,0,218.45,37.55ZM135.52,171.4l-30.07,30.08a36,36,0,0,1-50.92-50.93l30.06-30.07a12,12,0,0,0-17-17L37.55,133.58a60,60,0,0,0,84.88,84.87l30.06-30.07a12,12,0,0,0-17-17Z"/>',
  "list-checks": '<path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM117.66,149.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L80,164.69l26.34-26.35a8,8,0,0,1,11.32,11.32Zm0-64-32,32a8,8,0,0,1-11.32,0l-16-16A8,8,0,0,1,69.66,90.34L80,100.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM192,168H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm0-64H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Z"/>',
  "magnifying-glass": '<path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"/>',
  "minus-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm40,112H88a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z"/>',
  minus: '<path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z"/>',
  monitor: '<path d="M232,64V176a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V64A24,24,0,0,1,48,40H208A24,24,0,0,1,232,64ZM160,216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Z"/>',
  newspaper: '<path d="M216,48H56A16,16,0,0,0,40,64V184a8,8,0,0,1-16,0V88A8,8,0,0,0,8,88v96.11A24,24,0,0,0,32,208H208a24,24,0,0,0,24-24V64A16,16,0,0,0,216,48ZM176,152H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z"/>',
  "note-pencil": '<path d="M224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Zm5.66-58.34-96,96A8,8,0,0,1,128,168H96a8,8,0,0,1-8-8V128a8,8,0,0,1,2.34-5.66l96-96a8,8,0,0,1,11.32,0l32,32A8,8,0,0,1,229.66,69.66Zm-17-5.66L192,43.31,179.31,56,200,76.69Z"/>',
  paperclip: '<path d="M212.48,136.49l-82.06,82a60,60,0,0,1-84.85-84.88l98.16-97.89a40,40,0,0,1,56.56,56.59l-.17.16-95.8,92.22a12,12,0,1,1-16.64-17.3l95.71-92.12a16,16,0,0,0-22.7-22.56L62.53,150.57a36,36,0,0,0,50.93,50.91l82.06-82a12,12,0,0,1,17,17Z"/>',
  plus: '<path d="M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"/>',
  "process-tree": '<path d="M36 28h72a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H80v28h56v-8a12 12 0 0 1 12-12h72a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-72a12 12 0 0 1-12-12v-8H80v64h56v-8a12 12 0 0 1 12-12h72a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-72a12 12 0 0 1-12-12v-8H72a8 8 0 0 1-8-8V92H36a12 12 0 0 1-12-12V40a12 12 0 0 1 12-12Z"/>',
  prohibit: '<path d="M200,128a71.69,71.69,0,0,1-15.78,44.91L83.09,71.78A71.95,71.95,0,0,1,200,128ZM56,128a71.95,71.95,0,0,0,116.91,56.22L71.78,83.09A71.69,71.69,0,0,0,56,128Zm180,0A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-20,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
  pulse: '<path d="M244,128a12,12,0,0,1-12,12H207.42l-36.69,73.37A12,12,0,0,1,160,220h-.6a12,12,0,0,1-10.61-7.72L95,71.15,66.92,133A12,12,0,0,1,56,140H24a12,12,0,0,1,0-24H48.27L85.08,35a12,12,0,0,1,22.13.7l54.28,142.46,27.78-55.56A12,12,0,0,1,200,116h32A12,12,0,0,1,244,128Z"/>',
  question: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,168a12,12,0,1,1,12-12A12,12,0,0,1,128,192Zm8-48.72V144a8,8,0,0,1-16,0v-8a8,8,0,0,1,8-8c13.23,0,24-9,24-20s-10.77-20-24-20-24,9-24,20v4a8,8,0,0,1-16,0v-4c0-19.85,17.94-36,40-36s40,16.15,40,36C168,125.38,154.24,139.93,136,143.28Z"/>',
  robot: '<path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48ZM172,96a12,12,0,1,1-12,12A12,12,0,0,1,172,96ZM96,184H80a16,16,0,0,1,0-32H96ZM84,120a12,12,0,1,1,12-12A12,12,0,0,1,84,120Zm60,64H112V152h32Zm32,0H160V152h16a16,16,0,0,1,0,32Z"/>',
  "share-network": '<path d="M212,200a36,36,0,1,1-69.85-12.25l-53-34.05a36,36,0,1,1,0-51.4l53-34a36.09,36.09,0,1,1,8.67,13.45l-53,34.05a36,36,0,0,1,0,24.5l53,34.05A36,36,0,0,1,212,200Z"/>',
  "shield-check": '<path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-34.32,69.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/>',
  "sidebar-simple": '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H88V56H216V200Z"/>',
  table: '<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM40,112H80v32H40Zm56,0H216v32H96ZM40,160H80v32H40Zm176,32H96V160H216v32Z"/>',
  target: '<path d="M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32L167.6,99.71h0l-37.71,37.71-23.95,23.95a40,40,0,0,0,62-35.67,8,8,0,1,1,16-.9,56,56,0,0,1-95.5,42.79h0a56,56,0,0,1,73.13-84.43L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z"/>',
  terminal: '<path fill-rule="evenodd" d="M40 40h176a16 16 0 0 1 16 16v144a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Zm36.3 50.3a9 9 0 0 1 12.7-.9l36 32a9 9 0 0 1 0 13.2l-36 32a9 9 0 0 1-12-13.2L105.5 128 77 103a9 9 0 0 1-.7-12.7ZM136 151h40a9 9 0 0 1 0 18h-40a9 9 0 0 1 0-18Z"/>',
  timeline: '<path d="M64 24a8 8 0 0 1 8 8v17a32 32 0 0 1 0 62v34a32 32 0 0 1 0 62v17a8 8 0 0 1-16 0v-17a32 32 0 0 1 0-62v-34a32 32 0 0 1 0-62V32a8 8 0 0 1 8-8Zm56 44h104a12 12 0 0 1 0 24H120a12 12 0 0 1 0-24Zm0 96h72a12 12 0 0 1 0 24h-72a12 12 0 0 1 0-24Z"/>',
  trash: '<path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM112,168a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm0-120H96V40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8Z"/>',
  tray: '<path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V168H76.69L96,187.32A15.89,15.89,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z"/>',
  "user-circle": '<path d="M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z"/>',
  user: '<path d="M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z"/>',
  "warning-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z"/>',
  warning: '<path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/>',
  "x-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm37.66,130.34a8,8,0,0,1-11.32,11.32L128,139.31l-26.34,26.35a8,8,0,0,1-11.32-11.32L116.69,128,90.34,101.66a8,8,0,0,1,11.32-11.32L128,116.69l26.34-26.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>',
  x: '<path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/>'
};

// src/ui/html.ts
var Html = class {
  text;
  constructor(text5) {
    this.text = text5;
  }
};
var MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
var esc2 = (v) => str(v).replace(/[&<>"']/g, (c) => MAP[c]);
var str3 = (v) => v instanceof Html ? v.text : Array.isArray(v) ? v.map(str3).join("") : v == null || typeof v === "boolean" ? "" : esc2(v);
var html = (s, ...v) => new Html(s.reduce((out2, part2, i) => out2 + part2 + (i < v.length ? str3(v[i]) : ""), ""));
var raw = (text5) => new Html(text5);
var tf = (v) => v ? "true" : "false";
var fill = (el, h) => {
  el.innerHTML = h.text;
};
var icon = (n, c = "") => html`<svg class="i ${c}" viewBox="0 0 256 256" aria-hidden="true">${raw(icons_default[n] ?? "")}</svg>`;
var btn = (label, act2, o = {}) => html`<button type="button" class="btn ${o.c}" data-do="${act2}" data-k="${o.k ?? act2 + (o.a ?? "")}"${o.a != null ? html` data-a="${o.a}"` : ""}${o.off ? raw(" disabled") : ""} ${o.x}>${o.i ? icon(o.i) : ""}${label}</button>`;
var md = (t, open2) => raw(esc2(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, f, l) => {
  const name2 = l || f.replace(/^\d\d-\d\d-\d{4}-/, "").replace(/-/g, " "), path = open2?.(f);
  return path ? `<button type="button" class="lk" data-do="hunt" data-a="${esc2(path)}">${name2}</button>` : `<i>${name2}</i>`;
}));

// src/handover/table.ts
var copyRows = (r) => r.map((x) => ({ h: x.h, b: x.b }));
var sameName = (a, b) => a.h.trim().toLowerCase() === b.h.trim().toLowerCase();
var TOKENS = ["number", "title", "summary", "severity", "next steps", "intel"];
var LABEL = /^([A-Z][\w ()/&'.-]{0,44}:)(?!\/\/)/;
var PART = /\[([^\]\n]+)\]\(([^)\s]*)\)|https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]…]|\*\*([^*\n]+)\*\*|\{(?:number|title|summary|severity|next steps|intel)\}/g;
function inline(t, forTeams = false) {
  let out2 = "", p = 0;
  for (const m2 of t.matchAll(PART)) {
    out2 += esc2(t.slice(p, m2.index));
    p = m2.index + m2[0].length;
    const [all, name2, url, bold] = m2, to = name2 != null ? url : all;
    if (name2 != null && url && !cleanUrl(url)) {
      out2 += esc2(all);
      continue;
    }
    out2 += all[0] === "{" ? forTeams ? esc2(all) : `<span class="tok">${esc2(all)}</span>` : bold ? `<b>${esc2(bold)}</b>` : to ? `<a href="${esc2(to)}">${esc2(name2 ?? all)}</a>` : forTeams ? esc2(name2) : `<a class="nolink" title="This link has no web address yet">${esc2(name2)}</a>`;
  }
  return raw(out2 + esc2(t.slice(p)));
}
function lineHtml(l, forTeams = false) {
  const m2 = l.match(LABEL);
  if (!m2) return inline(l, forTeams);
  const rest = inline(l.slice(m2[1].length), forTeams);
  return html`<b>${m2[1]}</b>${rest.text ? rest : forTeams ? "" : " "}`;
}
var cellHtml = (b, hot) => raw(b.split("\n").map((l, k) => `<div${hot?.(k) ? ' class="hot"' : ""}>${lineHtml(l).text || "<br>"}</div>`).join(""));
function cleanUrl(u) {
  try {
    const p = new URL(u);
    if (/(^|\.)safelinks\.protection\.outlook\.com$/i.test(p.hostname)) return cleanUrl(p.searchParams.get("url") || "");
    return /^(https?|mailto):$/.test(p.protocol) ? u.trim().replace(/[()\s]/g, (c) => "%" + c.charCodeAt(0).toString(16)) : "";
  } catch {
    return "";
  }
}
var BLOCK = /^(DIV|P|LI|TR|H[1-6]|UL|OL|TABLE|BLOCKQUOTE|PRE|SECTION|ARTICLE)$/;
function textOf(root, own3 = false) {
  const out2 = [""];
  let fresh6 = true;
  const nl = () => {
    out2.push("");
    fresh6 = true;
  }, put3 = (s) => {
    if (s) {
      out2[out2.length - 1] += s;
      fresh6 = false;
    }
  };
  (function walk2(n) {
    let k = n.nodeName === "OL" ? n.start || 1 : 0;
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType === 3) {
        const d = c.data;
        if (own3 || !fresh6 || /[^ \t\r\n]/.test(d)) put3(own3 ? d.replace(/\n/g, " ") : d.replace(/[ \t\r\n]+/g, " "));
        continue;
      }
      if (c.nodeType !== 1 || /^(STYLE|SCRIPT|HEAD|META|TITLE|TEMPLATE)$/.test(c.nodeName)) continue;
      const e = c;
      if (e.nodeName === "BR") {
        nl();
        continue;
      }
      const words5 = (e.textContent ?? "").replace(/[\s\u00a0]+/g, " ").trim();
      if (!own3 && (e.nodeName === "PRE" || /^pre/.test(e.style.whiteSpace)) && !e.querySelector("br,div,p,a")) {
        if (!fresh6) nl();
        (e.textContent ?? "").replace(/\n+$/, "").split("\n").forEach((l, i) => {
          if (i) nl();
          put3(l);
        });
        nl();
        continue;
      }
      if (e.nodeName === "A" && words5 && (own3 || e.hasAttribute("href"))) {
        const u = cleanUrl(e.getAttribute("href") || ""), web = /^https?:\/\/\S+$/i.test(words5);
        put3(web && own3 && !words5.includes("\u2026") ? words5 : web && u ? u : `[${words5.replace(/[[\]]/g, "")}](${u})`);
        continue;
      }
      if (/^(B|STRONG)$/.test(e.nodeName) && words5 && e.style.fontWeight !== "normal" && !e.querySelector("a,br,div,p")) {
        const t = (e.textContent ?? "").replace(/\u00a0/g, " ");
        put3(!out2[out2.length - 1].trim() && LABEL.test(words5) && words5.indexOf(":") === words5.length - 1 ? t : t.replace(/^(\s*)(.*?)(\s*)$/s, "$1**$2**$3"));
        continue;
      }
      if (/^T[DH]$/.test(e.nodeName)) {
        const x = textOf(e).replace(/\s*\n\s*/g, " ");
        if (x) put3((fresh6 ? "" : " | ") + x);
        continue;
      }
      const b = BLOCK.test(e.nodeName);
      if (b && !fresh6) nl();
      if (e.nodeName === "LI") {
        put3(n.nodeName === "OL" ? `${k++}. ` : "- ");
        fresh6 = true;
      }
      walk2(e);
      if (b && !fresh6) nl();
    }
  })(root);
  const L2 = out2.map((s) => {
    s = s.replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u200b\u200c\ufeff]/g, "").trimEnd().replace(/^\*\*([^*]+?):?\*\*:?(?=\s|$)/, (a, x) => LABEL.test(x + ":") && /:/.test(a) ? x + ":" : a);
    return own3 ? s : s.trimStart();
  });
  while (L2.length > 1 && !L2[L2.length - 1]) L2.pop();
  if (!own3) while (L2.length > 1 && !L2[0]) L2.shift();
  return L2.join("\n").replace(/[\u2028\u2029]/g, "\n");
}
function tableRows(source) {
  const t = [...new DOMParser().parseFromString(source, "text/html").querySelectorAll("table")].sort((a, b) => b.rows.length - a.rows.length)[0];
  if (!t || t.rows.length < 2) return null;
  const R = [...t.rows].filter((r) => r.cells.length).map((r) => ({ h: textOf(r.cells[0]).replace(/\*\*/g, "").replace(/\s+/g, " ").trim(), b: [...r.cells].slice(1).map((c) => textOf(c)).filter(Boolean).join("\n") })).filter((r) => r.h || r.b);
  return R.length > 1 && R.some((r) => r.b) ? R : null;
}
var flat = (b) => b.replace(/\[([^\]\n]+)\]\(([^)\s]*)\)/g, (_, n, u) => u ? `${n} (${u})` : n).replace(/\*\*([^*\n]+)\*\*/g, "$1");
var asText = (R) => R.map((r) => r.h + (r.b ? "\n" + flat(r.b) : "")).join("\n\n") + "\n";
var asTeamsTable = (R) => `<table border="1" cellspacing="0" cellpadding="8" style="border-collapse:collapse;width:100%"><colgroup><col style="width:15%"><col style="width:85%"></colgroup><tbody>${R.map((r) => `<tr><td valign="top" width="15%"><b>${esc2(r.h)}</b></td><td valign="top">${r.b ? r.b.split("\n").map((l) => lineHtml(l, true).text).join("<br>") : "&nbsp;"}</td></tr>`).join("")}</tbody></table>`;
var linksIn = (b) => [...b.matchAll(PART)].filter((m2) => m2[1] != null ? !m2[2] || !!cleanUrl(m2[2]) : /^http/i.test(m2[0])).map((m2) => ({ at: m2.index, len: m2[0].length, name: m2[1] ?? m2[0], url: m2[1] != null ? m2[2] : m2[0], bare: m2[1] == null }));
function withLink(b, k, v) {
  const l = linksIn(b)[k];
  if (!l) return b;
  return b.slice(0, l.at) + (v ? v.url === v.name ? v.url : `[${v.name.replace(/[[\]]/g, "")}](${v.url})` : l.name) + b.slice(l.at + l.len);
}
function mergeRows(base, mine, theirs) {
  const keys = (R) => {
    const n = /* @__PURE__ */ new Map();
    return R.map((r) => {
      const c = n.get(r.h) ?? 0;
      n.set(r.h, c + 1);
      return `${r.h}
${c}`;
    });
  };
  const of = (R) => {
    const k = keys(R);
    return new Map(R.map((r, i) => [k[i], r.b]));
  }, B = of(base), T = of(theirs), M2 = keys(mine), K2 = keys(theirs);
  const out2 = [];
  mine.forEach((r, i) => {
    const k = M2[i], b = B.get(k), t = T.get(k);
    if (t !== void 0) out2.push({ k, r: { h: r.h, b: merge(b ?? "", r.b, t) } });
    else if (b === void 0 || r.b !== b) out2.push({ k, r });
  });
  theirs.forEach((r, i) => {
    const k = K2[i];
    if (M2.includes(k) || B.get(k) === r.b) return;
    let at2 = 0;
    for (let j = i - 1; j >= 0; j--) {
      const x = out2.findIndex((o) => o.k === K2[j]);
      if (x >= 0) {
        at2 = x + 1;
        break;
      }
    }
    out2.splice(at2, 0, { k, r: { ...r } });
  });
  return out2.map((o) => o.r);
}
function template(fmt) {
  for (const r of fmt) {
    const L2 = r.b.split("\n"), i = L2.findIndex((l) => /\{(number|title|summary)\}/.test(l));
    if (i < 0) continue;
    let a = i, b = i;
    while (L2[a - 1]?.trim()) a--;
    while (L2[b + 1]?.trim()) b++;
    return { r, L: L2, a, b };
  }
  return null;
}
var caseLines = (fmt) => {
  const k = template(fmt);
  return k ? k.L.slice(k.a, k.b + 1) : ["Case Number: {number}", "Summary: {summary}"];
};
var fillCase = (fmt, v) => caseLines(fmt).map((l) => l.replace(/\{([a-z ]+)\}/g, (a, k) => v[k] ?? a).trimEnd());
function startsCase(fmt, l) {
  const k = (caseLines(fmt)[0].match(LABEL) || [""])[0].toLowerCase();
  return !!k && (l || "").toLowerCase().startsWith(k);
}
function addCaseLines(R, fmt, block3) {
  const starts2 = (l) => startsCase(fmt, l);
  let r = R.find((x) => x.b.split("\n").some(starts2)) || R.find((x) => /case/i.test(x.h) && !/count|other/i.test(x.h));
  if (!r) R.push(r = { h: "Case Details", b: "" });
  const L2 = r.b ? r.b.split("\n") : [], i = L2.findIndex(starts2);
  let at2 = -1;
  if (i >= 0) for (let k = at2 = i; k < L2.length; k++) {
    if (L2[k].trim()) at2 = k;
    else if (!starts2(L2[k + 1]) && L2[k + 1]?.trim()) break;
  }
  const from = at2 < 0 ? 0 : at2 + 2;
  L2.splice(at2 + 1, 0, ...at2 < 0 ? [] : [""], ...block3, ...L2[at2 + 1]?.trim() ? [""] : []);
  r.b = L2.join("\n");
  return { row: R.indexOf(r), from, to: from + block3.length - 1 };
}
function addIntelLine(R, line4) {
  let r = R.find((x) => /^(ti|intel|threat)\b/i.test(x.h));
  if (!r) R.push(r = { h: "TI Checks", b: "" });
  const L2 = r.b.trim() ? r.b.trimEnd().split("\n") : [];
  L2.push(line4);
  r.b = L2.join("\n");
  return { row: R.indexOf(r), from: L2.length - 1, to: L2.length - 1 };
}
function linesOf(R, fmt, id) {
  const byHead = caseLines(fmt)[0].includes("{number}") && /\d/.test(id);
  for (const r of R) {
    const L2 = r.b.split("\n"), i = L2.findIndex((l) => l.includes(id) && (!byHead || startsCase(fmt, l) || l.trim().startsWith(id)));
    if (i < 0) continue;
    let a = i, b = i;
    while (a > 0 && L2[a - 1].trim() && !startsCase(fmt, L2[a])) a--;
    while (L2[b + 1]?.trim() && !startsCase(fmt, L2[b + 1])) b++;
    return { row: R.indexOf(r), from: a, to: b, L: L2 };
  }
  return null;
}
function removeCase(R, fmt, id) {
  const k = linesOf(R, fmt, id);
  if (!k) return;
  const { L: L2, from: a, to: b } = k, after7 = L2[b + 1] === "";
  L2.splice(a - (!after7 && L2[a - 1] === "" ? 1 : 0), b - a + 1 + (after7 || L2[a - 1] === "" ? 1 : 0));
  R[k.row].b = L2.join("\n");
}
function blankFrom(fmt) {
  const k = template(fmt);
  return fmt.map((r) => {
    const L2 = r.b.split("\n");
    if (k && r === k.r) L2.splice(k.a, k.b - k.a + 1);
    return { h: r.h, b: L2.join("\n").replace(/\{intel\}/g, "").replace(/\n{3,}/g, "\n\n").trim() };
  });
}
function formatFrom(R, fmt) {
  const k = template(fmt), F = R.map((r) => ({ h: r.h, b: fmt.find((o) => sameName(o, r))?.b || "" }));
  if (k && !F.some((r) => sameName(r, k.r))) {
    const i = R.findIndex((r) => r.b.split("\n").some((l) => startsCase(fmt, l)));
    if (F[i < 0 ? 0 : i]) F[i < 0 ? 0 : i].b = k.r.b;
  }
  return F;
}
var looksLikeHandover = (R, known3, fmt) => R.filter((r) => known3.some((o) => sameName(o, r))).length > 1 || R.some((r) => r.b.split("\n").some((l) => startsCase(fmt, l)));
var defaultFormat = () => [
  { h: "Incident Status", b: "" },
  { h: "Case Severity Wise Count from GM", b: "Critical - 0\nHigh - 0\nMedium - 0\nLow - 0" },
  { h: "Case Details", b: "Case Number: {number}\nSummary: {summary}\nSeverity: {severity}\nEmail Ref:\nContainment: No\nNotable Incident: No\nSupport Needed: No\nNext Steps: {next steps}\n\nDatabricks:\nWIZ issues check:\nDRP Cases:" },
  { h: "Other Cases", b: "" },
  { h: "Other Requests", b: "" },
  { h: "TI Checks", b: "{intel}" }
];

// src/handover/note.ts
var out = (t) => t.replace(/[\r\u2028\u2029]/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\\/g, "&#92;").replace(/\|/g, "\\|");
var back = (t) => t.replace(/&nbsp;/g, " ").replace(/\\\|/g, "|").replace(/&#92;/g, "\\").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
var cell = (b) => b.split("\n").map((l) => {
  const m2 = l.match(LABEL);
  return m2 ? `**${out(m2[1])}**${out(l.slice(m2[1].length))}` : out(l).replace(/^\s+/, (s) => "&nbsp;".repeat(s.length));
}).join("<br>");
var line2 = (l) => {
  const m2 = l.match(/^\*\*([^*]+:)\*\*/);
  return back(m2 && LABEL.test(back(m2[1])) ? m2[1] + l.slice(m2[0].length) : l).trimEnd();
};
var table = (R) => {
  const rows2 = R.map((r) => `| ${r.h.trim() ? `**${out(r.h.trim())}**` : " "} | ${cell(r.b) || " "} |`);
  return [rows2[0] ?? "|  |  |", "| --- | --- |", ...rows2.slice(1)].join("\n");
};
function find2(text5) {
  const from = text5.search(/(?<![^\n])[ \t]*\|[^\n]*\|[ \t]*(?![^\n])/);
  if (from < 0) return null;
  return { from, to: from + (text5.slice(from).match(/^(?:[ \t]*\|[^\n]*\|[ \t]*(?:\n|$))+/)?.[0] ?? "").replace(/\n$/, "").length };
}
var toNote = (R, created) => `---
soc-handover: true
created: ${created}
---

${table(R)}
`;
function intoNote(note, R) {
  const text5 = note.replace(/\r\n/g, "\n"), at2 = find2(text5);
  return at2 ? text5.slice(0, at2.from) + table(R) + text5.slice(at2.to) : `${text5.trimEnd()}

${table(R)}
`;
}
function fromNote(note) {
  const text5 = note.replace(/\r/g, ""), at2 = find2(text5), R = [];
  if (!at2) return R;
  for (const l of text5.slice(at2.from, at2.to).split("\n")) {
    const c = l.trim().slice(1, -1).split(/(?<!\\)\|/).map((x) => x.trim());
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    R.push({ h: back(c[0].replace(/^\*\*(.*)\*\*$/, "$1")).trim(), b: c.slice(1).join(" | ").split(/<br\s*\/?>/i).map(line2).join("\n") });
  }
  return R;
}

// src/handover/store.ts
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var HandoverStore = class {
  rows = [];
  path = "";
  /** The rows as the note last had them, to tell what was changed there by someone else. */
  base = [];
  saved = true;
  ready = false;
  timer = 0;
  writing = Promise.resolve();
  app;
  cfg;
  changed;
  failed;
  constructor(app, cfg, changed, failed) {
    this.app = app;
    this.cfg = cfg;
    this.changed = changed;
    this.failed = failed;
  }
  start(plugin) {
    const { vault, metadataCache: mc } = this.app;
    plugin.registerEvent(vault.on("modify", (f) => {
      if (f.path === this.path && this.saved) {
        const at2 = f.path;
        void this.read(at2).then((r) => {
          if (r && at2 === this.path && this.saved && !same(r, this.base)) {
            this.base = r;
            this.rows = copyRows(r);
            this.changed();
          }
        }).catch(this.failed);
      }
    }));
    plugin.registerEvent(vault.on("rename", (f, old) => {
      if (old === this.path) {
        this.path = f.path;
        this.changed();
      }
    }));
    plugin.registerEvent(vault.on("delete", (f) => {
      if (f.path === this.path) {
        this.path = "";
        void this.load().catch(this.failed);
      }
    }));
    let once = false;
    plugin.registerEvent(mc.on("resolved", () => {
      if (!once) {
        once = true;
        if (!this.path) void this.load().catch(this.failed);
      }
    }));
    plugin.register(() => void this.flush());
  }
  /** Handover notes, newest first. */
  list() {
    const dir = this.cfg().handovers + "/";
    return this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(dir)).map((f) => ({ f, fm: this.app.metadataCache.getFileCache(f)?.frontmatter })).filter((x) => x.fm?.["soc-handover"] === true).map(({ f, fm }) => ({ path: f.path, name: f.basename, at: ms(fm?.created) || f.stat.ctime })).sort((a, b) => b.at - a.at);
  }
  async read(path = this.path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof import_obsidian3.TFile)) return null;
    const R = fromNote(await this.app.vault.read(f));
    return R.length ? R : null;
  }
  /** Reads the open handover again, or opens the newest one. Without one, the table starts from the format and gets a note at the first change. */
  async load() {
    const at2 = this.path, kept3 = () => this.ready && (!this.saved || this.path !== at2);
    let bad = "";
    if (kept3()) return;
    for (const n of this.list().sort((a, b) => Number(b.path === at2) - Number(a.path === at2))) {
      const R = await this.read(n.path).catch((e) => {
        bad ||= `${n.name} could not be read, so it is not open. ${reason(e)}`;
        return null;
      });
      if (kept3()) return;
      if (R) {
        this.path = n.path;
        this.rows = R;
        this.base = copyRows(R);
        this.saved = this.ready = true;
        this.changed();
        if (bad) this.failed(new Error(bad));
        return;
      }
    }
    this.path = "";
    this.rows = blankFrom(this.cfg().format);
    this.base = [];
    this.saved = this.ready = true;
    this.changed();
    if (bad) this.failed(new Error(bad));
  }
  /** Saves the open handover before another one takes its place. The second try is for a key that was pressed during the first. */
  async done() {
    await this.flush();
    if (!this.saved) await this.flush();
    if (!this.saved) throw new Error("The handover that is open could not be saved, so it stays open.");
  }
  async open(path) {
    const R = await this.read(path);
    if (!R) throw new Error("There is no handover table in that note.");
    await this.done();
    this.path = path;
    this.rows = R;
    this.base = copyRows(R);
    this.changed();
  }
  /** Call after every change to rows. The note is written shortly after the last one. */
  touch() {
    this.saved = false;
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.flush(), 600);
  }
  /** The job of saving what was changed a moment ago, for when Obsidian quits. */
  unsaved() {
    return this.saved ? null : () => this.flush();
  }
  flush() {
    window.clearTimeout(this.timer);
    this.timer = 0;
    if (this.saved) return this.writing;
    return this.writing = this.writing.then(async () => {
      const R = copyRows(this.rows), f = this.path ? this.app.vault.getAbstractFileByPath(this.path) : null;
      let wrote = R;
      if (f instanceof import_obsidian3.TFile) await this.app.vault.process(f, (t) => {
        const there2 = fromNote(t);
        wrote = there2.length ? mergeRows(this.base, R, there2) : R;
        const next = same(there2, wrote) ? t : intoNote(t, wrote);
        this.base = fromNote(next);
        return next;
      });
      else this.path = (await this.make(R)).path;
      const theirs = !same(wrote, R);
      if (theirs) this.rows = mergeRows(R, this.rows, wrote);
      if (same(wrote, this.rows)) this.saved = true;
      if (this.saved || theirs) this.changed();
    }).catch(this.failed);
  }
  async make(R) {
    const now3 = iso(Date.now()), dir = (0, import_obsidian3.normalizePath)(this.cfg().handovers), name2 = `Handover ${now3.slice(0, 10)}`, { vault } = this.app;
    if (!(vault.getAbstractFileByPath(dir) instanceof import_obsidian3.TFolder)) await vault.createFolder(dir);
    let path = `${dir}/${name2}.md`;
    for (let i = 2; vault.getAbstractFileByPath(path); i++) path = `${dir}/${name2} (${i}).md`;
    const text5 = toNote(R, now3);
    this.base = fromNote(text5);
    return vault.create(path, text5);
  }
  /** Starts a new handover in a new note. Undo opens the earlier one again and puts only the new note in the trash, unless it was typed in since. */
  async fresh(R) {
    await this.done();
    const was = this.path, before2 = copyRows(this.rows), f = await this.make(R);
    this.path = f.path;
    this.rows = copyRows(R);
    this.saved = true;
    this.changed();
    const made = JSON.stringify(this.rows);
    return async () => {
      if (this.path !== f.path || JSON.stringify(this.rows) !== made) throw new Error("Not undone, because the new handover was changed after it was started. Open the earlier one from New handover.");
      window.clearTimeout(this.timer);
      this.timer = 0;
      this.saved = true;
      this.path = was;
      this.rows = before2;
      this.base = (was ? await this.read(was) : null) ?? copyRows(before2);
      await this.app.fileManager.trashFile(f);
      this.changed();
    };
  }
};

// src/intel/store.ts
var import_obsidian4 = require("obsidian");

// src/intel/tracker.ts
var COLS = ["Date", "Severity", "Status", "Source", "Threat Type", "Hunt Type", "Incident Link", "Description", "Action Taken", "IOCs", "CVE", "Reference (Article/Link)", "Hunt Note"];
var colKey = (label) => label.toLowerCase().replace(/[(/].*$/, "").trim();
var isHead = (r) => {
  const k = r.map((c) => colKey(c.replace(/\*\*/g, "")));
  return k.includes("date") && k.includes("severity");
};
var other = (L2, n) => !L2[n - 1]?.trim().startsWith("|") && /^\s*\|[\s|:-]*-[\s|:-]*$/.test(L2[n + 1] ?? "");
function readTracker(text5) {
  let cols2 = null, head2 = null;
  const out2 = [], L2 = text5.replace(/\r/g, "").split("\n");
  L2.forEach((l, n) => {
    const r = grid(l)[0];
    if (!r) return;
    if (isHead(r)) {
      head2 = r.map((c) => c.replace(/\*\*/g, "").trim());
      cols2 ??= head2;
      return;
    }
    if (other(L2, n)) head2 = null;
    if (head2) out2.push(Object.fromEntries(head2.map((c, i) => [colKey(c), r[i] ?? ""])));
  });
  return cols2 && { cols: cols2, rows: out2 };
}
var STRUCK = /^~~([\s\S]*)~~$/;
var noteIn = (t) => (t.replace(/~~/g, "").match(/\[\[([^\]|#]+)/)?.[1] ?? "").replace(/^.*\//, "").replace(/\.md$/, "").trim();
var own = (h) => ({ date: h.date, severity: h.sev, status: h.status, source: h.src, description: h.sum[0] ?? "", iocs: h.ioc.map((i) => `[${(i[1] ?? "").replace(/`/g, "").trim()}]`).join(" "), reference: h.url });
function lines2(t, hunts) {
  const by2 = new Map(hunts.map((h) => [h.file, h])), seen3 = /* @__PURE__ */ new Map(), out2 = [];
  const add2 = (v, hunt) => {
    const n = seen3.get(hunt) ?? 0, full = Object.values(v).filter(Boolean), off = full.length > 0 && full.every((c) => STRUCK.test(c));
    seen3.set(hunt, n + 1);
    if (off) v = Object.fromEntries(Object.entries(v).map(([k, c]) => [k, c.replace(STRUCK, "$1")]));
    out2.push({ id: `${hunt?.path ?? ""}#${n}`, hunt, date: dateOf("", v.date ?? "") || hunt?.date || "", off, v });
  };
  for (const v of t?.rows ?? []) add2(v, by2.get(noteIn(v["hunt note"] ?? "")) ?? null);
  for (const h of hunts) if (!seen3.has(h)) add2(h.row ?? own(h), h);
  return out2;
}
var STATES = ["Open", "In Progress", "Closed"];
var stateOf = (t) => {
  const v = t.replace(/[~*]/g, "").trim();
  return /^(closed|done)/i.test(v) ? "Closed" : /progress/i.test(v) ? "In Progress" : "Open";
};
function rows(text5, status, mine) {
  let head2 = null, wide = [];
  return text5.split("\n").map((l, n, L2) => {
    if (!l.trim().startsWith("|")) return l;
    const raw2 = l.split(/(?<!\\)\|/), c = raw2.slice(1, -1).map((x) => x.replace(/\\\|/g, "|").trim());
    if (isHead(c)) {
      wide = raw2.slice(1, -1).map((x) => x.length);
      head2 = c.map((x) => colKey(x.replace(/\*\*/g, "")));
      return l;
    }
    if (other(L2, n)) head2 = null;
    const at2 = head2?.indexOf("status") ?? -1;
    if (!head2 || at2 < 0 || at2 >= c.length || c.every((x) => !x || /^:?-+:?$/.test(x)) || !mine(Object.fromEntries(head2.map((k, i) => [k, c[i] ?? ""])))) return l;
    const was = raw2[at2 + 1], rest = c.map((_, i) => i).filter((i) => i !== at2), lined = rest.filter((i) => raw2[i + 1].length === wide[i]).length > rest.length / 2, v = STRUCK.test(was.trim()) ? `~~${status}~~` : status, end = was.endsWith("\r") ? "\r" : "";
    raw2[at2 + 1] = ` ${v} `.padEnd(lined ? wide[at2] : 0) + end;
    return raw2.join("|");
  }).join("\n");
}
var setInTracker = (text5, file, status) => rows(text5, status, (r) => noteIn(r["hunt note"] ?? "") === file);
function setInNote(text5, status) {
  const L2 = text5.split("\n"), top2 = L2[0].trim() === "---" ? L2.findIndex((l, i) => i > 0 && l.trim() === "---") + 1 : 0;
  let fence2 = false, at2 = -1, after7 = -1;
  for (let i = top2; i < L2.length && !/^## /.test(L2[i]); i++) {
    if (L2[i].startsWith("```")) fence2 = !fence2;
    if (fence2) continue;
    if (/^\*\*Status:\*\*/.test(L2[i])) {
      at2 = i;
      break;
    }
    if (/^\*\*(Severity|Date|Analyst|Shift):\*\*/.test(L2[i]) || after7 < 0 && /^# /.test(L2[i])) after7 = i;
  }
  if (at2 >= 0) L2[at2] = L2[at2].replace(/^(\*\*Status:\*\*[ \t]*)[^\r]*/, (_, a) => `${/\s$/.test(a) ? a : `${a} `}${status}`);
  else if (after7 >= 0) L2.splice(after7 + 1, 0, .../^# /.test(L2[after7]) ? ["", `**Status:** ${status}`] : [`**Status:** ${status}`]);
  else L2.splice(top2, 0, `**Status:** ${status}`, "");
  const t = L2.join("\n"), from = t.search(/^## .*tracker row.*$/im);
  if (from < 0) return t;
  const to = t.indexOf("\n## ", from) + 1 || t.length;
  let first = true;
  return t.slice(0, from) + rows(t.slice(from, to), status, () => {
    const f = first;
    first = false;
    return f;
  }) + t.slice(to);
}
var items = (t) => {
  const L2 = [], rest = t.replace(/\[((?:[^[\]]|\[[^[\]]*\])+)\]/g, (_, v) => {
    L2.push(v.trim());
    return ",";
  });
  return [...L2, ...rest.split(/[,;]/).map((x) => x.trim())].filter(Boolean);
};

// src/intel/parse.ts
var clean2 = (t) => t.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1").trim();
function grid(body2) {
  const rows2 = [];
  for (const l of body2.split("\n")) {
    if (!l.trim().startsWith("|")) continue;
    const cells = l.trim().split(/(?<!\\)\|/).slice(1, -1).map((c) => c.replace(/\\\|/g, "|").trim());
    if (cells.length && cells.every((c) => !c || /^:?-+:?$/.test(c))) continue;
    rows2.push(cells);
  }
  return rows2;
}
var table2 = (body2) => grid(body2).slice(1).map((r) => r.map(clean2));
var MONTHS2 = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function dateOf(name2, field3) {
  const d = name2.match(/^(\d{2})-(\d{2})-(\d{4})/) ?? field3.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (d) return `${d[3]}-${d[2]}-${d[1]}`;
  const i = field3.match(/^(\d{4}-\d{2}-\d{2})/);
  if (i) return i[1];
  const w = field3.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})/), m2 = w ? MONTHS2.indexOf(w[2].toLowerCase()) : -1;
  return w && m2 >= 0 ? `${w[3]}-${String(m2 + 1).padStart(2, "0")}-${w[1].padStart(2, "0")}` : "";
}
function iocRows(body2) {
  const out2 = [];
  let head2 = null;
  for (const l of body2.split("\n")) {
    if (!l.trim().startsWith("|")) {
      head2 = null;
      continue;
    }
    const r = grid(l)[0];
    if (!r) continue;
    if (!head2) {
      head2 = r.map((c) => c.replace(/\*\*/g, "").trim().toLowerCase());
      continue;
    }
    const v = head2.indexOf("value"), ty = head2.indexOf("type"), cx = head2.indexOf("context");
    if (v >= 0) out2.push([r[ty] ?? "", r[v] ?? "", r[cx < 0 ? v + 1 : cx] ?? ""].map(clean2));
  }
  return out2;
}
function parseHunt(path, source) {
  const t = source.replace(/\r/g, ""), file = path.replace(/^.*\//, "").replace(/\.md$/, ""), fm = t.match(/^---\n([\s\S]*?)\n---\n/), body2 = fm ? t.slice(fm[0].length) : t;
  const field3 = (k) => body2.match(new RegExp(`^\\*\\*${k}:\\*\\*[ \\t]*(.+)$`, "m"))?.[1].trim() ?? fm?.[1].match(new RegExp(`^${k.toLowerCase()}:[ \\t]*(.+)$`, "m"))?.[1].trim().replace(/^"|"$/g, "") ?? "";
  const secs2 = [];
  let fence2 = false;
  for (const l of body2.split("\n")) {
    if (l.startsWith("```")) fence2 = !fence2;
    const m2 = fence2 ? null : l.match(/^## (.+)$/);
    if (m2) secs2.push([m2[1].trim(), []]);
    else if (secs2.length && (fence2 || l.trim() !== "---")) secs2[secs2.length - 1][1].push(l);
  }
  const sec = (w) => secs2.find(([k]) => k.toLowerCase().includes(w))?.[1].join("\n").trim() ?? "";
  const src = field3("Source"), sev = field3("Severity").toLowerCase(), rel = sec("relevance"), q = [];
  let label = "", code = null;
  for (const l of sec("hunting queries").split("\n")) {
    if (l.startsWith("```")) {
      if (!code) code = [];
      else {
        q.push([clean2(label) || "Query", code.join("\n")]);
        code = null;
      }
    } else if (code) code.push(l);
    else if (/^#{3,5} /.test(l)) label = l.replace(/^#+\s*/, "");
  }
  const ioc = iocRows(sec("iocs")), named2 = file.match(/^\d{2}-\d{2}-\d{4}-(.+)$/), h1 = body2.match(/^# (.+)$/m);
  return {
    path,
    file,
    date: dateOf(file, field3("Date")),
    title: h1 ? clean2(h1[1]) : (named2?.[1] ?? file).replace(/-/g, " "),
    sev: ["Critical", "High", "Medium", "Low"].find((s) => sev.startsWith(s.toLowerCase())) ?? "",
    status: field3("Status").split(" (")[0] || "Open",
    src: clean2(src.split(/https?:\/\/|;/)[0]).replace(/^[ ,(]+|[ ,(]+$/g, "") || "Source not given",
    url: src.match(/https?:\/\/[^\s,;)]+/)?.[0] ?? "",
    sum: sec("executive summary").split(/\n\s*\n/).map(clean2).filter(Boolean),
    key: [...sec("key details").matchAll(/^- \*\*(.+?):\*\*[ \t]*(.+)$/gm)].map((m2) => [clean2(m2[1]), clean2(m2[2])]),
    ioc: ioc.filter((i) => !/^none/i.test(i[1])),
    none: ioc.filter((i) => /^none/i.test(i[1])),
    att: table2(sec("mitre")).filter((r) => r.length >= 3).map((r) => r.slice(0, 3)),
    rel: table2(rel),
    imp: clean2(rel.match(/\*\*Impact Assessment:\*\*[ \t]*(.+)/)?.[1] ?? ""),
    q,
    done: [...sec("actions taken").matchAll(/^- (.+)$/gm)].map((m2) => clean2(m2[1])),
    row: readTracker(sec("tracker row"))?.rows[0] ?? null
  };
}
var undone = (t) => /\bnot (yet )?(been )?(run|checked|done|verified|searched)\b|^no .*\bdone\b|to do\b|pending/i.test(t);

// src/intel/store.ts
var HuntStore = class {
  hunts = /* @__PURE__ */ new Map();
  sorted = null;
  track = null;
  table = null;
  ready = false;
  app;
  cfg;
  changed;
  save;
  constructor(app, cfg, changed, save) {
    this.app = app;
    this.cfg = cfg;
    this.changed = changed;
    this.save = save;
  }
  start(plugin) {
    const { vault } = this.app, one2 = (f) => {
      if (f instanceof import_obsidian4.TFile && this.holds(f.path)) void this.read(f).then(this.changed);
    };
    plugin.registerEvent(vault.on("modify", one2));
    plugin.registerEvent(vault.on("create", one2));
    plugin.registerEvent(vault.on("delete", (f) => {
      if (this.forget(f.path)) this.changed();
    }));
    plugin.registerEvent(vault.on("rename", (f, old) => {
      if (this.forget(old)) this.changed();
      one2(f);
    }));
  }
  holds(path) {
    return path.endsWith(".md") && (path === this.cfg().tracker || path.startsWith(this.cfg().hunts + "/"));
  }
  forget(path) {
    const was = path === this.cfg().tracker ? !!this.track : this.hunts.delete(path);
    if (path === this.cfg().tracker) this.track = null;
    this.sorted = this.table = null;
    return was;
  }
  async read(f) {
    try {
      const t = await this.app.vault.cachedRead(f);
      if (f.path === this.cfg().tracker) this.track = readTracker(t);
      else this.hunts.set(f.path, parseHunt(f.path, t));
      this.sorted = this.table = null;
    } catch {
    }
  }
  /** What was read before stays until it is read again, so a screen that is drawn meanwhile does not see half of the hunts. */
  async load() {
    const { vault } = this.app, { tracker } = this.cfg(), there2 = (p) => this.holds(p) && !!vault.getAbstractFileByPath(p);
    await Promise.all(vault.getMarkdownFiles().filter((f) => this.holds(f.path)).map((f) => this.read(f)));
    for (const p of [...this.hunts.keys()]) if (p === tracker || !there2(p)) this.hunts.delete(p);
    if (!there2(tracker)) this.track = null;
    this.sorted = this.table = null;
    this.ready = true;
    this.changed();
  }
  /** Newest first. */
  all() {
    return this.sorted ??= [...this.hunts.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  }
  /** The tracker as a table, plus the hunts that are not in it. */
  lines() {
    return this.table ??= lines2(this.track, this.all());
  }
  cols() {
    return this.track?.cols ?? COLS;
  }
  /** A status is changed in the tracker first, so that one counts. A row that is struck through only counts when there is no other. */
  status(h) {
    const L2 = this.lines();
    return (L2.find((l) => l.hunt === h && !l.off) ?? L2.find((l) => l.hunt === h))?.v.status || h.status;
  }
  state(h) {
    return stateOf(this.status(h));
  }
  /** Writes the status where the workflow keeps it: the row in the tracker, and the hunt note. Gives the way back. */
  async setStatus(h, to) {
    const { vault } = this.app, old = this.state(h), back2 = [], all = async () => {
      for (const f of back2.splice(0)) await f();
      this.changed();
    };
    const put3 = async (path, edit2) => {
      const f = vault.getAbstractFileByPath(path);
      if (!(f instanceof import_obsidian4.TFile)) return;
      let was = "", now3 = "";
      await vault.process(f, (t) => {
        was = t;
        return now3 = edit2(t, to);
      });
      await this.read(f);
      if (was !== now3) back2.push(async () => {
        await vault.process(f, (t) => t === now3 ? was : edit2(t, old));
        await this.read(f);
      });
    };
    try {
      await put3(this.cfg().tracker, (t, s) => setInTracker(t, h.file, s));
      await put3(h.path, setInNote);
      if (this.state(this.hunts.get(h.path) ?? h) !== to) throw new Error("The row of this hunt in the tracker could not be changed.");
    } catch (e) {
      await all();
      throw e;
    }
    this.changed();
    return all;
  }
  get(path) {
    return this.hunts.get(path);
  }
  byName(file) {
    const n = file.replace(/^.*\//, "").replace(/\.md$/, "");
    return this.all().find((h) => h.file === n)?.path ?? null;
  }
  isRead(h) {
    const s = this.cfg();
    return h.date < s.huntsSince || s.huntsRead.includes(h.path);
  }
  unread() {
    return this.all().filter((h) => !this.isRead(h)).length;
  }
  markRead(h) {
    if (this.isRead(h)) return;
    const s = this.cfg();
    s.huntsRead = [...s.huntsRead.filter((p) => this.app.vault.getAbstractFileByPath(p)), h.path];
    this.save();
  }
};

// src/lookup/run.ts
var import_obsidian5 = require("obsidian");

// src/lookup/score.ts
var SOURCES = {
  VirusTotal: { can: (k) => k !== "Email address", what: "IPs, domains, URLs and hashes", points: 40, secret: "soc-desk-virustotal", site: "virustotal.com" },
  AbuseIPDB: { can: (k) => k.startsWith("IP"), what: "IPs only", points: 25, secret: "soc-desk-abuseipdb", site: "abuseipdb.com" },
  "abuse.ch": { can: (k) => k !== "Email address", what: "IPs, domains, URLs and hashes", points: 20, secret: "soc-desk-abusech", site: "abuse.ch" },
  IPQualityScore: { can: (k) => !isHash(k), what: "IPs, domains, URLs and email addresses", points: 15, secret: "soc-desk-ipqualityscore", site: "ipqualityscore.com" },
  "urlscan.io": { can: (k) => k === "Domain" || k === "URL", what: "Earlier public scans of domains and URLs", points: 0, secret: "soc-desk-urlscan", site: "urlscan.io" }
};
var NAMES = Object.keys(SOURCES);
function score(e, points, hasKey) {
  const none = { rows: [], fail: [], skip: [], got: 0, of: 0 };
  if (e.state === "own") return { ...none, cls: "idle", icon: "shield-check", label: "Not sent" };
  if (e.state === "odd") return { ...none, cls: "idle", icon: "question", label: "Not recognised" };
  if (e.state === "ready") return { ...none, cls: "idle", icon: "circle-dashed", label: "Not checked yet" };
  if (e.state === "checking") return { ...none, cls: "idle", icon: "", label: "Checking" };
  const rows2 = [], fail = [], skip = [];
  for (const n2 of NAMES) {
    const x = e.r[n2], max = points[n2] ?? SOURCES[n2].points;
    if (!SOURCES[n2].can(e.t)) skip.push([n2, `does not check ${isHash(e.t) ? "hashes" : e.t === "Domain" ? "domains" : e.t === "URL" ? "URLs" : "this type"}`]);
    else if (!x) skip.push([n2, hasKey(n2) ? "not asked" : "no key added"]);
    else if ("fail" in x) fail.push([n2, x.fail]);
    else if (x.share == null) skip.push([n2, x.head.charAt(0).toLowerCase() + x.head.slice(1)]);
    else if (!max && !x.worry) skip.push([n2, "set to 0 points"]);
    else rows2.push({ n: n2, max, share: x.share, pts: Math.round(x.share * max), a: x });
  }
  rows2.sort((a, b) => b.pts - a.pts);
  const got = rows2.reduce((a, x) => a + x.pts, 0), of = rows2.reduce((a, x) => a + x.max, 0), n = Math.max(of ? Math.round(got / of * 100) : 0, rows2.some((x) => x.a.worry) ? 20 : 0), o = { rows: rows2, fail, skip, got, of };
  return n >= 60 ? { ...o, cls: "late", icon: "warning-circle", label: "Likely malicious", n } : n >= 20 ? { ...o, cls: "risk", icon: "warning", label: "Suspicious", n } : fail.length || !of || rows2.every((x) => x.a.part) ? { ...o, cls: "idle", icon: "question", label: "Not enough to say" } : { ...o, cls: "ok", icon: "check-circle", label: "No threat found", n };
}
var rank2 = (e, s) => s.n ?? (e.state === "done" ? 19.5 : e.state === "checking" ? -1 : -3);

// src/settings.ts
var defaults = () => ({
  ready: false,
  me: "",
  team: [],
  cases: "01_INCIDENT_RESPONSE",
  newCases: "01_INCIDENT_RESPONSE/Active Cases/Tasks",
  handovers: "01_INCIDENT_RESPONSE/Handovers",
  hunts: "01_INCIDENT_RESPONSE/Threat Hunts/Daily Hunts",
  emails: "05_RESOURCES/Emails",
  tracker: "01_INCIDENT_RESPONSE/Threat Hunts/Daily Hunts Tracker.md",
  tasks: "02_TASKS_GOALS",
  statuses: [{ id: "todo", label: "To Do", done: false }, { id: "in-progress", label: "In Progress", done: false }, { id: "done", label: "Done", done: true }],
  sla: { Critical: [10, 480], High: [15, 1440], Medium: [30, 2880], Low: [60, 4320] },
  own: [],
  brands: [],
  points: Object.fromEntries(NAMES.map((n) => [n, SOURCES[n].points])),
  format: defaultFormat(),
  ...customDefaults(),
  board: "",
  tabs: [],
  columnsHidden: {},
  shelf: [],
  huntsSince: iso(Date.now()).slice(0, 10),
  huntsRead: [],
  intelView: "Reader",
  intelHide: [],
  mails: {}
});
var PLACES = ["tasks", "cases", "newCases", "handovers", "hunts", "tracker", "emails"];
function followRename(s, old, now3) {
  let moved2 = false;
  for (const k of PLACES) if (s[k] === old || s[k].startsWith(`${old}/`)) {
    s[k] = now3 + s[k].slice(old.length);
    moved2 = true;
  }
  return moved2;
}
var openFirst = (L2) => {
  const i = L2.findIndex((s) => !s.done);
  return i > 0 ? [L2[i], ...L2.filter((_, k) => k !== i)] : L2;
};
function merge2(saved) {
  const out2 = defaults();
  if (!saved || typeof saved !== "object") return out2;
  for (const [k, v] of Object.entries(saved)) {
    const was = out2[k];
    if (was !== void 0 && typeof v === typeof was && v !== null && Array.isArray(v) === Array.isArray(was)) out2[k] = v;
  }
  out2.statuses = out2.statuses.filter((s) => typeof s?.id === "string" && typeof s?.label === "string");
  if (!out2.statuses.some((s) => s.done) || !out2.statuses.some((s) => !s.done)) out2.statuses = defaults().statuses;
  out2.statuses = openFirst(out2.statuses);
  const D = defaults(), texts = (L2) => L2.filter((x) => typeof x === "string"), only = (o, ok) => Object.fromEntries(Object.entries(o).filter(([, v]) => ok(v)));
  for (const k of ["team", "own", "brands", "shelf", "huntsRead", "intelHide", "tabs"]) out2[k] = texts(out2[k]);
  out2.columnsHidden = Object.fromEntries(Object.entries(only(out2.columnsHidden, Array.isArray)).map(([k, v]) => [k, texts(v)]));
  out2.sla = { ...D.sla, ...only(out2.sla, (v) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n) && n > 0)) };
  out2.points = { ...D.points, ...only(out2.points, Number.isFinite) };
  out2.mails = only(out2.mails, (v) => !!v && typeof v === "object");
  out2.format = out2.format.filter((r) => typeof r?.h === "string" && typeof r?.b === "string");
  if (!out2.format.length) out2.format = D.format;
  clean(out2);
  return out2;
}
var RESPONDER = "casefile";
async function responder(app) {
  try {
    return JSON.parse(await app.vault.adapter.read(`${app.vault.configDir}/plugins/${RESPONDER}/data.json`));
  } catch {
    return null;
  }
}
var names = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string" && !!x.trim()) : [];
async function readResponder(app, s) {
  const d = await responder(app);
  if (!d) return false;
  const st2 = Array.isArray(d.statuses) ? d.statuses.filter((x) => typeof x?.id === "string" && typeof x?.label === "string").map((x) => ({ id: x.id, label: x.label, done: x.complete === true })) : [];
  if (st2.length > 1 && st2.some((x) => x.done) && st2.some((x) => !x.done)) s.statuses = openFirst(st2);
  if (names(d.globalTeamMembers).length) s.team = names(d.globalTeamMembers);
  if (typeof d.currentUser === "string" && d.currentUser) s.me = d.currentUser;
  for (const [id, label] of SEVERITIES) {
    const p = d.slaPolicies?.[id];
    if (p && Number(p.responseMins) > 0 && Number(p.resolutionMins) > 0) s.sla[label] = [Number(p.responseMins), Number(p.resolutionMins)];
  }
  s.own = [.../* @__PURE__ */ new Set([...s.own, ...names(d.ownedAssets)])];
  s.brands = [.../* @__PURE__ */ new Set([...s.brands, ...names(d.phishBrands)])];
  return true;
}
var OLD = { VirusTotal: "virusTotalApiKey", AbuseIPDB: "abuseIpdbApiKey", "abuse.ch": "abuseChApiKey" };
var keyOf2 = (app, n) => app.secretStorage.getSecret(SOURCES[n].secret)?.trim() ?? "";
var setKey = (app, n, v) => app.secretStorage.setSecret(SOURCES[n].secret, v.trim());
async function keysInResponder(app) {
  const d = await responder(app);
  return d ? NAMES.filter((n) => OLD[n] && typeof d[OLD[n]] === "string" && d[OLD[n]].trim() && !keyOf2(app, n)) : [];
}
async function copyKeys(app) {
  const d = await responder(app), list4 = await keysInResponder(app);
  for (const n of list4) setKey(app, n, d[OLD[n]]);
  return list4;
}

// src/lookup/sources.ts
var obj = (v) => v && typeof v === "object" ? v : {};
var num = (v) => Number(v) || 0;
var txt = (v) => typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
var list2 = (v) => Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : [];
var date3 = (v) => {
  const t = typeof v === "number" ? v * 1e3 : ms(str(v).replace(/ UTC$/, "Z").replace(" ", "T")) || ms(v);
  return t ? day(iso(t)) : "";
};
var country = (c) => {
  const k = txt(c).toUpperCase();
  try {
    return /^[A-Z]{2}$/.test(k) ? new Intl.DisplayNames(["en"], { type: "region" }).of(k) ?? k : txt(c);
  } catch {
    return k;
  }
};
var size = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : `${n} bytes`;
var facts = (...f) => f.filter((x) => x[1]);
var top = (words5) => {
  const n = /* @__PURE__ */ new Map();
  for (const w of words5) if (w) n.set(w, (n.get(w) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
};
var NO_RECORD = { share: null, head: "No record of it", more: [] };
var refusal = (status) => status === 401 || status === 403 ? "It did not accept the key." : status === 429 ? "Its request limit is used up for now." : status >= 500 ? `It had a problem of its own (error ${status}).` : `It could not handle the request (error ${status}).`;
var vtId = (url) => btoa(String.fromCharCode(...new TextEncoder().encode(url))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function readVirusTotal(b, k, v) {
  const a = obj(obj(b.data).attributes), s = a.last_analysis_stats, bad = num(s?.malicious), odd = num(s?.suspicious), of = bad + odd + num(s?.harmless) + num(s?.undetected), hits = bad + odd;
  const link = `https://www.virustotal.com/gui/${isHash(k) ? "file" : k === "URL" ? "url" : k === "Domain" ? "domain" : "ip-address"}/${encodeURIComponent(k === "URL" ? txt(obj(b.data).id) || vtId(v) : v)}`;
  const label = txt(obj(a.popular_threat_classification).suggested_threat_label) || top(Object.values(a.last_analysis_results ?? {}).filter((x) => /malicious|suspicious/.test(txt(obj(x).category))).map((x) => txt(obj(x).result).toLowerCase()).filter((x) => x && x !== "malicious"));
  const dns = (t) => list2(a.last_dns_records).filter((r) => r.type === t).map((r) => defang(txt(r.value))).slice(0, 3).join(", ");
  const f = isHash(k) ? facts(["File name", txt(a.meaningful_name)], ["File type", txt(a.type_description)], ["Size", num(a.size) ? size(num(a.size)) : ""], ["First seen", date3(a.first_submission_date)]) : k === "Domain" ? facts(["Registered", date3(a.creation_date)], ["Registrar", txt(a.registrar)], ["Points to", dns("A")], ["Mail server", dns("MX")], ["Category", [...new Set(Object.values(a.categories ?? {}).map(txt))].slice(0, 3).join(", ")]) : k === "URL" ? facts(["Page title", txt(a.title)], ["Ends at", txt(a.last_final_url) && txt(a.last_final_url) !== v ? defang(txt(a.last_final_url)) : ""], ["First seen", date3(a.first_submission_date)]) : facts(["Network", txt(a.as_owner)], ["Range", txt(a.network)], ["Country", country(a.country)]);
  if (!of) return { share: null, head: "No scan result yet", more: [], facts: f, link };
  const checked = date3(a.last_analysis_date);
  return {
    share: Math.min(1, hits / 10),
    worry: hits >= 2,
    head: `${hits} of ${of} vendors flag it`,
    link,
    facts: f,
    more: [hits ? `${many(bad, "says", "say")} malicious, ${many(odd, "says", "say")} suspicious` : "No vendor calls it malicious or suspicious", hits && label ? `Most common label: ${label}` : "", checked ? `Last checked there ${checked}` : ""].filter(Boolean)
  };
}
var ABUSE = { 1: "DNS tampering", 2: "DNS tampering", 3: "fraud orders", 4: "DDoS attacks", 5: "FTP password guessing", 6: "DDoS attacks", 7: "phishing", 8: "phone fraud", 9: "open proxy use", 10: "web spam", 11: "email spam", 12: "web spam", 13: "VPN use", 14: "port scans", 15: "hacking attempts", 16: "SQL injection", 17: "spoofing", 18: "password guessing", 19: "bad web bots", 20: "being a hacked host", 21: "web app attacks", 22: "SSH attacks", 23: "attacks on smart devices" };
function readAbuseIpdb(b, _k, v) {
  const d = obj(b.data), n = num(d.abuseConfidenceScore), reports = num(d.totalReports), count2 = /* @__PURE__ */ new Map();
  for (const r of list2(d.reports)) for (const w of new Set((Array.isArray(r.categories) ? r.categories : []).map((c) => ABUSE[Number(c)]).filter(Boolean))) count2.set(w, (count2.get(w) ?? 0) + 1);
  const mostly = [...count2].sort((x, y) => y[1] - x[1]).slice(0, 2).map((x) => x[0]);
  return {
    share: n / 100,
    worry: n >= 25,
    head: reports ? `${n}% confidence of abuse` : "No reports in the last 90 days",
    link: `https://www.abuseipdb.com/check/${encodeURIComponent(v)}`,
    more: [reports ? `${many(reports, "report")} from ${many(num(d.numDistinctUsers), "person", "people")} in the last 90 days` : "", mostly.length ? `Mostly ${mostly.join(" and ")}` : "", d.isWhitelisted === true ? "On its list of known good addresses" : "", d.isTor === true ? "A Tor exit node" : ""].filter(Boolean),
    facts: facts(["Network", txt(d.isp)], ["Country", txt(d.countryName) || country(d.countryCode)], ["Use", txt(d.usageType)], ["Reverse DNS", txt(Array.isArray(d.hostnames) ? d.hostnames[0] : "")], ["Domain", txt(d.domain)], ["Last reported", date3(d.lastReportedAt)])
  };
}
var NOT_LISTED = /^(no_results?|hash_not_found)$/;
function readAbuseCh(on, b, v) {
  const q = txt(b?.query_status ?? b?.query_staus);
  if (NOT_LISTED.test(q)) return null;
  if (/auth/i.test(q)) return "It did not accept the key.";
  if (q !== "ok") return /^\w{1,40}$/.test(q) ? `${on} answered "${q}".` : `${on} sent something unreadable.`;
  if (on === "URLhaus") {
    if (txt(b.url_status) || txt(b.threat)) return { on, share: 1, more: [`Known bad link${txt(b.threat) ? `: ${txt(b.threat).replace(/_/g, " ")}` : ""}`, txt(b.url_status) ? `Status there: ${txt(b.url_status)}` : "", date3(b.date_added) ? `Listed since ${date3(b.date_added)}` : ""].filter(Boolean), link: txt(b.urlhaus_reference) };
    const n = num(b.url_count), up2 = list2(b.urls).filter((u) => u.url_status === "online").length;
    return n ? { on, share: 0.6, more: [`${many(n, "bad link")} known on this host${up2 ? `, ${up2} still online` : ""}`, "A shared hosting site can be listed because of one bad page"], link: txt(b.urlhaus_reference) } : null;
  }
  const L2 = list2(b.data).filter((x2) => on !== "ThreatFox" || !txt(x2.ioc) || isHash(typeOf(v)) || new RegExp(`(^|[^\\w.-])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\w.-])`, "i").test(txt(x2.ioc))), x = L2[0];
  if (!x) return null;
  if (on === "MalwareBazaar") return { on, share: 1, more: [`Malware sample${txt(x.signature) ? `: ${txt(x.signature)}` : ""}`, date3(x.first_seen) ? `First seen ${date3(x.first_seen)}` : ""].filter(Boolean), facts: facts(["File name", txt(x.file_name)], ["File type", txt(x.file_type)], ["Size", num(x.file_size) ? size(num(x.file_size)) : ""]), link: txt(x.sha256_hash) ? `https://bazaar.abuse.ch/sample/${txt(x.sha256_hash)}/` : "" };
  return { on, share: 1, more: [`${txt(x.threat_type_desc) || "Known threat"}${txt(x.malware_printable) && !/unknown/i.test(txt(x.malware_printable)) ? `: ${txt(x.malware_printable)}` : ""}`, date3(x.first_seen) ? `First seen ${date3(x.first_seen)}` : ""].filter(Boolean), link: /^\d+$/.test(txt(x.id)) ? `https://threatfox.abuse.ch/ioc/${txt(x.id)}/` : "" };
}
function joinAbuseCh(r, asked) {
  const hits = r.filter((x) => !!x && typeof x === "object").sort((a, b) => b.share - a.share), bad = r.find((x) => typeof x === "string");
  if (hits.length) return { share: hits[0].share, worry: true, head: `Listed on ${hits.map((h) => h.on).join(" and ")}`, more: hits.flatMap((h) => h.more), facts: hits.flatMap((h) => h.facts ?? []), link: hits.map((h) => h.link).find(Boolean) };
  return bad ? { fail: bad } : { share: null, head: `Not listed on ${asked.join(" or ")}`, more: [] };
}
function readIpqs(b, k) {
  if (b?.success === false) {
    const m2 = txt(b.message);
    return { fail: /key|unauthor/i.test(m2) ? "It did not accept the key." : /credit|quota|limit|exceed/i.test(m2) ? "Its request limit is used up for now." : m2 || "It gave no reason." };
  }
  const url = k === "Domain" || k === "URL", n = num(url ? b.risk_score : b.fraud_score), yes = (key8, words5) => b[key8] === true ? words5 : "";
  if (b[url ? "risk_score" : "fraud_score"] == null) return { fail: "It sent something unreadable." };
  const more4 = k === "Email address" ? [yes("disposable", "A throwaway address"), b.valid === false ? "The address does not look real" : "", yes("recent_abuse", "Recent abuse seen"), yes("leaked", "Seen in a data leak")] : url ? [yes("phishing", "Phishing suspected"), yes("malware", "Malware suspected"), yes("spamming", "Used for spam"), yes("parking", "A parked domain"), txt(obj(b.domain_age).human) ? `Registered ${txt(obj(b.domain_age).human)}` : ""] : [b.tor === true ? "Tor detected" : b.vpn === true && b.proxy === true ? "Proxy and VPN detected" : b.vpn === true ? "VPN detected" : b.proxy === true ? "Proxy detected" : "No proxy or VPN detected", yes("recent_abuse", "Recent abuse seen"), yes("bot_status", "Acts like a bot")];
  return {
    share: Math.min(1, n / 100),
    worry: n >= 75,
    head: `${url ? "Risk" : "Fraud"} score ${n} of 100`,
    more: more4.filter(Boolean),
    facts: k === "Email address" ? facts(["First seen", txt(obj(b.first_seen).human)], ["Domain registered", txt(obj(b.domain_age).human)]) : url ? facts(["Registered", date3(obj(b.domain_age).iso)], ["Category", txt(b.category)]) : facts(["Network", txt(b.ISP)], ["Country", country(b.country_code)], ["Use", txt(b.connection_type)], ["Reverse DNS", txt(b.host)])
  };
}
function readUrlscan(b) {
  const L2 = list2(b?.results), x = L2[0], n = num(b?.total) || L2.length;
  if (!x) return { share: null, head: "No earlier public scans", more: [] };
  return { share: null, head: `${many(n, "earlier public scan")}, used for facts only`, more: [], link: txt(x._id) ? `https://urlscan.io/result/${encodeURIComponent(txt(x._id))}/` : "", facts: facts(["Page title", txt(obj(x.page).title)], ["Server", txt(obj(x.page).server)], ["Hosted in", country(obj(x.page).country)], ["Last public scan", date3(obj(x.task).time)]) };
}
var line3 = Promise.resolve();
var last = 0;
var queue = /* @__PURE__ */ new Set();
async function turn(tell, gone) {
  const me = {}, wait = Math.max(0, last + VT_PACE_MS - Date.now()) + queue.size * VT_PACE_MS;
  queue.add(me);
  if (wait > 400) tell(`Waiting about ${dur(wait, true)}, because VirusTotal allows 4 checks a minute`);
  const mine = line3.then(async () => {
    const left3 = last + VT_PACE_MS - Date.now();
    if (left3 > 0 && !gone()) await new Promise((r) => window.setTimeout(r, left3));
    queue.delete(me);
    if (gone()) return false;
    last = Date.now();
    return true;
  });
  line3 = mine;
  const ok = await mine;
  tell("");
  return ok;
}
var form = (o) => new URLSearchParams(o).toString();
var UNREADABLE = { fail: "It sent something that could not be read." };
async function ask(n, kind3, value2, key8, own3, send2, tell, gone) {
  const r = await answer(n, kind3, value2, key8, own3, send2, tell, gone);
  if (kind3 !== "URL" || n === "urlscan.io" || "fail" in r || r.share == null || !(n === "IPQualityScore" || carriesOwn(value2, own3))) return r;
  return { ...r, part: true, more: [...r.more, `Only the site ${defang(hostOf2(value2))} was checked, not the whole link`] };
}
async function answer(n, kind3, value2, key8, own3, send2, tell = () => void 0, gone = () => false) {
  let k = kind3, v = value2;
  const host = hostOf2(value2);
  if (k === "URL" && (n === "IPQualityScore" || carriesOwn(value2, own3))) {
    v = host;
    k = typeOf(host);
    if (!k) return { fail: "The host in this link could not be read." };
  }
  const get = async (r, read3, none = n === "VirusTotal" ? 404 : 0) => {
    const x = await send2(r);
    return x.status === 200 ? x.body && typeof x.body === "object" ? read3(x.body) : UNREADABLE : x.status === none ? NO_RECORD : { fail: refusal(x.status) };
  };
  try {
    if (n === "VirusTotal") {
      if (!await turn(tell, gone)) return { fail: "It was not asked." };
      const part2 = isHash(k) ? "files" : k === "URL" ? "urls" : k === "Domain" ? "domains" : "ip_addresses";
      return await get({ url: `https://www.virustotal.com/api/v3/${part2}/${encodeURIComponent(k === "URL" ? vtId(v) : v)}`, headers: { "x-apikey": key8 } }, (b) => b.data ? readVirusTotal(b, k, v) : UNREADABLE);
    }
    if (n === "AbuseIPDB") return await get({ url: `https://api.abuseipdb.com/api/v2/check?${form({ ipAddress: v, maxAgeInDays: "90", verbose: "" })}`, headers: { Key: key8, Accept: "application/json" } }, (b) => b.data?.abuseConfidenceScore != null ? readAbuseIpdb(b, k, v) : UNREADABLE);
    if (n === "IPQualityScore") {
      if (k.startsWith("IP")) return await get({ url: `https://ipqualityscore.com/api/json/ip/${encodeURIComponent(key8)}/${encodeURIComponent(v)}?strictness=0&allow_public_access_points=true` }, (b) => readIpqs(b, k));
      if (k === "Email address") return await get({ url: `https://ipqualityscore.com/api/json/email/${encodeURIComponent(key8)}/${encodeURIComponent(v)}?fast=true` }, (b) => readIpqs(b, k));
      return await get({ url: `https://ipqualityscore.com/api/json/url/${encodeURIComponent(key8)}/${encodeURIComponent(v)}` }, (b) => readIpqs(b, k));
    }
    if (n === "urlscan.io") return await get({ url: `https://urlscan.io/api/v1/search/?${form({ q: `page.domain:"${host}"`, size: "10" })}`, headers: { "API-Key": key8 } }, (b) => Array.isArray(b.results) ? readUrlscan(b) : UNREADABLE);
    const fox = (o) => ({ url: "https://threatfox-api.abuse.ch/api/v1/", method: "POST", contentType: "application/json", headers: { "Auth-Key": key8 }, body: JSON.stringify(o) });
    const haus = (part2, o) => ({ url: `https://urlhaus-api.abuse.ch/v1/${part2}/`, method: "POST", contentType: "application/x-www-form-urlencoded", headers: { "Auth-Key": key8 }, body: form(o) });
    const jobs = isHash(k) ? [["MalwareBazaar", { url: "https://mb-api.abuse.ch/api/v1/", method: "POST", contentType: "application/x-www-form-urlencoded", headers: { "Auth-Key": key8 }, body: form({ query: "get_info", hash: v }) }], ...k === "SHA-1 hash" ? [] : [["ThreatFox", fox({ query: "search_hash", hash: v })]]] : [["ThreatFox", fox({ query: "search_ioc", search_term: v, exact_match: true })], ...k === "IPv6 address" ? [] : [["URLhaus", k === "URL" ? haus("url", { url: v }) : haus("host", { host: v })]]];
    return joinAbuseCh(await Promise.all(jobs.map(async ([on, r]) => {
      try {
        const x = await send2(r);
        return x.status === 200 || x.status === 404 && NOT_LISTED.test(txt(obj(x.body).query_status)) ? readAbuseCh(on, x.body ?? {}, v) : `${on}: ${refusal(x.status).replace(/^It /, "it ")}`;
      } catch {
        return `${on} could not be reached.`;
      }
    })), [...new Set(jobs.map((j) => j[0]))]);
  } catch (e) {
    return { fail: e instanceof Error && e.message === "timeout" ? "It took longer than 20 seconds." : "It could not be reached." };
  }
}

// src/vendor/responder/soc/md5.ts
var S = Uint8Array.from([
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21
]);
var K = new Int32Array(64);
for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
var G = new Uint8Array(64);
for (let i = 0; i < 64; i++) G[i] = i < 16 ? i : i < 32 ? (5 * i + 1) % 16 : i < 48 ? (3 * i + 5) % 16 : 7 * i % 16;
var st = new Int32Array(4);
var m = new Int32Array(16);
function block(src, off) {
  for (let i = 0, o = off; i < 16; i++, o += 4) {
    m[i] = src[o] | src[o + 1] << 8 | src[o + 2] << 16 | src[o + 3] << 24;
  }
  let a = st[0];
  let b = st[1];
  let c = st[2];
  let d = st[3];
  for (let i = 0; i < 64; i++) {
    let f;
    if (i < 16) f = b & c | ~b & d;
    else if (i < 32) f = d & b | ~d & c;
    else if (i < 48) f = b ^ c ^ d;
    else f = c ^ (b | ~d);
    const x = a + f + K[i] + m[G[i]] | 0;
    const s = S[i];
    a = d;
    d = c;
    c = b;
    b = b + (x << s | x >>> 32 - s) | 0;
  }
  st[0] = st[0] + a | 0;
  st[1] = st[1] + b | 0;
  st[2] = st[2] + c | 0;
  st[3] = st[3] + d | 0;
}
function md5(bytes2) {
  st[0] = 1732584193;
  st[1] = 4023233417;
  st[2] = 2562383102;
  st[3] = 271733878;
  const n = bytes2.length;
  const whole3 = n - n % 64;
  for (let off = 0; off < whole3; off += 64) block(bytes2, off);
  const rest = n - whole3;
  const tail = new Uint8Array(rest < 56 ? 64 : 128);
  tail.set(bytes2.subarray(whole3));
  tail[rest] = 128;
  const view = new DataView(tail.buffer);
  view.setUint32(tail.length - 8, n * 8 >>> 0, true);
  view.setUint32(tail.length - 4, Math.floor(n / 536870912) >>> 0, true);
  for (let off = 0; off < tail.length; off += 64) block(tail, off);
  const out2 = new DataView(new ArrayBuffer(16));
  for (let i = 0; i < 4; i++) out2.setInt32(i * 4, st[i], true);
  return [...new Uint8Array(out2.buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// src/vendor/responder/soc/ooxml.ts
var SIG_LOCAL = 67324752;
var SIG_CENTRAL = 33639248;
var SIG_EOCD = 101010256;
var SIG_EOCD64 = 101075792;
var SIG_EOCD64_LOCATOR = 117853008;
var EOCD_SCAN = 65557;
var MAX_ENTRIES = 4096;
var MAX_NAME_BYTES = 1024;
var MAX_RELS_PARTS = 64;
var MAX_RELS_BYTES = 1048576;
var MAX_RELS_INPUT = 1048576;
var MAX_RELS_TOTAL = 4194304;
var MAX_TARGETS = 512;
var MEDIA = /\.(png|jpe?g|jfif|gif)$/i;
var RASTER_MAGIC = [
  [255, 216, 255],
  [137, 80, 78, 71],
  [71, 73, 70, 56]
];
var UNDRAWN_PICTURE = /\.(emf|wmf|svg|tiff?|bmp|webp)$/i;
var CONTENT_TYPES = /^\[Content_Types\]\.xml$/i;
var MARKUP = /\.(xml|rels)$/i;
var MAX_MEDIA = 24;
var MAX_MEDIA_BYTES = 8e6;
var MAX_MEDIA_TOTAL = 32e6;
var HEAD_BYTES = 32;
var METHODS = {
  0: "stored",
  1: "shrunk",
  6: "imploded",
  8: "deflate",
  9: "deflate64",
  12: "bzip2",
  14: "lzma",
  93: "zstd",
  95: "xz",
  98: "ppmd",
  99: "aes"
};
function methodWord(method) {
  return METHODS[method] ?? `other-${method}`;
}
function startsWith(bytes2, magic) {
  return bytes2.length >= magic.length && magic.every((byte, i) => bytes2[i] === byte);
}
function findEocd(bytes2, view) {
  const floor = Math.max(0, bytes2.length - EOCD_SCAN);
  for (let at2 = bytes2.length - 22; at2 >= floor; at2--) {
    if (view.getUint32(at2, true) !== SIG_EOCD) continue;
    const commentLength = view.getUint16(at2 + 20, true);
    if (at2 + 22 + commentLength > bytes2.length) continue;
    let cdSize = view.getUint32(at2 + 12, true);
    let cdOffset = view.getUint32(at2 + 16, true);
    const declared = view.getUint16(at2 + 10, true);
    let entryCount = declared;
    if (cdOffset === 4294967295 || cdSize === 4294967295 || declared === 65535) {
      const wide = readZip64(bytes2, view, at2);
      if (!wide) continue;
      cdOffset = wide.cdOffset;
      cdSize = wide.cdSize;
      entryCount = wide.entryCount;
    }
    if (cdOffset + cdSize > bytes2.length) continue;
    return { cdOffset, cdSize, entryCount };
  }
  return null;
}
function readZip64(bytes2, view, eocdAt) {
  const locator = eocdAt - 20;
  if (locator < 0 || view.getUint32(locator, true) !== SIG_EOCD64_LOCATOR) return null;
  const recordAt = Number(view.getBigUint64(locator + 8, true));
  if (!Number.isSafeInteger(recordAt) || recordAt < 0 || recordAt + 56 > bytes2.length) return null;
  if (view.getUint32(recordAt, true) !== SIG_EOCD64) return null;
  const cdSize = Number(view.getBigUint64(recordAt + 40, true));
  const cdOffset = Number(view.getBigUint64(recordAt + 48, true));
  if (!Number.isSafeInteger(cdSize) || !Number.isSafeInteger(cdOffset) || cdOffset < 0 || cdSize < 0) return null;
  const entries = Number(view.getBigUint64(recordAt + 32, true));
  return { cdOffset, cdSize, entryCount: Number.isSafeInteger(entries) ? entries : null };
}
function applyZip64Extra(view, at2, length, entry2) {
  let cursor = at2;
  const end = at2 + length;
  while (cursor + 4 <= end) {
    const id = view.getUint16(cursor, true);
    const size3 = view.getUint16(cursor + 2, true);
    const body2 = cursor + 4;
    if (body2 + size3 > end) return false;
    if (id === 1) {
      let field3 = body2;
      let unrepresentable = false;
      const take2 = () => {
        const value2 = Number(view.getBigUint64(field3, true));
        field3 += 8;
        if (Number.isSafeInteger(value2)) return value2;
        unrepresentable = true;
        return null;
      };
      if (entry2.size === 4294967295 && field3 + 8 <= body2 + size3) entry2.size = take2();
      if (entry2.compressedSize === 4294967295 && field3 + 8 <= body2 + size3) entry2.compressedSize = take2();
      const sizesUnrepresentable = unrepresentable;
      if (entry2.localOffset === 4294967295 && field3 + 8 <= body2 + size3) entry2.localOffset = take2() ?? -1;
      return sizesUnrepresentable;
    }
    cursor = body2 + size3;
  }
  return false;
}
function endsWithRels(bytes2, at2, length) {
  if (length < 5) return false;
  return utf8.decode(bytes2.subarray(at2 + length - 5, at2 + length)).toLowerCase() === ".rels";
}
var utf8 = new TextDecoder("utf-8");
function decodeXml(bytes2) {
  if (bytes2[0] === 255 && bytes2[1] === 254) return new TextDecoder("utf-16le").decode(bytes2.subarray(2));
  if (bytes2[0] === 254 && bytes2[1] === 255) return new TextDecoder("utf-16be").decode(bytes2.subarray(2));
  return utf8.decode(bytes2);
}
function walkCentralDirectory(bytes2, view, end, notes) {
  const records = [];
  let at2 = end.cdOffset;
  let truncatedName = false;
  let unrepresentable = 0;
  let unresolved = 0;
  let firstUnresolved = "";
  let firstUnrepresentable = "";
  while (records.length < MAX_ENTRIES) {
    if (at2 + 46 > bytes2.length || view.getUint32(at2, true) !== SIG_CENTRAL) break;
    const flags = view.getUint16(at2 + 8, true);
    const nameLength = view.getUint16(at2 + 28, true);
    const extraLength = view.getUint16(at2 + 30, true);
    const commentLength = view.getUint16(at2 + 32, true);
    const nameAt2 = at2 + 46;
    if (nameAt2 + nameLength + extraLength + commentLength > bytes2.length) {
      notes.push("A directory entry declared more data than the file contains, so the listing stops there.");
      break;
    }
    const readable = Math.min(nameLength, MAX_NAME_BYTES);
    if (readable < nameLength) truncatedName = true;
    const entry2 = {
      // U+E000 → U+FFFD as in xmlText: a name cannot forge the PDF reader's gap mark.
      name: utf8.decode(bytes2.subarray(nameAt2, nameAt2 + readable)).replaceAll("\uE000", "\uFFFD") + (readable < nameLength ? "\u2026" : ""),
      size: view.getUint32(at2 + 24, true),
      compressedSize: view.getUint32(at2 + 20, true),
      method: methodWord(view.getUint16(at2 + 10, true)),
      encrypted: (flags & 1) === 1,
      methodCode: view.getUint16(at2 + 10, true),
      localOffset: view.getUint32(at2 + 42, true),
      isRels: endsWithRels(bytes2, nameAt2, nameLength),
      streamed: (flags & 8) === 8
    };
    if ((entry2.size === 4294967295 || entry2.compressedSize === 4294967295 || entry2.localOffset === 4294967295) && applyZip64Extra(view, nameAt2 + nameLength, extraLength, entry2)) {
      unrepresentable++;
      if (firstUnrepresentable === "") firstUnrepresentable = entry2.name;
    }
    if (entry2.size === 4294967295 || entry2.compressedSize === 4294967295) {
      if (entry2.size === 4294967295) entry2.size = null;
      if (entry2.compressedSize === 4294967295) entry2.compressedSize = null;
      unresolved++;
      if (firstUnresolved === "") firstUnresolved = entry2.name;
    }
    records.push(entry2);
    at2 = nameAt2 + nameLength + extraLength + commentLength;
  }
  const more4 = records.length === MAX_ENTRIES && at2 + 46 <= bytes2.length && view.getUint32(at2, true) === SIG_CENTRAL;
  if (more4) {
    notes.push(
      `Stopped after ${MAX_ENTRIES} entries: another entry record begins at offset ${at2}, and nothing from there on was read.`
    );
  } else {
    const consumed = at2 - end.cdOffset;
    if (end.entryCount !== null && records.length < end.entryCount) {
      notes.push(
        `The entry listing stopped at record ${records.length + 1} of the ${end.entryCount} this archive declares, so the rest were not read.`
      );
    } else if (end.cdSize > 0 && consumed + 46 <= end.cdSize) {
      notes.push(
        `The central directory declares ${end.cdSize} bytes; the entry listing read ${consumed} of them and stopped, leaving ${end.cdSize - consumed} bytes \u2014 room for at least one more entry record \u2014 unread.`
      );
    }
  }
  if (truncatedName) {
    notes.push(
      `One or more entry names were longer than ${MAX_NAME_BYTES} bytes and are shown cut short, marked with \u2026`
    );
  }
  if (unresolved > 0) {
    notes.push(
      unresolved === 1 ? `${firstUnresolved} carries the ZIP64 size marker but no ZIP64 field to say what the size is, so its size is not recorded.` : `${unresolved} entries, starting with ${firstUnresolved}, carry the ZIP64 size marker but no ZIP64 field to say what the size is, so their sizes are not recorded.`
    );
  }
  if (unrepresentable === 1) {
    notes.push(
      `${firstUnrepresentable} declares a size larger than this reader can represent exactly, so it is not recorded. The entry is real; only its declared size is unknown.`
    );
  } else if (unrepresentable > 1) {
    notes.push(
      `${unrepresentable} entries, starting with ${firstUnrepresentable}, declare sizes larger than this reader can represent exactly, so those sizes are not recorded. The entries are real; only their declared sizes are unknown.`
    );
  }
  const encrypted = records.filter((r) => r.encrypted).length;
  if (encrypted > 0) {
    notes.push(
      `${encrypted} ${encrypted === 1 ? "entry is" : "entries are"} encrypted \u2014 their contents cannot be read from here, only their names and sizes.`
    );
  }
  return records;
}
function locateData(bytes2, view, entry2) {
  const at2 = entry2.localOffset;
  if (at2 < 0 || at2 + 30 > bytes2.length || view.getUint32(at2, true) !== SIG_LOCAL) return null;
  const start3 = at2 + 30 + view.getUint16(at2 + 26, true) + view.getUint16(at2 + 28, true);
  if (start3 >= bytes2.length) return null;
  const available = bytes2.length - start3;
  const declared = entry2.compressedSize;
  if (declared !== null && declared > 0 && declared <= available) return { start: start3, length: declared };
  if (declared === 0 && !entry2.streamed) return { start: start3, length: 0 };
  return entry2.methodCode === 8 ? { start: start3, length: available } : null;
}
var WRITE_CHUNK = 1024;
var ONE_BYTE_TAIL = 8;
async function inflate(data, cap, replay) {
  const input7 = new Uint8Array(data);
  const first = await inflatePass(input7, cap, -1);
  const needed = first.failed && !first.truncated && first.rejectedAt >= 0;
  if (!needed || !replay()) {
    const { bytes: bytes2, truncated, failed, junkAt } = first;
    return { bytes: bytes2, truncated, failed, retried: false, lossy: needed, junkAt };
  }
  const second = await inflatePass(input7, cap, first.rejectedAt);
  const best = second.bytes.length > first.bytes.length ? second : first;
  return {
    bytes: best.bytes,
    truncated: best.truncated,
    failed: best.failed,
    retried: true,
    lossy: false,
    junkAt: second.junkAt
  };
}
async function inflatePass(input7, cap, slow) {
  const stream = new DecompressionStream("deflate-raw");
  const writer = stream.writable.getWriter();
  let rejectedAt = -1;
  let junkAt = -1;
  const tail = slow < 0 ? Math.max(0, input7.length - ONE_BYTE_TAIL) : input7.length;
  const writing = (async () => {
    let at2 = 0;
    let b = -1;
    try {
      for (; at2 < tail; at2 += WRITE_CHUNK) {
        if (at2 !== slow) {
          await writer.write(input7.subarray(at2, Math.min(at2 + WRITE_CHUNK, tail)));
          continue;
        }
        for (b = at2; b < Math.min(input7.length, at2 + WRITE_CHUNK); b++) await writer.write(input7.subarray(b, b + 1));
        break;
      }
      for (b = tail; b < input7.length; b++) await writer.write(input7.subarray(b, b + 1));
      b = -1;
      await writer.close();
    } catch {
      if (at2 < tail) rejectedAt = at2;
      junkAt = b;
    }
  })();
  const reader = stream.readable.getReader();
  const chunks = [];
  let total = 0;
  let truncated = false;
  let failed = false;
  try {
    for (; ; ) {
      const { done: done2, value: value2 } = await reader.read();
      if (done2) break;
      if (!value2) continue;
      if (total + value2.length > cap) {
        chunks.push(value2.subarray(0, cap - total));
        total = cap;
        truncated = true;
        await reader.cancel();
        break;
      }
      chunks.push(value2);
      total += value2.length;
    }
  } catch {
    failed = true;
  }
  if (failed) await writing;
  const out2 = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    out2.set(chunk, cursor);
    cursor += chunk.length;
  }
  return { bytes: out2, truncated, failed, rejectedAt, junkAt };
}
var RELATIONSHIP_START = /<(?:[A-Za-z_][\w.-]*:)?Relationship\b/gi;
var CLOSES_RELATIONSHIPS = /<\/(?:[A-Za-z_][\w.-]*:)?Relationships\s*>/i;
var RELATIONSHIP_SHAPE = /<(?:[A-Za-z_][\w.-]*:)?Relationship/i;
var MAX_UNCLOSED = 16;
var TARGETS_CAPPED = `The list of external targets stops at ${MAX_TARGETS}; anything declared after that point was not read.`;
function elementEnd(xml, from) {
  let quote = "";
  for (let at2 = from + 1; at2 < xml.length; at2++) {
    const char = xml[at2];
    if (char === "<") return { at: at2, closed: false };
    if (quote !== "") {
      if (char === quote) quote = "";
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === ">") return { at: at2, closed: true };
  }
  return null;
}
function attributes(element) {
  const found4 = /* @__PURE__ */ new Map();
  const n = element.length;
  let i = 1;
  while (i < n && !isNameEnd(element[i] ?? "")) i++;
  while (i < n) {
    while (i < n && isSpace(element[i] ?? "")) i++;
    const start3 = i;
    while (i < n && !isNameEnd(element[i] ?? "") && element[i] !== "=") i++;
    const name2 = element.slice(start3, i);
    if (name2 === "") {
      i++;
      continue;
    }
    while (i < n && isSpace(element[i] ?? "")) i++;
    if (element[i] !== "=") continue;
    i++;
    while (i < n && isSpace(element[i] ?? "")) i++;
    const quote = element[i];
    if (quote !== '"' && quote !== "'") continue;
    const close = element.indexOf(quote, i + 1);
    if (close < 0) break;
    const local = name2.includes(":") ? name2.slice(name2.indexOf(":") + 1) : name2;
    if (!found4.has(local)) found4.set(local, element.slice(i + 1, close));
    i = close + 1;
  }
  return found4;
}
function isSpace(ch) {
  return ch === " " || ch === "	" || ch === "\n" || ch === "\r";
}
function isNameEnd(ch) {
  return ch === "" || ch === ">" || ch === "/" || isSpace(ch);
}
function maskNonMarkup(xml) {
  let out2 = "";
  let i = 0;
  for (; ; ) {
    const lt = xml.indexOf("<", i);
    if (lt < 0) return out2 + xml.slice(i);
    const close = nonMarkupClose(xml, lt);
    if (close === null) {
      out2 += xml.slice(i, lt + 1);
      i = lt + 1;
      continue;
    }
    out2 += xml.slice(i, lt);
    const end = close < 0 ? xml.length : close;
    out2 += " ".repeat(end - lt);
    if (close < 0) return out2;
    i = end;
  }
}
function nonMarkupClose(xml, lt) {
  const pairs = [
    ["<!--", "-->"],
    ["<![CDATA[", "]]>"],
    ["<?", "?>"]
  ];
  for (const [open2, shut2] of pairs) {
    if (!xml.startsWith(open2, lt)) continue;
    const at2 = xml.indexOf(shut2, lt + open2.length);
    return at2 < 0 ? -1 : at2 + shut2.length;
  }
  if (xml.slice(lt, lt + 9).toUpperCase() !== "<!DOCTYPE") return null;
  const gt = xml.indexOf(">", lt);
  const found4 = (gt < 0 ? xml.slice(lt) : xml.slice(lt, gt)).indexOf("[");
  const bracket = found4 < 0 ? -1 : lt + found4;
  if (bracket >= 0) {
    const shut2 = xml.indexOf("]", bracket);
    if (shut2 < 0) return -1;
    const after7 = xml.indexOf(">", shut2);
    return after7 < 0 ? -1 : after7 + 1;
  }
  return gt < 0 ? -1 : gt + 1;
}
function xmlText(value2) {
  return value2.replace(/&(#x[0-9a-f]+|#[0-9]+|amp|lt|gt|quot|apos);/gi, (whole3, name2) => {
    const key8 = name2.toLowerCase();
    if (key8 === "amp") return "&";
    if (key8 === "lt") return "<";
    if (key8 === "gt") return ">";
    if (key8 === "quot") return '"';
    if (key8 === "apos") return "'";
    const code = key8.startsWith("#x") ? Number.parseInt(key8.slice(2), 16) : Number.parseInt(key8.slice(1), 10);
    return Number.isInteger(code) && code > 0 && code <= 1114111 ? String.fromCodePoint(code) : whole3;
  }).replaceAll("\uE000", "\uFFFD");
}
function collectTargets(from, raw2, out2, notes) {
  const xml = maskNonMarkup(raw2);
  RELATIONSHIP_START.lastIndex = 0;
  let undelimited = 0;
  let stopped = false;
  for (let found4 = RELATIONSHIP_START.exec(xml); found4 !== null; found4 = RELATIONSHIP_START.exec(xml)) {
    if (out2.length >= MAX_TARGETS) {
      if (!notes.includes(TARGETS_CAPPED)) notes.push(TARGETS_CAPPED);
      break;
    }
    const scan = elementEnd(xml, found4.index);
    if (scan === null) {
      undelimited++;
      stopped = true;
      break;
    }
    if (!scan.closed) {
      undelimited++;
      if (undelimited >= MAX_UNCLOSED) {
        stopped = true;
        break;
      }
      RELATIONSHIP_START.lastIndex = scan.at;
      continue;
    }
    const end = scan.at;
    const element = xml.slice(found4.index, end + 1);
    RELATIONSHIP_START.lastIndex = end + 1;
    const attrs = attributes(element);
    const mode = attrs.get("TargetMode") ?? "";
    if (mode !== "External") continue;
    out2.push({
      from,
      target: xmlText(attrs.get("Target") ?? ""),
      mode,
      type: xmlText(attrs.get("Type") ?? ""),
      id: attrs.get("Id") ?? ""
    });
  }
  if (undelimited === 0) return;
  const one2 = undelimited === 1;
  const subject = one2 ? "a relationship element" : `${undelimited} relationship elements`;
  const tail = stopped ? "Reading this part stopped there, so anything declared past that point was not read." : `Reading carried on past ${one2 ? "it" : "them"}, so the targets around ${one2 ? "it" : "them"} are listed; what ${one2 ? "it declares" : "they declare"} was not read.`;
  notes.push(`${from} holds ${subject} this reader could not delimit. ${tail}`);
}
async function readRelationships(bytes2, view, records, facts2) {
  const rels = records.filter((r) => r.isRels);
  if (rels.length === 0) return;
  if (typeof DecompressionStream !== "function") {
    facts2.notes.push(
      "This device cannot inflate compressed data, so no relationship targets were read. Treat the external links in this container as unknown, not as absent."
    );
    return;
  }
  let budget = MAX_RELS_TOTAL;
  let read3 = 0;
  const unread2 = {
    encrypted: [],
    unlocatable: [],
    zero: [],
    other: []
  };
  for (const entry2 of rels) {
    if (read3 >= MAX_RELS_PARTS) {
      facts2.notes.push(
        `Reading stopped after ${MAX_RELS_PARTS} relationship parts; ${rels.length} appear among the entries listed.`
      );
      break;
    }
    if (entry2.encrypted) {
      unread2.encrypted.push(entry2);
      continue;
    }
    const located = locateData(bytes2, view, entry2);
    if (!located) {
      unread2.unlocatable.push(entry2);
      continue;
    }
    if (located.length === 0) {
      unread2.zero.push(entry2);
      continue;
    }
    if (budget <= 0) {
      facts2.notes.push("The total inflation budget was used up before every relationship part was read.");
      break;
    }
    const cap = Math.min(MAX_RELS_BYTES, budget);
    let xml;
    if (entry2.methodCode === 0) {
      const length = Math.min(located.length, cap);
      if (length < located.length) {
        facts2.notes.push(`${entry2.name} is larger than ${cap} bytes and was read only that far.`);
      }
      xml = decodeXml(bytes2.subarray(located.start, located.start + length));
      budget -= length;
    } else if (entry2.methodCode === 8) {
      const input7 = Math.min(located.length, MAX_RELS_INPUT);
      const out2 = await inflate(bytes2.subarray(located.start, located.start + input7), cap, () => true);
      if (out2.truncated) {
        facts2.notes.push(
          `${entry2.name} expanded past ${cap} bytes; reading stopped there and anything declared beyond that point was not read.`
        );
      }
      xml = decodeXml(out2.bytes);
      if (out2.failed && !CLOSES_RELATIONSHIPS.test(xml)) {
        facts2.notes.push(
          `${entry2.name} could not be fully decompressed. Anything past the break is unknown, not absent.`
        );
      }
      budget -= out2.bytes.length;
    } else {
      unread2.other.push(entry2);
      continue;
    }
    read3++;
    if (!RELATIONSHIP_SHAPE.test(xml)) {
      facts2.notes.push(`No relationship declarations appear in the bytes read for ${entry2.name}.`);
      continue;
    }
    collectTargets(entry2.name, xml, facts2.externalTargets, facts2.notes);
  }
  const say4 = (parts4, one2, several2, named2 = (part2) => part2.name) => {
    const [only] = parts4;
    if (!only) return;
    facts2.notes.push(
      parts4.length === 1 ? one2(only) : `${parts4.length} relationship parts ${several2}: ${someOf(parts4.map(named2))}.`
    );
  };
  say4(
    unread2.encrypted,
    (part2) => `${part2.name} is encrypted, so its targets could not be read.`,
    "are encrypted, so their targets could not be read"
  );
  say4(
    unread2.unlocatable,
    (part2) => `${part2.name} could not be read from the bytes in this file, so no targets were read from it.`,
    "could not be read from the bytes in this file, so no targets were read from them"
  );
  say4(
    unread2.zero,
    (part2) => `${part2.name} declares a compressed size of 0 bytes, so there was nothing in it to read.`,
    "declare a compressed size of 0 bytes, so there was nothing in them to read"
  );
  say4(
    unread2.other,
    (part2) => `${part2.name} is compressed with ${part2.method}, which this reader cannot inflate.`,
    "are compressed in a way this reader cannot inflate, so their targets could not be read",
    (part2) => `${part2.name} (${part2.method})`
  );
}
function someOf(names2) {
  const shown6 = names2.slice(0, 5).join(", ");
  return names2.length > 5 ? `${shown6} and ${names2.length - 5} more` : shown6;
}
var OLE_MAGIC = [208, 207, 17, 224];
async function readZipDocument(bytes2, media = { left: Infinity }) {
  if (startsWith(bytes2, OLE_MAGIC)) return null;
  if (bytes2.length < 22) return null;
  const view = new DataView(bytes2.buffer, bytes2.byteOffset, bytes2.byteLength);
  const hasPkMagic = bytes2[0] === 80 && bytes2[1] === 75;
  const facts2 = { entries: [], externalTargets: [], images: [], files: [], notes: [] };
  const end = findEocd(bytes2, view);
  if (!end) {
    if (!hasPkMagic) return null;
    facts2.notes.push(
      `This begins with the ZIP signature, but no end-of-central-directory record was found in its last ${EOCD_SCAN} bytes, so nothing inside it could be listed. Treat the contents as unknown, not as absent.`
    );
    return facts2;
  }
  if (end.entryCount === 0 && end.cdSize === 0) {
    facts2.notes.push(
      "The end-of-central-directory record here declares 0 entries and a central directory of 0 bytes, so nothing was listed. An empty archive looks exactly like this, and so do those four signature bytes falling by chance in a file that is not an archive at all."
    );
    return facts2;
  }
  const directoryLooksReal = end.cdOffset + 4 <= bytes2.length && view.getUint32(end.cdOffset, true) === SIG_CENTRAL;
  if (!directoryLooksReal) {
    facts2.notes.push(
      `An end-of-central-directory record was found, but there is no central directory at offset ${end.cdOffset} where it points, so nothing inside could be listed. That is what data prepended to an archive looks like \u2014 it leaves every stored offset stale \u2014 and a damaged record looks the same, and so do bytes that are not an archive at all with those four signature bytes falling where they did. Treat the contents as unknown, not as absent.`
    );
    return facts2;
  }
  try {
    const records = walkCentralDirectory(bytes2, view, end, facts2.notes);
    facts2.entries = records.map(({ name: name2, size: size3, compressedSize, method, encrypted }) => ({
      name: name2,
      size: size3,
      compressedSize,
      method,
      encrypted
    }));
    if (records.length === 0) {
      facts2.notes.push("No readable entries were found where the central directory said they would be.");
      return facts2;
    }
    await readRelationships(bytes2, view, records, facts2);
    await readMedia(bytes2, view, records, facts2, media);
  } catch (error) {
    facts2.notes.push(
      `Reading stopped on malformed data (${error instanceof Error ? error.message : String(error)}); everything listed was read before that point.`
    );
  }
  return facts2;
}
function tally({ pictures: pictures2, files }) {
  const parts4 = [];
  if (pictures2) parts4.push(pictures2 === 1 ? "1 entry named as a picture" : `${pictures2} entries named as pictures`);
  if (files) parts4.push(`${files} inner file${files === 1 ? "" : "s"}`);
  return parts4.join(" and ");
}
function unread({ pictures: pictures2, files }) {
  const what = pictures2 && files ? "drawn or hashed" : pictures2 ? "drawn" : "hashed";
  return `so ${pictures2 + files === 1 ? "it is" : "they are"} not ${what} here.${pictures2 ? " Not drawn is not absent." : ""}`;
}
async function readMedia(bytes2, view, records, facts2, media) {
  const office = records.some((r) => CONTENT_TYPES.test(r.name));
  const wanted = records.filter((r) => !r.name.endsWith("/") && (MEDIA.test(r.name) || !office || !MARKUP.test(r.name)));
  const canInflate = typeof DecompressionStream === "function";
  const shared = media.left < MAX_MEDIA_TOTAL;
  let budget = Math.min(MAX_MEDIA_TOTAL, media.left);
  let tried = 0;
  const skipped = { pictures: 0, files: 0 };
  const overBudget = { pictures: 0, files: 0 };
  let empty2 = 0;
  for (const [i, entry2] of wanted.entries()) {
    if (tried >= MAX_MEDIA || budget <= 0) {
      const rest = wanted.slice(i);
      const were = rest.length === 1 ? "was" : "were";
      if (tried >= MAX_MEDIA) {
        const pictures2 = wanted.filter((r) => MEDIA.test(r.name)).length;
        const noun = pictures2 === wanted.length ? "entries named as pictures" : pictures2 ? "entries named as pictures and inner files" : "inner files";
        facts2.notes.push(
          `${rest.length} of the ${wanted.length} ${noun} ${were} not opened: this reader stops after opening ${MAX_MEDIA}.`
        );
      } else {
        const pictures2 = rest.filter((r) => MEDIA.test(r.name)).length;
        const left3 = { pictures: pictures2, files: rest.length - pictures2 };
        const why = shared ? `this message's budget for pictures, inner files and decompressed PDF data was used up by what was read before ${rest.length === 1 ? "it" : "them"}` : `this reader stops once it has read ${MAX_MEDIA_TOTAL / 1e6} MB of pictures and inner files out of one file`;
        facts2.notes.push(`${tally(left3)} ${were} not opened: ${why}, ${unread(left3)}`);
      }
      break;
    }
    const picture = MEDIA.test(entry2.name);
    const kind3 = picture ? "pictures" : "files";
    const located = entry2.encrypted ? null : locateData(bytes2, view, entry2);
    if (located?.length === 0 && entry2.size === 0) {
      if (picture) empty2++;
      continue;
    }
    if (!located || located.length === 0 || !(entry2.methodCode === 0 || entry2.methodCode === 8 && canInflate)) {
      skipped[kind3]++;
      continue;
    }
    tried++;
    const cap = Math.min(MAX_MEDIA_BYTES, budget);
    const out2 = entry2.methodCode === 0 ? {
      bytes: bytes2.subarray(located.start, located.start + Math.min(located.length, cap)),
      truncated: located.length > cap,
      failed: false
    } : await inflate(
      bytes2.subarray(located.start, located.start + Math.min(located.length, MAX_MEDIA_BYTES + 65536)),
      cap,
      () => true
    );
    if (entry2.size === 0 && out2.bytes.length === 0 && !out2.truncated) {
      if (out2.failed) skipped[kind3]++;
      else if (picture) empty2++;
      continue;
    }
    const whole3 = !out2.truncated && out2.bytes.length === entry2.size;
    if (entry2.methodCode === 8 || whole3) {
      budget -= out2.bytes.length;
      media.left -= out2.bytes.length;
    }
    const raster = picture && RASTER_MAGIC.some((magic) => startsWith(out2.bytes, magic));
    if (raster && whole3) {
      facts2.images.push({ name: entry2.name, bytes: out2.bytes });
      continue;
    }
    if (!raster && (whole3 || out2.bytes.length >= HEAD_BYTES)) {
      facts2.files.push({ name: entry2.name, head: out2.bytes.slice(0, HEAD_BYTES), bytes: whole3 ? out2.bytes : null });
    }
    if (whole3) continue;
    if (out2.truncated && cap < MAX_MEDIA_BYTES) overBudget[kind3]++;
    else skipped[kind3]++;
  }
  if (skipped.pictures || skipped.files) {
    facts2.notes.push(
      `${tally(skipped)} could not be read whole here \u2014 encrypted, damaged, over ${MAX_MEDIA_BYTES / 1e6} MB, or compressed in a way this device cannot inflate \u2014 ${unread(skipped)}`
    );
  }
  if (empty2) {
    facts2.notes.push(
      `${empty2 === 1 ? "1 entry named as a picture holds" : `${empty2} entries named as pictures hold`} 0 bytes, so there is nothing to draw.`
    );
  }
  const cut6 = overBudget.pictures + overBudget.files;
  if (cut6) {
    const limit = shared ? "this message's budget for pictures, inner files and decompressed PDF data" : `the ${MAX_MEDIA_TOTAL / 1e6} MB of pictures and inner files this reader will read out of one file`;
    facts2.notes.push(
      `${tally(overBudget)} ${cut6 === 1 ? "was" : "were"} not read whole: ${cut6 === 1 ? "it" : "each"} was larger than what remained of ${limit}, ${unread(overBudget)}`
    );
  }
  const undrawn = records.filter((r) => UNDRAWN_PICTURE.test(r.name)).length;
  if (undrawn) {
    facts2.notes.push(
      `${undrawn === 1 ? "1 entry is named as a picture" : `${undrawn} entries are named as pictures`} in a format this does not draw (EMF, WMF, SVG, TIFF, BMP or WebP), so ${undrawn === 1 ? "it is" : "they are"} not drawn. Not drawn is not absent.`
    );
  }
}
var EXECUTABLE_NAME = /\.(exe|dll|scr|com|cpl|pif|msi|lnk|hta|js|jse|vbs|vbe|wsf|wsh|ps1|bat|cmd|jar|apk|xll)$/i;
var SCRIPT_CARRIER_NAME = /\.(chm|msc)$/i;
var SHORTCUT_NAME = /\.(url|iqy|library-ms|searchconnector-ms|settingcontent-ms)$/i;
var NOTABLE_ENTRIES = [
  [/(^|\/)vbaProject\.bin$/i, "named as a VBA macro project"],
  [/(^|\/)vbaProjectSignature\.bin$/i, "named as a VBA macro project signature"],
  [/(^|\/)(oleObject\d*\.bin|[^/]*\.ole)$/i, "named as an embedded OLE object"],
  [/(^|\/)externalLinks?\/[^/]+\.xml$/i, "named as a link to an external workbook"],
  [/(^|\/)activeX\//i, "named as an ActiveX control"],
  [/(^|\/)embeddings\//i, "stored in the embedded-files folder"],
  [EXECUTABLE_NAME, "named like an executable or script"],
  [SCRIPT_CARRIER_NAME, "named as a file type that can carry script"],
  [SHORTCUT_NAME, "named as a shortcut-style file that names another location or program to open"],
  // Its own row: a disk image is neither, and saying so was a false fact. It
  // is a container that Windows mounts with one double-click, which is why it
  // is called out at all. Nested archives are not opened, so it also says the
  // one thing an entry list cannot: what is inside was not looked at.
  [/\.(iso|img|vhdx?)$/i, "named like a disk image \u2014 the files inside it are not listed here"],
  [/\.(html?|svg|one)$/i, "named as a web page, SVG or OneNote file"]
];
function entryNote(name2) {
  for (const [pattern2, note] of NOTABLE_ENTRIES) if (pattern2.test(name2)) return note;
  return null;
}

// src/vendor/responder/soc/pdfObjects.ts
var WorkSpent = class extends Error {
  constructor(why) {
    super(`PDF read stopped: ${why}`);
    this.why = why;
  }
  why;
};
var ValueSpent = class extends Error {
};
var Broken = class extends Error {
  constructor(why) {
    super(`PDF value broken: ${why}`);
    this.why = why;
  }
  why;
};
function checkTime(work) {
  if (work.until !== void 0 && performance.now() > work.until) throw new WorkSpent("time");
}
var MARKER_NAMES = [
  "OpenAction",
  "JavaScript",
  "EmbeddedFile",
  "SubmitForm",
  "RichMedia",
  "AcroForm",
  "Launch",
  "GoToR",
  "ObjStm",
  "Encrypt",
  "XFA",
  "AA",
  "JS"
];
var MARKER_SET = new Set(MARKER_NAMES);
var MiB = 2 ** 20;
var WORK_BUDGET = 64 * MiB;
var FILE_PDF_MS = 5e3;
var VALUE_BUDGET = 2e6;
var MAX_OBJ_HEADERS = 262144;
var MAX_OBJECTS = 5e4;
var MAX_SUPERSEDED = 1e4;
var MAX_OBJECT_WALK = 4 * MiB;
var MAX_STRING = MiB;
var MAX_NAME = 127;
var MAX_KEYWORD = 64;
var MAX_DEPTH = 64;
var REF_HOPS = 8;
var MAX_TRAILERS = 1024;
var MAX_OBJSTM = 1024;
var MAX_OBJSTM_MEMBERS = 1e4;
var OBJSTM_CAP = 4 * MiB;
var MAX_FILTERS = 8;
var DECODE_OPENS = 2048;
var DECODE_INPUT_TOTAL = 64 * MiB;
var DECODE_SHARE = { objstm: 16 * MiB, text: 12 * MiB, script: 4 * MiB, embedded: 8 * MiB };
var INFLATE_SLACK = 65536;
var MAX_FILTER_KEYS = 16;
var LONG_CHAIN = "(a chain of more than 8 filters)";
function isObj(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
var isOp = (v) => isObj(v) && v.t === "op";
var isRef = (v) => isObj(v) && v.t === "ref";
var isStream = (v) => isObj(v) && v.t === "stream";
var isDict = (v) => isObj(v) && v.t === "dict";
function asDict(v) {
  return isDict(v) ? v.v : isStream(v) ? v.dict.v : void 0;
}
function asName(v) {
  return isObj(v) && v.t === "name" ? v.v : void 0;
}
function asNumber(v) {
  return typeof v === "number" ? v : void 0;
}
function asInt(v) {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : void 0;
}
function asString(v) {
  return isObj(v) && v.t === "str" ? v.v : void 0;
}
function asArray(v) {
  return Array.isArray(v) ? v : void 0;
}
var GAP = "\uE000";
function stripGap(s) {
  return s.replaceAll(GAP, "\uFFFD");
}
var PDFDOC_LOW = "\u02D8\u02C7\u02C6\u02D9\u02DD\u02DB\u02DA\u02DC";
var PDFDOC_HIGH = "\u2022\u2020\u2021\u2026\u2014\u2013\u0192\u2044\u2039\u203A\u2212\u2030\u201E\u201C\u201D\u2018\u2019\u201A\u2122\uFB01\uFB02\u0141\u0152\u0160\u0178\u017D\u0131\u0142\u0153\u0161\u017E\uFFFD\u20AC";
function textString(s) {
  if (s.startsWith("\xFE\xFF")) {
    let out2 = "";
    const units2 = [];
    for (let i = 2; i + 1 < s.length; i += 2) {
      units2.push((s.charCodeAt(i) & 255) << 8 | s.charCodeAt(i + 1) & 255);
      if (units2.length === 8192) {
        out2 += String.fromCharCode(...units2);
        units2.length = 0;
      }
    }
    return stripGap(out2 + String.fromCharCode(...units2));
  }
  if (s.startsWith("\xEF\xBB\xBF")) {
    return stripGap(new TextDecoder("utf-8").decode(Uint8Array.from(s.slice(3), (c) => c.charCodeAt(0) & 255)));
  }
  const parts4 = [];
  let run = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const mapped = c >= 24 && c <= 31 ? PDFDOC_LOW[c - 24] : c >= 128 && c <= 160 ? PDFDOC_HIGH[c - 128] : "";
    if (!mapped) continue;
    parts4.push(s.slice(run, i), mapped);
    run = i + 1;
  }
  if (!parts4.length) return s;
  parts4.push(s.slice(run));
  return parts4.join("");
}
function latin1(bytes2) {
  let out2 = "";
  for (let i = 0; i < bytes2.length; i += 32768) {
    out2 += String.fromCharCode.apply(null, bytes2.subarray(i, i + 32768));
  }
  return out2;
}
function closesAt(text5, at2) {
  let i = at2;
  if (text5.startsWith("\r\n", i)) i += 2;
  else if (text5[i] === "\n" || text5[i] === "\r") i += 1;
  while (text5[i] === " " || text5[i] === "	") i++;
  return text5.startsWith("endstream", i);
}
function streamEnd(text5, start3, memo) {
  if (memo.noneLeft) return -1;
  let at2 = memo.at;
  if (!(memo.from <= start3 && start3 <= memo.at)) {
    at2 = text5.indexOf("endstream", start3);
    if (at2 < 0) {
      memo.noneLeft = true;
      return -1;
    }
    memo.from = start3;
    memo.at = at2;
  }
  let stop = at2;
  if (text5[stop - 1] === "\n") stop--;
  if (text5[stop - 1] === "\r") stop--;
  return stop;
}
var REGULAR = 0;
var WHITE = 1;
var DELIMITER = 2;
var CLASS = new Uint8Array(256);
for (const c of [0, 9, 10, 12, 13, 32]) CLASS[c] = WHITE;
for (const c of "()<>[]{}/%") CLASS[c.charCodeAt(0)] = DELIMITER;
function kind(c) {
  return c <= 255 ? CLASS[c] : c > 255 ? REGULAR : DELIMITER;
}
var isDigit = (c) => c >= 48 && c <= 57;
var isNumberChar = (c) => isDigit(c) || c === 43 || c === 45 || c === 46;
function hexDigit2(c) {
  if (c >= 48 && c <= 57) return c - 48;
  if (c >= 65 && c <= 70) return c - 55;
  if (c >= 97 && c <= 102) return c - 87;
  return -1;
}
function skipSpace(s, from, to) {
  let i = from;
  while (i < to) {
    const c = s.charCodeAt(i);
    if (c === 37) {
      while (i < to && s.charCodeAt(i) !== 10 && s.charCodeAt(i) !== 13) i++;
    } else if (kind(c) === WHITE) i++;
    else break;
  }
  return i;
}
var ESCAPES = /* @__PURE__ */ new Map([
  [110, "\n"],
  [114, "\r"],
  [116, "	"],
  [98, "\b"],
  [102, "\f"]
]);
var OPEN_ARRAY = { t: "op", v: "[" };
var OPEN_DICT = { t: "op", v: "<<" };
var CLOSE_ARRAY = { t: "op", v: "]" };
var CLOSE_DICT = { t: "op", v: ">>" };
var PUNCTUATION = /* @__PURE__ */ new Map([
  [93, CLOSE_ARRAY],
  [41, { t: "op", v: ")" }],
  [123, { t: "op", v: "{" }],
  [125, { t: "op", v: "}" }]
]);
var STRAY_GT = { t: "op", v: ">" };
var Lexer = class {
  pos;
  src;
  to;
  work;
  values;
  escaped;
  constructor(src, from, to, budgets) {
    const clamp = (n) => Math.min(src.length, Math.max(0, Math.trunc(n) || 0));
    this.src = src;
    this.pos = clamp(from);
    this.to = Math.max(this.pos, clamp(to));
    this.work = budgets.work;
    this.values = budgets.values;
    this.escaped = budgets.escaped;
  }
  /** Next complete value (arrays and dicts fully built, `N G R` assembled) or operator; undefined at `to`. */
  read() {
    return this.value(0);
  }
  value(depth) {
    const token = this.token();
    if (token === OPEN_ARRAY) return this.array(depth + 1);
    if (token === OPEN_DICT) return this.dict(depth + 1);
    return token;
  }
  // Recursion is bounded by MAX_DEPTH, so no input can overflow the stack.
  array(depth) {
    if (depth > MAX_DEPTH) throw new Broken("depth");
    this.hold(4);
    const out2 = [];
    for (; ; ) {
      const v = this.value(depth);
      if (v === void 0) throw new Broken("end");
      if (v === CLOSE_ARRAY) return out2;
      if (!isOp(v)) out2.push(v);
    }
  }
  dict(depth) {
    if (depth > MAX_DEPTH) throw new Broken("depth");
    this.hold(8);
    const out2 = { t: "dict", v: /* @__PURE__ */ new Map() };
    for (; ; ) {
      const key8 = this.value(depth);
      if (key8 === void 0) throw new Broken("end");
      if (key8 === CLOSE_DICT) return out2;
      if (!isObj(key8) || key8.t !== "name") continue;
      const v = this.value(depth);
      if (v === void 0) throw new Broken("end");
      if (v === CLOSE_DICT) return out2;
      if (!isOp(v)) out2.v.set(key8.v, v);
    }
  }
  charge(n) {
    if ((this.work.left -= n) < 0) throw new WorkSpent("work");
  }
  hold(n) {
    if ((this.values.left -= n) < 0) throw new ValueSpent();
  }
  token() {
    const start3 = this.pos;
    try {
      return this.scan();
    } finally {
      this.charge(this.pos - start3);
    }
  }
  scan() {
    const s = this.src;
    const to = this.to;
    const i = skipSpace(s, this.pos, to);
    this.pos = i;
    if (i >= to) return void 0;
    const c = s.charCodeAt(i);
    if (c === 47) return this.name();
    if (c === 40) return this.literal();
    if (c === 60) {
      if (i + 1 < to && s.charCodeAt(i + 1) === 60) {
        this.pos = i + 2;
        return OPEN_DICT;
      }
      return this.hex();
    }
    if (c === 62) {
      const pair = i + 1 < to && s.charCodeAt(i + 1) === 62;
      this.pos = i + (pair ? 2 : 1);
      return pair ? CLOSE_DICT : STRAY_GT;
    }
    if (c === 91) {
      this.pos = i + 1;
      return OPEN_ARRAY;
    }
    const punctuation = PUNCTUATION.get(c);
    if (punctuation) {
      this.pos = i + 1;
      return punctuation;
    }
    return isNumberChar(c) ? this.number() : this.keyword();
  }
  keyword() {
    const s = this.src;
    let j = this.pos;
    while (j < this.to && kind(s.charCodeAt(j)) === REGULAR) j++;
    const word3 = s.slice(this.pos, Math.min(j, this.pos + MAX_KEYWORD));
    this.pos = j;
    if (word3 === "true" || word3 === "false" || word3 === "null") {
      this.hold(1);
      return word3 === "null" ? null : word3 === "true";
    }
    return { t: "op", v: word3 };
  }
  number() {
    const s = this.src;
    let j = this.pos;
    while (j < this.to && isNumberChar(s.charCodeAt(j))) j++;
    const token = s.slice(this.pos, Math.min(j, this.pos + 32));
    this.pos = j;
    this.hold(1);
    let n = Number(token);
    if (!Number.isFinite(n)) n = parseFloat(token);
    if (!Number.isFinite(n)) n = 0;
    return Number.isSafeInteger(n) && n >= 0 ? this.ref(n) ?? n : n;
  }
  /**
   * `N G R`, peeked without recursion: the generation is a digit run of at most
   * ten, and `R` must end its token — `0 0 RG` is a colour operator, not a
   * reference. On no match the position is left where it was.
   */
  ref(num2) {
    const s = this.src;
    const to = this.to;
    let i = skipSpace(s, this.pos, to);
    const digits = i;
    while (i < to && i - digits <= 10 && isDigit(s.charCodeAt(i))) i++;
    if (i === digits || i - digits > 10) return void 0;
    const gen = Number(s.slice(digits, i));
    i = skipSpace(s, i, to);
    if (i >= to || s.charCodeAt(i) !== 82) return void 0;
    if (i + 1 < to && kind(s.charCodeAt(i + 1)) === REGULAR) return void 0;
    this.pos = i + 1;
    return { t: "ref", num: num2, gen };
  }
  name() {
    const s = this.src;
    const to = this.to;
    let i = this.pos + 1;
    const codes = [];
    let escaped = false;
    while (i < to) {
      const c = s.charCodeAt(i);
      if (kind(c) !== REGULAR) break;
      if (c === 35) {
        escaped = true;
        const hi = i + 2 < to ? hexDigit2(s.charCodeAt(i + 1)) : -1;
        const lo = hi >= 0 ? hexDigit2(s.charCodeAt(i + 2)) : -1;
        if (lo >= 0) {
          if (codes.length < MAX_NAME) codes.push(hi * 16 + lo);
          i += 3;
          continue;
        }
      }
      if (codes.length < MAX_NAME) codes.push(c);
      i++;
    }
    const out2 = String.fromCharCode(...codes);
    this.pos = i;
    this.hold(1);
    if (escaped && this.escaped && MARKER_SET.has(out2)) this.escaped.set(out2, (this.escaped.get(out2) ?? 0) + 1);
    return { t: "name", v: out2 };
  }
  literal() {
    const s = this.src;
    const to = this.to;
    const parts4 = [];
    let kept3 = 0;
    let cut6 = false;
    const keep2 = (part2) => {
      if (cut6 || !part2) return;
      const room = MAX_STRING - kept3;
      if (part2.length <= room) {
        parts4.push(part2);
        kept3 += part2.length;
      } else {
        parts4.push(part2.slice(0, room));
        kept3 = MAX_STRING;
        cut6 = true;
      }
    };
    let depth = 1;
    let i = this.pos + 1;
    let run = i;
    for (; ; ) {
      if (i >= to) {
        this.pos = to;
        throw new Broken("end");
      }
      const c = s.charCodeAt(i);
      if (c !== 92 && c !== 40 && c !== 41 && c !== 13) {
        i++;
        continue;
      }
      keep2(s.slice(run, i));
      if (c === 40) {
        depth++;
        keep2("(");
        i++;
      } else if (c === 41) {
        i++;
        if (--depth === 0) break;
        keep2(")");
      } else if (c === 13) {
        keep2("\n");
        i += i + 1 < to && s.charCodeAt(i + 1) === 10 ? 2 : 1;
      } else {
        i++;
        if (i >= to) {
          this.pos = to;
          throw new Broken("end");
        }
        const e = s.charCodeAt(i);
        if (e >= 48 && e <= 55) {
          let v = e - 48;
          i++;
          for (let k = 0; k < 2 && i < to && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 55; k++, i++) {
            v = v * 8 + s.charCodeAt(i) - 48;
          }
          keep2(String.fromCharCode(v & 255));
        } else if (e === 10) i++;
        else if (e === 13) i += i + 1 < to && s.charCodeAt(i + 1) === 10 ? 2 : 1;
        else {
          keep2(ESCAPES.get(e) ?? s[i]);
          i++;
        }
      }
      run = i;
    }
    this.pos = i;
    this.hold(1);
    return { t: "str", v: parts4.length === 1 ? parts4[0] : parts4.join(""), cut: cut6 };
  }
  hex() {
    const s = this.src;
    const to = this.to;
    const parts4 = [];
    let cut6 = false;
    let half = -1;
    let i = this.pos + 1;
    for (; ; ) {
      if (i >= to) {
        this.pos = to;
        throw new Broken("end");
      }
      const c = s.charCodeAt(i++);
      if (c === 62) break;
      const d = hexDigit2(c);
      if (d < 0) continue;
      if (half < 0) half = d;
      else {
        if (parts4.length < MAX_STRING) parts4.push(String.fromCharCode(half * 16 + d));
        else cut6 = true;
        half = -1;
      }
    }
    if (half >= 0) {
      if (parts4.length < MAX_STRING) parts4.push(String.fromCharCode(half * 16));
      else cut6 = true;
    }
    this.pos = i;
    this.hold(1);
    return { t: "str", v: parts4.join(""), cut: cut6 };
  }
};
var ABBREVIATIONS = /* @__PURE__ */ new Map([
  ["Fl", "FlateDecode"],
  ["AHx", "ASCIIHexDecode"],
  ["A85", "ASCII85Decode"]
]);
function adler32(b) {
  let a = 1;
  let s = 0;
  for (const byte of b) {
    a = (a + byte) % 65521;
    s = (s + a) % 65521;
  }
  return (s << 16 | a) >>> 0;
}
var be32 = (d, i) => (d[i] << 24 | d[i + 1] << 16 | d[i + 2] << 8 | d[i + 3]) >>> 0;
var JUNK_TAIL = 64;
function adlerAt(data, sum) {
  for (let i = Math.max(0, data.length - JUNK_TAIL); i <= data.length - 4; i++) if (be32(data, i) === sum) return i;
  return -1;
}
function zlibHeader(data) {
  if (data.length < 2) return false;
  const b0 = data[0];
  const b1 = data[1];
  return (b0 & 15) === 8 && b0 >> 4 <= 7 && (b0 << 8 | b1) % 31 === 0 && (b1 & 32) === 0;
}
function asciiHex(data, cap) {
  const out2 = new Uint8Array(Math.min(cap, (data.length >> 1) + 1));
  let n = 0;
  let half = -1;
  let i = 0;
  let ended2 = false;
  let bad = false;
  let truncated = false;
  for (; i < data.length; i++) {
    const c = data[i];
    if (c === 62) {
      ended2 = true;
      i++;
      break;
    }
    if (CLASS[c] === WHITE) continue;
    const d = hexDigit2(c);
    if (d < 0) {
      bad = true;
      break;
    }
    if (half < 0) half = d;
    else if (n < cap) {
      out2[n++] = half * 16 + d;
      half = -1;
    } else {
      truncated = true;
      break;
    }
  }
  if (half >= 0 && !truncated) {
    if (n < cap) out2[n++] = half * 16;
    else truncated = true;
  }
  return { out: out2.subarray(0, n), used: i, ended: ended2, bad, truncated };
}
function ascii85(data, cap) {
  const out2 = new Uint8Array(Math.min(cap, data.length * 4 + 4));
  let n = 0;
  const put3 = (v, count3) => {
    for (let b = 0; b < count3; b++) {
      if (n >= cap) return false;
      out2[n++] = v >>> 24 - 8 * b & 255;
    }
    return true;
  };
  let group2 = 0;
  let count2 = 0;
  let ended2 = false;
  let bad = false;
  let truncated = false;
  let i = 0;
  for (; i < data.length; i++) {
    const c = data[i];
    if (c === 126) {
      ended2 = true;
      i++;
      break;
    }
    if (CLASS[c] === WHITE) continue;
    if (c === 122 && count2 === 0) {
      if (put3(0, 4)) continue;
      truncated = true;
      break;
    }
    if (c < 33 || c > 117) {
      bad = true;
      break;
    }
    group2 = group2 * 85 + c - 33;
    if (++count2 < 5) continue;
    if (group2 > 4294967295) {
      bad = true;
      break;
    }
    if (!put3(group2, 4)) {
      truncated = true;
      break;
    }
    group2 = 0;
    count2 = 0;
  }
  if (count2 > 0 && !bad && !truncated) {
    if (count2 === 1) bad = true;
    else {
      for (let k = count2; k < 5; k++) group2 = group2 * 85 + 84;
      if (group2 > 4294967295) bad = true;
      else truncated = !put3(group2, count2 - 1);
    }
  }
  return { out: out2.subarray(0, n), used: i, ended: ended2, bad, truncated };
}
var Doc = class {
  constructor(bytes2, text5, media, work) {
    this.bytes = bytes2;
    this.text = text5;
    this.media = media;
    this.work = work;
    this.indexWork = { left: 2 * text5.length };
    this.retryWork = { left: text5.length };
  }
  bytes;
  text;
  media;
  work;
  objects = /* @__PURE__ */ new Map();
  superseded = [];
  root = null;
  rootFrom = null;
  trailer = null;
  trailerFrom = null;
  encrypted = false;
  encryptFilter = "";
  stringsEncrypted = false;
  objectStreams = { found: 0, read: 0 };
  objStmTexts = [];
  escapedNames = /* @__PURE__ */ new Map();
  stats = {
    headers: 0,
    definitions: 0,
    duplicates: 0,
    shadows: 0,
    shadowsUsed: 0,
    unreadable: 0,
    looseHeaders: 0,
    headersCapped: false,
    objectsCapped: false,
    objStmCapped: false,
    supersededCapped: false
  };
  values = { left: VALUE_BUDGET };
  workSpent = null;
  valueSpent = false;
  tally = {
    unsupported: /* @__PURE__ */ new Map(),
    predictor: 0,
    notZlib: 0,
    rawDeflate: 0,
    partial: 0,
    capped: 0,
    shortened: 0,
    budget: 0,
    messageBudget: 0,
    noInflate: 0,
    encrypted: 0,
    verified: 0,
    checksumOnly: 0
  };
  /** Top-level definitions in position order, after the containment sweep. */
  defs = [];
  /** Members of object streams. */
  members = [];
  /** Index budgets: their own, never the file's `work`, and linear in the scan by construction. */
  indexWork;
  retryWork;
  /** Escaped names seen by the parse in progress, merged only once it succeeds, so a retried parse is not counted twice. */
  pendingEscapes = /* @__PURE__ */ new Map();
  cache = /* @__PURE__ */ new Map();
  spent = { objstm: 0, text: 0, script: 0, embedded: 0 };
  opens = 0;
  inputTotal = 0;
  resolve(v) {
    let out2 = v;
    for (let hops = 0; isRef(out2); hops++) {
      if (hops >= REF_HOPS) return void 0;
      out2 = this.objects.get(out2.num)?.value;
    }
    return out2;
  }
  where(num2, obj2 = this.objects.get(num2)) {
    let out2 = `object ${num2}`;
    if (!obj2) return out2;
    if (obj2.container !== null) out2 += `, packed in object stream ${obj2.container}`;
    else if (obj2.inside !== null) out2 += `, found inside object ${obj2.inside}`;
    if (obj2.inside === null && obj2 !== this.objects.get(num2)) {
      out2 += ", an earlier definition replaced later in the file";
    }
    return out2;
  }
  plain(obj2) {
    return !this.stringsEncrypted || obj2.container !== null;
  }
  decode(s, cap, use) {
    const hit2 = this.cache.get(s);
    if (hit2 && cap <= hit2.cap) return hit2.p;
    const p = this.decodeNow(s, cap, use);
    this.cache.set(s, { cap, p });
    return p;
  }
  // ---- index (§3.A.2) ----
  index() {
    const headers = this.scanHeaders();
    this.stats.headers = headers.length;
    const pending = [];
    const retry = [];
    const defs = [];
    const memo = { noneLeft: false, from: 0, at: -1 };
    const len = this.text.length;
    let stopped = false;
    for (let k = 0; k < headers.length && !stopped; k++) {
      const h = headers[k];
      const next = k + 1 < headers.length ? headers[k + 1].start : len;
      const to = Math.max(h.valueFrom, Math.min(next, h.valueFrom + MAX_OBJECT_WALK));
      try {
        const def = this.parseDef(h, to, this.indexWork, memo, pending);
        if (def) defs.push(def);
      } catch (error) {
        if (error instanceof Broken && error.why === "end") retry.push(h);
        else if (error instanceof Broken) this.stats.unreadable++;
        else if (error instanceof WorkSpent) {
          this.stats.unreadable += headers.length - k + retry.length;
          retry.length = 0;
          stopped = true;
        } else if (error instanceof ValueSpent) {
          this.valueSpent = true;
          this.stats.unreadable += retry.length;
          retry.length = 0;
          stopped = true;
        } else throw error;
      }
    }
    const retryMemo = { noneLeft: false, from: 0, at: -1 };
    for (let k = 0; k < retry.length; k++) {
      const h = retry[k];
      try {
        const def = this.parseDef(h, Math.min(len, h.valueFrom + MAX_OBJECT_WALK), this.retryWork, retryMemo, pending);
        if (def) defs.push(def);
      } catch (error) {
        if (error instanceof Broken) this.stats.unreadable++;
        else if (error instanceof WorkSpent) {
          this.stats.unreadable += retry.length - k;
          break;
        } else if (error instanceof ValueSpent) {
          this.valueSpent = true;
          this.stats.unreadable += retry.length - k;
          break;
        } else throw error;
      }
    }
    defs.sort((a, b) => a.pos - b.pos);
    this.resolveLengths(defs, pending);
    this.defs = defs.filter((d) => d.spanEnd >= 0);
    let maxEnd = -1;
    let owner = -1;
    this.defs.forEach((d, seq) => {
      d.seq = seq;
      if (d.pos < maxEnd) {
        d.inside = owner;
        this.stats.shadows++;
      }
      if (d.spanEnd > maxEnd) {
        maxEnd = d.spanEnd;
        owner = d.num;
      }
    });
    this.choose(this.defs);
  }
  /**
   * 2a. Every `obj` keyword with `N G` in front of it. The back-walk never
   * crosses the previous keyword, so all of them together read the text once.
   *
   * ponytail: objects are found by keyword, never through the xref table or an
   * xref stream (whose entries would need predictors undone). An object only the
   * xref can reach — one whose header is written in a form this scan rejects —
   * is counted as a loose header, not read. Add xref parsing when a real file
   * hides an object that way.
   */
  scanHeaders() {
    const text5 = this.text;
    const len = text5.length;
    const out2 = [];
    let floor = 0;
    for (let i = text5.indexOf("obj"); i >= 0; i = text5.indexOf("obj", floor)) {
      const lo = floor;
      floor = i + 3;
      if (i >= 3 && text5.startsWith("end", i - 3)) continue;
      if (i + 3 < len && kind(text5.charCodeAt(i + 3)) === REGULAR) continue;
      const header = this.headerBefore(i, lo);
      if (!header) {
        if (looseBefore(text5, i, lo)) this.stats.looseHeaders++;
        continue;
      }
      if (out2.length >= MAX_OBJ_HEADERS) {
        this.stats.headersCapped = true;
        break;
      }
      out2.push(header);
    }
    return out2;
  }
  /** `N G obj`, walked back from the keyword: 0–256 spaces, 1–32 digits, 1–256 spaces, 1–32 digits. */
  headerBefore(i, lo) {
    const text5 = this.text;
    const spaces = (from) => {
      let j = from;
      while (j > lo && from - j <= 256 && kind(text5.charCodeAt(j - 1)) === WHITE) j--;
      return j;
    };
    const digits = (from) => {
      let j = from;
      while (j > lo && from - j <= 32 && isDigit(text5.charCodeAt(j - 1))) j--;
      return j;
    };
    const genEnd = spaces(i);
    const genStart = digits(genEnd);
    const numEnd = spaces(genStart);
    const numStart = digits(numEnd);
    this.indexWork.left -= i - numStart;
    if (i - genEnd > 256 || genEnd === genStart || genEnd - genStart > 32) return null;
    if (genStart === numEnd || genStart - numEnd > 256) return null;
    if (numEnd === numStart || numEnd - numStart > 32) return null;
    const gen = digitValue(text5.slice(genStart, genEnd));
    const num2 = digitValue(text5.slice(numStart, numEnd));
    if (gen > 65535 || num2 > 2147483647) return null;
    return { num: num2, start: numStart, valueFrom: i + 3 };
  }
  /** One value from a header, and its stream data when a `stream` keyword follows it. */
  parseDef(h, to, work, memo, pending) {
    const text5 = this.text;
    const lx = this.lexer(h.valueFrom, to, work);
    const read3 = lx.read();
    this.mergeEscapes();
    const value2 = read3 === void 0 || isOp(read3) ? null : read3;
    if (isDict(value2)) {
      const at2 = skipSpace(text5, lx.pos, to);
      if (at2 < to && text5.startsWith("stream", at2) && kind(text5.charCodeAt(at2 + 6)) !== REGULAR) {
        let start3 = at2 + 6;
        if (text5.charCodeAt(start3) === 13) start3++;
        if (text5.charCodeAt(start3) === 10) start3++;
        const length = value2.v.get("Length");
        const n = asInt(length);
        const stream = { t: "stream", dict: value2, start: start3, end: start3, confirmed: false };
        const def = {
          num: h.num,
          pos: h.start,
          value: stream,
          spanEnd: start3,
          container: null,
          inside: null,
          seq: 0
        };
        if (n !== void 0 && start3 + n <= text5.length && closesAt(text5, start3 + n)) {
          stream.end = start3 + n;
          stream.confirmed = true;
        } else if (isRef(length)) {
          pending.push({ def, stream, ref: length });
          return def;
        } else {
          const end = streamEnd(text5, start3, memo);
          if (end < 0) {
            this.stats.unreadable++;
            return null;
          }
          stream.end = Math.max(start3, end);
        }
        def.spanEnd = stream.end;
        return def;
      }
    }
    return {
      num: h.num,
      pos: h.start,
      value: value2,
      spanEnd: Math.max(lx.pos, h.valueFrom),
      container: null,
      inside: null,
      seq: 0
    };
  }
  /**
   * 2d. `/Length N 0 R` against a provisional map (last definition by position),
   * so data holding the bytes `endstream` no longer leaves objects inside it
   * looking top-level: the containment sweep runs after this.
   */
  resolveLengths(defs, pending) {
    if (!pending.length) return;
    const text5 = this.text;
    const last3 = /* @__PURE__ */ new Map();
    for (const d of defs) last3.set(d.num, d);
    const memo = { noneLeft: false, from: 0, at: -1 };
    pending.sort((a, b) => a.stream.start - b.stream.start);
    for (const { def, stream, ref } of pending) {
      const n = asInt(last3.get(ref.num)?.value);
      if (n !== void 0 && stream.start + n <= text5.length && closesAt(text5, stream.start + n)) {
        stream.end = stream.start + n;
        stream.confirmed = true;
      } else {
        const end = streamEnd(text5, stream.start, memo);
        if (end < 0) {
          this.stats.unreadable++;
          def.spanEnd = -1;
          continue;
        }
        stream.end = Math.max(stream.start, end);
      }
      def.spanEnd = stream.end;
    }
  }
  /**
   * 2f. One winner per number: a definition not inside another beats a shadow,
   * then the later one wins — what a reader following the latest
   * cross-reference section usually resolves. Everything else is kept, labelled.
   */
  choose(all) {
    const best = /* @__PURE__ */ new Map();
    const losers = [];
    const seen3 = /* @__PURE__ */ new Set();
    const dupes = /* @__PURE__ */ new Set();
    this.stats.objectsCapped = false;
    this.stats.supersededCapped = false;
    const lose = (d) => {
      if (losers.length < MAX_SUPERSEDED) losers.push(d);
      else this.stats.supersededCapped = true;
    };
    for (const d of all) {
      if (d.inside === null) {
        if (seen3.has(d.num)) dupes.add(d.num);
        else seen3.add(d.num);
      }
      const current = best.get(d.num);
      if (!current) {
        if (best.size >= MAX_OBJECTS) {
          this.stats.objectsCapped = true;
          continue;
        }
        best.set(d.num, d);
      } else if (d.inside === null || current.inside !== null) {
        best.set(d.num, d);
        lose(current);
      } else lose(d);
    }
    this.objects = best;
    this.superseded = losers.sort(byPosition).map((obj2) => ({ num: obj2.num, obj: obj2 }));
    this.stats.duplicates = dupes.size;
    this.stats.shadowsUsed = 0;
    for (const d of best.values()) if (d.inside !== null) this.stats.shadowsUsed++;
    this.stats.definitions = all.length;
  }
  lexer(from, to, work, text5 = this.text) {
    this.pendingEscapes.clear();
    return new Lexer(text5, from, to, { work, values: this.values, escaped: this.pendingEscapes });
  }
  mergeEscapes() {
    for (const [name2, n] of this.pendingEscapes) this.escapedNames.set(name2, (this.escapedNames.get(name2) ?? 0) + n);
    this.pendingEscapes.clear();
  }
  // ---- trailer (§3.A.3) ----
  findTrailer() {
    try {
      const found4 = this.viaStartxref();
      if (found4) {
        this.trailer = found4;
        this.trailerFrom = "startxref";
        return;
      }
      const guessed = this.guessTrailer();
      if (guessed) {
        this.trailer = guessed;
        this.trailerFrom = "guessed";
      }
    } catch (error) {
      if (!(error instanceof WorkSpent)) throw error;
    }
  }
  /**
   * The trailer the file's last `startxref` points at. Tried on whatever part of
   * the file was scanned: in a file longer than that, the last 1,024 characters
   * read are not the file's end, so no `startxref` is usually found there and
   * the guess takes over, with its note.
   */
  viaStartxref() {
    const text5 = this.text;
    const tailFrom = Math.max(0, text5.length - 1024);
    const at2 = text5.slice(tailFrom).lastIndexOf("startxref");
    if (at2 < 0) return null;
    let i = skipSpace(text5, tailFrom + at2 + 9, text5.length);
    const digits = i;
    while (i < text5.length && i - digits <= 10 && isDigit(text5.charCodeAt(i))) i++;
    if (i === digits || i - digits > 10) return null;
    const off = Number(text5.slice(digits, i));
    const header = text5.slice(0, 1029).indexOf("%PDF-");
    const places2 = header > 0 && header < 1024 ? [off, off + header] : [off];
    for (const place3 of places2) {
      let p = place3;
      while (p < text5.length && p - place3 < 256 && kind(text5.charCodeAt(p)) === WHITE) p++;
      if (p >= text5.length) continue;
      if (text5.startsWith("xref", p)) {
        const t = text5.indexOf("trailer", p);
        if (t < 0) continue;
        if ((this.indexWork.left -= t - p) < 0) return null;
        const dict = this.trailerAt(t);
        if (dict) return dict;
        continue;
      }
      for (const d of this.defs) {
        if (d.pos === p && isStream(d.value) && asName(d.value.dict.v.get("Type")) === "XRef") return d.value.dict;
      }
    }
    return null;
  }
  /** The dictionary after a `trailer` keyword, or null. */
  trailerAt(t) {
    const from = t + "trailer".length;
    if (from < this.text.length && kind(this.text.charCodeAt(from)) === REGULAR) return null;
    try {
      const v = this.lexer(from, Math.min(this.text.length, from + MAX_OBJECT_WALK), this.indexWork).read();
      this.mergeEscapes();
      return isDict(v) ? v : null;
    } catch (error) {
      if (error instanceof Broken) return null;
      throw error;
    }
  }
  /**
   * The last trailer-shaped dictionary that is not inside an object's value or
   * stream data and not commented out: what a reader that rebuilds a broken
   * file's cross-reference would most likely settle on. Said so in a note.
   */
  guessTrailer() {
    const text5 = this.text;
    const spans = this.spanIndex();
    let best = null;
    let from = text5.length;
    for (let examined = 0; examined < MAX_TRAILERS && from >= 0; examined++) {
      const t = text5.lastIndexOf("trailer", from);
      if (t < 0) break;
      from = t - 1;
      if (spans(t) || commentedOut(text5, t)) continue;
      const dict = this.trailerAt(t);
      if (dict) {
        best = { pos: t, dict };
        break;
      }
    }
    for (const d of this.defs) {
      if (d.inside !== null || !isStream(d.value) || asName(d.value.dict.v.get("Type")) !== "XRef") continue;
      if (best && d.pos < best.pos) continue;
      if (!commentedOut(text5, d.pos)) best = { pos: d.pos, dict: d.value.dict };
    }
    return best?.dict ?? null;
  }
  /** Whether a position lies inside some definition's value or stream data. */
  spanIndex() {
    const defs = this.defs;
    const reach = [];
    let max = -1;
    for (const d of defs) reach.push(max = Math.max(max, d.spanEnd));
    return (at2) => {
      let lo = 0;
      let hi = defs.length - 1;
      let found4 = -1;
      while (lo <= hi) {
        const mid = lo + hi >> 1;
        if (defs[mid].pos <= at2) {
          found4 = mid;
          lo = mid + 1;
        } else hi = mid - 1;
      }
      return found4 >= 0 && reach[found4] > at2;
    };
  }
  findEncryption() {
    const encrypt = this.resolve(this.trailer?.v.get("Encrypt"));
    if (!isDict(encrypt)) return;
    const filter = asName(this.resolve(encrypt.v.get("Filter")));
    if (filter === void 0) return;
    this.encrypted = true;
    this.encryptFilter = filter;
    const v = asInt(this.resolve(encrypt.v.get("V")));
    const strF = this.resolve(encrypt.v.get("StrF"));
    const identity = strF === void 0 || strF === null || asName(strF) === "Identity";
    this.stringsEncrypted = !((v === 4 || v === 5) && identity);
  }
  findRoot() {
    const root = this.resolve(this.trailer?.v.get("Root"));
    if (isDict(root)) {
      this.root = root;
      this.rootFrom = "trailer";
      return;
    }
    let last3;
    for (const d of this.objects.values()) {
      if (!isDict(d.value) || asName(this.resolve(d.value.v.get("Type"))) !== "Catalog") continue;
      if (!last3 || byPosition(d, last3) > 0) last3 = d;
    }
    if (last3 && isDict(last3.value)) {
      this.root = last3.value;
      this.rootFrom = "catalog";
    }
  }
  // ---- object streams (§3.A.4) ----
  async readObjectStreams() {
    const streams = [];
    for (const d of this.defs) {
      if (!isStream(d.value) || asName(this.resolve(d.value.dict.v.get("Type"))) !== "ObjStm") continue;
      if (streams.length >= MAX_OBJSTM) {
        this.stats.objStmCapped = true;
        break;
      }
      streams.push(d);
    }
    this.objectStreams.found = streams.length;
    for (const container of streams) {
      const s = container.value;
      const d = await this.decode(s, OBJSTM_CAP, "objstm");
      if (!d) continue;
      this.objectStreams.read++;
      this.objStmTexts.push(d.text);
      this.unpack(container, s, d.text);
    }
  }
  unpack(container, s, payload) {
    const n = Math.min(asInt(this.resolve(s.dict.v.get("N"))) ?? 0, MAX_OBJSTM_MEMBERS);
    const first = asInt(this.resolve(s.dict.v.get("First")));
    if (first === void 0 || first > payload.length) {
      this.stats.unreadable++;
      return;
    }
    const pairs = [];
    try {
      const lx = this.lexer(0, first, this.work, payload);
      for (let k = 0; k < n; k++) {
        const num2 = asInt(lx.read());
        const off = asInt(lx.read());
        if (num2 === void 0 || off === void 0) break;
        if (num2 <= 2147483647 && first + off <= payload.length) pairs.push({ num: num2, off });
      }
      this.mergeEscapes();
    } catch (error) {
      if (!(error instanceof Broken)) throw error;
    }
    pairs.sort((a, b) => a.off - b.off);
    const kept3 = pairs.filter((p, k) => k === 0 || p.off !== pairs[k - 1].off);
    for (let k = 0; k < kept3.length; k++) {
      const to = k + 1 < kept3.length ? first + kept3[k + 1].off : payload.length;
      try {
        const lx = this.lexer(first + kept3[k].off, to, this.work, payload);
        let v = lx.read();
        while (isOp(v)) v = lx.read();
        this.mergeEscapes();
        this.members.push({
          num: kept3[k].num,
          value: v ?? null,
          pos: container.pos,
          container: container.num,
          inside: container.inside,
          spanEnd: container.pos,
          seq: this.defs.length + this.members.length
        });
      } catch (error) {
        if (error instanceof Broken) this.stats.unreadable++;
        else throw error;
      }
    }
  }
  /** The final winners, members of object streams competing by their container's position. */
  settle() {
    if (this.members.length) this.choose([...this.defs, ...this.members].sort(byPosition));
  }
  // ---- decode (§3.A.5) ----
  async decodeNow(s, cap, use) {
    checkTime(this.work);
    const dict = s.dict.v;
    const filter = this.resolve(dict.get("Filter"));
    const listed3 = filter === void 0 || filter === null ? [] : Array.isArray(filter) ? filter : [filter];
    if (listed3.length > MAX_FILTERS) {
      this.unsupported(LONG_CHAIN);
      return null;
    }
    const decodeParms = this.resolve(dict.get("DecodeParms"));
    const parms = (k) => asDict(this.resolve(Array.isArray(decodeParms) ? decodeParms[k] : k === 0 ? decodeParms : void 0));
    for (let k = 0; k < listed3.length; k++) {
      if ((asNumber(this.resolve(parms(k)?.get("Predictor"))) ?? 1) > 1) {
        this.tally.predictor++;
        return null;
      }
    }
    const stages = [];
    for (let k = 0; k < listed3.length; k++) {
      const raw2 = asName(this.resolve(listed3[k]));
      const name2 = raw2 === void 0 ? void 0 : ABBREVIATIONS.get(raw2) ?? raw2;
      if (name2 === "Crypt") {
        const which = asName(this.resolve(parms(k)?.get("Name")));
        if (which === void 0 || which === "Identity") continue;
      }
      if (name2 !== "FlateDecode" && name2 !== "ASCIIHexDecode" && name2 !== "ASCII85Decode") {
        this.unsupported(name2 === void 0 ? "(not a name)" : name2.slice(0, 32));
        return null;
      }
      stages.push(name2);
    }
    let data = this.bytes.subarray(Math.min(s.start, this.bytes.length), Math.min(s.end, this.bytes.length));
    if (this.encrypted && (stages.length !== 1 || stages[0] !== "FlateDecode" || !zlibHeader(data))) {
      this.tally.encrypted++;
      return null;
    }
    if (stages.length && this.opens >= DECODE_OPENS) {
      this.tally.budget++;
      return null;
    }
    const first = this.room(cap, use);
    if (first.cap <= 0) return this.refuse();
    if (stages.includes("FlateDecode") && typeof DecompressionStream !== "function") {
      this.tally.noInflate++;
      return null;
    }
    if (!stages.length) {
      const out2 = data.subarray(0, first.cap);
      this.charge(use, out2.length);
      const short3 = data.length > out2.length;
      if (short3) this.cut(first.by);
      return { text: latin1(out2), whole: s.confirmed && !short3, endLost: short3 };
    }
    let whole3 = true;
    let endLost = false;
    for (const stage of stages) {
      const room = this.room(cap, use);
      if (room.cap <= 0) return this.refuse();
      let out2;
      if (stage === "FlateDecode") out2 = await this.flate(data, room, use);
      else {
        this.opens++;
        const r = stage === "ASCIIHexDecode" ? asciiHex(data, room.cap) : ascii85(data, room.cap);
        if ((this.work.left -= r.used) < 0) throw new WorkSpent("work");
        this.charge(use, r.out.length);
        if (r.truncated) this.cut(room.by);
        else if (r.bad || !r.ended) this.tally.partial++;
        const ok = !r.truncated && !r.bad && r.ended;
        out2 = { out: r.out, whole: ok, endLost: !ok };
      }
      if (!out2) return null;
      data = out2.out;
      whole3 &&= out2.whole;
      endLost ||= out2.endLost;
    }
    return { text: latin1(data), whole: whole3, endLost };
  }
  /**
   * The two-try ladder (decision 1). Try A is the exact deflate body of a
   * well-formed zlib stream, which ends without an error on every engine
   * measured — Chromium 152 drops the tail of a stream fed its checksum as
   * junk. Try B keeps the checksum, for a /Length that ran a few bytes long.
   *
   * A /Length that counts the EOL in front of `endstream` leaves it on the
   * data, where it fails every try as junk after a whole stream — a raw
   * deflate one with no other try, or a zlib one whose checksum is wrong. So
   * when the data ends in an EOL, try A (or the raw try) without it comes
   * second. One EOL, as closesAt allows: stripping every CR and LF would eat
   * a checksum byte that is one. Ending cleanly there is the decoder's word
   * that nothing was lost, which no checksum the file writes can give (see
   * Decoded.endLost).
   *
   * A /Length that counts more junk than that is cut off once, where the
   * stream seems to end: before the byte whose one-byte write Chromium failed
   * (inflate's junkAt), or, on an engine that fails only the close, as Node
   * does, before the checksum of what came out where it sits in a zlib
   * stream's tail. Only within JUNK_TAIL of the end, so bytes that are not
   * deflate data and fail early cost no pass. Either place is only a guess;
   * the decoder ending cleanly there is what vouches for the end, so a
   * checksum the file writes picks where to look and decides nothing. A cut
   * that does not end cleanly met bad data, not an end, and every try holds
   * the same bytes there: one per stream.
   */
  async flate(data, room, use) {
    const n = data.length;
    const zlib = zlibHeader(data);
    const from = zlib ? 2 : 0;
    const tries = zlib ? n >= 6 ? [data.subarray(2, n - 4), data.subarray(2)] : [data.subarray(2)] : [data];
    const e = n - (data[n - 1] === 10 ? data[n - 2] === 13 ? 2 : 1 : data[n - 1] === 13 ? 1 : 0);
    if (e < n && e >= (zlib ? 6 : 1)) tries.splice(1, 0, zlib ? data.subarray(2, e - 4) : data.subarray(0, e));
    const limit = room.cap + (room.cap >> 10) + INFLATE_SLACK;
    const endOf2 = (input7) => input7.byteOffset - data.byteOffset + input7.length;
    let out2 = new Uint8Array(0);
    let stopped = null;
    let lossy = false;
    const ran = [];
    let cut6 = false;
    const pass = async (input7) => {
      this.inputTotal += input7.length;
      this.opens++;
      const spare = this.opens < DECODE_OPENS && this.inputTotal + input7.length <= DECODE_INPUT_TOTAL;
      const r = await inflate(input7, room.cap, () => spare);
      if (r.retried) {
        this.opens++;
        this.inputTotal += input7.length;
      }
      lossy ||= r.lossy;
      this.charge(use, r.bytes.length);
      checkTime(this.work);
      if (r.bytes.length > out2.length) out2 = r.bytes;
      ran.push(endOf2(input7));
      return { ended: !r.failed || r.truncated, junkAt: r.junkAt, truncated: r.truncated };
    };
    for (const t of tries) {
      const input7 = t.subarray(0, limit);
      if (ran.includes(endOf2(input7))) continue;
      if (this.inputTotal + input7.length > DECODE_INPUT_TOTAL) {
        this.tally.budget++;
        return null;
      }
      const r = await pass(input7);
      if (r.ended) {
        stopped = { end: endOf2(input7), truncated: r.truncated };
        break;
      }
      if (cut6) continue;
      const near2 = r.junkAt > 0 && r.junkAt >= input7.length - JUNK_TAIL;
      const at2 = near2 ? from + r.junkAt : zlib ? adlerAt(data, adler32(out2)) : -1;
      if (at2 <= from || ran.includes(at2) || at2 - from > limit) continue;
      if (this.opens >= DECODE_OPENS || this.inputTotal + at2 - from > DECODE_INPUT_TOTAL) continue;
      cut6 = true;
      const c = await pass(data.subarray(from, at2));
      if (c.ended) {
        stopped = { end: at2, truncated: c.truncated };
        break;
      }
    }
    if (this.encrypted) {
      const sum = adler32(out2);
      const verified = stopped ? !stopped.truncated && stopped.end + 4 <= n && sum === be32(data, stopped.end) : !lossy && adlerAt(data, sum) >= 0;
      if (!verified) {
        this.tally.encrypted++;
        return null;
      }
      this.tally.verified++;
      if (!stopped) this.tally.checksumOnly++;
      return { out: out2, whole: true, endLost: !stopped };
    }
    if (stopped) {
      if (!zlib) this.tally.rawDeflate++;
      if (stopped.truncated) this.cut(room.by);
      return { out: out2, whole: !stopped.truncated, endLost: stopped.truncated };
    }
    if (!zlib) {
      this.tally.notZlib++;
      return null;
    }
    if (!lossy && adlerAt(data, adler32(out2)) >= 0) {
      this.tally.checksumOnly++;
      return { out: out2, whole: true, endLost: true };
    }
    this.tally.partial++;
    return { out: out2, whole: false, endLost: true };
  }
  room(cap, use) {
    const share = DECODE_SHARE[use] - this.spent[use];
    const media = this.media.left;
    const room = Math.min(cap, share, media);
    return { cap: room, by: room === cap ? "cap" : room === media ? "media" : "share" };
  }
  /** Output charged to the file's share for its use and to the message's media budget. */
  charge(use, n) {
    this.spent[use] += n;
    this.media.left -= n;
  }
  refuse() {
    if (this.media.left <= 0) this.tally.messageBudget++;
    else this.tally.budget++;
    return null;
  }
  /**
   * A decode cut short, its first part kept and used. Counted apart from
   * refuse()'s: "not decompressed" about a stream whose text and links were
   * just read is false.
   */
  cut(by2) {
    if (by2 === "cap") this.tally.capped++;
    else this.tally.shortened++;
  }
  unsupported(key8) {
    const map = this.tally.unsupported;
    const other2 = map.has("other") ? 1 : 0;
    const k = map.has(key8) || map.size - other2 < MAX_FILTER_KEYS ? key8 : "other";
    map.set(k, (map.get(k) ?? 0) + 1);
  }
};
function byPosition(a, b) {
  return a.pos - b.pos || a.seq - b.seq;
}
function digitValue(run) {
  let i = 0;
  while (i < run.length - 1 && run.charCodeAt(i) === 48) i++;
  return run.length - i > 10 ? Infinity : Number(run.slice(i));
}
function looseBefore(text5, i, lo) {
  const floor = Math.max(lo, i - 256);
  let j = i;
  while (j > floor) {
    const c = text5.charCodeAt(j - 1);
    if (kind(c) === WHITE) {
      j--;
      continue;
    }
    if (isDigit(c)) return true;
    let line4 = j - 1;
    while (line4 > floor && text5.charCodeAt(line4 - 1) !== 10 && text5.charCodeAt(line4 - 1) !== 13) line4--;
    let percent = line4;
    while (percent < j && text5.charCodeAt(percent) !== 37) percent++;
    if (percent >= j) return false;
    j = percent;
  }
  return false;
}
function commentedOut(text5, at2) {
  for (let i = at2 - 1; i >= Math.max(0, at2 - 256); i--) {
    const c = text5.charCodeAt(i);
    if (c === 10 || c === 13) return false;
    if (c === 37) return true;
  }
  return false;
}
async function openPdf(bytes2, text5, media, work) {
  const doc = new Doc(bytes2, text5, media, work);
  const stage = async (run) => {
    try {
      await run();
    } catch (error) {
      if (error instanceof WorkSpent) doc.workSpent = error.why;
      else if (error instanceof ValueSpent) doc.valueSpent = true;
      else doc.stats.unreadable++;
    }
  };
  await stage(() => doc.index());
  await stage(() => doc.findTrailer());
  await stage(() => doc.findEncryption());
  await stage(() => doc.readObjectStreams());
  await stage(() => doc.settle());
  await stage(() => doc.findRoot());
  return doc;
}

// src/vendor/responder/soc/pdfText.ts
var MiB2 = 2 ** 20;
var MAX_PAGES = 500;
var MAX_TREE_ELEMENTS = 8192;
var MAX_TREE_DEPTH = 32;
var MAX_PARENT_HOPS = 32;
var MAX_CONTENT_PIECES = 1024;
var CONTENT_CAP = 4 * MiB2;
var CMAP_CAP = MiB2;
var PAGE_TEXT_CAP = 2e4;
var MAX_TEXT_CHARS = 6e4;
var MAX_FORM_DEPTH = 8;
var MAX_FORM_RUNS = 2e3;
var MAX_FONTS = 1024;
var MAX_CMAP_ENTRIES = 65536;
var MAX_CMAP_TOTAL = 262144;
var CMAP_FONT_RESERVE = 256;
var MAX_CODESPACE = 64;
var MAX_WIDTH_ENTRIES = 65536;
var MAX_WIDTH_TOTAL = 262144;
var MAX_OPERANDS = 1024;
var LIVE_VALUES = 1e6;
var MAX_GSTATE = 64;
var MAX_ANNOTS = 256;
var MAX_PICTURES = 24;
var SPACE_GAP = 0.2;
var LINE_GAP = 0.5;
var BACK_GAP = 2;
var LISTED = 10;
function tagged(v, t) {
  return typeof v === "object" && v !== null && !Array.isArray(v) && v.t === t;
}
var isOp2 = (v) => tagged(v, "op");
var isDict2 = (v) => tagged(v, "dict");
var isStream2 = (v) => tagged(v, "stream");
var isRef2 = (v) => tagged(v, "ref");
var isWhite = (c) => c === 32 || c === 10 || c === 13 || c === 9 || c === 12 || c === 0;
var inWord = (before2, after7) => before2 > 32 && after7 > 32;
var GAP_CODE = GAP.charCodeAt(0);
function trim(s, n) {
  const kept3 = s.slice(0, n);
  return inWord(s.charCodeAt(n - 1), s.charCodeAt(n)) && !kept3.endsWith(GAP) ? kept3 + GAP : kept3;
}
function spend(work, n) {
  if ((work.left -= n) < 0) throw new WorkSpent("work");
}
var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
var ASCII_NAMES = [
  ..."space exclam quotedbl numbersign dollar percent ampersand quotesingle parenleft parenright asterisk plus comma hyphen period slash zero one two three four five six seven eight nine colon semicolon less equal greater question at".split(
    " "
  ),
  ...LETTERS,
  ..."bracketleft backslash bracketright asciicircum underscore grave".split(" "),
  ...LETTERS.toLowerCase(),
  ..."braceleft bar braceright asciitilde".split(" ")
];
var LATIN1_NAMES = "exclamdown cent sterling currency yen brokenbar section dieresis copyright ordfeminine guillemotleft logicalnot hyphen registered macron degree plusminus twosuperior threesuperior acute mu paragraph periodcentered cedilla onesuperior ordmasculine guillemotright onequarter onehalf threequarters questiondown Agrave Aacute Acircumflex Atilde Adieresis Aring AE Ccedilla Egrave Eacute Ecircumflex Edieresis Igrave Iacute Icircumflex Idieresis Eth Ntilde Ograve Oacute Ocircumflex Otilde Odieresis multiply Oslash Ugrave Uacute Ucircumflex Udieresis Yacute Thorn germandbls agrave aacute acircumflex atilde adieresis aring ae ccedilla egrave eacute ecircumflex edieresis igrave iacute icircumflex idieresis eth ntilde ograve oacute ocircumflex otilde odieresis divide oslash ugrave uacute ucircumflex udieresis yacute thorn ydieresis".split(
  " "
);
var GLYPH_EXTRAS = "bullet 2022 endash 2013 emdash 2014 quoteleft 2018 quoteright 2019 quotedblleft 201C quotedblright 201D quotesinglbase 201A quotedblbase 201E ellipsis 2026 dagger 2020 daggerdbl 2021 perthousand 2030 guilsinglleft 2039 guilsinglright 203A trademark 2122 Euro 20AC florin 0192 circumflex 02C6 tilde 02DC OE 0152 oe 0153 Scaron 0160 scaron 0161 Zcaron 017D zcaron 017E Ydieresis 0178 fraction 2044 dotlessi 0131 Lslash 0141 lslash 0142 breve 02D8 dotaccent 02D9 ring 02DA ogonek 02DB caron 02C7 hungarumlaut 02DD minus 2212 nbspace 00A0 sfthyphen 00AD".split(
  " "
);
var STANDARD_HIGH = "A1 exclamdown A2 cent A3 sterling A4 fraction A5 yen A6 florin A7 section A8 currency A9 quotesingle AA quotedblleft AB guillemotleft AC guilsinglleft AD guilsinglright AE fi AF fl B1 endash B2 dagger B3 daggerdbl B4 periodcentered B6 paragraph B7 bullet B8 quotesinglbase B9 quotedblbase BA quotedblright BB guillemotright BC ellipsis BD perthousand BF questiondown C1 grave C2 acute C3 circumflex C4 tilde C5 macron C6 breve C7 dotaccent C8 dieresis CA ring CB cedilla CD hungarumlaut CE ogonek CF caron D0 emdash E1 AE E3 ordfeminine E8 Lslash E9 Oslash EA OE EB ordmasculine F1 ae F5 dotlessi F8 lslash F9 oslash FA oe FB germandbls".split(
  " "
);
var GLYPHS = /* @__PURE__ */ new Map();
var glyph = (name2, text5) => {
  if (!GLYPHS.has(name2)) GLYPHS.set(name2, text5);
};
ASCII_NAMES.forEach((name2, i) => glyph(name2, String.fromCharCode(32 + i)));
LATIN1_NAMES.forEach((name2, i) => glyph(name2, String.fromCharCode(161 + i)));
for (let i = 0; i < GLYPH_EXTRAS.length; i += 2) {
  glyph(GLYPH_EXTRAS[i], String.fromCharCode(parseInt(GLYPH_EXTRAS[i + 1], 16)));
}
for (const ligature of ["fi", "fl", "ff", "ffi", "ffl"]) glyph(ligature, ligature);
var UNI_NAME = /^uni((?:[0-9A-F]{4})+)$/;
var U_NAME = /^u([0-9A-F]{4,6})$/;
function glyphCode(name2) {
  const uni = UNI_NAME.exec(name2);
  if (uni) {
    let out2 = "";
    for (let i = 0; i < uni[1].length; i += 4) {
      const unit = parseInt(uni[1].slice(i, i + 4), 16);
      if (unit > 55295 && unit < 57344) return void 0;
      out2 += String.fromCharCode(unit);
    }
    return out2;
  }
  const u = U_NAME.exec(name2);
  if (!u) return void 0;
  const point = parseInt(u[1], 16);
  return point <= 1114111 && (point < 55296 || point > 57343) ? String.fromCodePoint(point) : void 0;
}
function glyphText(name2) {
  const direct = GLYPHS.get(name2) ?? glyphCode(name2);
  if (direct !== void 0) return direct;
  const dot3 = name2.indexOf(".");
  const parts4 = (dot3 < 0 ? name2 : name2.slice(0, dot3)).split("_");
  if (dot3 < 0 && parts4.length === 1) return void 0;
  let out2 = "";
  for (const part2 of parts4) {
    const text5 = GLYPHS.get(part2) ?? glyphCode(part2);
    if (text5 === void 0) return void 0;
    out2 += text5;
  }
  return out2 || void 0;
}
var control = (c) => c < 32 || c >= 127 && c <= 159;
var STANDARD_NAMES = [];
ASCII_NAMES.forEach((name2, i) => STANDARD_NAMES[32 + i] = name2);
STANDARD_NAMES[39] = "quoteright";
STANDARD_NAMES[96] = "quoteleft";
for (let i = 0; i < STANDARD_HIGH.length; i += 2) STANDARD_NAMES[parseInt(STANDARD_HIGH[i], 16)] = STANDARD_HIGH[i + 1];
var STANDARD = Array.from({ length: 256 }, (_, code) => {
  const name2 = STANDARD_NAMES[code];
  return name2 === void 0 ? void 0 : glyphText(name2);
});
function byteTable(label) {
  try {
    const text5 = new TextDecoder(label).decode(Uint8Array.from({ length: 256 }, (_, i) => i));
    return Array.from(text5, (c) => control(c.charCodeAt(0)) ? void 0 : c);
  } catch {
    return null;
  }
}
var WIN_ANSI = byteTable("windows-1252");
var MAC_ROMAN = byteTable("macintosh");
function baseEncoding(name2) {
  const table3 = name2 === "WinAnsiEncoding" ? WIN_ANSI : name2 === "MacRomanEncoding" ? MAC_ROMAN : name2 === "StandardEncoding" ? STANDARD : null;
  return table3 ? { table: table3, assumed: false } : { table: STANDARD, assumed: true };
}
var STANDARD_14_LATIN = /* @__PURE__ */ new Set([
  "Times-Roman",
  "Times-Bold",
  "Times-Italic",
  "Times-BoldItalic",
  "Helvetica",
  "Helvetica-Bold",
  "Helvetica-Oblique",
  "Helvetica-BoldOblique",
  "Courier",
  "Courier-Bold",
  "Courier-Oblique",
  "Courier-BoldOblique"
]);
var SUBSET_PREFIX = /^[A-Z]{6}\+/;
var UCS2_CMAP = /^Uni.*-(UCS2|UTF16)-[HV]$/;
var NO_FONT = {
  bytes: 1,
  ranges: [],
  shortest: 1,
  unicode: null,
  capped: false,
  table: null,
  assumed: null,
  ucs2: false,
  width: () => 500,
  scale: 1e-3
};
function codeLength(font, s, i) {
  if (font.bytes) return font.bytes;
  for (const r of font.ranges) {
    const n = r.lo.length;
    let k = 0;
    while (k < n && i + k < s.length && s.charCodeAt(i + k) >= r.lo[k] && s.charCodeAt(i + k) <= r.hi[k]) k++;
    if (k === n) return n;
  }
  return font.shortest;
}
function codeOf(s) {
  if (s === void 0 || s.length < 1 || s.length > 4) return void 0;
  let code = 0;
  for (let i = 0; i < s.length; i++) code = code * 256 + s.charCodeAt(i);
  return code;
}
var byteList = (s) => Array.from(s, (c) => c.charCodeAt(0));
function units(s) {
  const out2 = [];
  const odd = s.length % 2 === 1;
  for (let i = 0; i < s.length && out2.length < 64; i += odd ? 1 : 2) {
    out2.push(odd ? s.charCodeAt(i) : s.charCodeAt(i) << 8 | s.charCodeAt(i + 1));
  }
  return out2;
}
var COMPAT = /[\ufb00-\ufb06\u2e80-\u2fdf]/g;
var letters = (s) => stripGap(s.replace(COMPAT, (c) => c.normalize("NFKC")));
var CMAP_SECTIONS = /* @__PURE__ */ new Set(["begincodespacerange", "beginbfchar", "beginbfrange"]);
var Sink = class {
  s = "";
  lastEndX = 0;
  lastEndY = 0;
  lastH = 1;
  /**
   * The next text starts a new line. 'form': a line break a page-level form's
   * edge puts in, not one its position calls for (see separate).
   */
  breakNext = false;
  /** Something since its last text was not read, so the next word starts from a GAP (see Painter.skip). */
  gap = false;
  /** It ends in a U+FFFD this reader wrote for a code it could not decode (see Painter.write). */
  unknown = false;
  /** The cap it stopped at; 0 while it has room. */
  stopped = 0;
};
var WORD = /\S/;
function mark(sink) {
  if (sink.s.charCodeAt(sink.s.length - 1) !== GAP_CODE) sink.s += GAP;
}
var IDENTITY = [1, 0, 0, 1, 0, 0];
var freshState = () => ({ font: NO_FONT, size: 0, tc: 0, tw: 0, th: 1, tl: 0, tr: 0, ctm: IDENTITY });
function mul(a, b) {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4],
    a[4] * b[1] + a[5] * b[3] + b[5]
  ];
}
function firstFilter(v, doc) {
  const name2 = asName(doc.resolve(Array.isArray(v) ? v[0] : v));
  return name2 === void 0 ? "(none)" : `/${name2}`;
}
var Painter = class {
  constructor(r, page2) {
    this.r = r;
    this.page = page2;
  }
  r;
  page;
  visible = new Sink();
  hidden = new Sink();
  st = freshState();
  tm = [...IDENTITY];
  tlm = [...IDENTITY];
  gstack = [];
  /** Saves past MAX_GSTATE, not kept: the Q matching one restores nothing. */
  dropped = 0;
  /** A save was not kept, so no state after it is trusted: text it would hide is kept visible (see show). */
  stateLost = false;
  operands = [];
  running = /* @__PURE__ */ new Set();
  hiddenAnnot = false;
  /** Where the string show() is reading starts, until it draws its first character (see write). */
  lead;
  async paint(t) {
    const doc = this.r.doc;
    const resources = t.resources === null ? this.r.inherited(t.dict) : t.resources;
    checkTime(doc.work);
    const raw2 = t.dict.v.get("Contents");
    const contents = doc.resolve(raw2);
    const pieces = Array.isArray(contents) ? contents : raw2 === void 0 ? [] : [raw2];
    if (pieces.length > MAX_CONTENT_PIECES) this.r.contentCapped.add(this.page);
    for (const piece of pieces.slice(0, MAX_CONTENT_PIECES)) {
      checkTime(doc.work);
      const s = doc.resolve(piece);
      if (!isStream2(s)) {
        this.r.missing++;
        this.skip();
        continue;
      }
      const d = await doc.decode(s, CONTENT_CAP, "text");
      if (d) await this.run(d, resources, 0);
      else this.skip();
    }
    if (pieces.length > MAX_CONTENT_PIECES) this.skip();
    await this.annotations(t, resources);
  }
  async annotations(t, resources) {
    const doc = this.r.doc;
    const annots = asArray(doc.resolve(t.dict.v.get("Annots"))) ?? [];
    if (annots.length > MAX_ANNOTS) this.r.annotsCapped.add(this.page);
    for (const raw2 of annots.slice(0, MAX_ANNOTS)) {
      const a = doc.resolve(raw2);
      if (!isDict2(a)) continue;
      if (this.page.number !== null) this.r.annotPages.set(a, this.page.number);
      const normal = doc.resolve(asDict(doc.resolve(a.v.get("AP")))?.get("N"));
      const state = asName(doc.resolve(a.v.get("AS")));
      const ap = isStream2(normal) ? normal : state === void 0 ? void 0 : doc.resolve(asDict(normal)?.get(state));
      if (!isStream2(ap)) continue;
      const flags = asInt(doc.resolve(a.v.get("F"))) ?? 0;
      this.visible.gap = this.hidden.gap = false;
      await this.form(ap, resources, 0, (flags & 34) !== 0);
    }
  }
  /**
   * A form XObject, or an annotation appearance when `hiddenAnnot` is given. An
   * appearance is drawn on its own, so it starts from the default text state; a
   * form inherits the state it is drawn in. Either way that state comes back
   * unchanged, and its text is set off by a line break on both sides — in each
   * buffer it writes to, marked where a form's goes straight on from the page's
   * (see separate). One it writes nothing to is left as it was, so
   * `(…microsoftonline.co) Tj ET /Empty Do BT … (m.evil-split.com/owa) Tj` is
   * one address, as a reader draws it.
   */
  async form(s, resources, depth, hiddenAnnot) {
    const r = this.r;
    checkTime(r.doc.work);
    const capped = depth >= MAX_FORM_DEPTH || this.running.has(s) || r.formRuns >= MAX_FORM_RUNS;
    if (capped) r.formsSkipped++;
    else r.formRuns++;
    const d = capped ? null : await r.doc.decode(s, CONTENT_CAP, "text");
    if (!d) {
      if (hiddenAnnot === void 0) this.skip(true);
      else this.page.unread++;
      return;
    }
    const sinks = [this.visible, this.hidden];
    const before2 = sinks.map((sink) => ({ length: sink.s.length, breakNext: sink.breakNext }));
    const saved = {
      st: this.st,
      tm: this.tm,
      tlm: this.tlm,
      gstack: this.gstack,
      dropped: this.dropped,
      operands: this.operands,
      hiddenAnnot: this.hiddenAnnot
    };
    this.st = hiddenAnnot === void 0 ? { ...this.st } : freshState();
    this.tm = [...this.tm];
    this.tlm = [...this.tlm];
    this.gstack = [];
    this.dropped = 0;
    this.operands = [];
    if (hiddenAnnot !== void 0) this.hiddenAnnot = hiddenAnnot;
    this.running.add(s);
    const edge = hiddenAnnot === void 0 ? "form" : true;
    for (const sink of sinks) sink.breakNext = edge;
    try {
      await this.run(d, asDict(r.doc.resolve(s.dict.v.get("Resources"))) ?? resources, depth + 1);
    } finally {
      this.running.delete(s);
      ({
        st: this.st,
        tm: this.tm,
        tlm: this.tlm,
        gstack: this.gstack,
        dropped: this.dropped,
        operands: this.operands
      } = saved);
      this.hiddenAnnot = saved.hiddenAnnot;
      sinks.forEach((sink, i) => {
        if (sink.s.length === before2[i].length) sink.breakNext = before2[i].breakNext;
      });
    }
    sinks.forEach((sink, i) => {
      if (sink.s.length > before2[i].length) sink.breakNext = edge;
    });
  }
  /** One piece of content. A value that cannot be parsed stops this piece, not the page. */
  async run(d, resources, depth) {
    const text5 = d.text;
    const values = { left: LIVE_VALUES };
    const lx = new Lexer(text5, 0, text5.length, { work: this.r.doc.work, values });
    try {
      for (let t = lx.read(); t !== void 0; t = lx.read()) {
        if (!isOp2(t)) {
          if (this.operands.length >= MAX_OPERANDS) this.clear(values);
          this.operands.push(t);
          continue;
        }
        if (t.v === "BI") {
          if (!this.inlineImage(lx, text5)) break;
        } else {
          const pending = this.op(t.v, resources, depth);
          if (pending) await pending;
        }
        this.clear(values);
      }
    } catch (error) {
      if (!(error instanceof Broken) && !(error instanceof ValueSpent)) throw error;
      this.r.brokenPieces++;
      this.skip();
    }
    if (d.endLost) this.skip();
  }
  /**
   * Something the page draws was not read here: a piece or form not found, not
   * decoded or skipped, the rest of one after a value that stops it or an
   * error, or what its decode lost at the end. So each buffer's last word may
   * be only the first part of one — `https://login.microsoftonline.co`, where
   * the file goes on `m.evil-split.test/owa` — and the next text may finish a
   * word the missing part began. Both are kept and marked: a GAP right after the
   * last word, and the next word starts from one — the same mark where it goes
   * straight on, a new one after the space or break its position calls for —
   * so phish.ts leaves them out of the indicators. No GAP after a word a form's
   * line break closed, or before a `form` not run (its text would start on a
   * new line here), but the next text still starts from one; none in a buffer
   * the cap stopped, whose cut put() marked.
   */
  skip(form2 = false) {
    this.page.unread++;
    for (const sink of [this.visible, this.hidden]) {
      if (sink.stopped) continue;
      if (!form2 && !sink.breakNext && sink.s.charCodeAt(sink.s.length - 1) > 32) mark(sink);
      sink.gap = true;
    }
  }
  clear(values) {
    this.operands.length = 0;
    values.left = LIVE_VALUES;
  }
  op(name2, resources, depth) {
    const ops = this.operands;
    const num2 = (k) => asNumber(ops[ops.length - k]);
    const last3 = ops[ops.length - 1];
    const st2 = this.st;
    switch (name2) {
      case "BT":
        this.tm = [...IDENTITY];
        this.tlm = [...IDENTITY];
        break;
      case "Td":
        this.move(num2(2), num2(1));
        break;
      case "TD": {
        const ty = num2(1);
        if (ty !== void 0) st2.tl = -ty;
        this.move(num2(2), ty);
        break;
      }
      case "T*":
        this.move(0, -st2.tl);
        break;
      case "Tm": {
        const m2 = [6, 5, 4, 3, 2, 1].map(num2);
        if (m2.every((v) => v !== void 0)) {
          this.tm = m2;
          this.tlm = [...this.tm];
        }
        break;
      }
      case "Tc":
        st2.tc = num2(1) ?? st2.tc;
        break;
      case "Tw":
        st2.tw = num2(1) ?? st2.tw;
        break;
      case "Tz": {
        const z = num2(1);
        if (z !== void 0) st2.th = z / 100;
        break;
      }
      case "TL":
        st2.tl = num2(1) ?? st2.tl;
        break;
      case "Tr":
        st2.tr = num2(1) ?? st2.tr;
        break;
      case "Tf": {
        st2.size = num2(1) ?? st2.size;
        const font = asName(ops[ops.length - 2]);
        return font === void 0 ? void 0 : this.setFont(font, resources);
      }
      case "Tj":
        this.showString(last3);
        break;
      case "'":
        this.move(0, -st2.tl);
        this.showString(last3);
        break;
      case '"':
        st2.tw = num2(3) ?? st2.tw;
        st2.tc = num2(2) ?? st2.tc;
        this.move(0, -st2.tl);
        this.showString(last3);
        break;
      case "TJ":
        this.showArray(asArray(last3));
        break;
      case "cm": {
        const m2 = [6, 5, 4, 3, 2, 1].map(num2);
        if (m2.every((v) => v !== void 0)) st2.ctm = mul(m2, st2.ctm);
        break;
      }
      case "q":
        if (this.gstack.length < MAX_GSTATE) this.gstack.push({ ...st2 });
        else {
          this.dropped++;
          if (!this.stateLost) {
            this.stateLost = true;
            this.page.unread++;
            this.r.stateCapped.add(this.page);
          }
        }
        break;
      case "Q":
        if (this.dropped) this.dropped--;
        else this.st = this.gstack.pop() ?? st2;
        break;
      case "Do":
        return this.draw(last3, resources, depth);
      default:
    }
    return void 0;
  }
  move(tx, ty) {
    if (tx === void 0 || ty === void 0) return;
    const m2 = this.tlm;
    this.tlm = [m2[0], m2[1], m2[2], m2[3], m2[4] + tx * m2[0] + ty * m2[2], m2[5] + tx * m2[1] + ty * m2[3]];
    this.tm = [...this.tlm];
  }
  setFont(name2, resources) {
    const doc = this.r.doc;
    const dict = doc.resolve(asDict(doc.resolve(resources?.get("Font")))?.get(name2));
    if (!isDict2(dict)) {
      this.r.missing++;
      this.st.font = NO_FONT;
      return void 0;
    }
    const cached = this.r.fonts.get(dict);
    if (cached) {
      this.st.font = cached;
      return void 0;
    }
    return this.loadFont(dict);
  }
  async loadFont(dict) {
    const st2 = this.st;
    st2.font = await this.r.font(dict);
  }
  draw(nameValue, resources, depth) {
    const doc = this.r.doc;
    const name2 = asName(nameValue);
    if (name2 === void 0) return void 0;
    const xobjects = asDict(doc.resolve(resources?.get("XObject")));
    const raw2 = xobjects?.get(name2);
    const xo = doc.resolve(raw2);
    if (!isStream2(xo)) {
      this.r.missing++;
      if (raw2 !== void 0 || resources === void 0 || resources.has("XObject") && !xobjects) this.skip(true);
      return void 0;
    }
    const dict = xo.dict.v;
    const subtype = asName(doc.resolve(dict.get("Subtype")));
    if (subtype === "Form") return this.form(xo, resources, depth);
    if (subtype === "Image") {
      this.picture({
        filter: firstFilter(doc.resolve(dict.get("Filter")), doc),
        width: asInt(doc.resolve(dict.get("Width"))) ?? null,
        height: asInt(doc.resolve(dict.get("Height"))) ?? null,
        where: isRef2(raw2) ? doc.where(raw2.num) : "",
        offset: xo.start
      });
    }
    return void 0;
  }
  picture(p) {
    if (this.page.pictures.length < MAX_PICTURES) this.page.pictures.push(p);
    else this.r.picturesCapped.add(this.page);
  }
  /** `BI … ID data EI`. False when the data has no end this reader can find: the rest of the piece is unread. */
  inlineImage(lx, text5) {
    const doc = this.r.doc;
    const dict = /* @__PURE__ */ new Map();
    for (; ; ) {
      const key8 = lx.read();
      if (key8 === void 0) return this.unclosed();
      if (isOp2(key8)) {
        if (key8.v === "ID") break;
        continue;
      }
      const k = asName(key8);
      if (k === void 0) continue;
      const v = lx.read();
      if (v === void 0) return this.unclosed();
      if (isOp2(v)) {
        if (v.v === "ID") break;
        continue;
      }
      dict.set(k, v);
    }
    let at2 = lx.pos;
    if (isWhite(text5.charCodeAt(at2))) at2++;
    this.picture({
      filter: firstFilter(dict.get("F") ?? dict.get("Filter"), doc),
      width: asInt(dict.get("W") ?? dict.get("Width")) ?? null,
      height: asInt(dict.get("H") ?? dict.get("Height")) ?? null,
      where: "inline image",
      offset: null
    });
    const n = asInt(dict.get("L") ?? dict.get("Length"));
    let end = -1;
    if (n !== void 0) {
      end = at2 + n;
      while (isWhite(text5.charCodeAt(end))) end++;
      spend(doc.work, end - at2 - n);
      if (!text5.startsWith("EI", end) || end + 2 < text5.length && !isWhite(text5.charCodeAt(end + 2))) end = -1;
    }
    for (let from = at2; ; ) {
      const j = text5.indexOf("EI", from);
      spend(doc.work, (j < 0 ? text5.length : j + 2) - from);
      if (j < 0) return this.unclosed();
      if (j === end || isWhite(text5.charCodeAt(j - 1)) && (j + 2 >= text5.length || isWhite(text5.charCodeAt(j + 2)))) {
        lx.pos = j + 2;
        return true;
      }
      from = j + 1;
    }
  }
  unclosed() {
    this.r.inlineUnclosed++;
    this.skip();
    return false;
  }
  showString(v) {
    const s = asString(v);
    if (s === void 0) return;
    this.show(s);
    if (v.cut) {
      this.r.stringsCut++;
      this.skip();
    }
  }
  showArray(items2) {
    for (const item of items2 ?? []) {
      if (typeof item !== "number") {
        this.showString(item);
        continue;
      }
      const k = -item / 1e3 * this.st.size * this.st.th;
      this.tm[4] += k * this.tm[0];
      this.tm[5] += k * this.tm[1];
    }
  }
  show(bytes2) {
    const st2 = this.st;
    const tm = this.tm;
    const on = mul(tm, st2.ctm);
    const h = Math.abs(st2.size) * Math.hypot(on[2], on[3]);
    const unseen = (st2.tr === 3 || st2.tr === 7 || h === 0) && !this.stateLost;
    const sink = unseen || this.hiddenAnnot ? this.hidden : this.visible;
    const hEff = h || 1;
    this.lead = { on, h: hEff };
    const font = st2.font;
    const work = this.r.doc.work;
    const cost = font.bytes ? 1 : 1 + font.ranges.length;
    for (let i = 0; i < bytes2.length; ) {
      const n = Math.min(codeLength(font, bytes2, i), bytes2.length - i);
      let code = 0;
      for (let k = 0; k < n; k++) code = code * 256 + bytes2.charCodeAt(i + k);
      i += n;
      spend(work, cost);
      if (!sink.stopped) this.emit(sink, font, code);
      const tx = (font.width(code) * font.scale * st2.size + st2.tc + (n === 1 && code === 32 ? st2.tw : 0)) * st2.th;
      tm[4] += tx * tm[0];
      tm[5] += tx * tm[1];
    }
    if (this.lead) {
      this.lead = void 0;
      return;
    }
    const end = mul(tm, st2.ctm);
    sink.lastEndX = end[4];
    sink.lastEndY = end[5];
    sink.lastH = hEff;
  }
  emit(sink, font, code) {
    const page2 = this.page;
    const hidden2 = sink === this.hidden;
    const mapped = font.unicode?.get(code);
    if (mapped !== void 0) {
      this.write(sink, letters(mapped));
      return;
    }
    const fromTable = font.capped ? void 0 : font.table?.[code];
    if (fromTable !== void 0) {
      if (this.write(sink, letters(fromTable)) && font.assumed?.[code]) {
        if (hidden2) page2.hiddenAssumed++;
        else page2.assumed++;
      }
      return;
    }
    if (font.ucs2 && !font.capped) {
      this.write(sink, letters(String.fromCharCode(code)));
      return;
    }
    if (this.write(sink, "\uFFFD", true)) {
      if (hidden2) page2.hiddenUndecoded++;
      else page2.undecoded++;
    }
  }
  /**
   * A code's text. The first a string draws brings the space or break before
   * it, and a GAP goes in where one is due:
   * - before the first word after a gap. Spaces alone close no word there: what
   *   was not read may be drawn anywhere.
   * - on both sides of a run of U+FFFD this reader writes for codes it could
   *   not decode (`unknown`), where a word touches it. That is the reader's own
   *   loss — `secure.paypal.co�.verify-acct.net` would list a host the file
   *   never names — unlike a U+FFFD the file maps, which is its own claim.
   */
  write(sink, text5, unknown = false) {
    if (!text5 || sink.stopped) return false;
    if (this.lead) {
      this.separate(sink, this.lead.on, this.lead.h);
      this.lead = void 0;
      if (sink.stopped) return false;
    }
    if (unknown) {
      if (sink.gap || !sink.unknown && sink.s.charCodeAt(sink.s.length - 1) > 32) mark(sink);
      sink.gap = false;
      const kept3 = this.put(sink, text5);
      sink.unknown = true;
      return kept3;
    }
    if (sink.unknown && WORD.test(text5.charAt(0))) mark(sink);
    if (!sink.gap) return this.put(sink, text5);
    const at2 = text5.search(WORD);
    if (at2 < 0) return this.put(sink, text5);
    if (at2 > 0 && !this.put(sink, text5.slice(0, at2))) return false;
    mark(sink);
    sink.gap = false;
    return this.put(sink, text5.slice(at2));
  }
  /** The space or line break between the sink's last text and a string drawn at `on`, `h` high, if any. */
  separate(sink, on, h) {
    if (sink.s.length) {
      const len = Math.hypot(on[0], on[1]) || 1;
      const dx = on[4] - sink.lastEndX;
      const dy = on[5] - sink.lastEndY;
      const along = (dx * on[0] + dy * on[1]) / len;
      const across = (dy * on[0] - dx * on[1]) / len;
      const newLine = Math.abs(across) > LINE_GAP * Math.max(h, sink.lastH);
      const space2 = along > SPACE_GAP * h || along < -BACK_GAP * h;
      const lastWord = sink.s.charCodeAt(sink.s.length - 1) > 32;
      if (sink.breakNext || newLine) {
        if (sink.breakNext === "form" && !newLine && !space2 && lastWord) {
          mark(sink);
          sink.gap = true;
        }
        this.put(sink, "\n");
      } else if (space2 && lastWord) this.put(sink, " ");
    }
    sink.breakNext = false;
  }
  /** False when the sink is full; from then on its text is dropped, and a cut inside a word is marked. */
  put(sink, text5) {
    if (sink.stopped) return false;
    sink.unknown = false;
    const cap = Math.min(PAGE_TEXT_CAP, this.r.share);
    if (sink.s.length + text5.length <= cap) {
      sink.s += text5;
      return true;
    }
    const room = Math.max(0, cap - sink.s.length);
    sink.s += text5.slice(0, room);
    sink.stopped = cap;
    if (inWord(sink.s.charCodeAt(sink.s.length - 1), text5.charCodeAt(room))) {
      mark(sink);
      if (sink === this.hidden) this.page.hiddenCut = true;
      else this.page.textCut = true;
    }
    return false;
  }
};
function tidy(s) {
  return s.split("\n").map((line4) => line4.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
var DECODED = /[^\s�\ue000]/;
var RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
function pageList(pages) {
  const labels = [...pages].map((p) => p.number === null ? p.where : String(p.number));
  const shown6 = labels.slice(0, LISTED).join(", ");
  return labels.length > LISTED ? `${shown6} and ${labels.length - LISTED} more` : shown6;
}
var Reader = class {
  constructor(doc) {
    this.doc = doc;
  }
  doc;
  pages = [];
  annotPages = /* @__PURE__ */ new Map();
  fonts = /* @__PURE__ */ new Map();
  cmaps = /* @__PURE__ */ new Map();
  /** The per-buffer cap: PAGE_TEXT_CAP until the file's text outgrows MAX_TEXT_CHARS, then the fair share. */
  share = PAGE_TEXT_CAP;
  formRuns = 0;
  pageCount = null;
  cmapLeft = MAX_CMAP_TOTAL;
  widthLeft = MAX_WIDTH_TOTAL;
  targets = 0;
  orphans = 0;
  fallback = false;
  treeCapped = false;
  textCapped = false;
  fontsCapped = 0;
  missing = 0;
  cmapDropped = 0;
  widthsDropped = 0;
  formsSkipped = 0;
  inlineUnclosed = 0;
  brokenPieces = 0;
  stringsCut = 0;
  contentCapped = /* @__PURE__ */ new Set();
  stateCapped = /* @__PURE__ */ new Set();
  annotsCapped = /* @__PURE__ */ new Set();
  picturesCapped = /* @__PURE__ */ new Set();
  pageCut = /* @__PURE__ */ new Set();
  async read() {
    const targets = this.collect();
    for (const t of targets.slice(0, MAX_PAGES)) {
      const page2 = {
        number: t.number,
        where: t.num === null ? "" : this.doc.where(t.num),
        text: "",
        hidden: "",
        textCut: false,
        hiddenCut: false,
        unread: 0,
        undecoded: 0,
        assumed: 0,
        hiddenUndecoded: 0,
        hiddenAssumed: 0,
        pictures: []
      };
      this.pages.push(page2);
      const painter = new Painter(this, page2);
      let stop = false;
      try {
        await painter.paint(t);
      } catch (error) {
        painter.skip();
        if (error instanceof WorkSpent) {
          this.doc.workSpent = error.why;
          stop = true;
        }
      }
      page2.text = tidy(painter.visible.s);
      page2.hidden = tidy(painter.hidden.s);
      if (painter.visible.stopped === PAGE_TEXT_CAP || painter.hidden.stopped === PAGE_TEXT_CAP) this.pageCut.add(page2);
      this.fairShare();
      if (stop) break;
    }
  }
  /** Tree pages in tree order, then page objects the tree does not reach; or every page object, when there is no tree. */
  collect() {
    const doc = this.doc;
    const rawTop = doc.root?.v.get("Pages");
    const top2 = doc.resolve(rawTop);
    const found4 = [];
    const visited = /* @__PURE__ */ new Set();
    if (isDict2(top2)) {
      this.pageCount = asInt(doc.resolve(top2.v.get("Count"))) ?? null;
      try {
        this.walk(top2, isRef2(rawTop) ? rawTop.num : null, found4, visited);
      } catch (error) {
        if (!(error instanceof WorkSpent)) throw error;
        doc.workSpent = error.why;
      }
    }
    const byPosition2 = [];
    for (const [num2, obj2] of doc.objects) {
      const v = obj2.value;
      if (!isDict2(v) || visited.has(v) || asName(doc.resolve(v.v.get("Type"))) !== "Page") continue;
      byPosition2.push({ pos: obj2.pos, target: { dict: v, num: num2, resources: null, number: null } });
    }
    const loose = byPosition2.sort((a, b) => a.pos - b.pos).map((p) => p.target);
    let targets;
    if (found4.length) {
      found4.forEach((t, k) => t.number = k + 1);
      this.orphans = loose.length;
      targets = [...found4, ...loose];
    } else {
      this.fallback = loose.length > 0;
      loose.forEach((t, k) => t.number = k + 1);
      targets = loose;
    }
    this.targets = targets.length;
    return targets;
  }
  /**
   * Depth first, children taken one element at a time: kid arrays can be shared
   * between nodes and millions long, so nothing is copied, and every element
   * examined counts toward one cap for the whole tree.
   */
  walk(top2, num2, out2, visited) {
    const doc = this.doc;
    const stack = [];
    const visit = (node, n, inherited, depth) => {
      visited.add(node);
      const resources = asDict(doc.resolve(node.v.get("Resources"))) ?? inherited;
      const kids = asArray(doc.resolve(node.v.get("Kids")));
      if (!kids) out2.push({ dict: node, num: n, resources, number: null });
      else if (depth >= MAX_TREE_DEPTH) this.treeCapped = true;
      else stack.push({ kids, index: 0, num: n, resources, depth });
    };
    visit(top2, num2, void 0, 0);
    let examined = 0;
    while (stack.length) {
      const frame = stack[stack.length - 1];
      if (frame.index >= frame.kids.length) {
        stack.pop();
        continue;
      }
      if (examined >= MAX_TREE_ELEMENTS) {
        this.treeCapped = true;
        return;
      }
      examined++;
      spend(doc.work, 1);
      const raw2 = frame.kids[frame.index++];
      const kid = doc.resolve(raw2);
      if (isDict2(kid) && !visited.has(kid)) {
        visit(kid, isRef2(raw2) ? raw2.num : frame.num, frame.resources, frame.depth + 1);
      }
    }
  }
  /** A page's own /Resources, or the nearest one up its /Parent chain. */
  inherited(page2) {
    const seen3 = /* @__PURE__ */ new Set();
    let node = page2;
    for (let hops = 0; hops <= MAX_PARENT_HOPS && isDict2(node) && !seen3.has(node); hops++) {
      seen3.add(node);
      const resources = asDict(this.doc.resolve(node.v.get("Resources")));
      if (resources) return resources;
      node = this.doc.resolve(node.v.get("Parent"));
    }
    return void 0;
  }
  /**
   * Once the text kept passes MAX_TEXT_CHARS, every buffer is trimmed to the
   * largest share q that fits, and later buffers are read up to q. The result
   * equals trimming at the end, but memory stays bounded — and three pages of
   * filler cannot push the fourth page's lure out of the file's text.
   */
  fairShare() {
    let total = 0;
    let longest = 0;
    for (const p of this.pages) {
      total += p.text.length + p.hidden.length;
      longest = Math.max(longest, p.text.length, p.hidden.length);
    }
    if (total <= MAX_TEXT_CHARS) return;
    const kept3 = (q) => {
      let n = 0;
      for (const p of this.pages) n += Math.min(p.text.length, q) + Math.min(p.hidden.length, q);
      return n;
    };
    let lo = 0;
    let hi = longest;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (kept3(mid) <= MAX_TEXT_CHARS) lo = mid;
      else hi = mid - 1;
    }
    for (const p of this.pages) {
      if (p.text.length > lo) {
        p.textCut = inWord(p.text.charCodeAt(lo - 1), p.text.charCodeAt(lo));
        p.text = trim(p.text, lo);
      }
      if (p.hidden.length > lo) {
        p.hiddenCut = inWord(p.hidden.charCodeAt(lo - 1), p.hidden.charCodeAt(lo));
        p.hidden = trim(p.hidden, lo);
      }
    }
    this.share = Math.min(this.share, lo);
    this.textCapped = true;
  }
  async font(dict) {
    const cached = this.fonts.get(dict);
    if (cached) return cached;
    if (this.fonts.size >= MAX_FONTS) {
      this.fontsCapped++;
      return NO_FONT;
    }
    const toUnicode = this.doc.resolve(dict.v.get("ToUnicode"));
    const unicode = isStream2(toUnicode) ? await this.cmap(toUnicode) : null;
    const d = dict.v;
    const font = asName(this.doc.resolve(d.get("Subtype"))) === "Type0" ? await this.type0(d, unicode) : this.simple(d, unicode);
    this.fonts.set(dict, font);
    return font;
  }
  async type0(d, unicode) {
    const doc = this.doc;
    const encoding = doc.resolve(d.get("Encoding"));
    const name2 = asName(encoding);
    const identity = name2 === "Identity-H" || name2 === "Identity-V";
    const ucs2 = name2 !== void 0 && UCS2_CMAP.test(name2);
    let ranges = [];
    if (!identity && !ucs2) {
      ranges = isStream2(encoding) ? (await this.cmap(encoding))?.ranges ?? [] : unicode?.ranges ?? [];
    }
    const cid = asDict(doc.resolve(asArray(doc.resolve(d.get("DescendantFonts")))?.[0]));
    const dw = asNumber(doc.resolve(cid?.get("DW"))) ?? 1e3;
    const widths2 = identity ? this.cidWidths(asArray(doc.resolve(cid?.get("W")))) : /* @__PURE__ */ new Map();
    return {
      bytes: ranges.length ? 0 : 2,
      ranges,
      shortest: ranges.length ? Math.min(...ranges.map((r) => r.lo.length)) : 2,
      unicode: unicode?.map ?? null,
      capped: unicode?.capped ?? false,
      table: null,
      assumed: null,
      ucs2,
      width: (code) => widths2.get(code) ?? dw,
      scale: 1e-3
    };
  }
  simple(d, unicode) {
    const doc = this.doc;
    const descriptor = asDict(doc.resolve(d.get("FontDescriptor")));
    const encoding = doc.resolve(d.get("Encoding"));
    const encodingDict = isDict2(encoding) ? encoding.v : void 0;
    let base;
    if (encodingDict) base = baseEncoding(asName(doc.resolve(encodingDict.get("BaseEncoding"))));
    else if (asName(encoding) !== void 0) base = baseEncoding(asName(encoding));
    else {
      const fontName = (asName(doc.resolve(d.get("BaseFont"))) ?? "").replace(SUBSET_PREFIX, "");
      const flags = asInt(doc.resolve(descriptor?.get("Flags"))) ?? 0;
      const symbolic = (flags & 4) !== 0 && (flags & 32) === 0 && !unicode;
      if (STANDARD_14_LATIN.has(fontName)) base = { table: STANDARD, assumed: false };
      else if (fontName.startsWith("Symbol") || fontName.startsWith("ZapfDingbats") || symbolic) {
        base = { table: [], assumed: false };
      } else base = { table: STANDARD, assumed: true };
    }
    const table3 = base.table.slice();
    const assumed = new Uint8Array(256).fill(base.assumed ? 1 : 0);
    let code = -1;
    for (const item of asArray(doc.resolve(encodingDict?.get("Differences"))) ?? []) {
      spend(doc.work, 1);
      if (typeof item === "number") {
        code = Number.isSafeInteger(item) && item >= 0 && item <= 255 ? item : -1;
        continue;
      }
      const name2 = asName(item);
      if (name2 === void 0 || code < 0 || code > 255) continue;
      table3[code] = glyphText(name2);
      assumed[code] = 0;
      code++;
    }
    const widths2 = asArray(doc.resolve(d.get("Widths")));
    const first = asInt(doc.resolve(d.get("FirstChar"))) ?? 0;
    const missing2 = asNumber(doc.resolve(descriptor?.get("MissingWidth"))) ?? 500;
    const matrix = asArray(doc.resolve(d.get("FontMatrix")));
    const type3 = asName(doc.resolve(d.get("Subtype"))) === "Type3";
    return {
      bytes: 1,
      ranges: [],
      shortest: 1,
      unicode: unicode?.map ?? null,
      capped: unicode?.capped ?? false,
      table: table3,
      assumed,
      ucs2: false,
      width: (c) => asNumber(doc.resolve(widths2?.[c - first])) ?? missing2,
      scale: type3 ? asNumber(doc.resolve(matrix?.[0])) ?? 1e-3 : 1e-3
    };
  }
  /** A CIDFont's /W, both `c [w …]` and `c1 c2 w`, one unit of work per entry. */
  cidWidths(w) {
    const doc = this.doc;
    const out2 = /* @__PURE__ */ new Map();
    let room = Math.min(MAX_WIDTH_ENTRIES, this.widthLeft);
    let dropped = false;
    const set2 = (cid, width) => {
      if (room <= 0) {
        dropped = true;
        return false;
      }
      spend(doc.work, 1);
      room--;
      this.widthLeft--;
      if (width !== void 0) out2.set(cid, width);
      return true;
    };
    const items2 = w ?? [];
    for (let i = 0; i < items2.length; ) {
      const first = asInt(doc.resolve(items2[i]));
      const next = doc.resolve(items2[i + 1]);
      if (Array.isArray(next)) {
        if (first !== void 0) {
          for (let k = 0; k < next.length; k++) if (!set2(first + k, asNumber(doc.resolve(next[k])))) break;
        }
        i += 2;
        continue;
      }
      const last3 = asInt(next);
      if (first !== void 0 && last3 !== void 0) {
        const width = asNumber(doc.resolve(items2[i + 2]));
        for (let c = first; c <= last3; c++) if (!set2(c, width)) break;
      }
      i += 3;
    }
    if (dropped) this.widthsDropped++;
    return out2;
  }
  async cmap(s) {
    if (this.cmaps.has(s)) return this.cmaps.get(s) ?? null;
    const d = await this.doc.decode(s, CMAP_CAP, "text");
    const out2 = d ? this.parseCMap(d.text) : null;
    this.cmaps.set(s, out2);
    return out2;
  }
  /**
   * The parts of a CMap this reader uses: codespace ranges and bf mappings.
   * `usecmap` and everything else is ignored. A value it cannot parse ends the
   * CMap there, keeping what came before it.
   */
  parseCMap(text5) {
    const work = this.doc.work;
    const map = /* @__PURE__ */ new Map();
    const ranges = [];
    const values = { left: LIVE_VALUES };
    const lx = new Lexer(text5, 0, text5.length, { work, values });
    let section = "";
    let entries = 0;
    let dropped = false;
    let capped = false;
    const args = [];
    const room = () => Math.min(MAX_CMAP_ENTRIES - entries, Math.max(this.cmapLeft, CMAP_FONT_RESERVE - entries));
    const took = (n) => {
      spend(work, n);
      entries += n;
      this.cmapLeft -= n;
    };
    try {
      for (let t = lx.read(); t !== void 0; t = lx.read()) {
        if (isOp2(t)) {
          section = CMAP_SECTIONS.has(t.v) ? t.v : "";
          args.length = 0;
          values.left = LIVE_VALUES;
          continue;
        }
        if (!section) continue;
        args.push(t);
        if (args.length < (section === "beginbfrange" ? 3 : 2)) continue;
        const [a, b, c] = args;
        args.length = 0;
        values.left = LIVE_VALUES;
        if (section === "begincodespacerange") {
          const lo2 = asString(a);
          const hi2 = asString(b);
          const kept3 = lo2 !== void 0 && hi2 !== void 0 && lo2.length === hi2.length && lo2.length >= 1 && lo2.length <= 4;
          if (!kept3) continue;
          if (ranges.length < MAX_CODESPACE) ranges.push({ lo: byteList(lo2), hi: byteList(hi2) });
          else dropped = true;
          continue;
        }
        const lo = codeOf(asString(a));
        if (section === "beginbfchar") {
          const dst2 = asString(b);
          if (lo === void 0 || dst2 === void 0) continue;
          if (room() < 1) capped = true;
          else {
            took(1);
            map.set(lo, String.fromCharCode(...units(dst2)));
          }
          continue;
        }
        const hi = codeOf(asString(b));
        if (lo === void 0 || hi === void 0 || lo > hi) continue;
        const count2 = hi - lo + 1;
        if (Array.isArray(c)) {
          const want = Math.min(c.length, count2);
          const n2 = Math.min(want, room());
          if (n2 < want) capped = true;
          took(n2);
          for (let k = 0; k < n2; k++) {
            const dst2 = asString(c[k]);
            if (dst2 !== void 0) map.set(lo + k, String.fromCharCode(...units(dst2)));
          }
          continue;
        }
        const dst = asString(c);
        const u = dst === void 0 ? [] : units(dst);
        if (!u.length) continue;
        const prefix = String.fromCharCode(...u.slice(0, -1));
        const lastUnit = u[u.length - 1];
        const n = Math.min(count2, room());
        if (n < count2) capped = true;
        took(n);
        for (let k = 0; k < n; k++) map.set(lo + k, prefix + String.fromCharCode(lastUnit + k));
      }
    } catch (error) {
      if (!(error instanceof Broken) && !(error instanceof ValueSpent)) throw error;
    }
    if (dropped || capped) this.cmapDropped++;
    return { map, ranges: ranges.sort((a, b) => a.lo.length - b.lo.length), capped };
  }
  /** §5.3, in that order. */
  notes() {
    const out2 = [];
    const pages = this.pages;
    if (this.fallback) {
      out2.push(
        "The page tree could not be followed from the document catalog, so pages were taken in file order from objects marked /Type /Page; page numbers here may not match a reader's."
      );
    }
    if (!this.targets) {
      const { found: found4, read: read3 } = this.doc.objectStreams;
      const unread3 = read3 < found4 ? `${found4 - read3} compressed object stream(s) could not be read` : this.doc.stats.objStmCapped ? "only the first 1024 object streams were opened" : "";
      out2.push(
        unread3 ? `No page object was found among the objects read; ${unread3}, so pages packed there are unread, not absent.` : "No page objects were found, so no page text was read."
      );
    }
    if (this.treeCapped) {
      out2.push(
        "The page tree was followed only through its first 8192 entries or 32 levels; pages past that were not read \u2014 unread, not absent."
      );
    }
    if (this.orphans) {
      out2.push(
        `${this.orphans} object(s) marked /Type /Page are not in the page tree read here; their text was read and is listed apart, because a reader following that tree does not show them.`
      );
    }
    if (this.targets > MAX_PAGES) {
      const declared = this.pageCount ? `; the document declares ${this.pageCount}` : "";
      out2.push(`Text was read from the first 500 pages only${declared}. The rest is unread, not absent.`);
    }
    if (this.textCapped) {
      out2.push(
        `Page text was cut to 60000 characters for this file, shared evenly: each page's text (and invisible text) was kept up to its first ${this.share} characters. The rest is not kept here \u2014 not absent.`
      );
    }
    if (this.pageCut.size) {
      out2.push(
        `The text or invisible text of page(s) ${pageList(this.pageCut)} ran past 20000 characters and stops there.`
      );
    }
    const unread2 = pages.filter((p) => p.unread > 0);
    if (unread2.length) {
      out2.push(
        `The drawing instructions of page(s) ${pageList(unread2)} could not all be read (the reasons are in the notes around this one), so text on them is unread, not absent.`
      );
    }
    const undecoded = pages.filter((p) => p.undecoded + p.hiddenUndecoded > 0);
    if (undecoded.length) {
      const n = undecoded.reduce((sum, p) => sum + p.undecoded + p.hiddenUndecoded, 0);
      out2.push(
        `${n} character(s) on page(s) ${pageList(undecoded)} are drawn in fonts with no /ToUnicode map and no encoding this reader can use (a CID font such as Identity-H without a map, a symbol font, a font whose /ToUnicode map this reader did not keep whole, or a font this reader did not find or did not keep), so they are shown as \uFFFD \u2014 not decoded, not absent.`
      );
    }
    const assumed = pages.reduce((sum, p) => sum + p.assumed + p.hiddenAssumed, 0);
    if (assumed) {
      out2.push(
        `${assumed} character(s) are drawn in fonts that declare neither a /ToUnicode map nor an /Encoding; they were read as the standard Latin encoding, which is an assumption \u2014 where such a font was built with its own encoding, those letters may not be the ones the page shows.`
      );
    }
    if (this.fontsCapped) out2.push("This file uses more than 1024 fonts; text in the fonts past that was not decoded.");
    if (this.cmapDropped) {
      out2.push(
        "A font's /ToUnicode map was larger than this reader keeps (65536 codes per font, 262144 per file); characters in such a font that the part kept does not map are shown as \uFFFD \u2014 not decoded, not absent."
      );
    }
    if (this.widthsDropped) {
      out2.push(
        "A font's width table was larger than this reader keeps (65536 entries per font, 262144 per file); spaces between words drawn in it may be missing or extra."
      );
    }
    if (this.contentCapped.size) {
      out2.push(
        `Page(s) ${pageList(this.contentCapped)} list more than 1024 content streams; those past that were not read \u2014 unread, not absent.`
      );
    }
    if (this.annotsCapped.size) {
      out2.push(
        `Page(s) ${pageList(this.annotsCapped)} list more than 256 annotations; those past that were not read \u2014 unread, not absent.`
      );
    }
    if (this.formsSkipped) {
      out2.push(
        `${this.formsSkipped} Form XObject(s) or annotation appearance(s) were not read: nested deeper than 8, drawn from inside themselves, or past 2000 drawings for this file. Text inside them is unread, not absent.`
      );
    }
    if (this.inlineUnclosed) {
      out2.push(
        `${this.inlineUnclosed} content stream(s) held an inline image whose end this reader could not find, so text after it on that page was not read.`
      );
    }
    if (this.brokenPieces) {
      out2.push(
        `${this.brokenPieces} content stream(s) held a value this reader could not parse (never closed, nested more than 64 deep, or more than 1000000 values between two drawing instructions), so text after it in that stream was not read \u2014 unread, not absent.`
      );
    }
    if (this.stringsCut) {
      out2.push(
        `${this.stringsCut} string(s) the pages draw are longer than 1 MiB; only the first MiB of each was read, so text past that is unread, not absent.`
      );
    }
    if (this.stateCapped.size) {
      out2.push(
        `Page(s) ${pageList(this.stateCapped)} save the graphics state (q) more than 64 levels deep; the states past that were not kept, so from there on text in an invisible mode or at zero size is listed as visible, and its spacing may be misread.`
      );
    }
    if (this.missing) {
      out2.push(
        `${this.missing} content stream(s), font(s) or form(s) the pages name were not found among the objects read, or were found as another kind of object, so what they hold is not listed.`
      );
    }
    if (this.picturesCapped.size) {
      out2.push(`Page(s) ${pageList(this.picturesCapped)} draw more than 24 pictures; only the first 24 are listed.`);
    }
    const whole3 = pages.filter((p) => p.number !== null && p.unread === 0);
    if (whole3.length && !whole3.some((p) => DECODED.test(p.text) || DECODED.test(p.hidden))) {
      const pics = whole3.filter((p) => p.pictures.length).slice(0, 3).map((p) => {
        const f = p.pictures[0];
        const size3 = f.width !== null && f.height !== null ? `, ${f.width}\xD7${f.height}` : "";
        return `Page ${p.number} draws ${p.pictures.length} picture(s) (${f.filter}${size3}, ${f.where})`;
      }).join("; ");
      out2.push(
        `No page read whole drew text this reader could decode.${pics ? ` ${pics}.` : ""} A picture of text or of a code \u2014 a scanned letter, a QR code \u2014 is not read for words here.`
      );
    }
    const rtl = pages.filter((p) => RTL.test(p.text) || RTL.test(p.hidden));
    if (rtl.length) {
      out2.push(
        `Page(s) ${pageList(rtl)} hold right-to-left script (Hebrew, Arabic and the like). Files draw it left to right, glyph by glyph, and it is listed here as drawn, so its letters and words read reversed from reading order; left-to-right runs inside it, such as addresses and numbers, read as written.`
      );
    }
    if (pages.length) {
      out2.push(
        "Page text is what the file's fonts say their characters are, in the order the page's drawing instructions write them: usually, not always, reading order. A file can map a glyph to any character, so this is what the file claims its text is, not a reading of the page as drawn. Spaces and line breaks are inferred from positions, so an address the page wraps across two lines is read as two pieces, and two words drawn close together can read as one; indicators taken from page text can be cut or joined there. Text drawn out of sight \u2014 white on white, off the page, under a picture, or in optional content switched off \u2014 is not told apart here; only the invisible text mode (/Tr 3 and 7), zero-size text and hidden annotations are, and that text is listed separately."
      );
    }
    return out2;
  }
};
async function readPageText(doc) {
  const reader = new Reader(doc);
  try {
    await reader.read();
  } catch (error) {
    if (error instanceof WorkSpent) doc.workSpent = error.why;
  }
  return { pages: reader.pages, pageCount: reader.pageCount, notes: reader.notes(), annotPages: reader.annotPages };
}

// src/vendor/responder/soc/pdf.ts
var SCAN_CAP = 16 * 1024 * 1024;
var HEADER_WINDOW = 1024;
var MAX_IMAGES = 24;
var MAX_IMAGE_TOTAL = 12 * 1024 * 1024;
var MAX_URIS = 200;
var MAX_URI_CHARS = 4096;
var STRING_BUDGET = SCAN_CAP;
var MAX_SCAN_MATCHES = 4096;
var STREAM_LOOKAHEAD = 4096;
var NAME_END = "[\\s\\x00()<>\\[\\]{}/%]";
var MARKER_SOURCE = `/(${MARKER_NAMES.join("|")})(?=${NAME_END}|$)`;
var IMAGE_FILTER_SOURCE = `/(DCTDecode|JPXDecode)(?=${NAME_END}|$)`;
var URI_SOURCE = `/URI(?=${NAME_END}|$)`;
var ESCAPES2 = { n: "\n", r: "\r", t: "	", b: "\b", f: "\f" };
var PDF_WHITESPACE = "\0	\n\f\r ";
var DIRECT_LENGTH = new RegExp(`/Length[${PDF_WHITESPACE}]+(\\d{1,10})(?![\\s\\d]*R)`);
function readPdf(bytes2) {
  if (bytes2.length < 8) return null;
  const truncated = bytes2.length > SCAN_CAP;
  const scan = truncated ? bytes2.subarray(0, SCAN_CAP) : bytes2;
  const text5 = latin1(scan);
  const matched = /%PDF-(\d+\.\d+)/.exec(text5.slice(0, HEADER_WINDOW + 16));
  const header = matched && matched.index < HEADER_WINDOW ? matched : null;
  const structural = text5.includes("endobj") && text5.includes("%%EOF");
  if (!header && !structural) return null;
  const facts2 = {
    version: header ? header[1] : "",
    encrypted: false,
    markers: [],
    uris: [],
    images: [],
    notes: []
  };
  let failed = false;
  const section = (read3) => {
    try {
      read3();
    } catch {
      failed = true;
    }
  };
  section(() => {
    facts2.markers = census(text5);
    facts2.encrypted = facts2.markers.some((m2) => m2.name === "/Encrypt");
  });
  blindSpots(facts2, header ? header.index : -1, truncated, bytes2.length);
  section(() => {
    facts2.uris = readUris(text5, facts2.notes);
  });
  section(() => {
    facts2.images = readImages(scan, text5, facts2.notes);
  });
  if (failed) {
    facts2.notes.push("This scan stopped early on a structure it could not read, so what is listed above is partial.");
  }
  facts2.notes.push(SCAN_CAVEAT, NO_VERDICT);
  return facts2;
}
var SCAN_CAVEAT = "This is a byte scan, not a PDF parse: it resolves nothing and counts a name wherever it appears, including inside a string or a comment. A name written with hex escapes (/J#61vaScript is /JavaScript to a reader) is not decoded here, so a marker hidden that way is not counted.";
var NO_VERDICT = "Nothing above is a verdict, and no absence here is evidence of safety \u2014 what this scan cannot see, it did not look for.";
function census(text5) {
  const counts = /* @__PURE__ */ new Map();
  const re2 = new RegExp(MARKER_SOURCE, "g");
  for (let m2 = re2.exec(text5); m2; m2 = re2.exec(text5)) counts.set(m2[1], (counts.get(m2[1]) ?? 0) + 1);
  const out2 = [];
  for (const name2 of MARKER_NAMES) {
    const count2 = counts.get(name2) ?? 0;
    if (count2 > 0) out2.push({ name: `/${name2}`, count: count2 });
  }
  return out2;
}
function blindSpots(facts2, headerAt, truncated, size3) {
  const objstm = facts2.markers.find((m2) => m2.name === "/ObjStm");
  if (objstm) {
    facts2.notes.push(
      `The name /ObjStm appears ${objstm.count} time(s) here. A scan cannot see inside a compressed object stream, so any /JavaScript, /OpenAction or /URI stored in one is missing from the list above \u2014 read that as "not visible", not as "not present".`
    );
  }
  if (facts2.encrypted) {
    facts2.notes.push(
      "The name /Encrypt appears here, so this file's strings and streams may be encrypted. Anything read above may therefore be incomplete, and bytes that look like noise here can decode to something else in a reader."
    );
  }
  if (truncated) {
    facts2.notes.push(`This file is ${size3} bytes and only the first ${SCAN_CAP} were scanned; the rest was not read.`);
  }
  if (headerAt > 0) {
    facts2.notes.push(`The %PDF header is at offset ${headerAt}, not at the start of the file.`);
  }
  if (headerAt < 0) {
    facts2.notes.push(
      `No %PDF header in the first ${HEADER_WINDOW} bytes. This was read as a PDF on its object structure alone, so the version is not recorded.`
    );
  }
}
function readUris(text5, notes) {
  const out2 = [];
  const seen3 = /* @__PURE__ */ new Set();
  const re2 = new RegExp(URI_SOURCE, "g");
  const budget = { left: STRING_BUDGET };
  let capped = false;
  let cut6 = false;
  let unclosed = 0;
  let unread2 = 0;
  let unresolved = 0;
  for (let m2 = re2.exec(text5); m2; m2 = re2.exec(text5)) {
    let i = m2.index + m2[0].length;
    while (i < text5.length && PDF_WHITESPACE.includes(text5[i])) i++;
    const opener = text5[i];
    if (opener !== "(" && !(opener === "<" && text5[i + 1] !== "<")) {
      if (!afterActionType(text5, m2.index)) unresolved++;
      continue;
    }
    const read3 = opener === "(" ? literalString(text5, i, budget) : hexString(text5, i, budget);
    if (read3 === null) {
      if (budget.left > 0) unclosed++;
      else unread2++;
      continue;
    }
    if (!read3.value || seen3.has(read3.value)) continue;
    if (out2.length >= MAX_URIS) {
      capped = true;
      break;
    }
    if (read3.cut) cut6 = true;
    seen3.add(read3.value);
    out2.push(read3.cut ? read3.value + GAP : read3.value);
  }
  if (capped) {
    notes.push(
      `Stopped after ${MAX_URIS} URLs; this scan stopped there, so /URI entries past that point are not listed.`
    );
  }
  if (cut6) notes.push(`At least one /URI string ran past ${MAX_URI_CHARS} characters and is listed cut short.`);
  if (unclosed) {
    notes.push(
      `${unclosed} /URI string(s) were never closed before the end of the bytes this scan read; nothing from them is listed.`
    );
  }
  if (unread2) {
    notes.push(
      `${unread2} /URI string(s) were not read: this scan walks at most ${STRING_BUDGET} bytes in total looking for the ends of strings, and earlier strings in this file spent it. Whether those close, and what they carry, is unknown here \u2014 their absence from the list above says nothing about them.`
    );
  }
  if (unresolved) {
    notes.push(
      `${unresolved} /URI name(s) were followed by something this scan does not read as a string \u2014 an object reference (/URI 12 0 R) is one such form, and this scan follows none of them. Nothing was read at those, so whatever they carry is not in the list above.`
    );
  }
  return out2;
}
function afterActionType(text5, at2) {
  let k = at2;
  while (k > 0 && PDF_WHITESPACE.includes(text5[k - 1])) k--;
  return k >= 2 && text5[k - 2] === "/" && text5[k - 1] === "S";
}
function literalString(text5, open2, budget) {
  const limit = Math.min(text5.length, open2 + budget.left);
  let depth = 0;
  let out2 = "";
  let cut6 = false;
  const add2 = (s) => {
    if (out2.length < MAX_URI_CHARS) out2 += s;
    else cut6 = true;
  };
  for (let i = open2; i < limit; i++) {
    const c = text5[i];
    if (c === "\\") {
      const next = text5[i + 1];
      if (next === void 0) break;
      const octal = /[0-7]/.test(next) ? (/^[0-7]{1,3}/.exec(text5.slice(i + 1, i + 4)) ?? [""])[0] : "";
      if (octal) {
        add2(String.fromCharCode(parseInt(octal, 8)));
        i += octal.length;
        continue;
      }
      i += 1;
      if (next === "\n") continue;
      if (next === "\r") {
        if (text5[i + 1] === "\n") i += 1;
        continue;
      }
      add2(ESCAPES2[next] ?? next);
      continue;
    }
    if (c === "(") {
      depth++;
      if (depth === 1) continue;
    }
    if (c === ")") {
      depth--;
      if (depth === 0) {
        budget.left -= i + 1 - open2;
        return { value: out2, cut: cut6 };
      }
    }
    add2(c);
  }
  budget.left -= limit - open2;
  return null;
}
function hexString(text5, open2, budget) {
  const limit = Math.min(text5.length, open2 + budget.left);
  let out2 = "";
  let cut6 = false;
  let half = -1;
  for (let i = open2 + 1; i < limit; i++) {
    const code = text5.charCodeAt(i);
    if (code === 62) {
      budget.left -= i + 1 - open2;
      return { value: half < 0 || cut6 || !out2 ? out2 : out2 + GAP, cut: cut6 };
    }
    const digit = code >= 48 && code <= 57 ? code - 48 : code >= 65 && code <= 70 ? code - 55 : code >= 97 && code <= 102 ? code - 87 : -1;
    if (digit < 0) continue;
    if (half < 0) {
      half = digit;
      continue;
    }
    if (out2.length < MAX_URI_CHARS) out2 += String.fromCharCode(half * 16 + digit);
    else cut6 = true;
    half = -1;
  }
  budget.left -= limit - open2;
  return null;
}
var IMAGE_STARTS = [
  [255, 216],
  [0, 0, 0, 12, 106, 80, 32, 32, 13, 10, 135, 10],
  [255, 79, 255, 81]
];
function wholeImage(scan, start3, end) {
  if (end > scan.length || scan[end - 2] !== 255 || scan[end - 1] !== 217) return false;
  return IMAGE_STARTS.some((sig) => end - start3 >= sig.length + 2 && sig.every((b, i) => scan[start3 + i] === b));
}
function readImages(scan, text5, notes) {
  const out2 = [];
  const seen3 = /* @__PURE__ */ new Set();
  const re2 = new RegExp(IMAGE_FILTER_SOURCE, "g");
  const memo = { noneLeft: false, from: 0, at: -1 };
  let total = 0;
  let examined = 0;
  let overrun = false;
  let capped = false;
  let oversized = 0;
  let missed = 0;
  let empty2 = 0;
  let unverified = 0;
  let bySearch = 0;
  let nested = 0;
  let keptEnd = 0;
  for (let m2 = re2.exec(text5); m2; m2 = re2.exec(text5)) {
    if (++examined > MAX_SCAN_MATCHES) {
      overrun = true;
      break;
    }
    if (out2.length >= MAX_IMAGES) {
      capped = true;
      break;
    }
    const start3 = streamDataStart(text5, m2.index + m2[0].length);
    if (start3 < 0) {
      missed++;
      continue;
    }
    if (seen3.has(start3)) continue;
    seen3.add(start3);
    if (start3 < keptEnd) {
      nested++;
      continue;
    }
    const declared = directLength(dictBefore(text5, m2.index, start3));
    let end;
    let unconfirmed = false;
    if (declared !== null && start3 + declared <= text5.length && closesAt(text5, start3 + declared)) {
      end = start3 + declared;
    } else {
      end = streamEnd(text5, start3, memo);
      if (end < 0) {
        missed++;
        continue;
      }
      unconfirmed = true;
    }
    if (end <= start3) {
      empty2++;
      continue;
    }
    if (end - start3 > MAX_IMAGE_TOTAL - total) {
      oversized = end - start3;
      break;
    }
    if (unconfirmed && end > start3 && !wholeImage(scan, start3, end)) {
      unverified++;
      continue;
    }
    total += end - start3;
    if (unconfirmed) bySearch++;
    keptEnd = end;
    out2.push({ offset: start3, bytes: scan.subarray(start3, end), filter: `/${m2[1]}` });
  }
  if (overrun) {
    notes.push(
      `Stopped after examining ${MAX_SCAN_MATCHES} /DCTDecode or /JPXDecode entries; this scan stopped looking there, so any image stream past that point is unread rather than absent.`
    );
  }
  if (capped) {
    notes.push(
      `Stopped after ${MAX_IMAGES} image(s), which is this scan's cap; this scan stopped looking there, so any image stream past that point is unread rather than absent.`
    );
  }
  if (oversized) {
    notes.push(
      `Stopped at an image stream of ${oversized} bytes: taking it would put this scan past the ${MAX_IMAGE_TOTAL} bytes of image data it will hold. That stream and any after it were not extracted.`
    );
  }
  if (missed) {
    notes.push(
      `${missed} /DCTDecode or /JPXDecode entr(ies) were not extracted: this scan looks for the 'stream' keyword within ${STREAM_LOOKAHEAD} bytes of the filter name and an 'endstream' after it, and did not find both. That is where this scan stopped looking, not proof there is no image there.`
    );
  }
  if (unverified) {
    notes.push(
      `${unverified} /DCTDecode or /JPXDecode entr(ies) had no usable declared length, and the bytes before the next 'endstream' could not be confirmed to begin and end as a complete image. They were not extracted \u2014 that is a stream this scan could not take safely, not a stream that is absent.`
    );
  }
  if (empty2) {
    notes.push(
      `${empty2} /DCTDecode or /JPXDecode entr(ies) held nothing but line-ending bytes between 'stream' and 'endstream', so there was no image in them to extract.`
    );
  }
  if (nested) {
    notes.push(
      `${nested} /DCTDecode or /JPXDecode entr(ies) begin inside the data of an image already extracted. This scan hands back each byte of the file in at most one picture, so they were not extracted as pictures of their own \u2014 unread as pictures here, not absent.`
    );
  }
  if (bySearch) {
    notes.push(
      `${bySearch} extracted image(s) had no direct /Length this scan could read (none, an indirect reference, or one written where this scan does not look for it), or had one that did not end at an 'endstream' keyword, so each was cut at the next 'endstream' keyword and kept only because it begins and ends as a complete image. One whose data held those nine bytes would still be cut there, so its hash could be of a prefix of the image in the document.`
    );
  }
  if (!out2.length) {
    notes.push(
      "Only /DCTDecode (JPEG) and /JPXDecode (JPEG 2000) streams are extracted as pictures, and none was extracted here. An image stored any other way, /FlateDecode included, is not read, so none drawn is not none present."
    );
  }
  return out2;
}
function directLength(window2) {
  const m2 = DIRECT_LENGTH.exec(window2);
  return m2 ? Number(m2[1]) : null;
}
function dictBefore(text5, filterAt, dataAt) {
  const from = Math.max(0, filterAt - STREAM_LOOKAHEAD);
  const before2 = text5.slice(from, filterAt);
  const cut6 = Math.max(before2.lastIndexOf("obj"), before2.lastIndexOf("stream"), before2.lastIndexOf(">>"));
  return text5.slice(cut6 < 0 ? from : from + cut6, dataAt);
}
function streamDataStart(text5, from) {
  const limit = Math.min(text5.length, from + STREAM_LOOKAHEAD);
  const hay = text5.slice(from, limit);
  for (let at2 = hay.indexOf("stream"); at2 >= 0; at2 = hay.indexOf("stream", at2 + 1)) {
    const i = from + at2;
    if (i >= 3 && text5.startsWith("end", i - 3)) continue;
    let j = i + "stream".length;
    if (text5[j] === "\r") j++;
    if (text5[j] === "\n") j++;
    return j;
  }
  return -1;
}
var MAX_LINKS = 200;
var MAX_ACTIONS = 200;
var MAX_TRIGGERS = 8;
var MAX_CANDIDATES = 1e4;
var MAX_SCRIPTS = 10;
var SCRIPT_CAP = 2 ** 20;
var SCRIPT_SHARE = 4 * 2 ** 20;
var MAX_EMBEDDED = 100;
var MAX_EMBEDDED_READ = 24;
var EMBED_CAP = 8 * 2 ** 20;
var HEAD2 = 512;
var MAX_FIELDS = 100;
var MAX_FIELD_NODES = 1e3;
var MAX_FIELD_DEPTH = 16;
var MAX_FIELD_VALUE = 1e3;
var MAX_NAME_TREE_NODES = 1024;
var MAX_WALK_DEPTH = 32;
var MAX_NEXT_CHAIN = 16;
var MAX_SHOWN = 4096;
var MAX_SHOWN_NAME = 256;
var REF_HOPS2 = 8;
var ACTION_TYPES = /* @__PURE__ */ new Set([
  "JavaScript",
  "Launch",
  "GoToR",
  "GoToE",
  "SubmitForm",
  "ImportData",
  "RichMediaExecute",
  "URI"
]);
var AA_EVENTS = /* @__PURE__ */ new Map([
  ["O", "when opened"],
  ["C", "when closed, or when recalculated"],
  ["E", "when the pointer enters"],
  ["X", "when the pointer leaves"],
  ["D", "when the mouse button is pressed"],
  ["U", "when the mouse button is released"],
  ["Fo", "when focused"],
  ["Bl", "when focus leaves"],
  ["PO", "when its page opens"],
  ["PC", "when its page closes"],
  ["PV", "when its page becomes visible"],
  ["PI", "when its page stops being visible"],
  ["K", "on a keystroke in the field"],
  ["F", "before the field is formatted"],
  ["V", "when the field value changes"],
  ["WC", "before the document closes"],
  ["WS", "before the document is saved"],
  ["DS", "after the document is saved"],
  ["WP", "before the document is printed"],
  ["DP", "after the document is printed"]
]);
var FILE_NAME_KEYS = ["UF", "F", "Unix", "Mac", "DOS"];
var FIELD_TYPES = /* @__PURE__ */ new Set(["Tx", "Btn", "Ch", "Sig"]);
var INFO_KEYS = ["Title", "Author", "Producer", "Creator", "CreationDate", "ModDate"];
var DEEP_CAVEAT = "The names counted above come from a byte scan, which counts a name wherever its bytes appear \u2014 inside a string or a comment too. The object read parsed this file's objects, found by searching for their 'obj' keywords rather than through the cross-reference table, and decompressed only the streams it needed. Nothing was rendered, fetched or run.";
var OBJECT_READ_PARTIAL = "The object read stopped on a structure it could not read, so what it lists is partial.";
function dictOf(v) {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return void 0;
  return v.t === "dict" ? v : v.t === "stream" ? v.dict : void 0;
}
function streamOf(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v) && v.t === "stream" ? v : void 0;
}
function stringOf(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v) && v.t === "str" ? v : void 0;
}
function spend2(work) {
  if (--work.left < 0) throw new WorkSpent("work");
  if ((work.left & 1023) === 0) checkTime(work);
}
var inWord2 = (before2, after7) => before2 > 32 && after7 > 32;
function shown2(tally2, s, max) {
  if (s.length <= max) return s;
  tally2.shownCut = true;
  return s.slice(0, max);
}
async function readPdfObjects(bytes2, facts2, media, message) {
  const start3 = Math.max(0, Math.min(WORK_BUDGET, message.left));
  const shared = message.left < WORK_BUDGET;
  const work = { left: start3, until: Math.min(performance.now() + FILE_PDF_MS, message.until ?? Infinity) };
  try {
    const scan = bytes2.length > SCAN_CAP ? bytes2.subarray(0, SCAN_CAP) : bytes2;
    const doc = await openPdf(scan, latin1(scan), media, work);
    await readObjects(doc, facts2, shared);
  } catch {
  } finally {
    message.left -= start3 - Math.max(0, work.left);
  }
}
async function readObjects(doc, facts2, shared) {
  let partial = false;
  const stage = async (run) => {
    try {
      checkTime(doc.work);
      await run();
    } catch (error) {
      if (error instanceof WorkSpent) doc.workSpent ??= error.why;
      else if (error instanceof ValueSpent) doc.valueSpent = true;
      else partial = true;
    }
  };
  const found4 = {
    links: [],
    actions: /* @__PURE__ */ new Map(),
    uriActions: /* @__PURE__ */ new Map(),
    triggers: /* @__PURE__ */ new Map(),
    holders: /* @__PURE__ */ new Map(),
    embedded: [],
    xfa: false,
    seen: /* @__PURE__ */ new Set()
  };
  const tally2 = {
    walkCapped: 0,
    shownCut: false,
    scriptsNotRead: 0,
    scriptsUnread: 0,
    scriptsEncrypted: 0,
    scriptsOverShare: 0,
    fieldsEncrypted: 0,
    fieldsPartlyRead: 0,
    fieldsOnPages: 0,
    formUnread: false,
    embeddedNotRead: 0,
    linksCapped: false,
    actionsCapped: false,
    embeddedCapped: false,
    fieldsCapped: false
  };
  let ranked = [];
  const actions = [];
  const scripts = [];
  let embeddedFiles = [];
  let text5 = { pages: [], pageCount: null, notes: [], annotPages: /* @__PURE__ */ new Map() };
  const links2 = [];
  const fields = [];
  const info = [];
  let hiddenMarkers = [];
  let escapedMarkers = [];
  await stage(() => walkObjects(doc, found4, tally2));
  await stage(() => {
    ranked = rankActions(doc, found4);
    for (const a of ranked) {
      if (actions.length >= MAX_ACTIONS) {
        tally2.actionsCapped = true;
        break;
      }
      actions.push({ type: a.type, trigger: a.trigger, target: actionTarget(doc, tally2, a), where: a.at.where });
    }
  });
  await stage(async () => {
    const withJs = ranked.filter((a) => a.dict.v.has("JS"));
    tally2.scriptsNotRead = Math.max(0, withJs.length - MAX_SCRIPTS);
    let share = SCRIPT_SHARE;
    const charged = /* @__PURE__ */ new Map();
    const keep2 = (where, text6, whole3, lost) => {
      let source = charged.get(text6);
      if (source === void 0) {
        source = text6.slice(0, share);
        share -= source.length;
        charged.set(text6, source);
      }
      const short3 = source.length < text6.length;
      if (short3) tally2.scriptsOverShare++;
      const gap = short3 ? inWord2(source.charCodeAt(source.length - 1), text6.charCodeAt(source.length)) : lost;
      if (source || !text6) scripts.push({ where, source: gap ? source + GAP : source, whole: whole3 && !short3 });
    };
    for (const a of withJs.slice(0, MAX_SCRIPTS)) {
      const js = doc.resolve(a.dict.v.get("JS"));
      const str4 = stringOf(js);
      const stream = streamOf(js);
      if (str4) {
        if (a.at.plain) keep2(a.at.where, textString(str4.v), !str4.cut, str4.cut);
        else tally2.scriptsEncrypted++;
      } else if (stream) {
        const d = await doc.decode(stream, SCRIPT_CAP, "script");
        if (d) keep2(a.at.where, textString(d.text), d.whole && !d.endLost, d.endLost);
        else tally2.scriptsUnread++;
      } else tally2.scriptsUnread++;
    }
  });
  await stage(async () => {
    const listed3 = found4.embedded.slice(0, MAX_EMBEDDED);
    tally2.embeddedCapped = found4.embedded.length > MAX_EMBEDDED;
    embeddedFiles = listed3.map((c) => ({
      name: c.names[0] ?? "",
      names: c.names,
      size: c.size,
      where: c.at.where,
      head: new Uint8Array(0),
      bytes: null
    }));
    const toRead = listed3.filter((c) => c.stream).length;
    tally2.embeddedNotRead = Math.max(0, toRead - MAX_EMBEDDED_READ);
    let read3 = 0;
    for (let k = 0; k < listed3.length && read3 < MAX_EMBEDDED_READ; k++) {
      const stream = listed3[k].stream;
      if (!stream) continue;
      read3++;
      const d = await doc.decode(stream, EMBED_CAP, "embedded");
      if (!d) continue;
      embeddedFiles[k].head = latin1Bytes(d.text.slice(0, HEAD2));
      embeddedFiles[k].bytes = d.whole && !d.endLost ? latin1Bytes(d.text) : null;
    }
  });
  await stage(async () => {
    text5 = await readPageText(doc);
  });
  await stage(() => readLinks(found4, tally2, text5, facts2.uris, links2));
  await stage(() => readFields(doc, tally2, text5.annotPages, fields));
  await stage(() => readInfo(doc, tally2, info));
  await stage(() => {
    const hidden2 = /* @__PURE__ */ new Map();
    for (const t of doc.objStmTexts) for (const m2 of census(t)) hidden2.set(m2.name, (hidden2.get(m2.name) ?? 0) + m2.count);
    hiddenMarkers = [...hidden2].map(([name2, count2]) => ({ name: name2, count: count2 }));
    hiddenMarkers.sort((a, b) => MARKER_NAMES.indexOf(a.name.slice(1)) - MARKER_NAMES.indexOf(b.name.slice(1)));
    escapedMarkers = MARKER_NAMES.filter((n) => doc.escapedNames.has(n)).map((n) => ({
      name: `/${n}`,
      count: doc.escapedNames.get(n) ?? 0
    }));
  });
  facts2.parsed = {
    objects: doc.objects.size,
    encrypted: doc.encrypted,
    stringsEncrypted: doc.stringsEncrypted,
    objectStreams: { ...doc.objectStreams },
    pageCount: text5.pageCount,
    pages: text5.pages,
    links: links2,
    actions,
    scripts,
    embeddedFiles,
    fields,
    info,
    xfa: found4.xfa,
    hiddenMarkers,
    escapedMarkers
  };
  rewriteNotes(facts2, doc, [
    ...objectNotes(doc, shared),
    ...decodeNotes(doc),
    ...findingNotes(tally2),
    ...text5.notes,
    ...partial ? [OBJECT_READ_PARTIAL] : []
  ]);
}
function walkObjects(doc, found4, tally2) {
  const winners = [...doc.objects].sort(([na, a], [nb, b]) => a.pos - b.pos || na - nb).map(([num2, obj2]) => ({ num: num2, obj: obj2 }));
  for (const { num: num2, obj: obj2 } of [...winners, ...doc.superseded]) {
    walkValue(doc, found4, tally2, obj2.value, { where: doc.where(num2, obj2), pos: obj2.pos, plain: doc.plain(obj2) }, 0);
  }
}
function walkValue(doc, found4, tally2, v, at2, depth) {
  const dict = dictOf(v);
  const children = asArray(v) ?? dict?.v.values();
  if (!children) return;
  if (depth >= MAX_WALK_DEPTH) {
    tally2.walkCapped++;
    return;
  }
  if (dict) visitDict(doc, found4, tally2, dict, at2);
  for (const child2 of children) {
    spend2(doc.work);
    walkValue(doc, found4, tally2, child2, at2, depth + 1);
  }
}
function visitDict(doc, found4, tally2, d, at2) {
  const get = (key8) => doc.resolve(d.v.get(key8));
  const uri = d.v.has("URI") ? asString(get("URI")) : void 0;
  if (uri !== void 0 && at2.plain) {
    if (found4.links.length < MAX_CANDIDATES) found4.links.push({ uri, dict: d, at: at2 });
    else tally2.walkCapped++;
  }
  const s = asName(get("S"));
  if (s !== void 0 && s !== "URI" && ACTION_TYPES.has(s) || d.v.has("JS")) register(found4.actions, tally2, d, at2);
  else if (s === "URI") register(found4.uriActions, tally2, d, at2);
  const open2 = dictOf(get("OpenAction"));
  if (open2) trigger(found4, open2, 0, "when the document opens (/OpenAction)");
  const names2 = asDict(get("Names"));
  if (names2?.has("JavaScript")) nameTree(doc, found4, tally2, names2.get("JavaScript"));
  const aa = dictOf(get("AA"));
  if (aa && !found4.seen.has(aa)) {
    found4.seen.add(aa);
    for (const [key8, value2] of aa.v) {
      spend2(doc.work);
      const target = dictOf(doc.resolve(value2));
      const event = /^[A-Za-z]{1,4}$/.test(key8) ? `${AA_EVENTS.get(key8) ?? "on this event"} (/AA /${key8})` : "on an /AA entry";
      if (target) trigger(found4, target, 2, event);
    }
  }
  const a = dictOf(get("A"));
  if (a?.v.has("S")) {
    trigger(found4, a, 3, "when clicked or activated (/A)");
    if (!found4.holders.has(a)) found4.holders.set(a, d);
  }
  if (d.v.has("Next")) {
    const next = get("Next");
    const chain = asArray(next) ?? [next];
    for (let k = 0; k < chain.length; k++) {
      if (k >= MAX_NEXT_CHAIN) {
        tally2.walkCapped++;
        break;
      }
      spend2(doc.work);
      const target = dictOf(doc.resolve(chain[k]));
      if (target) trigger(found4, target, 4, "after an earlier action runs (/Next)");
    }
  }
  if (d.v.has("EF")) embeddedCandidate(doc, found4, tally2, d, at2);
  if (d.v.has("XFA")) found4.xfa = true;
}
function register(map, tally2, d, at2) {
  if (map.has(d)) return;
  if (map.size >= MAX_CANDIDATES) tally2.walkCapped++;
  else map.set(d, at2);
}
function trigger(found4, d, rank3, text5) {
  const texts = found4.triggers.get(d);
  if (!texts) found4.triggers.set(d, /* @__PURE__ */ new Map([[text5, rank3]]));
  else if (!texts.has(text5)) texts.set(text5, rank3);
}
function nameTree(doc, found4, tally2, root) {
  const stack = [root];
  let examined = 0;
  while (stack.length) {
    const node = dictOf(doc.resolve(stack.pop()));
    if (!node || found4.seen.has(node)) continue;
    found4.seen.add(node);
    const pairs = asArray(doc.resolve(node.v.get("Names"))) ?? [];
    for (let k = 1; k < pairs.length; k += 2) {
      if (++examined > MAX_NAME_TREE_NODES) {
        tally2.walkCapped++;
        return;
      }
      spend2(doc.work);
      const target = dictOf(doc.resolve(pairs[k]));
      if (target) trigger(found4, target, 1, "when the document opens (document-level script in /Names /JavaScript)");
    }
    for (const kid of asArray(doc.resolve(node.v.get("Kids"))) ?? []) {
      if (++examined > MAX_NAME_TREE_NODES) {
        tally2.walkCapped++;
        return;
      }
      spend2(doc.work);
      stack.push(kid);
    }
  }
}
function embeddedCandidate(doc, found4, tally2, d, at2) {
  if (found4.embedded.length >= MAX_CANDIDATES) {
    tally2.walkCapped++;
    return;
  }
  const ef = asDict(doc.resolve(d.v.get("EF")));
  const stream = streamOf(doc.resolve(ef?.get("UF") ?? ef?.get("F"))) ?? null;
  const params2 = asDict(doc.resolve(stream?.dict.v.get("Params")));
  const names2 = [];
  for (const key8 of at2.plain ? FILE_NAME_KEYS : []) {
    const name2 = asString(doc.resolve(d.v.get(key8)));
    if (!name2) continue;
    const kept3 = shown2(tally2, textString(name2), MAX_SHOWN_NAME);
    if (kept3 && !names2.includes(kept3)) names2.push(kept3);
  }
  found4.embedded.push({ names: names2, size: asInt(doc.resolve(params2?.get("Size"))) ?? null, stream, at: at2 });
}
function rankActions(doc, found4) {
  const uriActions = [...found4.uriActions].filter(
    ([d]) => [...found4.triggers.get(d)?.values() ?? []].some((r) => r !== 3)
  );
  return [...found4.actions, ...uriActions].map(([dict, at2]) => {
    const triggers = [...found4.triggers.get(dict) ?? []].sort(([, x], [, y]) => x - y);
    const texts = triggers.slice(0, MAX_TRIGGERS).map(([text5]) => text5);
    if (triggers.length > MAX_TRIGGERS) texts.push(`and ${triggers.length - MAX_TRIGGERS} more trigger(s)`);
    const s = asName(doc.resolve(dict.v.get("S")));
    return {
      rank: triggers[0]?.[1] ?? 5,
      action: {
        dict,
        at: at2,
        s,
        type: s !== void 0 && ACTION_TYPES.has(s) ? `/${s}` : "/JavaScript",
        trigger: texts.length ? texts.join("; ") : "no trigger found by this reader"
      }
    };
  }).sort((x, y) => x.rank - y.rank || x.action.at.pos - y.action.at.pos).map((r) => r.action);
}
function actionTarget(doc, tally2, a) {
  if (!a.at.plain) return "";
  const get = (key8) => doc.resolve(a.dict.v.get(key8));
  let target = "";
  if (a.s === "URI") target = asString(get("URI")) ?? "";
  else if (a.s === "Launch") {
    const win = asDict(get("Win"));
    const file = asString(doc.resolve(win?.get("F")));
    const params2 = asString(doc.resolve(win?.get("P")));
    target = file !== void 0 ? textString(file) + (params2 !== void 0 ? ` ${textString(params2)}` : "") : fileName(doc, get("F"));
  } else if (a.s === "GoToR" || a.s === "GoToE" || a.s === "ImportData" || a.s === "SubmitForm") {
    target = fileName(doc, get("F"));
  }
  const kept3 = shown2(tally2, target, MAX_SHOWN);
  return kept3.length < target.length ? kept3 + GAP : kept3;
}
function fileName(doc, v) {
  const direct = asString(v);
  if (direct !== void 0) return textString(direct);
  const spec2 = asDict(v);
  for (const key8 of FILE_NAME_KEYS) {
    const name2 = asString(doc.resolve(spec2?.get(key8)));
    if (name2 !== void 0) return textString(name2);
  }
  return "";
}
function readLinks(found4, tally2, text5, uris, out2) {
  const placed = found4.links.map((l) => ({ l, page: text5.annotPages.get(found4.holders.get(l.dict) ?? l.dict) ?? null }));
  placed.sort((x, y) => (x.page ?? Infinity) - (y.page ?? Infinity) || x.l.at.pos - y.l.at.pos);
  const seen3 = new Set(uris);
  for (const { l, page: page2 } of placed) {
    const cut6 = l.uri.length > MAX_SHOWN;
    const uri = cut6 ? l.uri.slice(0, MAX_SHOWN) + GAP : l.uri;
    if (!l.uri || seen3.has(uri)) continue;
    seen3.add(uri);
    if (out2.length >= MAX_LINKS) {
      tally2.linksCapped = true;
      return;
    }
    if (cut6) tally2.shownCut = true;
    out2.push({ uri, where: l.at.where, page: page2, cut: cut6 });
  }
}
function follow(doc, v, owner) {
  let out2 = { v, owner };
  for (let hops = 0; typeof out2.v === "object" && out2.v !== null && !Array.isArray(out2.v) && out2.v.t === "ref"; hops++) {
    if (hops >= REF_HOPS2) return { v: void 0, owner };
    const next = doc.objects.get(out2.v.num);
    out2 = { v: next?.value, owner: next };
  }
  return out2;
}
function cleartext(doc, owned) {
  return owned.owner ? doc.plain(owned.owner) : !doc.stringsEncrypted;
}
function readFields(doc, tally2, annots, out2) {
  const rootObj = doc.root ? [...doc.objects.values()].find((o) => o.value === doc.root) : void 0;
  const acro = follow(doc, doc.root?.v.get("AcroForm"), rootObj);
  const top2 = follow(doc, asDict(acro.v)?.get("Fields"), acro.owner);
  let whole3 = !(doc.root?.v.has("AcroForm") && acro.v === void 0) && !(asDict(acro.v)?.has("Fields") && top2.v === void 0);
  const visited = /* @__PURE__ */ new Set();
  let examined = 0;
  let stopped = false;
  const walk2 = (items2, owner, parent, depth) => {
    for (const item of items2) {
      if (stopped) return;
      if (++examined > MAX_FIELD_NODES) {
        tally2.walkCapped++;
        stopped = true;
        return;
      }
      const node = follow(doc, item, owner);
      const d = dictOf(node.v);
      if (node.v === void 0) whole3 = false;
      if (!d || visited.has(d)) continue;
      visited.add(d);
      const get = (key8) => doc.resolve(d.v.get(key8));
      const t = cleartext(doc, node) ? asString(get("T")) : void 0;
      const part2 = t === void 0 ? "" : textString(t);
      const state = {
        name: shown2(tally2, parent.name && part2 ? `${parent.name}.${part2}` : parent.name || part2, MAX_SHOWN_NAME),
        ft: d.v.has("FT") ? asName(get("FT")) : parent.ft,
        v: d.v.has("V") ? follow(doc, d.v.get("V"), node.owner) : parent.v,
        ff: d.v.has("Ff") ? asInt(get("Ff")) : parent.ff
      };
      const kids = follow(doc, d.v.get("Kids"), node.owner);
      if (d.v.has("Kids") && kids.v === void 0) whole3 = false;
      const list4 = asArray(kids.v) ?? [];
      let named2 = false;
      for (const k of list4.slice(0, MAX_FIELD_NODES - examined)) {
        const kid = doc.resolve(k);
        if (kid === void 0) whole3 = false;
        else if (dictOf(kid)?.v.has("T")) named2 = true;
      }
      if (named2) {
        if (depth + 1 >= MAX_FIELD_DEPTH) {
          tally2.walkCapped++;
          whole3 = false;
        } else walk2(list4, kids.owner, state, depth + 1);
        continue;
      }
      if (out2.length >= MAX_FIELDS) {
        tally2.fieldsCapped = true;
        stopped = true;
        return;
      }
      out2.push(field(doc, tally2, state));
    }
  };
  const none = { name: "", ft: void 0, v: void 0, ff: void 0 };
  walk2(asArray(top2.v) ?? [], top2.owner, none, 0);
  tally2.formUnread = !whole3;
  let owners;
  for (const a of annots.keys()) {
    if (stopped) return;
    if (asName(doc.resolve(a.v.get("Subtype"))) !== "Widget") continue;
    const root = widgetField(doc, tally2, a, visited);
    if (!root) continue;
    if (!owners) {
      owners = /* @__PURE__ */ new Map();
      for (const o of doc.objects.values()) {
        const d = dictOf(o.value);
        if (d) owners.set(d, o);
      }
    }
    const before2 = out2.length;
    walk2([root], owners.get(root), none, 0);
    tally2.fieldsOnPages += out2.length - before2;
  }
}
function widgetField(doc, tally2, widget, visited) {
  let named2;
  const up2 = /* @__PURE__ */ new Set();
  for (let d = widget; d && !up2.has(d); d = dictOf(doc.resolve(d.v.get("Parent")))) {
    if (visited.has(d)) return void 0;
    if (up2.size >= MAX_FIELD_DEPTH) {
      tally2.walkCapped++;
      return void 0;
    }
    spend2(doc.work);
    up2.add(d);
    if (d.v.has("T")) named2 = d;
  }
  const root = named2 ?? widget;
  return root.v.has("T") || root.v.has("FT") || root.v.has("V") ? root : void 0;
}
function field(doc, tally2, state) {
  const type2 = state.ft !== void 0 && FIELD_TYPES.has(state.ft) ? `/${state.ft}` : "";
  const password = state.ft === "Tx" && ((state.ff ?? 0) & 8192) !== 0;
  let read3;
  let unread2 = state.v !== void 0 && state.v.v === void 0;
  if (state.v && state.v.v !== void 0 && state.v.v !== null) {
    if (cleartext(doc, state.v)) {
      read3 = fieldValue(doc, tally2, state.v.v);
      unread2 = read3 === void 0;
    } else tally2.fieldsEncrypted++;
  }
  return {
    name: state.name,
    value: read3?.value ?? "",
    type: type2,
    password,
    ...unread2 ? { unread: true } : {},
    ...read3?.cut ? { cut: true } : {}
  };
}
function fieldValue(doc, tally2, v) {
  const s = asString(v);
  if (s !== void 0) return cutAt(tally2, textString(s));
  const name2 = asName(v);
  if (name2 !== void 0) return { value: `/${name2}`, cut: false };
  const list4 = asArray(v);
  if (!list4) return void 0;
  let out2 = "";
  let listed3 = list4.length === 0;
  let boundary = false;
  let k = 0;
  for (; k < list4.length && k < MAX_FIELD_VALUE && out2.length <= MAX_FIELD_VALUE; k++) {
    const e = doc.resolve(list4[k]);
    const es = asString(e);
    const en = asName(e);
    const part2 = es !== void 0 ? textString(es) : en !== void 0 ? `/${en}` : void 0;
    if (part2 === void 0) continue;
    listed3 = true;
    if (out2.length === MAX_FIELD_VALUE) boundary = true;
    out2 += out2 ? `, ${part2}` : part2;
  }
  const more4 = k < list4.length;
  if (more4) tally2.fieldsPartlyRead++;
  return listed3 && (out2 || !more4) ? cutAt(tally2, out2, boundary) : void 0;
}
function cutAt(tally2, whole3, boundary = false) {
  const value2 = shown2(tally2, whole3, MAX_FIELD_VALUE);
  const cut6 = value2.length < whole3.length;
  const split2 = cut6 && !boundary && inWord2(value2.charCodeAt(value2.length - 1), whole3.charCodeAt(value2.length));
  return { value: split2 ? value2 + GAP : value2, cut: cut6 };
}
function readInfo(doc, tally2, out2) {
  const info = follow(doc, doc.trailer?.v.get("Info"), void 0);
  const d = asDict(info.v);
  if (!d || !cleartext(doc, info)) return;
  for (const key8 of INFO_KEYS) {
    const value2 = asString(doc.resolve(d.get(key8)));
    if (value2 !== void 0) out2.push({ key: key8, value: shown2(tally2, textString(value2), MAX_SHOWN) });
  }
}
function objectNotes(doc, shared) {
  const out2 = [];
  const s = doc.stats;
  if (s.objectsCapped || s.headersCapped) {
    out2.push(
      "The object read stopped at its limit of 50000 objects (or 262144 object headers); objects past that point in the file were not read \u2014 unread, not absent."
    );
  }
  if (s.objStmCapped) {
    out2.push(
      "Only the first 1024 object streams were opened; objects packed in the rest were not read \u2014 unread, not absent."
    );
  }
  if (doc.workSpent === "work" && shared) {
    out2.push(
      "The PDFs in this message used up the reading budget they share before this file was finished; what was not reached is unread, not absent."
    );
  } else if (doc.workSpent === "work") {
    out2.push(
      `The object read stopped after ${WORK_BUDGET} steps of reading this file's structure and decompressed data, its limit for one file; what it had not reached by then is unread, not absent.`
    );
  }
  if (doc.workSpent === "time") {
    out2.push(
      "The object read stopped at its time limit (5 seconds for one file, 15 for this message's PDFs); what it had not reached by then is unread, not absent."
    );
  }
  if (doc.valueSpent) {
    out2.push(
      "The object read stopped at its limit of 2000000 values held for one file; objects past that point were not read \u2014 unread, not absent."
    );
  }
  if (s.unreadable) {
    out2.push(
      `${s.unreadable} object(s) could not be parsed (nested more than 64 deep, never closed, or running into later objects further than this reader follows) and were skipped \u2014 unread, not absent.`
    );
  }
  if (s.looseHeaders) {
    out2.push(
      `${s.looseHeaders} 'obj' keyword(s) follow a number but not in a form this reader accepts as an object header; if the file's cross-reference table points there, what they hold is unread, not absent.`
    );
  }
  if (s.duplicates) {
    out2.push(
      `${s.duplicates} object number(s) are defined more than once (an edit appended to the file, or a file built to show different readers different things). Each was resolved to its last definition in the file, which a reader following the latest cross-reference usually uses \u2014 not certainly \u2014 and the earlier definitions were searched too: anything listed from one says so.`
    );
  }
  if (s.shadows) {
    out2.push(
      `${s.shadows} object header(s) sit inside another object's value or stream data. A reader following the cross-reference table can read them there, so they were read too and are marked "found inside object N"; ${s.shadowsUsed} of them are the only definition of their number and were used as it.`
    );
  }
  if (s.supersededCapped) {
    out2.push(
      "More than 10000 earlier or hidden definitions exist; those past that point were not searched \u2014 unread, not absent."
    );
  }
  if (doc.rootFrom === "catalog") {
    out2.push(
      "No trailer read here names the document catalog, so it was taken from the last object marked /Type /Catalog."
    );
  }
  if (doc.trailerFrom === "guessed") {
    out2.push(
      "No cross-reference section was found where the file's last startxref points (or the file was longer than the part read), so the trailer was taken from the last one found by searching; a reader may use a different one."
    );
  }
  return out2;
}
function decodeNotes(doc) {
  const out2 = [];
  const t = doc.tally;
  if (t.noInflate) {
    out2.push(
      // What such streams can hold, not what these held: one counter for every
      // use cannot say, and "page text among them" was false beside a page read whole.
      `This device cannot decompress /FlateDecode data, so ${t.noInflate} compressed stream(s) this reader needed were not read; such streams can hold page text, scripts, embedded files or objects packed in object streams. Treat what they hold as unknown, not as absent.`
    );
  }
  if (t.unsupported.size) {
    const keys = [...t.unsupported.keys()];
    const names2 = keys.slice(0, 5).map((k) => k.startsWith("(") || k === "other" ? k : `/${k}`);
    const n = [...t.unsupported.values()].reduce((a, b) => a + b, 0);
    out2.push(
      `${n} stream(s) use a filter this reader does not decode (${names2.join(", ")}${keys.length > 5 ? ", \u2026" : ""}), so what they hold was not read \u2014 unread, not absent.`
    );
  }
  if (t.predictor) {
    out2.push(
      `${t.predictor} stream(s) declare a /Predictor, which this reader does not undo, so they were not read \u2014 unread, not absent.`
    );
  }
  if (t.notZlib) {
    out2.push(
      `${t.notZlib} /FlateDecode stream(s) are neither zlib nor raw deflate data this reader can decompress, so they were not read \u2014 unread, not absent.`
    );
  }
  if (t.rawDeflate) {
    out2.push(
      `${t.rawDeflate} /FlateDecode stream(s) have no zlib header; they were decompressed as raw deflate data, as some readers accept.`
    );
  }
  if (t.partial) {
    out2.push(
      `${t.partial} stream(s) stopped decompressing with an error and did not end with a matching checksum, so only their first part may have been read. Text or objects past the break are unread, not absent.`
    );
  }
  if (t.checksumOnly) {
    out2.push(
      `${t.checksumOnly} stream(s) stopped decompressing with an error but end with a checksum that matches what came out, so they were taken as read to the end. That checksum is the file's own word, not the decoder's, so the word at the end of each was left out of the indicators.`
    );
  }
  if (t.capped) {
    out2.push(
      `${t.capped} stream(s) decompress to more than this reader keeps for that use (4194304 bytes of page content or object stream, 1048576 of a font map or script, 8388608 of an embedded file); only the first part of each was read.`
    );
  }
  if (t.shortened) {
    out2.push(
      `${t.shortened} stream(s) were cut short when a decompression budget ran out (this message's budget for pictures, inner files and decompressed PDF data, or this file's share for that use); only their first part was read \u2014 the rest is unread, not absent.`
    );
  }
  if (t.budget) {
    out2.push(
      `Stopped decompressing at this reader's limits for one file (2048 decompressions, 67108864 bytes in, and per use 16777216 bytes out for object streams, 12582912 for page text, 4194304 for scripts, 8388608 for embedded files); ${t.budget} further stream(s) it needed were not read \u2014 unread, not absent.`
    );
  }
  if (t.messageBudget) {
    out2.push(
      `${t.messageBudget} stream(s) were not decompressed: this message's budget for pictures, inner files and decompressed PDF data was used up by what was read before them \u2014 unread, not absent.`
    );
  }
  if (t.encrypted) {
    out2.push(
      `${t.encrypted} stream(s) were not read because this file is encrypted and they did not decompress to data with a matching checksum.`
    );
  }
  if (t.verified) {
    out2.push(
      `${t.verified} stream(s) in this encrypted file decompressed with a matching checksum and were read: they are stored unencrypted (as an /Identity crypt filter or attachment-only encryption allows), or the trailer read here is not the one a reader uses.`
    );
  }
  return out2;
}
function findingNotes(t) {
  const out2 = [];
  if (t.scriptsNotRead) {
    out2.push(
      `${t.scriptsNotRead} further JavaScript action(s) were not decompressed, quoted or scanned for indicators; this reader reads at most 10.`
    );
  }
  if (t.scriptsUnread) {
    out2.push(
      `${t.scriptsUnread} JavaScript action(s) point to source this reader did not find or could not decompress; that source is unread, not absent.`
    );
  }
  if (t.scriptsEncrypted) {
    out2.push(
      `${t.scriptsEncrypted} JavaScript source(s) are strings stored encrypted in this file, so they are not quoted.`
    );
  }
  if (t.scriptsOverShare) {
    out2.push(
      `${t.scriptsOverShare} JavaScript source(s) were quoted and scanned for indicators only in part, or not at all: this reader takes at most ${SCRIPT_SHARE} characters of JavaScript from one file, each distinct source counted once, and what lies past that is unread, not absent.`
    );
  }
  if (t.fieldsEncrypted) {
    out2.push(`${t.fieldsEncrypted} form field value(s) are stored encrypted in this file and are not listed.`);
  }
  if (t.fieldsPartlyRead) {
    out2.push(
      `${t.fieldsPartlyRead} form field value(s) are arrays this reader stopped examining part way, after ${MAX_FIELD_VALUE} elements or once the value listed ran past ${MAX_FIELD_VALUE} characters; the elements after that point are unread, not absent.`
    );
  }
  if (t.fieldsOnPages && t.formUnread) {
    out2.push(
      `${t.fieldsOnPages} form field(s) were read from widget annotations on the pages; the document's /AcroForm could not be read whole here, so whether it lists them is unknown. If it does not, a reader that follows the standard may not treat them as form fields; Apple's PDFKit, and Preview with it, does.`
    );
  } else if (t.fieldsOnPages) {
    out2.push(
      `${t.fieldsOnPages} form field(s) were read from widget annotations on the pages that the document's /AcroForm does not list (or the file has no /AcroForm). A reader that follows the standard may not treat them as form fields; Apple's PDFKit, and Preview with it, does.`
    );
  }
  if (t.embeddedNotRead) {
    out2.push(
      `${t.embeddedNotRead} embedded file(s) were not decompressed, typed or hashed; this reader reads at most 24 per file.`
    );
  }
  if (t.walkCapped) {
    out2.push(
      `The object walk stopped at one of its limits in ${t.walkCapped} place(s) (nesting, name tree, /Next chain, form fields, or more than 10000 candidates of one kind); anything past those is unread, not absent.`
    );
  }
  if (t.shownCut) {
    out2.push(
      "Some strings read from the objects were longer than this reader lists (4096 characters, 1000 for a form field value, 256 for names) and are shown cut short."
    );
  }
  const capped = (hit2, what) => {
    if (hit2) out2.push(`Stopped after ${what} read from the objects; any past that point are not listed.`);
  };
  capped(t.linksCapped, `${MAX_LINKS} links`);
  capped(t.actionsCapped, `${MAX_ACTIONS} actions`);
  capped(t.embeddedCapped, `${MAX_EMBEDDED} embedded files`);
  capped(t.fieldsCapped, `${MAX_FIELDS} form fields`);
  return out2;
}
var OBJSTM_NOTE = "The name /ObjStm appears";
var ENCRYPT_NOTE = "The name /Encrypt appears here";
function rewriteNotes(facts2, doc, deep) {
  const { found: found4, read: read3 } = doc.objectStreams;
  const objstm = found4 === 0 ? "The name /ObjStm appears in the bytes, but no object stream was found among the objects read; one this reader could not reach is not ruled out." : read3 < found4 ? `${found4 - read3} of ${found4} compressed object stream(s) could not be read; any /JavaScript, /OpenAction or /URI packed in those is unread, not absent. The reasons are in the notes that follow.` : `${found4} compressed object stream(s) were decompressed, and the objects packed in them read along with the rest.`;
  const encrypt = !doc.encrypted ? "The name /Encrypt appears in this file's bytes, but the trailer read here does not point to an /Encrypt dictionary, so its streams were read as unencrypted." : doc.stringsEncrypted ? `This file's trailer points to an /Encrypt dictionary (${doc.encryptFilter}), so its strings and streams are encrypted. Nothing was decrypted here: streams were read only where they decompressed with a matching checksum, which an encrypted stream does not, and strings outside those streams \u2014 any /URI listed from the byte scan among them \u2014 were read from their encrypted bytes, are not what a reader shows, and are not sent to the case as indicators. Whether it opens without a password is not checked.` : `This file's trailer points to an /Encrypt dictionary (${doc.encryptFilter}) that leaves its strings unencrypted (/StrF is /Identity or absent, as encrypting only file attachments writes it), so its strings, links among them, were read as written. Its streams may be encrypted: nothing was decrypted here, and streams were read only where they decompressed with a matching checksum, which an encrypted stream does not. Whether it opens without a password is not checked.`;
  let sawObjStm = false;
  let sawEncrypt = false;
  const notes = facts2.notes.map((n) => {
    if (n.startsWith(OBJSTM_NOTE)) {
      sawObjStm = true;
      return objstm;
    }
    if (n.startsWith(ENCRYPT_NOTE)) {
      sawEncrypt = true;
      return encrypt;
    }
    return n === SCAN_CAVEAT ? DEEP_CAVEAT : n;
  });
  const owed = [...!sawObjStm && found4 > 0 ? [objstm] : [], ...!sawEncrypt && doc.encrypted ? [encrypt] : []];
  const at2 = notes.lastIndexOf(NO_VERDICT);
  notes.splice(at2 < 0 ? notes.length : at2, 0, ...owed, ...deep);
  facts2.notes = notes;
}

// src/vendor/responder/soc/cfb.ts
var MAGIC = [208, 207, 17, 224, 161, 177, 26, 225];
var HEADER_BYTES = 512;
var MAX_REGULAR_SECTOR = 4294967290;
var END_OF_CHAIN = 4294967294;
var HEADER_FAT_SLOTS = 109;
var ENTRY_BYTES = 128;
var NAME_BYTES = 64;
var TYPES3 = { 1: "storage", 2: "stream", 5: "root" };
var MAX_ENTRIES2 = 4096;
var MAX_DIRECTORY_SECTORS = 1024;
var utf16 = new TextDecoder("utf-16le");
function readCfb(bytes2) {
  if (bytes2.length < MAGIC.length || MAGIC.some((b, i) => bytes2[i] !== b)) return null;
  const facts2 = { entries: [], notes: [] };
  if (bytes2.length < HEADER_BYTES) {
    facts2.notes.push(
      `This begins with the compound-file signature but is ${bytes2.length} bytes long, shorter than the ${HEADER_BYTES}-byte header, so nothing inside it could be listed. Treat the contents as unknown, not as absent.`
    );
    return facts2;
  }
  const view = new DataView(bytes2.buffer, bytes2.byteOffset, bytes2.byteLength);
  const shift2 = view.getUint16(30, true);
  if (shift2 !== 9 && shift2 !== 12) {
    facts2.notes.push(
      `The header declares a sector shift of ${shift2}, and this reader follows only 9 and 12 (512- and 4,096-byte sectors), so nothing inside could be listed. Treat the contents as unknown, not as absent.`
    );
    return facts2;
  }
  const sectorBytes = 2 ** shift2;
  const sectorStart = (n) => {
    const start3 = (n + 1) * sectorBytes;
    return n <= MAX_REGULAR_SECTOR && start3 + sectorBytes <= bytes2.length ? start3 : null;
  };
  const fatStarts = [];
  const fatCount = Math.min(view.getUint32(44, true), HEADER_FAT_SLOTS);
  for (let i = 0; i < fatCount; i++) {
    const start3 = sectorStart(view.getUint32(76 + i * 4, true));
    if (start3 === null) break;
    fatStarts.push(start3);
  }
  const linksPerSector = sectorBytes / 4;
  const nextLink = (n) => {
    const start3 = fatStarts[Math.floor(n / linksPerSector)];
    return start3 === void 0 ? null : view.getUint32(start3 + n % linksPerSector * 4, true);
  };
  const visited = /* @__PURE__ */ new Set();
  let last3 = null;
  let unrecognised = 0;
  const stopped = (reason2) => {
    facts2.notes.push(
      last3 === null ? `The directory could not be read from its first sector: ${reason2}. Its entries are unknown, not absent.` : `The directory was not read past sector ${last3}: ${reason2}. Entries after that point are unknown, not absent.`
    );
  };
  let sector = view.getUint32(48, true);
  while (sector !== END_OF_CHAIN) {
    if (sector > MAX_REGULAR_SECTOR) {
      const value2 = `0x${sector.toString(16).toUpperCase()}`;
      stopped(
        `${last3 === null ? `the header gives ${value2} for it` : `its next link reads ${value2}`}, which names no sector`
      );
      break;
    }
    if (visited.has(sector)) {
      stopped(`it links back to sector ${sector}, which was already read`);
      break;
    }
    if (visited.size >= MAX_DIRECTORY_SECTORS) {
      stopped(`${MAX_DIRECTORY_SECTORS} directory sectors were read, the most this reader follows`);
      break;
    }
    const start3 = sectorStart(sector);
    if (start3 === null) {
      stopped(`sector ${sector} lies past the end of the file`);
      break;
    }
    visited.add(sector);
    let full = false;
    for (let at2 = start3; at2 < start3 + sectorBytes; at2 += ENTRY_BYTES) {
      const code = bytes2[at2 + 66];
      if (code === 0) continue;
      const type2 = TYPES3[code];
      if (!type2) {
        unrecognised++;
        continue;
      }
      if (facts2.entries.length >= MAX_ENTRIES2) {
        full = true;
        break;
      }
      facts2.entries.push({
        name: nameAt(bytes2, view, at2),
        type: type2,
        size: type2 === "storage" ? null : sizeAt(view, at2, shift2)
      });
    }
    if (full) {
      facts2.notes.push(
        `Only the first ${MAX_ENTRIES2} directory entries are listed; the directory was not read past sector ${sector}, so the rest are unknown, not absent.`
      );
      break;
    }
    last3 = sector;
    const link = nextLink(sector);
    if (link === null) {
      stopped(
        "its next link lies in a part of the allocation table this reader does not read \u2014 only the table sectors named in the file header, and found inside the file, are read"
      );
      break;
    }
    sector = link;
  }
  if (unrecognised) {
    facts2.notes.push(
      `${unrecognised} directory ${unrecognised === 1 ? "entry carries an object type" : "entries carry object types"} this reader does not recognise, so ${unrecognised === 1 ? "it is" : "they are"} not listed. Not listed is not absent.`
    );
  }
  if (!facts2.entries.length && !facts2.notes.length) {
    facts2.notes.push(
      "No allocated entries were found where the header said the directory would be, and a compound file always holds at least its root entry. Treat the contents as unknown, not as absent."
    );
  }
  return facts2;
}
function nameAt(bytes2, view, at2) {
  const units2 = Math.max(0, (Math.min(view.getUint16(at2 + 64, true), NAME_BYTES) >> 1) - 1);
  return utf16.decode(bytes2.subarray(at2, at2 + units2 * 2));
}
function sizeAt(view, at2, shift2) {
  const low2 = view.getUint32(at2 + 120, true);
  if (shift2 === 9) return low2;
  const high = view.getUint32(at2 + 124, true);
  return high < 2097152 ? high * 4294967296 + low2 : null;
}
var NOTABLE_NAMES = /* @__PURE__ */ new Map([
  ["MACROS", "named as VBA macro storage"],
  ["VBA", "named as VBA macro storage"],
  ["_VBA_PROJECT", "named as VBA macro storage"],
  ["_VBA_PROJECT_CUR", "named as VBA macro storage"],
  ["PROJECT", "named as VBA macro storage"],
  ["OLE10NATIVE", "named as an embedded OLE package"],
  ["OBJECTPOOL", "named as embedded objects"],
  ["ENCRYPTEDPACKAGE", "named as an encrypted Office package, whose contents cannot be read here"]
]);
function cfbNote(name2) {
  return NOTABLE_NAMES.get(name2.toUpperCase()) ?? null;
}

// src/vendor/responder/soc/markup.ts
var MARKERS = [
  "<script",
  "atob(",
  "new Blob",
  "createObjectURL",
  "msSaveOrOpenBlob",
  ".download",
  "<form",
  'type="password"',
  "window.location",
  "location.href",
  "location.replace",
  'http-equiv="refresh"',
  "eval(",
  "unescape(",
  "fromCharCode",
  "document.write",
  "<iframe",
  "<embed",
  "<object",
  "<foreignObject"
];
var INDEX = new Map(MARKERS.map((name2, i) => [name2.toLowerCase(), i]));
var MARKER_RE = new RegExp(`(?=(${MARKERS.map((m2) => m2.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}))`, "gi");
var MAX_COUNT = 999;
function markupCensus(text5) {
  const counts = MARKERS.map(() => 0);
  for (const m2 of text5.matchAll(MARKER_RE)) {
    const i = INDEX.get(m2[1].toLowerCase());
    if (i !== void 0 && counts[i] < MAX_COUNT) counts[i]++;
  }
  const found4 = MARKERS.flatMap(
    (name2, i) => counts[i] ? [`${name2} \xD7${counts[i] >= MAX_COUNT ? `${MAX_COUNT}+` : counts[i]}`] : []
  );
  if (!found4.length) return null;
  return `script and markup names found: ${found4.join(", ")} \u2014 counted as text in any letter case wherever they appear, not parsed; other spellings and split or encoded forms are not counted`;
}
var RTF_WORDS = ["object", "objdata", "objupdate", "objemb", "objlink", "objautlink"];
var RTF_RE = new RegExp(`(?=(${RTF_WORDS.map((w) => `\\\\${w}`).join("|")})(?![a-z])|(ddeauto))`, "gi");
var OBJCLASS_RE = /\\objclass(?![a-zA-Z])[ \t\r\n]*([A-Za-z0-9._-]{0,65})/;
function rtfCensus(text5) {
  const counts = [...RTF_WORDS, "DDEAUTO"].map(() => 0);
  for (const m2 of text5.matchAll(RTF_RE)) {
    const i = m2[1] === void 0 ? RTF_WORDS.length : RTF_WORDS.indexOf(m2[1].slice(1));
    if (i >= 0 && counts[i] < MAX_COUNT) counts[i]++;
  }
  const found4 = [...RTF_WORDS.map((w) => `\\${w}`), "DDEAUTO"].flatMap(
    (name2, i) => counts[i] ? [`${name2} \xD7${counts[i] >= MAX_COUNT ? `${MAX_COUNT}+` : counts[i]}`] : []
  );
  const cls = OBJCLASS_RE.exec(text5);
  let named2 = "";
  if (cls) {
    const after7 = text5.charAt(cls.index + cls[0].length);
    const plain4 = cls[1].length > 0 && cls[1].length <= 64 && (after7 === "" || /[\s{}\\]/.test(after7));
    named2 = plain4 ? `the first \\objclass reads ${cls[1]}` : "the first \\objclass is not followed by a short plain class name, so its value is not shown here";
  }
  if (!found4.length && !named2) return null;
  return `RTF object and DDEAUTO markers found: ${[found4.join(", "), named2].filter(Boolean).join("; ")} \u2014 counted as text wherever they appear, not parsed: control words in lower case as RTF writes them, DDEAUTO in any letter case; other spellings and escaped, split or encoded forms are not counted`;
}

// src/vendor/responder/soc/preview.ts
var DRAWABLE = /^(JPEG|PNG|GIF) image$/;
var TEXT_SIGNATURE = /^(RTF document|script with a shebang)$/;
function previewKind(contentType, filename, sniffed, bytes2) {
  if (DRAWABLE.test(sniffed)) return "image";
  if (TEXT_SIGNATURE.test(sniffed)) return looksLikeText(bytes2) ? "text" : "binary";
  if (sniffed) return "binary";
  if (/^text\//i.test(contentType) || /^(application\/)?(json|xml|javascript|x-sh)$/i.test(contentType)) return "text";
  if (/\.(txt|log|csv|tsv|json|xml|html?|htm|svg|eml|md|ics|vcf|js|css|ps1|bat|sh|yml|yaml)$/i.test(filename)) {
    return "text";
  }
  return looksLikeText(bytes2) ? "text" : "binary";
}
function looksLikeText(bytes2) {
  if (!bytes2.length) return false;
  const sample = bytes2.subarray(0, 1024);
  let printable = 0;
  for (const byte of sample) {
    if (byte === 0) return false;
    if (byte === 9 || byte === 10 || byte === 13 || byte >= 32 && byte !== 127) printable++;
  }
  return printable / sample.length >= 0.9;
}
function drawableType(sniffed) {
  if (sniffed.startsWith("JPEG")) return "image/jpeg";
  if (sniffed.startsWith("PNG")) return "image/png";
  if (sniffed.startsWith("GIF")) return "image/gif";
  return "";
}
var IMAGE_CAP = 8e6;
function imageDataUrl(bytes2, sniffed) {
  const type2 = drawableType(sniffed);
  if (!type2 || !bytes2.length || bytes2.length > IMAGE_CAP) return "";
  let binary = "";
  for (let i = 0; i < bytes2.length; i += 32768) {
    binary += String.fromCharCode.apply(null, bytes2.subarray(i, i + 32768));
  }
  return `data:${type2};base64,${btoa(binary)}`;
}
function previewText(bytes2, limit = 2e4, charset = "utf-8") {
  const truncated = bytes2.length > limit;
  const slice = bytes2.subarray(0, limit);
  let decoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    return { text: new TextDecoder().decode(slice, { stream: truncated }), truncated, unsupportedCharset: true };
  }
  return { text: decoder.decode(slice, { stream: truncated }), truncated };
}

// src/vendor/responder/soc/phish.ts
var GATEWAYS = [
  {
    name: "Microsoft Safe Links",
    host: /(^|\.)safelinks\.protection\.outlook\.com$/i,
    extract: (url) => new URL(url).searchParams.get("url") ?? ""
  },
  {
    name: "Google redirect",
    // Bounded. `google\.[a-z.]+$` let the suffix swallow a whole attacker
    // domain — google.evil.com matched — so a link the victim's browser sends
    // to evil.com was reported as unwrapping to whatever the attacker put in
    // the q parameter. A gateway match must be a match on the gateway.
    host: /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/i,
    path: /^\/url/i,
    extract: (url) => {
      const params2 = new URL(url).searchParams;
      return params2.get("q") ?? params2.get("url") ?? "";
    }
  },
  {
    name: "Barracuda LinkProtect",
    host: /(^|\.)linkprotect\.cudasvc\.com$/i,
    extract: (url) => new URL(url).searchParams.get("a") ?? ""
  },
  {
    name: "Proofpoint URL Defense",
    host: /(^|\.)urldefense(\.proofpoint)?\.com$/i,
    extract: (url) => {
      const at2 = url.indexOf("/v3/__");
      const end = at2 < 0 ? -1 : url.indexOf("__;", at2 + 7);
      if (end > 0) return decodePercentEscapes(url.slice(at2 + 6, end));
      const v2 = new URL(url).searchParams.get("u");
      return v2 ? decodePercentEscapes(v2.replace(/_/g, "/").replace(/-/g, "%")) : "";
    }
  },
  {
    name: "Mimecast",
    host: /(^|\.)protect(-[a-z0-9]+)?\.mimecast\.com$/i,
    extract: () => ""
    // the target is an opaque id; there is nothing to unwrap
  }
];
function unwrapUrl(url) {
  let current = url;
  let wrappedBy = "";
  for (let i = 0; i < 5; i++) {
    let parsed;
    try {
      parsed = new URL(current);
    } catch {
      break;
    }
    const host = parsed.hostname.toLowerCase();
    const gateway = GATEWAYS.find((g) => g.host.test(host) && (!g.path || g.path.test(parsed.pathname)));
    if (!gateway) break;
    let next = "";
    try {
      next = gateway.extract(current);
    } catch {
      next = "";
    }
    if (!next) {
      wrappedBy = wrappedBy || gateway.name;
      break;
    }
    wrappedBy = wrappedBy || gateway.name;
    current = next;
  }
  return { target: current, wrappedBy };
}
var CONFUSABLES = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  \u0430: "a",
  \u0441: "c",
  \u0435: "e",
  \u043E: "o",
  \u0440: "p",
  \u0455: "s",
  \u0445: "x",
  \u0456: "i",
  "\u04CF": "l",
  \u03BF: "o",
  \u03C1: "p",
  \u03B5: "e",
  \u03B1: "a",
  \u03BD: "v"
};
function skeleton(host) {
  return [...host.toLowerCase()].map((c) => CONFUSABLES[c] ?? c).join("").replace(/rn/g, "m").replace(/vv/g, "w");
}
function editDistanceAtMostOne(a, b) {
  if (a.length === b.length && a.length > 3) {
    for (let k = 0; k < a.length - 1; k++) if (a[k] !== b[k]) return a.slice(0, k) + a[k + 1] + a[k] + a.slice(k + 2) === b || a.slice(k + 1) === b.slice(k + 1);
  }
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
var URL_RE = /\b[a-z][a-z0-9+.-]{1,15}:\/\/[^\s<>"'`)\]]+/gi;
var ATTR_RE = /\b(?:href|src|action|background|poster|formaction|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>`]+))/gi;
var CSS_URL_RE = /url\(\s*["']?([^)"']+)/gi;
var SRCSET_RE = /\bsrcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
var ANCHOR_RE = /<a\b[^<>]{0,2000}?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>`]+)(?![^\s"'>`]))[^<>]{0,2000}?>([\s\S]{0,2000}?)<\/a>/gi;
var NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  sol: "/",
  commat: "@",
  colon: ":",
  period: ".",
  lpar: "(",
  rpar: ")",
  tab: "	",
  newline: "\n",
  num: "#",
  quest: "?",
  equals: "=",
  percnt: "%",
  lowbar: "_",
  bsol: "\\",
  semi: ";",
  comma: ",",
  excl: "!"
};
function decodeEntities(text5) {
  return text5.replace(/&(?:(#\d+|#x[0-9a-f]+);?|([a-z]{2,10});)/gi, (whole3, num2, name2) => {
    if (num2) {
      const code = num2[1] === "x" || num2[1] === "X" ? Number.parseInt(num2.slice(2), 16) : Number(num2.slice(1));
      if (!Number.isFinite(code) || code < 1 || code > 1114111) return whole3;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole3;
      }
    }
    return NAMED_ENTITIES[(name2 ?? "").toLowerCase()] ?? whole3;
  });
}
function dropElement(html2, tag) {
  const lower = html2.toLowerCase();
  const found4 = /* @__PURE__ */ new Map();
  const next = (name2, from) => {
    const at2 = found4.get(name2);
    if (at2 !== void 0 && (at2 < 0 || at2 >= from)) return at2;
    const fresh6 = findTagStart(html2, lower, name2, from);
    found4.set(name2, fresh6);
    return fresh6;
  };
  let out2 = "";
  let i = 0;
  for (; ; ) {
    const start3 = next(tag, i);
    if (start3 < 0) return out2 + html2.slice(i);
    out2 += html2.slice(i, start3);
    const closeAt = next(`/${tag}`, start3 + 1);
    const body2 = tag === "head" ? next("body", start3 + 1) : -1;
    if (body2 >= 0 && (closeAt < 0 || body2 < closeAt)) {
      i = body2;
      continue;
    }
    if (closeAt < 0) return tag === "head" ? out2 + html2.slice(start3) : out2;
    const end = endOfTag(html2, closeAt);
    if (end < 0) return out2;
    i = end;
  }
}
function nameEnds(ch) {
  return ch === "" || ch === ">" || ch === "/" || ch === " " || ch === "	" || ch === "\n" || ch === "\r" || ch === "\f";
}
function opensTag(html2, lt) {
  return /[a-z/!?]/i.test(html2[lt + 1] ?? "");
}
function endOfTag(html2, lt) {
  let quote = "";
  for (let i = lt + 1; i < html2.length; i++) {
    const ch = html2[i] ?? "";
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i + 1;
    }
  }
  return -1;
}
function stripTags(html2, between = "") {
  let out2 = "";
  let i = 0;
  while (i < html2.length) {
    const lt = html2.indexOf("<", i);
    if (lt < 0) return out2 + html2.slice(i);
    if (!opensTag(html2, lt)) {
      out2 += html2.slice(i, lt + 1);
      i = lt + 1;
      continue;
    }
    const end = endOfTag(html2, lt);
    if (end < 0) return out2 + html2.slice(i);
    out2 += html2.slice(i, lt) + between;
    i = end;
  }
  return out2;
}
function findTagStart(html2, lower, tag, from) {
  let i = from;
  while (i < html2.length) {
    const lt = html2.indexOf("<", i);
    if (lt < 0) return -1;
    if (lower.startsWith(tag, lt + 1) && nameEnds(lower[lt + 1 + tag.length] ?? "")) return lt;
    if (!opensTag(html2, lt)) {
      i = lt + 1;
      continue;
    }
    const end = endOfTag(html2, lt);
    if (end < 0) return -1;
    i = end;
  }
  return -1;
}
var COMMENT_END = /--!?>/g;
function dropComments(html2) {
  let out2 = "";
  let i = 0;
  for (; ; ) {
    const start3 = html2.indexOf("<!--", i);
    if (start3 < 0) return out2 + html2.slice(i);
    out2 += html2.slice(i, start3);
    const j = start3 + 4;
    if (html2[j] === ">") i = j + 1;
    else if (html2.startsWith("->", j)) i = j + 2;
    else {
      COMMENT_END.lastIndex = j;
      const m2 = COMMENT_END.exec(html2);
      if (!m2) return out2;
      i = m2.index + m2[0].length;
    }
  }
}
var BLOCK_TAGS = /<\s*(?:\/\s*)?(?:p|div|tr|li|ul|ol|table|thead|tbody|h[1-6]|blockquote|section|article|header|footer|td|th|pre)\b[^<>]{0,1000}>/gi;
var LINE_BREAKS = /<\s*(?:br|hr)\b[^<>]{0,1000}>/gi;
function htmlToText(html2) {
  const BREAK = "";
  let text5 = html2.split(BREAK).join("");
  text5 = dropElement(text5, "script");
  text5 = dropElement(text5, "style");
  text5 = dropElement(text5, "noscript");
  text5 = dropElement(text5, "head");
  text5 = dropComments(text5);
  text5 = text5.replace(LINE_BREAKS, BREAK);
  text5 = text5.replace(BLOCK_TAGS, BREAK);
  text5 = stripTags(text5);
  text5 = decodeEntities(text5);
  text5 = text5.replace(/[\s\u200b-\u200d]+/g, " ");
  return text5.split(BREAK).map((part2) => part2.trim()).filter(Boolean).join("\n");
}
function normaliseUrl(value2) {
  return decodeEntities(value2).replace(/[\t\r\n]/g, "").trim();
}
var stripLead = (value2) => value2.replace(/^[\s\p{Cc}]+/u, "");
var TWO_LABEL_SUFFIXES = /* @__PURE__ */ new Set(["me.uk", "id.au", "govt.nz"]);
var GENERIC_SECOND_LEVEL = /* @__PURE__ */ new Set([
  "com",
  "co",
  "net",
  "org",
  "gov",
  "edu",
  "ac",
  "or",
  "ne",
  "go",
  "mil",
  "gob",
  "gouv",
  "ltd",
  "plc",
  "sch",
  "nic"
]);
function suffixLabels(parts4) {
  if (parts4.length < 3) return 1;
  const [second, tld] = parts4.slice(-2);
  const twoLabel = TWO_LABEL_SUFFIXES.has(`${second}.${tld}`) || /^[a-z]{2}$/.test(tld) && GENERIC_SECOND_LEVEL.has(second);
  return twoLabel ? 2 : 1;
}
var IPV42 = /^\d{1,3}(\.\d{1,3}){3}$/;
function apexDomain(host) {
  const bare4 = host.toLowerCase().replace(/\.$/, "");
  if (IPV42.test(bare4)) return bare4;
  const parts4 = bare4.split(".").filter(Boolean);
  if (parts4.length < 2) return parts4.join(".");
  return parts4.slice(-(suffixLabels(parts4) + 1)).join(".");
}
function brandLabel(host) {
  const parts4 = host.toLowerCase().replace(/\.$/, "").split(".").filter(Boolean);
  if (parts4.length < 2) return parts4[0] ?? "";
  return parts4[parts4.length - suffixLabels(parts4) - 1];
}
var OWN_SPACE = /\.(sharepoint|okta|oktapreview|zoom|zoomgov|webex|service-now|atlassian|slack|box|salesforce|force|myworkday|workday|myworkdayjobs|qualtrics|zendesk)\.(com|us|net)$/;
function hostFacts(host, brands, rawHost = "") {
  const facts2 = [];
  const subject = (host || rawHost).replace(/\.$/, "");
  if (!subject) return facts2;
  if (host.endsWith(".") || rawHost.endsWith(".")) {
    facts2.push("trailing dot on the host \u2014 the same site, written so it does not match a block list");
  }
  if (subject.split(".").some((label) => /^xn--/i.test(label))) {
    facts2.push("punycode host \u2014 the name shown in a client may not be the name here");
  }
  if (IPV42.test(subject)) facts2.push("link points at a bare IP address, not a name");
  const labels = [brandLabel(subject), rawHost ? brandLabel(rawHost) : ""].filter(Boolean);
  const said2 = /* @__PURE__ */ new Set();
  const names2 = brands.map((b) => b.trim().toLowerCase()).filter((b) => b && !b.startsWith("#"));
  if (names2.some((b) => b.includes(".") && (subject === b || subject.endsWith(`.${b}`)))) return facts2;
  for (const entry2 of names2) {
    if (entry2.trim().startsWith("#")) continue;
    const isDomain = entry2.includes(".");
    const brand2 = isDomain ? brandLabel(entry2) : entry2.toLowerCase();
    const target = skeleton(brand2);
    if (!target) continue;
    const knownGood = isDomain && (subject === entry2.toLowerCase() || subject.endsWith(`.${entry2.toLowerCase()}`));
    if (knownGood) continue;
    for (const label of labels) {
      const folded2 = skeleton(label);
      let fact = "";
      if (label === brand2) {
        if (!isDomain) continue;
        fact = `the name "${brand2}" on ${subject}, which is not ${entry2} or a subdomain of it`;
      } else if (folded2 === target) {
        fact = `reads as "${brand2}" once look-alike characters are folded`;
      } else if (editDistanceAtMostOne(folded2, target)) {
        fact = `one character away from "${brand2}"`;
      } else if (target.length > 4 && (folded2.split("-").includes(target) || target.length > 5 && folded2.includes(target))) {
        fact = `has "${brand2}" inside its name`;
      }
      if (fact && !said2.has(fact)) {
        said2.add(fact);
        facts2.push(fact);
      }
    }
  }
  const whole3 = names2.find((b) => b.includes(".") && `.${subject}.`.includes(`.${b}.`));
  if (whole3) return [...facts2, `starts with ${whole3}, but belongs to ${apexDomain(subject)}`];
  const front = subject.split(".").slice(0, -(suffixLabels(subject.split(".")) + 1)).flatMap((l) => l.split("-")).map(skeleton);
  const brand = names2.map(brandLabel).find((b) => b.length > 4 && front.includes(skeleton(b)));
  const own3 = OWN_SPACE.test(subject) && [brand, `${brand}-my`].includes(subject.split(".")[0]);
  if (brand && !own3) facts2.push(`has "${brand}" in front, but belongs to ${apexDomain(subject)}`);
  return facts2;
}
var MAX_LINKS2 = 500;
function extractLinks(text5, html2, brands, limit = MAX_LINKS2) {
  const raws = /* @__PURE__ */ new Set();
  const whole3 = (value2) => normaliseUrl(value2).replace(/^[\\/]{2}(?=[^\\/])/, "https://");
  const add2 = (value2) => {
    const url = whole3(value2);
    if (/^[a-z][a-z0-9+.-]{1,15}:/i.test(stripLead(url))) raws.add(url);
  };
  for (const m2 of text5.matchAll(URL_RE)) add2(stripProseTail(m2[0]));
  const fromVisibleText = /* @__PURE__ */ new Set();
  for (const m2 of decodeEntities(stripTags(html2, " ")).matchAll(URL_RE)) {
    const url = stripProseTail(m2[0]);
    const before2 = raws.size;
    add2(url);
    if (raws.size > before2) fromVisibleText.add(normaliseUrl(url));
  }
  const inAttributes = /* @__PURE__ */ new Set();
  for (const m2 of html2.matchAll(ATTR_RE)) {
    const value2 = m2[1] ?? m2[2] ?? m2[3] ?? "";
    add2(value2);
    inAttributes.add(whole3(value2));
  }
  for (const m2 of html2.matchAll(CSS_URL_RE)) add2(m2[1]);
  for (const m2 of html2.matchAll(SRCSET_RE)) {
    for (const candidate of (m2[1] ?? m2[2] ?? "").split(",")) add2(candidate.trim().split(/\s+/)[0] ?? "");
  }
  for (const m2 of html2.matchAll(/<meta\b[^<>]{0,2000}?\bcontent\s*=\s*(?:"([^"<>]{0,4000})"|'([^'<>]{0,4000})'|([^\s"'<>]{1,4000}))/gi)) {
    const to = /^\s*[\d.]*\s*[;,]\s*(?:url\s*=\s*)?["']?([^"']+)/i.exec(decodeEntities(m2[1] ?? m2[2] ?? m2[3] ?? ""))?.[1];
    if (to) add2(to.trim());
  }
  const shown6 = /* @__PURE__ */ new Map();
  const hrefs = /* @__PURE__ */ new Set();
  for (const m2 of html2.matchAll(ANCHOR_RE)) {
    const href = whole3(m2[1] ?? m2[2] ?? m2[3] ?? "");
    if (href) hrefs.add(href);
    const label = normaliseUrl(
      decodeEntities(m2[4] ?? "").replace(/<[^<>]{0,500}>/g, "").trim()
    );
    if (href && shownHost(label)) shown6.set(href, label);
  }
  for (const label of shown6.values()) {
    const seen3 = stripProseTail(label);
    if (!hrefs.has(seen3) && !inAttributes.has(seen3) && fromVisibleText.has(seen3)) raws.delete(seen3);
  }
  const hostIn = (u) => {
    try {
      return new URL(/^www\./i.test(u) ? `http://${u}` : u).hostname.toLowerCase();
    } catch {
      return "";
    }
  };
  const bare4 = [...`${text5}
${decodeEntities(stripTags(html2.replace(ANCHOR_RE, " "), " "))}`.matchAll(/(?<![\w.\/@:-])www\.(?:[\p{L}\p{N}_-]{1,63}\.)+[a-z]{2,}(?![\w-])[^\s<>"'`)\]]*/giu)];
  if (bare4.length) {
    const named2 = new Set([...raws, ...shown6.values()].map(hostIn));
    for (const m2 of bare4) if (!named2.has(hostIn(stripProseTail(m2[0])))) add2(`http://${stripProseTail(m2[0])}`);
  }
  const all = [...raws];
  const kept3 = all.slice(0, Math.max(0, limit));
  const out2 = [];
  for (const raw2 of kept3) {
    const { target, wrappedBy } = unwrapUrl(raw2);
    let scheme = (/^([a-z][a-z0-9+.-]{1,15}):/i.exec(target)?.[1] ?? "").toLowerCase();
    const rawHost = (/^[a-z][a-z0-9+.-]{1,15}:\/\/(?:[^/?#@]*@)?([^/?#:]+)/i.exec(stripLead(target))?.[1] ?? "").toLowerCase();
    let host = "";
    let userinfo = "";
    try {
      const parsed = new URL(target);
      scheme = parsed.protocol.slice(0, -1);
      host = parsed.hostname.toLowerCase();
      userinfo = parsed.username;
    } catch {
      host = "";
    }
    const flags = hostFacts(host, brands, rawHost);
    if (userinfo) {
      flags.push(`text before the @ is a username, not the site \u2014 this link goes to ${host || "an unreadable host"}`);
    }
    if (scheme && !["http", "https"].includes(scheme)) {
      flags.push(
        scheme === "data" ? "data: URL \u2014 the page is carried inside the link itself, so there is no host to look up" : `${scheme}: link, not a web address`
      );
    }
    const label = shown6.get(raw2) ?? "";
    const labelHost = shownHost(label);
    if (labelHost && !sameSite(labelHost, host)) {
      flags.push(`shown as a link to ${labelHost}, points at ${host || "an unreadable host"}`);
    }
    out2.push({ raw: raw2, target, wrappedBy, host, apexDomain: apexDomain(host), flags, shownAs: label });
  }
  return { links: out2, dropped: all.length - kept3.length };
}
function sameSite(a, b) {
  const [x, y] = [a, b].map(
    (h) => h.toLowerCase().replace(/\.$/, "").replace(/^www\./, "")
  );
  return x === y || x.endsWith(`.${y}`) || y.endsWith(`.${x}`);
}
function shownHost(label) {
  if (/^https?:\/\//i.test(label)) {
    try {
      return new URL(label).hostname.toLowerCase();
    } catch {
      return "";
    }
  }
  const host = /^[^\s/?#:@\\]+(?=[/?#:]|$)/.exec(label)?.[0] ?? "";
  return host && extractIocsFromText(host, []).some((i) => i.type === "domain" && i.value === host) ? host.toLowerCase() : "";
}
var MACRO_CAPABLE = /\.(docm|dotm|xlsm|xltm|xlam|pptm|potm|ppam|xls|doc|ppt)$/i;
var ARCHIVE = /\.(zip|rar|7z|tar|gz|cab|ace|arj)$/i;
var DISK_IMAGE = /\.(iso|img|vhdx?)$/i;
var ARCHIVE_FACT = "archive \u2014 its contents are not visible from here";
var DISK_IMAGE_FACT = "disk image \u2014 the files inside it are not listed here";
var DISK_IMAGE_AS_ZIP_FACT = "named as a disk image, but the bytes begin as a ZIP \u2014 the entries listed are the ZIP directory\u2019s; a disk image file system in the same bytes is not read here";
var INLINE_FACT = "marked inline or given a Content-ID by its own headers";
function attachmentFacts(attachment) {
  const facts2 = [];
  const name2 = attachment.filename;
  if (EXECUTABLE_NAME.test(name2)) facts2.push("executable or script file type");
  if (SCRIPT_CARRIER_NAME.test(name2)) facts2.push("file type that can carry script");
  if (SHORTCUT_NAME.test(name2)) facts2.push("shortcut-style file type \u2014 it names another location or program to open");
  if (MACRO_CAPABLE.test(name2)) facts2.push("file type that can carry macros");
  if (ARCHIVE.test(name2)) facts2.push(ARCHIVE_FACT);
  if (DISK_IMAGE.test(name2)) facts2.push(DISK_IMAGE_FACT);
  const doubled = /\.(pdf|doc|docx|xls|xlsx|jpg|png|txt|htm|html)\.([a-z0-9]{2,4})$/i.exec(name2);
  const kind3 = (ext) => ext.toLowerCase().replace(/^jpeg$/, "jpg").replace(/^html$/, "htm");
  if (doubled && kind3(doubled[1]) !== kind3(doubled[2])) {
    const [first, last3] = [doubled[1].toLowerCase(), doubled[2].toLowerCase()];
    facts2.push(
      `double extension \u2014 the name ends .${first}.${last3}; with the last extension hidden it reads as .${first}`
    );
  }
  if (/[‪-‮⁦-⁩]/.test(name2)) facts2.push("contains a bidirectional override character");
  if (attachment.inline) facts2.push(INLINE_FACT);
  return facts2;
}
var SIGNATURES = [
  { magic: [77, 90], label: "Windows executable (MZ)" },
  { magic: [127, 69, 76, 70], label: "Linux executable (ELF)" },
  { magic: [37, 80, 68, 70], label: "PDF" },
  // Those eight bytes say compound file and nothing more: a password-protected
  // .xlsx, an .msi and the vbaProject.bin inside every .docm begin the same
  // way, and "legacy Office document" was false about all three.
  { magic: [208, 207, 17, 224, 161, 177, 26, 225], label: "OLE compound file" },
  { magic: [80, 75, 3, 4], label: "ZIP archive or modern Office document" },
  { magic: [80, 75, 5, 6], label: "empty ZIP archive" },
  { magic: [82, 97, 114, 33], label: "RAR archive" },
  { magic: [55, 122, 188, 175, 39, 28], label: "7-Zip archive" },
  { magic: [31, 139], label: "gzip archive" },
  { magic: [255, 216, 255], label: "JPEG image" },
  { magic: [137, 80, 78, 71], label: "PNG image" },
  { magic: [71, 73, 70, 56], label: "GIF image" },
  { magic: [123, 92, 114, 116, 102], label: "RTF document" },
  { magic: [35, 33], label: "script with a shebang" },
  // The whole fixed header of each: a shortcut named Invoice.pdf, a OneNote
  // file hiding a script behind its "click to view" button, and a cabinet are
  // all lures that said nothing at all while they matched no row.
  {
    magic: [76, 0, 0, 0, 1, 20, 2, 0, 0, 0, 0, 0, 192, 0, 0, 0, 0, 0, 0, 70],
    label: "Windows shortcut (LNK)"
  },
  {
    magic: [228, 82, 92, 123, 140, 216, 167, 77, 174, 177, 83, 120, 208, 41, 150, 211],
    label: "OneNote document"
  },
  { magic: [77, 83, 67, 70, 0, 0, 0, 0], label: "Microsoft cabinet (CAB)" },
  { magic: [0, 0, 0, 12, 106, 80, 32, 32], label: "JP2 image" },
  { magic: [255, 79, 255, 81], label: "J2K image codestream" }
];
function sniffType(bytes2) {
  for (const signature of SIGNATURES) {
    if (signature.magic.every((byte, i) => bytes2[i] === byte)) return signature.label;
  }
  if (/^(\xef\xbb\xbf)?\s*%PDF-/.test(String.fromCharCode(...bytes2.subarray(0, 64)))) return "PDF";
  return "";
}
var EXT_EXPECTS = [
  { ext: /\.pdf$/i, label: /PDF/ },
  { ext: /\.(docx|xlsx|pptx|zip|jar|apk)$/i, label: /ZIP/ },
  { ext: /\.(doc|xls|ppt|msg|dot|xlt|pot)$/i, label: /OLE/ },
  // The macro-capable OOXML types are ZIPs, and they are exactly the ones
  // attachmentFacts already calls out — so a .docm that is really a PE was
  // flagged as macro-capable and NOT flagged as mislabelled.
  { ext: /\.(docm|dotm|xlsm|xltm|xlam|pptm|potm|ppam)$/i, label: /ZIP/ },
  { ext: /\.(jpg|jpeg|jfif)$/i, label: /JPEG/ },
  { ext: /\.png$/i, label: /PNG/ },
  { ext: /\.gif$/i, label: /GIF/ },
  { ext: /\.rtf$/i, label: /RTF/ },
  { ext: /\.(rar)$/i, label: /RAR/ },
  { ext: /\.7z$/i, label: /7-Zip/ },
  { ext: /\.gz$/i, label: /gzip/ },
  { ext: /\.lnk$/i, label: /LNK/ },
  { ext: /\.one$/i, label: /OneNote/ },
  { ext: /\.cab$/i, label: /cabinet/ }
];
function contentMismatch(filename, contentType, sniffed) {
  const expectation = EXT_EXPECTS.find((e) => e.ext.test(filename));
  const ext = filename.slice(filename.lastIndexOf("."));
  if (!sniffed) {
    if (expectation) return `named ${ext} but its first bytes match no file signature this recognises`;
    if (/pdf$/i.test(contentType)) {
      return `declared ${contentType} but its first bytes match no file signature this recognises`;
    }
    return "";
  }
  if (/ image$/.test(sniffed) && /\.(jpe?g|jfif|png|gif)$/i.test(filename)) return "";
  if (expectation && !expectation.label.test(sniffed)) {
    return `named ${ext} but the bytes begin as ${sniffed}`;
  }
  if (/pdf$/i.test(contentType) && !/PDF/.test(sniffed)) {
    return `declared ${contentType} but the bytes begin as ${sniffed}`;
  }
  if (/^image\//i.test(contentType) && !/image/i.test(sniffed)) {
    return `declared ${contentType} but the bytes begin as ${sniffed}`;
  }
  return "";
}
var STRINGS_CAP = 1e6;
var MESSAGE_MEDIA_BUDGET = 64e6;
var MESSAGE_PDF_WORK = 256 * 2 ** 20;
var MESSAGE_PDF_MS = 15e3;
var FILE_TEXT_IOCS = 100;
var MESSAGE_TEXT_IOCS = 500;
function headerBlockOf(raw2) {
  const text5 = withoutLeadingBlankLines(raw2);
  const end = text5.search(/\n\s*\n/);
  return end < 0 ? text5 : text5.slice(0, end);
}
async function analysePhishing(raw2, owned, brands) {
  const eml = parseEml(raw2);
  const headers = analyseHeaders(eml.headers);
  const outer2 = extractLinks(eml.text, eml.html, brands);
  const links2 = [...outer2.links];
  let dropped = outer2.dropped;
  const forwarded = [];
  for (const f of eml.forwarded) {
    const found4 = extractLinks(f.text, f.html, brands, MAX_LINKS2 - links2.length);
    for (const link of found4.links) links2.push({ ...link, origin: f.origin });
    dropped += found4.dropped;
    forwarded.push({ origin: f.origin, text: f.text, htmlSource: f.html, htmlText: htmlToText(f.html) });
  }
  const notes = [...eml.notes];
  if (dropped > 0) notes.push(`${dropped} further links are in this message and are not listed.`);
  const media = {
    left: MESSAGE_MEDIA_BUDGET,
    pdf: { left: MESSAGE_PDF_WORK, until: performance.now() + MESSAGE_PDF_MS },
    textIocs: MESSAGE_TEXT_IOCS
  };
  const everyPart = [];
  for (const a of eml.attachments) everyPart.push(await readAttachment(a, owned, media));
  const isInline = eml.attachments.map(
    (a, i) => a.inline && !a.attached && !everyPart[i].facts.some((f) => /executable|shortcut|double extension|bidirectional/i.test(f)) && previewKind(a.contentType, a.filename, everyPart[i].sniffed, a.bytes) === "image"
  );
  const attachments = everyPart.filter((_, i) => !isInline[i]);
  const inlineImages = everyPart.filter((_, i) => isInline[i]);
  const senderAddress = headers.fromAddress;
  const at2 = senderAddress.lastIndexOf("@");
  const senderHost = at2 < 0 ? "" : senderAddress.slice(at2 + 1).toLowerCase();
  const senderFacts = senderHost ? hostFacts(senderHost, brands, senderHost) : [];
  const report = {
    headers,
    text: eml.text,
    htmlSource: eml.html,
    htmlText: htmlToText(eml.html),
    forwarded,
    links: links2,
    droppedLinks: dropped,
    attachments,
    inlineImages,
    senderFacts,
    indicators: [],
    notes: dedupe(notes)
  };
  report.indicators = [
    ...new Set(caseIocs(report, raw2).map((ioc) => formatIocLine({ type: ioc.type, value: ioc.value }, owned)))
  ];
  return report;
}
function caseIocs(report, raw2) {
  const byKey = /* @__PURE__ */ new Map();
  const add2 = (ioc) => {
    const key8 = iocKey(ioc);
    const prev = byKey.get(key8);
    if (!prev) byKey.set(key8, ioc);
    else if (!prev.note && ioc.note) prev.note = ioc.note;
  };
  const scan = (text5, htmlText, origin2) => {
    const decoys = /* @__PURE__ */ new Map();
    for (const l of report.links) {
      const shown6 = l.origin === origin2 ? shownHost(l.shownAs) : "";
      if (shown6 && !sameSite(shown6, l.host)) decoys.set(shown6, l.host);
    }
    return extractIocsFromText(`${text5}
${htmlText.replace(URL_RE, " ")}`, []).map((i) => {
      const to = i.type === "domain" ? decoys.get(i.value.toLowerCase()) : void 0;
      return to ? { ...i, note: `shown as a link's text; the link points at ${to}` } : i;
    });
  };
  for (const ioc of scan(`${headerBlockOf(raw2)}
${report.text}`, report.htmlText)) add2(ioc);
  for (const f of report.forwarded) {
    for (const ioc of scan(f.text, f.htmlText, f.origin)) {
      const where = `in the body of ${visibleName(f.origin)}`;
      add2({ ...ioc, note: ioc.note ? `${ioc.note}, ${where}` : where });
    }
  }
  for (const link of report.links) {
    if (!link.target) continue;
    const note = [
      link.origin ? `in the body of ${visibleName(link.origin)}` : "",
      link.wrappedBy ? `unwrapped from ${link.wrappedBy}` : ""
    ].filter(Boolean).join(", ");
    add2({ type: "url", value: link.target, ...note ? { note } : {} });
  }
  for (const part2 of [...report.attachments, ...report.inlineImages]) for (const ioc of partIocs(part2)) add2(ioc);
  return [...byKey.values()];
}
function partLabel(part2) {
  const nameless = part2.filename === "(no filename given)" && /^message\/rfc822$/i.test(part2.contentType);
  const own3 = nameless ? "an attached message" : visibleName(part2.filename);
  return part2.origin ? `${own3} inside ${visibleName(part2.origin)}` : own3;
}
function partIocs(part2) {
  const name2 = partLabel(part2);
  const hashed = `hashed here${part2.exact ? "" : " from its text as read; may not match the file as sent"}`;
  const out2 = [];
  if (part2.sha256) out2.push({ type: "hash", value: part2.sha256, note: `${name2} (${hashed})` });
  if (part2.sha256 && /^message\/rfc822$/i.test(part2.contentType)) {
    for (const ioc of extractIocsFromText(headerBlockOf(utf8Text(part2.bytes.subarray(0, STRINGS_CAP))), [])) {
      out2.push({ ...ioc, note: `in the headers of ${name2}` });
    }
  }
  for (const ioc of structureIocValues(part2.pdf, part2.office)) out2.push({ ...ioc, note: `inside ${name2}` });
  for (const file of part2.office?.files ?? []) {
    if (file.sha256) {
      out2.push({ type: "hash", value: file.sha256, note: `${visibleName(file.name)} inside ${name2} (${hashed})` });
    }
  }
  for (const { ioc, from, how = "" } of part2.pdfTextIocs ?? []) {
    out2.push({
      ...ioc,
      note: from === "JavaScript" ? `in JavaScript inside ${name2}` : `in ${from} of ${name2}${how}, as decoded here`
    });
  }
  const encrypted = part2.pdf?.parsed?.stringsEncrypted ?? false;
  for (const file of part2.pdf?.parsed?.embeddedFiles ?? []) {
    if (file.sha256) {
      const label = visibleName(file.name || noName(encrypted, "(unnamed embedded file)"));
      out2.push({ type: "hash", value: file.sha256, note: `${label} inside ${name2} (${hashed})` });
    }
  }
  return out2;
}
function dedupe(lines3) {
  const seen3 = /* @__PURE__ */ new Set();
  const out2 = [];
  for (const line4 of lines3) {
    if (seen3.has(line4)) continue;
    seen3.add(line4);
    out2.push(line4);
    if (out2.length >= 40) {
      out2.push("Further parser notes are not listed.");
      break;
    }
  }
  return out2;
}
var REBUILT_FACT = "this part's bytes were rebuilt here from its text as read (line breaks as LF), so its size and hashes may not match the file as sent";
var ZIP_RECORDS = /* @__PURE__ */ new Set(["", "", "", "", "\x07", "\x07\b"]);
async function readAttachment(a, owned, media) {
  const facts2 = attachmentFacts(a);
  const origin2 = a.origin ? { origin: a.origin } : {};
  if (a.undecodable) {
    return {
      filename: a.filename,
      contentType: a.contentType,
      size: 0,
      sha256: "",
      sha1: "",
      md5: "",
      sniffed: "",
      exact: true,
      ...origin2,
      facts: [...facts2, "this part could not be decoded, so its size, hashes and type are not recorded"],
      inside: [],
      bytes: new Uint8Array()
    };
  }
  const sniffed = sniffType(a.bytes);
  const mismatch = a.bytes.length ? contentMismatch(a.filename, a.contentType, sniffed) : "";
  const { pdf: pdf2, office, ole, failed } = await readStructure(a.bytes, sniffed, media);
  const locked = ole?.entries.some((e) => /^EncryptedPackage$/i.test(e.name)) && /\.(docx|xlsx|pptx|docm|xlsm|pptm)$/i.test(a.filename);
  const textIocs = pdf2?.parsed ? pdfTextIocs(pdf2.parsed, media) : { kept: [], dropped: 0, gapWords: 0, unread: "" };
  if (pdf2 && textIocs.dropped) {
    pdf2.notes.push(
      `${textIocs.dropped} further indicator(s) found in this PDF's page text, form fields or JavaScript are not added to the case from this file (one also found elsewhere in the message can be in it from there): this reader adds at most ${FILE_TEXT_IOCS} per file and ${MESSAGE_TEXT_IOCS} per message.`
    );
  }
  if (pdf2 && textIocs.unread) {
    pdf2.notes.push(
      `Indicators were not taken from ${textIocs.unread} in this PDF because this message's time limit for reading its PDFs (${MESSAGE_PDF_MS / 1e3} seconds) was reached; any they hold are unread, not absent.`
    );
  }
  const gapWords = textIocs.gapWords + structureValues(pdf2, office).left;
  if (pdf2 && gapWords) {
    pdf2.notes.push(
      `${gapWords} word(s) next to a place where this reader skipped or could not read part of the drawing (or cut a value or script) were left out of the indicators, since what is left of a word there can name another address; where the text is quoted, ${GAP_SHOWN} marks the place.`
    );
  }
  const named2 = office?.entries.length ? facts2.flatMap((f) => f === ARCHIVE_FACT ? [] : f === DISK_IMAGE_FACT ? [DISK_IMAGE_AS_ZIP_FACT] : [f]) : facts2;
  const shortcut = sniffed === "Windows shortcut (LNK)" ? lnkStrings(a.bytes) : null;
  const scan = scanText(shortcut ? shortcut.blanked : a.bytes);
  const structural = new Set(structureIocValues(pdf2, office, true).map((ioc) => ioc.value.toLowerCase()));
  const utf82 = pdf2 ? scan.utf8.replace(/\/URI\s*\((?:[^()\\]|\\[\s\S])*\)/g, (m2) => m2.includes("\\") ? " " : m2) : /ZIP/.test(sniffed) ? scan.utf8.replace(/PK/g, (m2, at2) => ZIP_RECORDS.has(scan.utf8.slice(at2 + 2, at2 + 4)) ? "  " : m2) : scan.utf8;
  const found4 = extractIocsFromText(`${utf82}
${scan.utf16}${shortcut ? `
${shortcut.text}` : ""}`, []).filter(
    (ioc) => !structural.has(ioc.value.toLowerCase())
  );
  const inside = found4.slice(0, 100).map((ioc) => formatIocLine(ioc, owned));
  const count2 = (n) => n.toLocaleString("en-US");
  const reader = pdf2 ? "PDF" : office ? "ZIP" : ole ? "compound-file" : "";
  const scanFacts = [
    ...scan.between ? [
      `the text scan for indicators, script names and RTF markers read the first ${count2(scan.head)} and the last ${count2(scan.tail)} bytes; it did not read the ${count2(scan.between)} bytes between` + (reader ? `; the ${reader} structure reader read this file separately, and its lines are listed separately` : "")
    ] : [],
    // The list stops at 100, and says so, so the hundredth line is not read as the last.
    ...found4.length > inside.length ? [`${count2(found4.length - inside.length)} further indicators found inside the file are not listed`] : []
  ];
  const census2 = previewKind(a.contentType, a.filename, sniffed, a.bytes) === "text" ? markupCensus(scan.utf8) : null;
  const rtf = a.bytes[0] === 123 && a.bytes[1] === 92 && a.bytes[2] === 114 && a.bytes[3] === 116 ? rtfCensus(scan.utf8) : null;
  return {
    filename: a.filename,
    contentType: a.contentType,
    ...a.charset ? { charset: a.charset } : {},
    size: a.size,
    sha256: await hashBytes(a.bytes),
    sha1: await hashBytes(a.bytes, "SHA-1"),
    md5: md5(a.bytes),
    sniffed,
    exact: a.exact,
    ...origin2,
    facts: [
      ...locked ? ["password-protected Office file, so its contents could not be read"] : mismatch ? [mismatch] : [],
      ...named2,
      ...failed ? [failed] : [],
      ...scanFacts,
      ...census2 ? [census2] : [],
      ...rtf ? [rtf] : [],
      ...a.exact ? [] : [REBUILT_FACT]
    ],
    inside,
    bytes: a.bytes,
    ...pdf2 ? { pdf: pdf2 } : {},
    ...textIocs.kept.length ? { pdfTextIocs: textIocs.kept } : {},
    ...office ? { office } : {},
    ...ole ? { ole } : {}
  };
}
var SCRIPT_IOC_TYPES = /* @__PURE__ */ new Set(["url", "email", "ip"]);
function gapFree(text5, mark3 = GAP) {
  let kept3 = "";
  let left3 = 0;
  let from = 0;
  for (let at2 = text5.indexOf(mark3); at2 !== -1; at2 = text5.indexOf(mark3, from)) {
    let start3 = at2;
    while (start3 > from && !/\s/.test(text5[start3 - 1])) start3--;
    let end = at2 + mark3.length;
    while (end < text5.length && !/\s/.test(text5[end])) end++;
    left3 += text5.slice(start3, end).split(mark3).filter(Boolean).length;
    kept3 += text5.slice(from, start3);
    from = end;
  }
  return { text: kept3 + text5.slice(from), left: left3 };
}
var GAP_SHOWN = "[\u2026]";
function pdfTextIocs(p, media) {
  const sources = [];
  const assumed = "partly read through an assumed encoding";
  for (const page2 of p.pages) {
    if (page2.number === null) continue;
    sources.push({
      text: page2.text,
      from: `the text of page ${page2.number}`,
      how: page2.assumed ? ` (${assumed})` : "",
      kind: "page text"
    });
    if (ocrShaped(page2)) {
      sources.push({
        text: page2.hidden,
        from: `invisible text on page ${page2.number}`,
        how: ` (a page that draws a picture and no visible text this reader decoded: an OCR layer, or text hidden from the reader${page2.hiddenAssumed ? `; ${assumed}` : ""})`,
        kind: "page text"
      });
    }
  }
  for (const field3 of p.fields) {
    sources.push({ text: field3.value, from: "a form field", kind: "form field value" });
  }
  for (const s of p.scripts) sources.push({ text: s.source, from: "JavaScript", kind: "script" });
  const seen3 = /* @__PURE__ */ new Set();
  const scanned = /* @__PURE__ */ new Set();
  const found4 = [];
  let gapWords = 0;
  let unread2 = "";
  for (const [i, { text: all, from, how, kind: kind3 }] of sources.entries()) {
    if (performance.now() > (media.pdf.until ?? Infinity)) {
      const counts = /* @__PURE__ */ new Map();
      for (const s of sources.slice(i)) counts.set(s.kind, (counts.get(s.kind) ?? 0) + 1);
      const parts4 = [...counts].map(([k, n]) => `${n} ${k}(s)`);
      unread2 = parts4.length > 1 ? `${parts4.slice(0, -1).join(", ")} and ${parts4[parts4.length - 1]}` : parts4[0];
      break;
    }
    if (!all || scanned.has(all)) continue;
    scanned.add(all);
    const { text: text5, left: left3 } = gapFree(all);
    gapWords += left3;
    for (const ioc of extractIocsFromText(text5, [])) {
      const key8 = iocKey(ioc);
      if (kind3 === "script" && !SCRIPT_IOC_TYPES.has(ioc.type) || seen3.has(key8)) continue;
      seen3.add(key8);
      found4.push({ ioc, from, ...how ? { how } : {} });
    }
  }
  const kept3 = found4.slice(0, Math.max(0, Math.min(FILE_TEXT_IOCS, media.textIocs)));
  media.textIocs -= kept3.length;
  return { kept: kept3, dropped: found4.length - kept3.length, gapWords, unread: unread2 };
}
function decodable(text5) {
  return /[^\s\uFFFD\uE000]/.test(text5);
}
function ocrShaped(page2) {
  return page2.pictures.length > 0 && !decodable(page2.text);
}
function noName(encrypted, none) {
  return encrypted ? "(no name read: this file is encrypted, and a name stored encrypted is not read)" : none;
}
function flaggedEntries(office) {
  return office.entries.flatMap((e) => {
    const why = [entryNote(e.name) ?? "", e.encrypted ? "encrypted, so its contents cannot be read here" : ""].filter(
      Boolean
    );
    return why.length ? [{ name: e.name, why }] : [];
  });
}
function flaggedOleEntries(ole) {
  return ole.entries.flatMap((e) => {
    const note = cfbNote(e.name);
    return note ? [{ name: e.name, type: e.type, why: [note] }] : [];
  });
}
async function readStructure(bytes2, sniffed, media) {
  const identify = (list4) => Promise.all(list4.map(async (i) => ({ ...i, sniffed: sniffType(i.bytes), sha256: await hashBytes(i.bytes) })));
  const pdfHeader = sniffed !== "PDF" && !/ZIP|OLE/.test(sniffed) && /%PDF-\d\.\d/.test(String.fromCharCode(...bytes2.subarray(0, 1040)));
  try {
    if (sniffed === "PDF" || pdfHeader) {
      const facts2 = readPdf(bytes2);
      if (!facts2 || pdfHeader && !facts2.version) return {};
      const kept3 = [];
      for (const image of facts2.images) {
        if (image.bytes.length > media.left) break;
        media.left -= image.bytes.length;
        kept3.push(image);
      }
      const cut6 = facts2.images.length - kept3.length;
      await readPdfObjects(bytes2, facts2, media, media.pdf);
      const notes = cut6 ? [
        ...facts2.notes,
        `${cut6} image stream${cut6 === 1 ? " was" : "s were"} extracted and not kept: this message's budget for pictures, inner files and decompressed PDF data was used up by what was read before ${cut6 === 1 ? "it, so it is" : "them, so they are"} not hashed or drawn \u2014 unread, not absent.`
      ] : facts2.notes;
      const images = await identify(kept3.map((i) => ({ where: `byte ${i.offset} (${i.filter})`, bytes: i.bytes })));
      const parsed = facts2.parsed && {
        ...facts2.parsed,
        embeddedFiles: await Promise.all(
          facts2.parsed.embeddedFiles.map(async (f) => {
            const kind3 = sniffType(f.head);
            return {
              name: f.name,
              names: f.names,
              size: f.size,
              where: f.where,
              sniffed: kind3,
              mismatch: f.head.length ? contentMismatch(f.name, "", kind3) : "",
              sha256: f.bytes ? await hashBytes(f.bytes) : ""
            };
          })
        )
      };
      return { pdf: { ...facts2, notes, images, parsed } };
    }
    if (/ZIP/.test(sniffed)) {
      const facts2 = await readZipDocument(bytes2, media);
      if (!facts2) return {};
      const images = await identify(facts2.images.map((i) => ({ where: i.name, bytes: i.bytes })));
      const files = await Promise.all(
        facts2.files.map(async (f) => {
          const kind3 = sniffType(f.head);
          return {
            name: f.name,
            sniffed: kind3,
            mismatch: f.head.length ? contentMismatch(f.name, "", kind3) : "",
            sha256: f.bytes ? await hashBytes(f.bytes) : ""
          };
        })
      );
      return { office: { ...facts2, images, files } };
    }
    if (/OLE/.test(sniffed)) {
      const facts2 = readCfb(bytes2);
      return facts2 ? { ole: facts2 } : {};
    }
    return {};
  } catch {
    const reader = pdfHeader ? "PDF" : sniffed || "PDF";
    return { failed: `the ${reader} structure reader stopped on this file, so its contents are not listed` };
  }
}
function structureIocValues(pdf2, office, withCiphertext = false) {
  const extra = structureValues(pdf2, office, withCiphertext).values;
  const out2 = extra.length ? extractIocsFromText(extra.join("\n"), []) : [];
  for (const target of extra) {
    const m2 = /^(?:\\\\([^\\/@:]+)|file:\/\/(?:[\\/]{2,})?([^\\/@:]+)(?=[\\/:]|$))/i.exec(target);
    const host = m2?.[1] ?? m2?.[2];
    if (host && /^[\w-]+(?:\.[\w-]+)+$/.test(host)) out2.push({ type: detectIocType(host), value: host });
  }
  return out2;
}
function structureValues(pdf2, office, withCiphertext = false) {
  const p = pdf2?.parsed;
  const raw2 = /* @__PURE__ */ new Set([
    ...p?.stringsEncrypted && !withCiphertext ? [] : pdf2?.uris ?? [],
    ...p?.links.map((l) => l.uri) ?? [],
    ...p?.actions.flatMap((x) => x.target ? [x.target] : []) ?? [],
    ...office?.externalTargets.map((t) => t.target) ?? []
  ]);
  let left3 = 0;
  const values = [...raw2].map((value2) => {
    const kept3 = gapFree(value2);
    left3 += kept3.left;
    return kept3.text;
  });
  return { values, left: left3 };
}
function scanText(bytes2) {
  if (bytes2.length <= 2 * STRINGS_CAP) {
    return { utf8: utf8Text(bytes2), utf16: utf16Runs(bytes2, false, false), head: bytes2.length, tail: 0, between: 0 };
  }
  let headEnd = STRINGS_CAP;
  while (headEnd > 0 && bytes2[headEnd - 1] > 32) headEnd--;
  let tailStart = bytes2.length - STRINGS_CAP;
  while (tailStart < bytes2.length && bytes2[tailStart] > 32) tailStart++;
  const head2 = bytes2.subarray(0, headEnd);
  const tail = bytes2.subarray(tailStart);
  return {
    utf8: `${utf8Text(head2)}
${utf8Text(tail)}`,
    utf16: `${utf16Runs(head2, false, true)}
${utf16Runs(tail, true, false)}`,
    head: head2.length,
    tail: tail.length,
    between: tailStart - headEnd
  };
}
function lnkStrings(bytes2) {
  const u16 = (at3) => bytes2[at3] | bytes2[at3 + 1] << 8;
  const flags = bytes2[20];
  const unicode = (flags & 128) !== 0;
  let at2 = 76;
  if (flags & 1) at2 += 2 + u16(at2);
  if (flags & 2) at2 += u16(at2) + u16(at2 + 2) * 65536;
  const from = at2;
  const strings = [];
  for (let bit = 4; bit <= 64; bit <<= 1) {
    if (!(flags & bit)) continue;
    if (at2 + 2 > bytes2.length) return null;
    const length = u16(at2) * (unicode ? 2 : 1);
    at2 += 2;
    if (at2 + length > bytes2.length) return null;
    strings.push(new TextDecoder(unicode ? "utf-16le" : "latin1").decode(bytes2.subarray(at2, at2 + length)));
    at2 += length;
  }
  const blanked = bytes2.slice();
  blanked.fill(0, from, at2);
  return { text: strings.join("\n"), blanked };
}
function utf8Text(bytes2) {
  try {
    return new TextDecoder("utf-8").decode(bytes2);
  } catch {
    return "";
  }
}
function utf16Runs(bytes2, cutStart, cutEnd) {
  const runs = [];
  let run = "";
  let start3 = 0;
  for (let i = 0; i < bytes2.length; ) {
    const byte = bytes2[i];
    if (byte >= 32 && byte <= 126 && bytes2[i + 1] === 0) {
      if (!run) start3 = i;
      run += String.fromCharCode(byte);
      i += 2;
      continue;
    }
    if (!(byte < 32 && bytes2[i + 1] === 0)) run = run.slice(0, run.lastIndexOf(" ") + 1);
    if (run.length >= 6 && !(cutStart && start3 < 2)) runs.push(run);
    run = "";
    i++;
  }
  if (run.length >= 6 && !cutEnd && !(cutStart && start3 < 2)) runs.push(run);
  return runs.join("\n");
}

// src/lookup/run.ts
var PATIENCE = 2e4;
var send = async (r) => {
  const reply = (0, import_obsidian5.requestUrl)({ url: r.url, method: r.method ?? "GET", headers: r.headers, body: r.body, contentType: r.contentType, throw: false });
  let timer = 0;
  try {
    const x = await Promise.race([reply, new Promise((_, no) => {
      timer = window.setTimeout(() => no(new Error("timeout")), PATIENCE);
    })]);
    let body2 = null;
    try {
      body2 = x.json;
    } catch {
    }
    return { status: x.status, body: body2 };
  } finally {
    window.clearTimeout(timer);
  }
};
var split = (text5) => [...new Set(text5.split(/\s+/).map((w) => refang(w.replace(/^[("'<`*|]+|[)"'>`*|.,;]+$/g, "").replace(/^((?:\d{1,3}\.){3}\d{1,3}):\d+$/, "$1"))).filter((w) => w && !/^[a-z]{1,24}:?$/i.test(w) && !/^[-*>•|#]+$/.test(w)))];
var inner = (v) => {
  const to = typeOf(v) === "URL" ? unwrapUrl(v).target : "";
  return typeOf(to) === "URL" ? to : v;
};
var Lookups = class {
  text = "";
  list = [];
  sel = 0;
  msg = "";
  fresh = false;
  sending = send;
  /** Values another screen handed over, and the text they were put in the box as. A link is looked up exactly as it was, until that text is changed. */
  given = null;
  app;
  cfg;
  changed;
  constructor(app, cfg, changed) {
    this.app = app;
    this.cfg = cfg;
    this.changed = changed;
  }
  hasKey = (n) => !!keyOf2(this.app, n);
  score(e) {
    return score(e, this.cfg().points, this.hasKey);
  }
  asks(e) {
    return NAMES.filter((n) => SOURCES[n].can(e.t) && this.hasKey(n));
  }
  entry = (v) => {
    const t = typeOf(v), own3 = t && !isHash(t) ? ownedBy(v, this.cfg().own) : "";
    return { v, t, own: own3, state: !t ? "odd" : own3 ? "own" : "ready", at: Date.now(), r: {}, wait: {}, seen: null };
  };
  /** Looks up everything in the box, or one entry again. */
  async start(only) {
    if (!only) {
      this.list = [...new Set((this.given?.text === this.text ? this.given.values : split(this.text)).map(inner))].map(this.entry);
      this.sel = 0;
      this.msg = this.list.length ? "" : "Paste at least one IP, domain, URL or hash first.";
    }
    const L2 = (only ? [only] : this.list).filter((e) => e.state === "ready" || e.state === "done"), mine = this.list;
    if (!L2.length) {
      void this.notes(this.list);
      return this.changed();
    }
    for (const e of L2) Object.assign(e, { state: "checking", r: {}, wait: {}, seen: null });
    this.fresh = true;
    void this.notes(only ? L2 : this.list);
    this.changed();
    await Promise.all(L2.map(async (e) => {
      const gone = () => !this.list.includes(e);
      await Promise.all(this.asks(e).map(async (n) => {
        e.r[n] = await ask(n, e.t, e.v, keyOf2(this.app, n), this.cfg().own, (x) => this.sending(x), (w) => {
          e.wait[n] = w;
          if (!gone()) this.changed();
        }, gone);
        delete e.wait[n];
        if (!gone()) this.changed();
      }));
      e.state = "done";
      e.at = Date.now();
      if (!gone()) this.changed();
    }));
    if (this.list !== mine) return;
    const now3 = this.list[this.sel];
    if (!only) {
      const first = this.sel === 0;
      this.list.sort((a, b) => rank2(b, this.score(b)) - rank2(a, this.score(a)));
      this.sel = first ? 0 : Math.max(0, this.list.indexOf(now3));
    }
    this.changed();
    this.fresh = false;
  }
  /** Finds the notes that mention an indicator, written plainly or made safe. */
  async notes(L2) {
    const q = L2.filter((e) => e.t).map((e) => ({ e, r: mention(e.v), hits: [] }));
    if (!q.length) return;
    const dir = this.cfg().cases + "/";
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(dir)) continue;
      let t = "";
      try {
        t = (await this.app.vault.cachedRead(f)).replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, ".").replace(/hxxp/gi, "http").replace(/\[:\/\/\]/g, "://").replace(/\[:\]/g, ":").replace(/\[@\]|\[at\]|\(at\)/gi, "@");
      } catch {
        continue;
      }
      for (const x of q) if (x.r.test(t)) x.hits.push({ path: f.path, at: f.stat.ctime });
    }
    for (const x of q) x.e.seen = x.hits.sort((a, b) => b.at - a.at).map((h) => h.path);
    this.changed();
  }
};
function mention(v) {
  const x = v.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"), k = typeOf(v);
  return new RegExp(k === "IP address" ? `(?<![\\d.])${x}(?!\\d|\\.\\d)` : k === "Domain" ? `(?<![\\w-])${x}(?![\\w-]|\\.\\w)` : k === "URL" ? `${x}(?![\\w/?=&%-])` : `(?<![\\w.+-])${x}(?![\\w-]|\\.\\w)`, "i");
}

// src/ui/picker.ts
var FULL2 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var shut = null;
var shown3 = null;
var closePick = () => {
  const is = !!shut && !!shown3?.isConnected;
  shut?.();
  return is;
};
function pickWhen(doc, from, o) {
  shut?.();
  const win = doc.defaultView, box2 = (doc.activeElement?.closest(".modal") ?? doc.body).appendChild(
    // inside a window of Obsidian, which would pull the focus back from anything outside it
    Object.assign(doc.createElement("div"), { className: "socd socd-pick" })
  );
  box2.popover = "auto";
  box2.setAttribute("role", "dialog");
  box2.setAttribute("aria-label", "Pick date and time");
  const start3 = new Date(o.at ?? Date.now());
  let y = start3.getUTCFullYear(), m2 = start3.getUTCMonth(), day3 = Date.UTC(y, m2, start3.getUTCDate()), h = start3.getUTCHours(), min = start3.getUTCMinutes();
  const two3 = (n) => String(n).padStart(2, "0"), at2 = () => day3 + (h * 60 + min) * 6e4;
  const draw7 = (focus = "") => {
    const first = Date.UTC(y, m2, 1), lead = (new Date(first).getUTCDay() + 6) % 7, days = Array.from({ length: 42 }, (_, i) => first + (i - lead) * 864e5), today2 = (/* @__PURE__ */ new Date()).setUTCHours(0, 0, 0, 0);
    const list4 = (name2, label, L2, now3) => html`<select data-s="${name2}" data-f="${name2}" aria-label="${label}">${L2.map(([v, t]) => html`<option value="${v}" ${v === now3 ? "selected" : ""}>${t}</option>`)}</select>`;
    fill(box2, html`<div class="pk-head"><button type="button" class="ib" data-go="-1" data-f="back" aria-label="Month before">${icon("caret-left")}</button><b aria-live="polite">${FULL2[m2]} ${y}</b><button type="button" class="ib" data-go="1" data-f="on" aria-label="Month after">${icon("caret-right")}</button></div>
<div class="pk-grid">${["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => html`<i>${d}</i>`)}${days.map((d) => {
      const x = new Date(d);
      return html`<button type="button" class="${x.getUTCMonth() === m2 ? "" : "out"} ${d === today2 ? "today" : ""}" data-d="${d}" data-f="d${d}" tabindex="${d === day3 || new Date(day3).getUTCMonth() !== m2 && d === first ? 0 : -1}" aria-pressed="${String(d === day3)}" aria-label="${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}">${x.getUTCDate()}</button>`;
    })}</div>
<div class="pk-time">${list4("h", "Hour", Array.from({ length: 12 }, (_, i) => [i, String(i || 12)]), h % 12)}<span>:</span>${list4("min", "Minute", Array.from({ length: 60 }, (_, i) => [i, two3(i)]), min)}${list4("half", "AM or PM", [[0, "AM"], [12, "PM"]], h < 12 ? 0 : 12)}<span class="pk-zone">${o.zone ?? "UTC"}</span></div>
<p class="pk-say">${stamp(new Date(at2()).toISOString())}</p>
<div class="pk-foot"><button type="button" class="btn quiet" data-do="pknow" data-f="now">Now</button>${o.clear ? html`<button type="button" class="btn quiet" data-do="pkclear" data-f="clear">Clear</button>` : ""}<span class="sp"></span><button type="button" class="btn main" data-do="pkset" data-f="set">Set</button></div>`);
    if (focus) box2.querySelector(`[data-f="${focus}"]`)?.focus();
  };
  const away2 = (e) => {
    if (!box2.contains(e.target)) close();
  }, watch3 = (on) => {
    const how = on ? "addEventListener" : "removeEventListener";
    doc[how]("wheel", away2, { capture: true });
    win[how]("resize", away2);
  };
  const close = () => {
    if (shut !== close) return;
    shut = null;
    shown3 = null;
    watch3(false);
    if (box2.matches(":popover-open")) box2.hidePopover();
    box2.remove();
  }, set2 = () => {
    const t = at2();
    close();
    o.done(t);
  };
  const go = (to, focus) => {
    const x = new Date(to);
    day3 = to;
    y = x.getUTCFullYear();
    m2 = x.getUTCMonth();
    draw7(focus ? `d${to}` : "");
  };
  box2.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.stopPropagation();
    const { d, go: month, do: what, f } = b.dataset;
    if (d) {
      if (e.detail > 1 && +d === day3) set2();
      else go(+d, true);
    } else if (month) {
      const x = new Date(Date.UTC(y, m2 + +month, 1));
      y = x.getUTCFullYear();
      m2 = x.getUTCMonth();
      draw7(f);
    } else if (what === "pkset") set2();
    else if (what === "pkclear") {
      close();
      o.clear();
    } else if (what === "pknow") {
      const x = /* @__PURE__ */ new Date();
      h = x.getUTCHours();
      min = x.getUTCMinutes();
      go(x.setUTCHours(0, 0, 0, 0), false);
      draw7("set");
    }
  });
  box2.addEventListener("change", (e) => {
    const s = e.target, v = +s.value, k = s.dataset.s;
    if (k === "h") h = (h < 12 ? 0 : 12) + v;
    else if (k === "min") min = v;
    else h = h % 12 + v;
    draw7(k);
  });
  box2.addEventListener("keydown", (e) => {
    const b = e.target.closest("[data-d]"), by2 = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (b && by2) {
      e.preventDefault();
      go(+b.dataset.d + by2 * 864e5, true);
    } else if (b && e.key === "Enter") {
      e.preventDefault();
      day3 = +b.dataset.d;
      set2();
    }
  });
  box2.addEventListener("toggle", (e) => {
    if (e.newState === "closed") close();
  });
  shut = close;
  shown3 = box2;
  draw7();
  box2.showPopover();
  watch3(true);
  const q = box2.getBoundingClientRect(), under2 = from.bottom + 6;
  box2.style.left = `${Math.max(8, Math.min(from.left, win.innerWidth - q.width - 8))}px`;
  box2.style.top = `${under2 + q.height <= win.innerHeight - 8 ? under2 : Math.max(8, from.top - q.height - 6)}px`;
  box2.querySelector('[data-d][tabindex="0"]')?.focus();
}

// src/ui/desk.ts
var import_obsidian13 = require("obsidian");

// src/ui/board.ts
var board_exports = {};
__export(board_exports, {
  GLYPH: () => GLYPH,
  Unread: () => Unread,
  after: () => after3,
  badge: () => badge,
  does: () => does4,
  drag: () => drag2,
  dragCards: () => dragCards,
  draw: () => draw2,
  fresh: () => fresh2,
  input: () => input2,
  key: () => key2,
  moveTo: () => moveTo2,
  tick: () => tick2,
  tone: () => tone,
  walkCards: () => walkCards
});

// src/cases/aids.ts
function activity(note) {
  const s = getSection(note, "Activity"), L2 = s.split("\n"), f = fences(L2)[0];
  return (f ? L2.slice(f[0] + 1, f[1]).join("\n") : s).trim();
}
function besides(note) {
  const L2 = getSection(note, "Activity").split("\n"), f = fences(L2)[0];
  return !!f && /[\p{L}\p{N}]/u.test([...L2.slice(0, f[0]), ...L2.slice(f[1] + 1)].join("\n"));
}
var closeNotes = (note) => getSection(note, "Close Notes");
function messages(note) {
  const L2 = note.replace(PROPS, "").replace(/\r/g, "").split("\n"), code = fences(L2), out2 = [];
  let at2 = null;
  const done2 = () => {
    const text5 = at2?.body.join("\n").replace(/^>[ \t]?/gm, "").replace(/^```.*$/gm, "").trim();
    if (at2 && text5) out2.push({ name: at2.name, text: text5 });
    at2 = null;
  };
  L2.forEach((l, i) => {
    const inside = code.some(([a, b]) => i >= a && i <= b), h = inside ? null : l.match(/^#{1,2}\s+(.*)$/);
    if (h) {
      done2();
      if (/teams message/i.test(h[1])) at2 = { name: h[1].trim(), body: [] };
    } else if (!inside && /^(Project|Parent): \[\[/.test(l)) done2();
    else at2?.body.push(l);
  });
  done2();
  return out2;
}
function check(text5, strict) {
  const out2 = [], links2 = text5.replace(/https:\/\/control\.akamai\.com\/\S+/g, ""), say4 = (re2, what, t = text5) => {
    if (re2.test(t)) out2.push(what);
  };
  say4(/(?<![\w.]|\w-|(?<!\/)\/)(?!(?:\d+\.){1}0\.0\.0)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\w|-(?!(?:\d+\.){3}\d)|\.\d)/, "an IP address that is not defanged", links2);
  say4(/\u2014/, "an em dash");
  if (strict) {
    say4(/;/, "a semicolon", links2);
    say4(/\b(?:raw|full|pulled|export(?:ed|s)?|download(?:ed|s)?)\b/i, "a word your note rules leave out", links2);
    say4(/(?<![\w-])I(?![\w-])/, '"I"');
    say4(/BUSINESS UNIT/i, "the business unit line");
  }
  return out2;
}
function marks(note) {
  const t = refang(note.replace(PROPS, "")).toLowerCase(), out2 = /* @__PURE__ */ new Set();
  for (const re2 of [/[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/g, /(?<![\w.]|\w-|(?<!\/)\/)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\w|-(?!(?:\d+\.){3}\d)|\.\d)/g, /\b(?:[0-9a-f]{64}|[0-9a-f]{40}|[0-9a-f]{32})\b/g])
    for (const m2 of t.match(re2) ?? []) if (!m2.endsWith(".0.0.0") && m2 !== "127.0.0.1") out2.add(m2);
  return out2;
}
var COMMON = 12;
function related(me, all, most = 6) {
  const n = /* @__PURE__ */ new Map();
  for (const x of all) for (const m2 of x.marks) if (me.marks.has(m2)) n.set(m2, (n.get(m2) ?? 0) + 1);
  const alert = me.alert.trim().toLowerCase();
  return all.filter((x) => x.path !== me.path).map((x) => ({ x, shared: [...x.marks].filter((m2) => me.marks.has(m2) && n.get(m2) <= COMMON), same: !!alert && x.alert.trim().toLowerCase() === alert })).filter((r) => r.shared.length || r.same).sort((a, b) => b.shared.length - a.shared.length || +b.same - +a.same || b.x.at - a.x.at).slice(0, most).map((r) => ({ path: r.x.path, shared: r.shared, same: r.same }));
}

// src/ui/bits.ts
var tile = (kind3, c = "") => {
  const k = KINDS[kind3] ?? WORK[kind3] ?? KINDS.Other;
  return html`<span class="tile ${c}" style="--t:${k.bg};--tf:${k.fg ?? "#fff"}">${icon(k.icon)}</span>`;
};
var sevTag = (sev) => sev ? html`<span class="tag">${sev === "Informational" ? "Info" : sev}</span>` : raw('<span class="tag nr">Not rated</span>');
function initials(name2) {
  const w = name2.split(/[\s._-]+/).filter(Boolean), caps = name2.replace(/[^A-Z]/g, "");
  return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : caps.length > 1 ? caps.slice(0, 2) : name2.slice(0, 2)).toUpperCase();
}
var avatar = (name2) => html`<i class="av" title="${name2}">${initials(name2)}</i>`;
var avatars = (who, named2 = false) => html`<span class="avs" ${named2 ? raw('aria-hidden="true"') : html`role="img" aria-label="${who.length ? `Assigned to ${who.join(" and ")}` : "Not assigned"}"`}>${who.length ? who.map(avatar) : html`<i class="av none" title="Not assigned">${icon("user")}</i>`}</span>`;
var head = (title, i) => html`<div class="wh plain">${icon(i)}<h2 class="sp">${title}</h2><button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon("x")}</button></div>`;
var pick = (field3, options, now3, label, o = {}) => html`<span class="pick ${o.c}">${o.pre}<select class="fld" data-${raw(o.attr ?? "f")}="${field3}" data-k="w-${field3}" aria-label="${label}">${options.map((x) => {
  const [v, t] = Array.isArray(x) ? x : [x, x];
  return html`<option value="${v}"${v === now3 ? raw(" selected") : ""}>${t}</option>`;
})}</select>${icon("caret-down")}</span>`;
var said = (v) => /^[a-z]+(-[a-z]+)+$/.test(v) ? v[0].toUpperCase() + v.slice(1).replace(/-/g, " ") : v;
var withOwn = (list4, v) => v && !list4.includes(v) ? [...list4, v] : list4;
var empty = (i, title, text5, more4 = "") => html`<div class="start">${icon(i)}<h2>${title}</h2><p>${text5}</p>${more4}</div>`;

// src/ui/aids.ts
var PARTS = { activity: "Activity", close: "Close notes", teams: "Teams message" };
async function copyPart(d, path, part2, n = 0) {
  const note = await d.app.vault.read(d.cases.file(path)), text5 = part2 === "activity" ? activity(note) : part2 === "close" ? closeNotes(note) : messages(note)[n]?.text ?? "";
  if (!text5) return d.toast(`This note has no ${PARTS[part2]} yet`);
  const bad = part2 === "close" ? [] : check(text5, part2 === "activity");
  const all = part2 === "activity" && besides(note) ? `${PARTS[part2]} copied, without the text outside its code block` : `${PARTS[part2]} copied`;
  await d.copy(text5, bad.length ? `${all}. Check before you paste, it has ${bad.join(", ")}` : all);
}
var known = /* @__PURE__ */ new Map();
async function seenBefore(d, me) {
  const all = d.cases.all(), notes = [];
  for (const c of all) {
    const f = d.cases.file(c.path);
    let k = known.get(c.path);
    if (k?.at !== f.stat.mtime) known.set(c.path, k = { at: f.stat.mtime, marks: marks(await d.app.vault.cachedRead(f)) });
    notes.push({ path: c.path, alert: c.title, at: startOf(c), marks: k.marks });
  }
  const mine = notes.find((x) => x.path === me.path);
  if (!mine) return [];
  const by2 = new Map(all.map((c) => [c.path, c])), name2 = (v) => v.includes("@") ? v : /^[0-9a-f]{32,}$/.test(v) ? `hash ${v.slice(0, 10)}\u2026` : shown({ value: v });
  return related(mine, notes).map((r) => ({ c: by2.get(r.path), why: [r.shared.slice(0, 2).map(name2).join(", "), r.shared.length > 2 ? `and ${many(r.shared.length - 2, "more thing")}` : "", r.same ? "same alert" : ""].filter(Boolean).join(", ") }));
}
var seenBox = (L2) => html`<div class="seenslot">${L2?.length ? html`<section class="tbox seenbox"><h3 class="th">Seen before<span class="num">${L2.length}</span></h3><div class="rows">${L2.map(({ c, why }) => html`<button type="button" class="seenrow" data-do="seen" data-a="${c.path}" data-k="seen-${c.path}" title="${nameOf(c)}">${tile(c.kind)}<span class="g"><span class="cut">${c.id ? html`<b class="num">${c.id}</b> ` : ""}${c.title}</span><span class="dim sm cut">${why}</span></span><span class="sm">${c.verdict ? said(c.verdict) : "No verdict"}<br><span class="dim">${startOf(c) ? day(startOf(c)) : ""}</span></span></button>`)}</div></section>` : ""}</div>`;

// src/cases/sla.ts
var noClock = (c, policy) => !c.incident ? "No SLA, because this is not an incident." : !c.sev ? "Set a severity to start the SLA clock." : !policy[c.sev] ? `${c.sev} cases have no SLA.` : !startOf(c) ? "Add a created time to start the SLA clock." : "";
function clock(c, which, policy, done2, now3) {
  const mins = policy[c.sev][which], start3 = startOf(c), due = start3 + mins * 6e4, end = which ? ms(c.resolved) : ms(c.responded) || (done2 ? ms(c.resolved) : 0);
  const base = { label: which ? "Resolve" : "Respond", target: span(mins), due, end };
  if (done2 && !end) return { ...base, off: true, cls: "idle", left: 0, late: false, share: 0, text: "Not recorded", short: "SLA not recorded" };
  const left3 = due - (end || now3), late = left3 < 0, share = Math.min(1, Math.max(0, left3 / (mins * 6e4))), took = end - start3;
  return {
    ...base,
    left: left3,
    late,
    share,
    cls: late ? "late" : !end && share < 0.25 ? "risk" : "ok",
    text: end ? late ? `Missed by ${dur(left3)}` : took > -6e4 ? `Met in ${dur(took)}` : "Met" : late ? `${dur(left3)} late` : `${dur(left3, left3 < 36e5)} left`,
    short: end ? late ? "SLA missed" : "SLA met" : late ? `${dur(left3)} late` : `${base.label} in ${dur(left3, left3 < 36e5)}`
  };
}
var mainClock = (c, policy, done2, now3) => noClock(c, policy) ? null : clock(c, done2 || c.responded ? 1 : 0, policy, done2, now3);

// src/cases/state.ts
var isDone = (c, s) => !!s.statuses[c.col]?.done;
var live = (c, s, now3 = Date.now()) => mainClock(c, s.sla, isDone(c, s), now3);
var madeAt = (c) => ms(c.created) || ms(c.alerted);
var closedAt = (c) => ms(c.resolved) || (c.closed.length === 10 ? ms(c.closed) + DAY : ms(c.closed)) || madeAt(c);
var isOld = (c, s, now3 = Date.now()) => !isDone(c, s) && madeAt(c) > 0 && now3 - madeAt(c) > 30 * DAY;
var isEarlier = (c, s, now3 = Date.now()) => isDone(c, s) && now3 - closedAt(c) > DAY;
var isLate = (c, s, now3 = Date.now()) => !isDone(c, s) && !!live(c, s, now3)?.late;
function isSoon(c, s, now3 = Date.now()) {
  const k = isDone(c, s) ? null : live(c, s, now3);
  return !!k && !k.late && (k.left < 36e5 || k.cls === "risk");
}
var order = (s, now3 = Date.now()) => (a, b) => isDone(a, s) ? closedAt(b) - closedAt(a) : (live(a, s, now3)?.due ?? Infinity) - (live(b, s, now3)?.due ?? Infinity) || madeAt(b) - madeAt(a);
var openCases = (all, s, now3 = Date.now()) => all.filter((c) => !isDone(c, s) && !isOld(c, s, now3)).sort(order(s, now3));
var newCase = (s, o = {}) => ({
  path: "",
  full: "",
  id: "",
  rule: "",
  title: "",
  kind: "",
  tags: [],
  sev: "",
  status: s.statuses[0].id,
  col: 0,
  step: 0,
  created: iso(Date.now()),
  alerted: "",
  responded: "",
  resolved: "",
  closed: "",
  verdict: "",
  who: s.me ? [s.me] : [],
  incident: true,
  iocs: [],
  uid: "",
  parent: "",
  project: "",
  ...o
});

// src/ui/handover.ts
var handover_exports = {};
__export(handover_exports, {
  addCase: () => addCase,
  addHunt: () => addHunt,
  addLink: () => addLink,
  after: () => after,
  cellOf: () => cellOf,
  does: () => does,
  draw: () => draw,
  fresh: () => fresh,
  huntListed: () => huntListed,
  inHandover: () => inHandover,
  input: () => input,
  key: () => key,
  linkMenu: () => linkMenu,
  paste: () => paste,
  side: () => side,
  watch: () => watch
});

// src/ui/win.ts
var import_obsidian6 = require("obsidian");
var Win = class extends import_obsidian6.Modal {
  d;
  box;
  /** What to focus when it closes: the button that opened it, unless something better is known by then. */
  back = "";
  /** Set when a click outside began with a menu open: the browser shuts the menu first, and that click must not shut this too. */
  shield = false;
  /** Buttons inside this window. Anything not listed here is looked up in the plugin's own list. */
  does = { close: () => this.close() };
  /** docked: it is a part of a view instead of being opened, and that view passes on the clicks and keys. */
  constructor(d, wide = false, docked = false) {
    super(d.app);
    this.d = d;
    this.modalEl.addClass("socd-modal");
    if (!wide) this.modalEl.addClass("mid");
    this.modalEl.setAttrs({ role: "dialog", "aria-modal": "true" });
    this.contentEl.addClass("socd");
    this.box = this.contentEl.createDiv("in");
    if (!docked) d.bind(this.contentEl, this);
    this.containerEl.addEventListener("pointerdown", (e) => {
      this.shield = e.target.matches(".modal-bg") && d.menuOpen;
    }, true);
  }
  show(focus = "") {
    const a = this.d.root.doc.activeElement;
    this.back ||= a && this.d.root.contains(a) && a.dataset.k || "";
    const doc = this.d.root.doc;
    if (activeDocument !== doc) {
      window.activeWindow = doc.win;
      window.activeDocument = doc;
    }
    this.d.wins.push(this);
    this.draw();
    this.open();
    this.d.home();
    if (focus) this.d.focusKey(focus);
    return this;
  }
  draw() {
    if (this.d.waiting(() => this.draw())) return;
    this.modalEl.setAttr("aria-label", this.label());
    this.d.keep(this.box, () => fill(this.box, this.html()));
  }
  /** Obsidian calls this when Escape is pressed in one of its windows. An Escape that is not marked as used would also take the reader to the last note. */
  onEscapeKey(e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    if (e.isComposing || this.d.closeMenu() || this.escape?.()) return;
    super.close();
  }
  /** With a menu open, that is what closes. */
  close() {
    if (this.shield) {
      this.shield = false;
      this.d.closeMenu();
      return;
    }
    if (!this.d.closeMenu()) super.close();
  }
  onClose() {
    this.d.wins.remove(this);
    this.d.home();
    this.closed?.();
    if (!this.d.win) this.d.root.win.setTimeout(() => {
      if (!this.d.win && !this.d.focusKey(this.back)) this.d.focusKey(`tab-${this.d.tab}`);
    });
  }
};

// src/ui/handover.ts
var fresh = () => ({ mode: "write", side: "", hot: /* @__PURE__ */ new Set(), lit: null });
var rowsOf = (d) => d.ho.mode === "format" ? d.s.format : d.plugin.ho.rows;
var store = (d) => {
  if (d.ho.mode === "format") d.plugin.save();
  else d.plugin.ho.touch();
};
function edit(d, fn, msg, more4) {
  return d.act(() => {
    const h = d.plugin.ho, was = copyRows(h.rows), fmt = copyRows(d.s.format), path = h.path;
    fn();
    store(d);
    const made = JSON.stringify([h.rows, d.s.format]);
    return () => {
      if (JSON.stringify([h.rows, d.s.format]) !== made) return d.toast("Not undone, because the table was changed after that");
      d.ho.hot.clear();
      if (h.path === path || !path) {
        h.rows = was;
        h.touch();
      }
      d.s.format = fmt;
      d.plugin.save();
    };
  }, msg, more4);
}
var light = (d, k) => {
  d.ho.hot = /* @__PURE__ */ new Set();
  for (let i = k.from; i <= k.to; i++) d.ho.hot.add(`${k.row}:${i}`);
};
var inHandover = (d, c) => {
  const R = d.plugin.ho.rows;
  return c.id ? /\d/.test(c.id) && !!linesOf(R, d.s.format, c.id) : !!c.title && R.some((r) => r.b.includes(c.title));
};
var huntListed = (d, x) => [x.title, x.title.replace(/[[\]]/g, "")].some((t) => !!t && d.plugin.ho.rows.some((r) => r.b.includes(t)));
function brief(text5, title) {
  const p = text5.split(/\n\s*\n/)[0] ?? "", t = oneLine(p.replace(/^[-*>#\s]+/gm, "").replace(/\*\*|`|\[\[|\]\]/g, ""));
  if (!t) return title;
  if (t.length <= 220) return t;
  const s = t.match(/^.{20,300}?[.!?](?=\s|$)/)?.[0];
  return s ?? `${t.slice(0, 200).replace(/\s+\S*$/, "")}\u2026`;
}
async function textFor(d, c) {
  const t = c.path ? await d.cases.texts(c.path).catch(() => ({ desc: "", next: "" })) : { desc: "", next: "" };
  return { number: c.id || "N/A", title: c.title, summary: brief(t.desc, c.title), severity: c.sev || "Not rated", "next steps": brief(t.next, "") };
}
async function addCase(d, c) {
  const block3 = fillCase(d.s.format, await textFor(d, c)), here2 = d.tab === "Handover" && !d.win;
  d.ho.mode = "write";
  await edit(d, () => light(d, addCaseLines(d.plugin.ho.rows, d.s.format, block3)), `${nameOf(c)} added to the handover`, here2 ? void 0 : ["View", () => {
    d.win?.close();
    d.go("Handover");
  }]);
}
async function addHunt(d, x) {
  const u = cleanUrl(x.url), line4 = u ? `[${x.title.replace(/[[\]]/g, "")}](${u})` : `${x.title} (${x.src})`;
  d.ho.mode = "write";
  await edit(d, () => light(d, addIntelLine(d.plugin.ho.rows, line4)), "Added to the handover", d.tab === "Handover" ? void 0 : ["View", () => d.go("Handover")]);
}
async function copy(d, rich) {
  const R = d.plugin.ho.rows;
  if (!rich) return d.copy(asText(R), "Copied as plain text");
  await d.copyTable(asTeamsTable(R), asText(R), "Table copied. Paste it into Teams");
}
async function take(d, R) {
  d.root.doc.activeElement?.blur?.();
  const msg = `Table pasted, with ${many(R.length, "row")}`;
  if (d.ho.mode === "format") await edit(d, () => {
    d.s.format = formatFrom(R, d.s.format);
  }, msg);
  else await d.act(() => d.plugin.ho.fresh(R), `${msg}. It is a new handover`);
}
async function pasteTable(d) {
  let source = "";
  try {
    for (const i of await d.root.win.navigator.clipboard.read()) if (i.types.includes("text/html")) source = await (await i.getType("text/html")).text();
  } catch {
    return d.toast("Reading the clipboard was blocked. Click in the table and press Cmd V instead");
  }
  const R = source ? tableRows(source) : null;
  if (R) return take(d, R);
  d.toast("No table found. Copy the handover in Teams first, then try again");
}
function paste(d, e) {
  const { clipboardData: data } = e, doc = d.root.doc;
  if (!data || d.win) return;
  const h = data.getData("text/html"), R = h ? tableRows(h) : null, c = cellOf(e.target);
  if (R && looksLikeHandover(R, [...d.plugin.ho.rows, ...d.s.format], d.s.format)) {
    e.preventDefault();
    void take(d, R);
    return;
  }
  if (!c) {
    if (R) d.toast("Click in the table first, where this should go");
    return;
  }
  e.preventDefault();
  const t = (h ? textOf(new DOMParser().parseFromString(h, "text/html").body) : data.getData("text/plain").replace(/\r/g, "")).replace(/\n+$/, ""), s = doc.getSelection();
  if (!t) return;
  if (c.matches(".nm")) doc.execCommand("insertText", false, t.replace(/\s+/g, " "));
  else if (!s.isCollapsed && /^https?:\/\/\S+$/i.test(t.trim())) doc.execCommand("createLink", false, t.trim());
  else doc.execCommand("insertHTML", false, (t.includes("\n") ? html`${t.split("\n").map((l) => html`<div>${lineHtml(l).text ? lineHtml(l) : raw("<br>")}</div>`)}` : inline(t)).text);
}
var still = (R, row, b) => R.includes(row) ? row.b === b ? row : void 0 : R.find((r) => r.h === row.h && r.b === b);
var steady = (d, go) => {
  const R = rowsOf(d);
  return () => rowsOf(d) === R ? go() : d.toast("The table was changed in the meantime. Open the menu again");
};
var LinkWin = class extends Win {
  row;
  made;
  k;
  undo;
  name;
  url;
  ok = false;
  constructor(d, i, k, undo) {
    super(d);
    this.row = rowsOf(d)[i];
    this.made = this.row.b;
    this.k = k;
    this.undo = undo;
    const l = linksIn(this.made)[k];
    this.name = l.name;
    this.url = l.url;
    this.back = `b-${i}`;
    this.does.save = () => this.save();
  }
  label() {
    return this.undo ? "Add a link" : "Change link";
  }
  html() {
    return html`${head(this.label(), "link-simple")}<div class="dlg"><label class="f">Text to show<input class="box" data-ln="name" data-k="ln-name" value="${this.name}" autocomplete="off"></label><label class="f">Web address<input class="box" data-ln="url" data-k="ln-url" value="${this.url}" placeholder="https://" autocomplete="off" spellcheck="false"></label><footer>${btn("Cancel", "close", { k: "cancel" })}${btn("Save link", "save", { c: "main" })}</footer></div>`;
  }
  input(_, e) {
    const t = e.target;
    if (t.dataset.ln === "url") this.url = t.value;
    else if (t.dataset.ln) this.name = t.value;
  }
  key(_, e) {
    if (e.key !== "Enter" || !e.target.dataset.ln) return false;
    void this.save();
    return true;
  }
  async save() {
    const { d, k } = this, v = this.url.trim(), u = cleanUrl(/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(v) ? `https://${v}` : v), n = this.name.replace(/\s+/g, " ").trim();
    if (!u) {
      const e = this.box.querySelector("[data-ln=url]");
      e.setAttribute("aria-invalid", "true");
      e.focus();
      return d.toast("Write the full address, starting with https://");
    }
    const r = still(rowsOf(d), this.row, this.made);
    if (!r) return d.toast("The table was changed in the meantime. Close this and try again");
    this.ok = true;
    this.close();
    const set2 = () => {
      r.b = withLink(r.b, k, { name: !n || /^https?:\/\/\S+$/i.test(n) ? u : n, url: u });
    };
    if (this.undo) {
      const back2 = this.undo;
      await d.act(() => {
        set2();
        store(d);
        const { b } = r;
        return () => back2(b);
      }, "Link added");
    } else await edit(d, set2, "Link saved");
    d.focusKey(this.back);
  }
  closed() {
    if (!this.ok && this.undo) {
      this.undo(this.made);
      this.d.draw();
    }
  }
};
var openLink = (d, i, k, undo = null) => {
  const l = linksIn(rowsOf(d)[i]?.b ?? "")[k];
  if (l) new LinkWin(d, i, k, undo).show(l.name && !undo || undo && l.name !== "Link" ? "ln-url" : "ln-name");
};
var cellOf = (n) => (n?.nodeType === 1 ? n : n?.parentElement)?.closest(".tt:not(.eg) .cell") ?? null;
function addLink(d) {
  const doc = d.root.doc, s = doc.getSelection(), c = cellOf(s?.anchorNode);
  if (!s || !c?.matches(".tx") || !d.root.contains(c)) return d.toast("Click in the table first, where the link should go");
  const at2 = s.anchorNode, on = (at2.nodeType === 1 ? at2 : at2.parentElement)?.closest("a"), i = +c.dataset.r;
  if (on) return openLink(d, i, [...c.querySelectorAll("a")].indexOf(on));
  const h = d.plugin.ho, format = d.ho.mode === "format", row = rowsOf(d)[i], was = row.b, undo = (b) => {
    const r = still(format ? d.s.format : h.rows, row, b);
    if (!r) return d.toast("Not undone, because the text was changed after that");
    r.b = was;
    if (format) d.plugin.save();
    else h.touch();
  };
  doc.execCommand("insertHTML", false, html`<a href="#new">${s.toString().replace(/\s+/g, " ").trim() || "Link"}</a>`.text);
  const k = [...c.querySelectorAll("a")].findIndex((a) => a.getAttribute("href") === "#new");
  rowsOf(d)[i].b = textOf(c, true);
  if (k >= 0) openLink(d, i, k, undo);
}
function linkMenu(d, a) {
  const c = a.closest(".tx");
  if (!c) return;
  const i = +c.dataset.r, k = [...c.querySelectorAll("a")].indexOf(a), l = linksIn(rowsOf(d)[i].b)[k];
  if (!l) return;
  d.menu(a, [{ p: l.url || "This link has no web address yet." }, l.url && { t: "Open link", i: "arrow-square-out", go: () => d.openUrl(l.url) }, { t: l.url ? "Change link" : "Add the web address", i: "link-simple", go: steady(d, () => openLink(d, i, k)) }, !l.bare && { t: "Remove link, keep the text", i: "x", go: steady(d, () => edit(d, () => {
    const r = rowsOf(d)[i];
    r.b = withLink(r.b, k, null);
  }, "Link removed")) }], "Link");
}
function boldLabel(c) {
  const doc = c.doc, s = doc.getSelection(), n = s.anchorNode, o = s.anchorOffset;
  if (!s.isCollapsed || n?.nodeType !== 3) return;
  const r = doc.createRange();
  r.setStart(c, 0);
  r.setEnd(n, o);
  const line4 = textOf(r.cloneContents(), true).split("\n").pop();
  if (!LABEL.test(line4) || !/^[^:]+:$/.test(line4) || o < line4.length) return;
  r.setStart(n, o - line4.length);
  s.removeAllRanges();
  s.addRange(r);
  if (!doc.queryCommandState("bold")) doc.execCommand("bold");
  s.collapseToEnd();
  if (doc.queryCommandState("bold")) doc.execCommand("bold");
}
function input(d, e) {
  const c = cellOf(e.target), r = c && rowsOf(d)[+c.dataset.r];
  if (!c || !r) return;
  if (c.matches(".nm")) {
    r.h = c.textContent.replace(/\s+/g, " ").trim();
    return store(d);
  }
  c.querySelectorAll(".hot").forEach((x) => x.removeAttribute("class"));
  if (e.inputType === "insertText" && e.data === ":") boldLabel(c);
  if (e.inputType === "insertParagraph" && c.doc.queryCommandState("bold")) c.doc.execCommand("bold");
  r.b = textOf(c, true);
  store(d);
  saying(d);
  if (d.ho.mode === "format") {
    const g = d.root.querySelector(".eg .cell");
    if (g) fill(g, example(d));
  }
}
function key(d, e) {
  const t = e.target;
  if (e.key === "Enter" && e.shiftKey && t.matches(".tt .tx")) {
    d.root.doc.execCommand("insertParagraph");
    return true;
  }
  if (e.key === "Enter" && t.matches(".tt .nm")) return d.focusKey(`b-${t.dataset.r}`);
  if (e.key === "Escape" && t.closest(".hside") && d.ho.side && d.root.querySelector(".sidesw")?.offsetHeight) {
    const k = `sd-${d.ho.side}`;
    d.ho.side = "";
    d.draw();
    return d.focusKey(k);
  }
  return false;
}
function watch(d, el) {
  el.addEventListener("paste", (e) => {
    if (d.tab === "Handover") paste(d, e);
  });
  el.addEventListener("drop", (e) => {
    if (cellOf(e.target)) e.preventDefault();
  });
  el.addEventListener("focusout", (e) => {
    const c = cellOf(e.target);
    if (c) d.later(() => {
      if (!c.isConnected || c.doc.activeElement === c) return;
      const r = rowsOf(d)[+c.dataset.r];
      if (r && c.matches(".tx")) {
        const h = cellHtml(r.b);
        if (c.innerHTML !== h.text) fill(c, h);
      }
      side(d);
    });
  });
}
var ul = (L2) => html`<ul>${L2.map((x) => html`<li>${x}</li>`)}</ul>`;
function example(d) {
  const c = d.cases.top().filter((c2) => !isDone(c2, d.s) && !isOld(c2, d.s)).sort(order(d.s))[0];
  return cellHtml(fillCase(d.s.format, { number: c?.id || "RQ00000000", title: c?.title || "Alert title", summary: c?.title || "What happened, in a sentence.", severity: c?.sev || "Medium", "next steps": "What is left to do." }).join("\n"));
}
function parts2(d) {
  const { s } = d, R = d.plugin.ho.rows, now3 = Date.now();
  if (d.ho.mode === "format") return [{ k: "words", t: "Filled in for you", b: html`<p class="dim">Click in the table, then pick a word to add it there.</p><div class="toks">${TOKENS.map((t) => btn(`{${t}}`, "token", { a: `{${t}}`, c: "small mono", x: raw("data-keep") }))}</div>` }, { k: "eg", t: "How a case will look", b: html`<div class="tt eg"><div class="cell">${example(d)}</div></div>` }];
  const all = d.cases.top(), open2 = all.filter((c) => !isDone(c, s) && !isOld(c, s, now3)).sort((a, b) => b.col - a.col || order(s, now3)(a, b)), today2 = d.plugin.hunts.all().filter((h) => h.date === iso(now3).slice(0, 10));
  const text5 = R.map((r) => r.b).join("\n"), gaps = /* @__PURE__ */ new Map();
  for (const l of linksIn(text5)) if (!l.url) gaps.set(l.name, (gaps.get(l.name) ?? 0) + 1);
  const checks = [
    ...all.filter((c) => isDone(c, s) && /\d/.test(c.id) && text5.includes(c.id) && inHandover(d, c)).map((c) => ({ n: c.id, t: "is closed on your board but still listed.", b: [["Show", "show", c.id], ["Remove", "unlist", c.id]] })),
    ...open2.filter((c) => !inHandover(d, c) && (c.sev === "Critical" || isLate(c, s, now3))).map((c) => ({ n: nameOf(c), t: `is ${c.sev === "Critical" ? "critical" : "late"} and not listed.`, b: [["Add", "addcase", c.path]] })),
    ...[...gaps].map(([n, k]) => ({ n, t: `is a link with no web address${k > 1 ? `, in ${k} places` : ""}. Click it in the table to add one.`, b: [["Show", "showgap", n]] }))
  ];
  const add2 = (act2, off, a, k) => btn(off ? "Added" : "Add", act2, { a, k, off, c: "small", i: off ? "check" : "plus" });
  return [
    ...checks.length ? [{ k: "check", c: "chk", i: "warning-circle", s: "Check", n: checks.length, t: "Check before you send", b: ul(checks.map(({ n, t, b }) => html`<div><p><b>${n}</b> ${t}</p></div><span class="two">${b.map(([l, x, a]) => btn(l, x, { a, k: `ck-${x}-${a}`, c: "small" }))}</span>`)) }] : [],
    { k: "cases", n: open2.length, t: "Open cases", b: open2.length ? ul(open2.map((c) => html`${tile(c.kind)}<div><b>${nameOf(c)}</b><p class="dim sm">${c.id ? c.title : c.kind}</p></div>${add2("addcase", inHandover(d, c), c.path, `ac-${c.path}`)}`)) : html`<p class="dim">Nothing open on your board.</p>` },
    { k: "intel", n: today2.length, t: "Today's intel", b: today2.length ? ul(today2.map((x) => html`<div><p>${x.title}</p></div>${add2("addhunt", huntListed(d, x), x.path, `at-${x.path}`)}`)) : html`<p class="dim">No hunt notes for today yet.</p>` }
  ];
}
var sideHtml = (d, P) => html`${P.map((p) => html`<section class="${p.c} ${d.ho.side === p.k ? "sel" : ""}"><h2>${p.i ? icon(p.i) : ""}${p.t}</h2>${p.b}</section>`)}`;
var switchHtml = (d, P) => html`${P.map((p) => html`<button type="button" data-do="side" data-a="${p.k}" data-k="sd-${p.k}" class="${p.c ? "warn" : ""}" aria-expanded="${tf(d.ho.side === p.k)}">${p.i ? icon(p.i) : ""}${p.s ?? p.t}${p.n ? ` ${p.n}` : ""}${icon("caret-down")}</button>`)}`;
function side(d) {
  const a = d.root.querySelector(".hside"), w = d.root.querySelector(".sidesw");
  if (!a || !w || d.waiting(() => side(d))) return;
  const P = parts2(d), h = sideHtml(d, P);
  saying(d);
  if (a.innerHTML !== h.text) d.keep(a, () => fill(a, h));
  a.classList.toggle("on", P.some((p) => p.k === d.ho.side));
  d.keep(w, () => fill(w, switchHtml(d, P)));
}
var word = (d) => {
  const h = d.plugin.ho;
  return !h.saved ? "Saving" : h.path ? `Saved in ${h.path.replace(/^.*\//, "").replace(/\.md$/, "")}` : "Not saved yet";
};
function saying(d) {
  const e = d.root.querySelector(".hosaved");
  if (e) e.textContent = word(d);
}
function draw(d) {
  if (!d.plugin.ho.ready) return empty("clipboard-text", "Opening your last handover", "This takes a moment when Obsidian starts.");
  const f = d.ho.mode === "format", P = parts2(d);
  return html`<div class="bar">${f ? html`<h2 class="fmth">Handover format</h2>${btn("Use today's rows", "fmtrows")}${btn("Done", "mode", { a: "write", c: "main" })}` : html`<button type="button" class="btn hasmenu" data-do="newho" data-k="newho" aria-haspopup="menu" aria-expanded="false">New handover${icon("caret-down")}</button>${btn("Edit format", "mode", { a: "format" })}${btn("Link", "link", { i: "link-simple", x: raw('data-keep title="Add a link where the cursor is, or press Cmd K"') })}<span class="push"></span>${btn("Copy as text", "copytext")}${btn("Copy handover", "copyrich", { c: "main", i: "copy" })}`}</div>
<div class="sidesw" role="group" aria-label="Beside the table">${switchHtml(d, P)}</div>
<div class="split ho"><div class="hopage scroll" data-s="ho"><div class="hint dim sm"><p>${f ? "A blank handover starts like this. Words in {brackets} are filled in for you." : "Click anywhere in the table to change it. To carry on from a teammate, copy their table in Teams and paste it here."}</p>${f ? "" : html`<button type="button" class="lk dim hosaved" data-do="honote" data-k="honote" title="Open this handover as a note">${word(d)}</button>`}</div>
<table class="tt ${f ? "fm" : ""}" aria-label="${f ? "Handover format" : "Handover"}"><tbody>${rowsOf(d).map((r, i) => html`<tr><th scope="row"><div class="cell nm" contenteditable="plaintext-only" role="textbox" spellcheck="false" aria-label="Name of row ${i + 1}" data-r="${i}" data-k="h-${i}" data-ph="Row name">${r.h}</div></th><td><div class="cell tx" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="false" aria-label="${r.h || `Row ${i + 1}`}" data-r="${i}" data-k="b-${i}">${cellHtml(r.b, (k) => d.ho.hot.has(`${i}:${k}`))}</div></td><td class="ctl"><button type="button" class="ib hasmenu" data-do="rowmenu" data-a="${i}" data-k="rw-${i}" aria-haspopup="menu" aria-expanded="false" aria-label="Move or delete ${r.h || "this row"}">${icon("dots-three-vertical")}</button></td></tr>`)}</tbody></table>
<div class="addrow">${btn("Add a row", "addrow", { i: "plus", c: "small" })}</div></div>
<aside class="hside scroll ${P.some((p) => p.k === d.ho.side) ? "on" : ""}" tabindex="-1" aria-label="Beside the table" data-s="${f ? "fmtside" : "hside"}">${sideHtml(d, P)}</aside></div>`;
}
function after(d) {
  const { hot } = d.ho;
  if (!hot.size || d.ho.lit === hot) return;
  d.ho.lit = hot;
  d.root.querySelector(".tt .hot")?.scrollIntoView({ block: "center" });
  d.root.win.setTimeout(() => {
    if (d.ho.hot === hot) d.ho.hot = /* @__PURE__ */ new Set();
  }, 3e3);
}
var rowMenu = (d, a, el) => {
  const i = +a, n = rowsOf(d).length, name2 = rowsOf(d)[i]?.h || "Row", go = (fn, m2, k) => steady(d, async () => {
    await edit(d, () => fn(rowsOf(d)), m2);
    d.focusKey(k);
  }), shift2 = (by2) => (R) => {
    R.splice(i + by2, 0, ...R.splice(i, 1));
  };
  d.menu(el, [i > 0 && { t: "Move up", i: "arrow-up", go: go(shift2(-1), "Row moved up", `rw-${i - 1}`) }, i < n - 1 && { t: "Move down", i: "arrow-down", go: go(shift2(1), "Row moved down", `rw-${i + 1}`) }, { t: "Add a row below", i: "plus", go: go((R) => {
    R.splice(i + 1, 0, { h: "", b: "" });
  }, "Row added", `h-${i + 1}`) }, "-", { t: "Delete row", i: "trash", go: go((R) => {
    R.splice(i, 1);
  }, `${name2} deleted`, `rw-${Math.max(0, i - 1)}`) }], `Row ${name2}`);
};
var does = {
  side: (d, a) => {
    d.ho.side = d.ho.side === a ? "" : a;
    d.draw();
    if (d.ho.side) d.root.querySelector(".hside")?.focus({ preventScroll: true });
  },
  mode: (d, a) => {
    d.ho.mode = a;
    d.ho.side = a === "format" ? "words" : "";
    d.fallback = a === "format" ? "fmtrows" : "newho";
    d.draw();
  },
  copyrich: (d) => copy(d, true),
  copytext: (d) => copy(d, false),
  link: addLink,
  rowmenu: rowMenu,
  honote: async (d) => {
    await d.plugin.ho.flush();
    if (d.plugin.ho.path) await d.plugin.openNote(d.plugin.ho.path);
  },
  newho: (d, _a, el) => {
    const h = d.plugin.ho, old = h.list().filter((x) => x.path !== h.path).slice(0, 5);
    d.menu(el, [
      { t: "Carry over this handover", i: "arrow-counter-clockwise", go: () => d.act(() => h.fresh(copyRows(h.rows)), "New handover started from the last one") },
      { t: "Paste a table from Teams", i: "table", go: () => pasteTable(d) },
      { t: "Start blank from the format", i: "file", go: () => d.act(() => h.fresh(blankFrom(d.s.format)), "Started a blank handover") },
      ...old.length ? ["-", { p: "Open an earlier one" }, ...old.map((x) => ({ t: x.name, i: "clipboard-text", go: () => h.open(x.path) }))] : []
    ], "New handover");
  },
  addrow: async (d) => {
    await edit(d, () => {
      rowsOf(d).push({ h: "", b: "" });
    }, "Row added");
    d.focusKey(`h-${rowsOf(d).length - 1}`);
  },
  fmtrows: (d) => edit(d, () => {
    d.s.format = formatFrom(d.plugin.ho.rows, d.s.format);
  }, "The format now has the same rows as today"),
  token: (d, a) => {
    if (cellOf(d.root.doc.getSelection()?.anchorNode)?.matches(".tx")) d.root.doc.execCommand("insertText", false, a);
    else d.toast("Click in the table first, where the word should go");
  },
  addcase: (d, a) => {
    const c = d.cases.get(a);
    return c && addCase(d, c);
  },
  addhunt: (d, a) => {
    const x = d.plugin.hunts.get(a);
    return x && addHunt(d, x);
  },
  unlist: (d, a) => edit(d, () => removeCase(d.plugin.ho.rows, d.s.format, a), `${a} taken out of the handover`),
  show: (d, a) => {
    const k = linesOf(d.plugin.ho.rows, d.s.format, a);
    if (k) light(d, k);
    d.draw();
  },
  showgap: (d, a) => {
    d.ho.hot = /* @__PURE__ */ new Set();
    d.plugin.ho.rows.forEach((r, i) => r.b.split("\n").forEach((l, j) => {
      if (l.includes(`[${a}]()`)) d.ho.hot.add(`${i}:${j}`);
    }));
    d.draw();
  }
};

// src/ui/columns.ts
var ARCHIVE2 = "archive:";
var columns = (s) => [...s.statuses.map((x, at2) => ({ at: at2, key: x.id, label: x.label, done: x.done, archive: false })), { at: s.statuses.length, key: ARCHIVE2, label: "Archive", done: true, archive: true }];
var minOn = (s, b) => {
  const v = s.columnsHidden[b];
  return Array.isArray(v) ? v : [];
};
var isMin = (s, b, key8) => minOn(s, b).includes(key8);
var foldOf = (s, b, c, found4) => !isMin(s, b, c.key) ? "open" : found4 ? "found" : "min";
var widths = (F) => F.map((f) => f === "min" ? "44px" : "minmax(var(--cm),1fr)").join(" ");
var pickCol = (L2, now3, open2) => L2.some((c) => c.at === now3) ? now3 : (L2.find((c) => open2(c.at)) ?? L2[0]).at;
var keyOf3 = (c) => c.uid || c.path;
function reshelve(s, items2) {
  const open2 = new Set(items2.filter((c) => !isDone(c, s)).map(keyOf3)), kept3 = s.shelf.filter((k) => !open2.has(k));
  if (kept3.length === s.shelf.length) return false;
  s.shelf = kept3;
  return true;
}
function wasShelved(s, c) {
  const k = keyOf3(c), was = s.shelf.includes(k);
  return () => {
    if (!was || s.shelf.includes(k)) return false;
    s.shelf = [...s.shelf, k];
    return true;
  };
}
function inArchive(s, b, c, now3 = Date.now()) {
  const end = isDone(c, s);
  return (b === "Board" ? isEarlier(c, s, now3) : isPast(c, end, now3)) || end && s.shelf.includes(keyOf3(c));
}
var placeOf = (s, b, c, now3 = Date.now()) => inArchive(s, b, c, now3) ? s.statuses.length : c.col;
function shelve(d, b, store2, c, to) {
  const { s } = d, end = s.statuses.length, name2 = nameOf(c), short3 = name2.length > 60 ? "It" : name2, k = keyOf3(c), put3 = (on) => {
    const known3 = new Map(store2.all().map((x) => [keyOf3(x), x]));
    s.shelf = [...s.shelf.filter((x) => x !== k && (d.cases.all().some((c2) => keyOf3(c2) === x && isDone(c2, s)) || d.tasks.all().some((c2) => keyOf3(c2) === x && isDone(c2, s)))), ...on && known3.has(k) ? [k] : []];
    d.plugin.save();
  };
  if (to === end) {
    if (inArchive(s, b, c)) return true;
    if (!isDone(c, s)) {
      d.toast(`${short3} is still open. Only what is finished goes in the archive`);
      return true;
    }
    void d.act(() => {
      put3(true);
      return () => put3(false);
    }, `${short3} moved to the archive${tucked(s, b, to)}`);
    return true;
  }
  if (!s.statuses[to]?.done) {
    if (s.shelf.includes(k)) put3(false);
    return false;
  }
  if (!inArchive(s, b, c) || c.col !== to) return false;
  if (s.shelf.includes(k)) {
    put3(false);
    if (!inArchive(s, b, c)) {
      void d.act(() => () => put3(true), `${short3} is out of the archive`);
      return true;
    }
  }
  d.toast(b === "Board" ? `${short3} was closed more than a day ago, so it stays in the archive` : `${short3} was finished a while ago, so it stays in the archive`);
  return true;
}
var tucked = (s, b, to) => isMin(s, b, columns(s)[to].key) ? ". That column is minimized" : "";
var strip = (c, n, glyph2) => html`<button type="button" class="strip" data-do="colfold" data-a="${c.key}" data-k="fold-${c.key}" aria-expanded="false" aria-label="Open ${c.label}, ${many(n, "card")}" title="Open ${c.label}">${glyph2}<span class="n">${n}</span><span class="t">${c.label}</span></button>`;
var foldButton = (c) => html`<button type="button" class="ib" data-do="colfold" data-a="${c.key}" data-k="fold-${c.key}" aria-expanded="true" aria-label="Minimize ${c.label}" title="Minimize this column">${icon("arrows-in-line-horizontal")}</button>`;
var does2 = { colfold: (d, key8) => {
  const b = d.tab, was = minOn(d.s, b);
  d.s.columnsHidden = { ...d.s.columnsHidden, [b]: was.includes(key8) ? was.filter((k) => k !== key8) : [...was, key8] };
  d.plugin.save();
  d.plugin.refresh();
  d.draw();
} };
function placeItems(from, s, now3, go) {
  const one2 = from.closest(".socd")?.querySelector(".colsw")?.checkVisibility();
  return one2 ? [...columns(s).map(({ at: at2, label }) => ({ t: label, on: now3 === at2, go: () => go(at2) })), "-"] : [];
}

// src/ui/folders.ts
var import_obsidian7 = require("obsidian");
var there = (app, k, path) => app.vault.getAbstractFileByPath((0, import_obsidian7.normalizePath)(path)) instanceof (k === "tracker" ? import_obsidian7.TFile : import_obsidian7.TFolder);
var missing = (d, k) => !there(d.app, k, d.s[k]) && !unused(d, k);
var unused = (d, k) => (k === "cases" || k === "tasks") && !d.app.vault.getMarkdownFiles().some((f) => d.app.metadataCache.getFileCache(f)?.frontmatter?.["pm-task"] === true);
function near(d, k) {
  let up2 = d.s[k];
  do
    up2 = up2.includes("/") ? up2.replace(/\/[^/]*$/, "") : "";
  while (up2 && !there(d.app, "cases", up2));
  const dir = up2 ? d.app.vault.getAbstractFileByPath(up2) : d.app.vault.getRoot();
  if (!(dir instanceof import_obsidian7.TFolder)) return [];
  const words5 = (t) => t.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean), want = words5(d.s[k].slice(up2 ? up2.length + 1 : 0)), like = (p) => words5(p.slice(up2.length)).filter((w) => want.includes(w)).length;
  return dir.children.filter((f) => k === "tracker" ? f instanceof import_obsidian7.TFile && f.extension === "md" : f instanceof import_obsidian7.TFolder).map((f) => f.path).sort((a, b) => like(b) - like(a) || a.localeCompare(b)).slice(0, 8);
}
var warn = (d, k) => missing(d, k) ? btn("Folder not found", "wherefolder", { a: k, k: `where-${k}`, c: "nover hasmenu", i: "warning", x: raw('aria-haspopup="menu" aria-expanded="false"') }) : "";
var does3 = {
  wherefolder: (d, a, el) => {
    const k = a;
    if (!missing(d, k)) return d.draw();
    const L2 = near(d, k);
    d.menu(el, [{ p: `${d.s[k]} is not in this vault. ${L2.length ? "Is it one of these now?" : "Set the right one in the settings."}` }, ...L2.map((p) => ({ t: p, i: "file", go: async () => {
      d.s[k] = p;
      d.plugin.save();
      await d.plugin.reread();
      d.toast(`Now read from ${p}`);
    } })), "-", { t: "Open the settings", i: "gear-six", go: () => d.plugin.openSettings() }], "Folder not found");
  }
};

// src/ui/parts.ts
var CAP = 40;
var short = (c) => {
  const n = nameOf(c);
  return n.length > 60 ? `${n.slice(0, 58).trim()}\u2026` : n;
};
var archived = (c) => /\/Archive\//i.test(c.path);
var takeOut = (d, s, c) => {
  const p = s.parentOf(c);
  return d.act(() => s.link(c.path, ""), `${short(c)} is no longer part of ${p ? short(p) : "anything"}`);
};
var Pick = class extends Win {
  q = "";
  store;
  c;
  up;
  constructor(d, store2, c, as) {
    super(d);
    this.store = store2;
    this.c = c;
    this.up = as === "parent";
    this.does.take = (a) => {
      const x = store2.get(a);
      this.close();
      if (!x) return;
      const [kid, top2] = this.up ? [c, x] : [x, c];
      return d.act(() => store2.link(kid.path, top2.path), `${short(kid)} is part of ${short(top2)} now`);
    };
  }
  get word() {
    return this.store === this.d.cases ? "case" : "task";
  }
  label() {
    return this.up ? `Choose a parent ${this.word}` : `Attach a ${this.word}`;
  }
  list() {
    const { store: s, c, up: up2, d } = this, w = this.q.trim().toLowerCase().split(/\s+/).filter(Boolean), rank3 = (x) => archived(x) ? 2 : isDone(x, d.s) ? 1 : 0;
    return s.all().filter((x) => x.uid && x.path !== c.path && s.joins(x, c) && (up2 ? x.uid !== c.parent && !s.within(c, x) : x.parent !== c.uid && !s.within(x, c)) && w.every((t) => `${x.full} ${x.kind}`.toLowerCase().includes(t))).sort((a, b) => rank3(a) - rank3(b) || ms(b.created) - ms(a.created));
  }
  html() {
    const { c, d, up: up2, word: word3 } = this, L2 = this.list(), areas = this.store === d.tasks && d.tasks.boards().length > 1;
    return html`${head(this.label(), "link-simple")}<div class="dlg" data-s="dlg"><p>${up2 ? `${short(c)} becomes a subtask of the ${word3} you pick.` : `The ${word3} you pick becomes a subtask of ${short(c)}.`}${areas ? " Only tasks on the same board can be joined." : ""}</p>
<div class="find">${icon("magnifying-glass")}<input type="search" data-k="pq" placeholder="Find a ${word3}" aria-label="Find a ${word3}" value="${this.q}" autocomplete="off"></div>
<div class="rows">${L2.slice(0, CAP).map((x) => {
      const p = this.store.parentOf(x);
      return html`<button type="button" data-do="take" data-a="${x.path}" data-k="take-${x.path}">${tile(x.kind)}<span class="g"><b>${x.title || "Untitled"}</b><span class="dim sm">${[x.id, d.s.statuses[x.col].label, ms(x.created) ? `created ${day(ms(x.created))}` : "", p ? `now part of ${short(p)}` : ""].filter(Boolean).join(", ")}</span></span></button>`;
    })}</div>${L2.length > CAP ? html`<p class="dim sm">${L2.length - CAP} more. Type a few letters or a number to find it.</p>` : L2.length ? "" : html`<p class="empty">${this.q ? "No matches here." : `There is no other ${word3} to pick.`}</p>`}</div>`;
  }
  input(_, e) {
    const t = e.target;
    if (t.dataset.k === "pq") {
      this.q = t.value;
      this.draw();
    }
  }
  key(_, e) {
    const t = e.target, L2 = [...this.box.querySelectorAll("[data-k=pq],[data-do=take]")], i = L2.indexOf(t);
    if (i < 0) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      L2[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
      return true;
    }
    if (e.key === "Enter" && !i) {
      L2[1]?.click();
      return true;
    }
    return false;
  }
};
function deleteItem(d, s, c, word3, from) {
  const ask3 = () => d.menu(from, [{ p: `Delete "${short(c)}"? Its note goes to the trash.${s.all().some((x) => x.parent === c.uid) ? " Its subtasks are kept." : ""}` }, { t: "Cancel", i: "x", go: () => void 0 }, { t: `Delete ${word3}`, i: "trash", go: () => d.act(() => s.remove(c.path), `${short(c)} deleted`) }], `Delete ${nameOf(c)}`);
  return { t: `Delete ${word3}`, i: "trash", go: ask3 };
}
function partItems(d, s, c, open2) {
  const p = s.parentOf(c);
  return [{ t: "Add subtask", i: "plus", go: async () => {
    await open2("w-newpart");
    d.win?.box.querySelector("[data-k=w-newpart]")?.scrollIntoView({ block: "center" });
  } }, { t: p ? "Change parent" : "Attach to a parent", i: "link-simple", go: () => {
    new Pick(d, s, c, "parent").show("pq");
  } }, ...p ? [{ t: `Take out of ${short(p)}`, i: "x", go: () => takeOut(d, s, c) }] : []];
}

// src/ui/files.ts
var import_obsidian8 = require("obsidian");
var MOST = 100 * 2 ** 20;
var size2 = (n) => n < 1024 ? `${n} B` : n < 2 ** 20 ? `${Math.round(n / 1024)} KB` : `${(n / 2 ** 20).toFixed(1)} MB`;
var Files = class {
  o;
  urls = /* @__PURE__ */ new Map();
  does;
  constructor(o) {
    this.o = o;
    this.does = { fileadd: (_, el) => this.choose(el), fileopen: (a, el) => this.open(a, el), filemore: (a, el) => this.more(a, el) };
  }
  list() {
    const p = this.o.path();
    return p ? this.o.store().files(p, this.o.text()) : [];
  }
  html() {
    const { o } = this, L2 = this.list(), H = o.held(), n = L2.length + H.length, thumb = (src, name2, k) => html`<button type="button" class="shot" data-do="fileopen" data-a="${k}" data-k="file-${k}" aria-label="Look at ${name2}"><img src="${src}" alt="" loading="lazy" draggable="false"></button>`;
    const row = (k, name2, about, src = "") => html`<div class="file">${src ? thumb(src, name2, k) : html`<span class="ext" aria-hidden="true">${extOf(name2).slice(0, 4) || icon("file")}</span>`}<button type="button" class="g" data-do="fileopen" data-a="${k}" data-k="fname-${k}" title="${name2}"><span class="cut">${name2}</span><span class="dim sm">${about}</span></button><button type="button" class="ib hasmenu" data-do="filemore" data-a="${k}" data-k="filemore-${k}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${name2}">${icon("dots-three-vertical")}</button></div>`;
    return html`<section class="tbox fbox"><h3 class="th">Attachments<span class="num">${n || ""}</span><button type="button" class="btn quiet" data-do="fileadd" data-k="fileadd" aria-label="Attach files">${icon("paperclip")}Attach</button></h3>${n ? html`<div class="files">${L2.map(({ ref, file: f }) => f ? row(ref, f.name, size2(f.stat.size), sortOf(f.extension) === "picture" ? o.d.app.vault.getResourcePath(f) : "") : row(ref, ref.replace(/^.*\//, ""), "Not in the vault any more"))}${H.map((f, i) => row(`+${i}`, f.name, `${size2(f.size)}, saved when you add it`, sortOf(extOf(f.name)) === "picture" ? this.url(f) : ""))}</div>` : ""}<p class="drop dim sm">Drop pictures or documents here, or paste a screenshot.</p></section>`;
  }
  url(f) {
    let u = this.urls.get(f);
    if (!u) this.urls.set(f, u = URL.createObjectURL(f));
    return u;
  }
  free(f) {
    const u = this.urls.get(f);
    if (u) URL.revokeObjectURL(u);
    this.urls.delete(f);
  }
  over = false;
  /** The ticket is closed for good. */
  end() {
    this.over = true;
    for (const f of [...this.urls.keys()]) this.free(f);
  }
  choose(el) {
    const i = el.doc.createElement("input");
    i.type = "file";
    i.multiple = true;
    i.addEventListener("change", () => void this.take([...i.files ?? []]));
    i.click();
  }
  /** Adds files, from wherever they came. A folder is not a file, and has no type and hardly a size. */
  async take(all) {
    const { o } = this, big = all.filter((f) => f.size > MOST), L2 = all.filter((f) => f.size <= MOST).map((f) => /^image\.\w+$/i.test(f.name) ? new File([f], `Screenshot ${iso(Date.now() - (/* @__PURE__ */ new Date()).getTimezoneOffset() * 6e4).slice(0, 19).replace("T", " ").replace(/:/g, ".")}.${extOf(f.name)}`, { type: f.type }) : f);
    if (big.length) o.d.fail(new Error(`${big.map((f) => f.name).join(", ")} not attached. The limit is 100 MB for each file.`));
    if (!L2.length) return;
    if (!o.path()) {
      o.held().push(...L2);
      o.draw();
      this.ready = Promise.all([this.ready, ...L2.map((f) => this.keep(f))]).then(() => void 0);
      await this.ready;
      if (!this.over) o.draw();
      return;
    }
    const read3 = [];
    for (const f of L2) try {
      read3.push({ name: f.name, data: await f.arrayBuffer() });
    } catch {
      this.unread(f);
    }
    if (!read3.length) return;
    await o.run(() => o.store().attach(o.path(), read3), read3.length > 1 ? `${many(read3.length, "file")} attached` : `${read3[0].name} attached`);
  }
  /** Done when every waiting file has been read. */
  ready = Promise.resolve();
  unread(f) {
    this.o.d.fail(new Error(`${f.name} could not be read, so it was not attached. A folder has to be zipped first.`));
  }
  /** Puts a copy of a waiting file in its place. The file itself can be moved, changed or deleted before the ticket is added, and then nothing could read it any more. */
  async keep(f) {
    let copy3 = [];
    try {
      copy3 = [new File([await f.arrayBuffer()], f.name, { type: f.type })];
    } catch {
      if (this.o.held().includes(f)) this.unread(f);
    }
    const H = this.o.held(), i = H.indexOf(f);
    if (i >= 0) H.splice(i, 1, ...copy3);
    this.free(f);
  }
  /** Listens for files that are dropped or pasted anywhere on the ticket. */
  watch(el) {
    const has3 = (e) => !!e.dataTransfer?.types.includes("Files"), off = () => el.classList.remove("taking");
    let n = 0;
    el.addEventListener("dragenter", (e) => {
      if (has3(e)) {
        n++;
        el.classList.add("taking");
      }
    });
    el.addEventListener("dragleave", (e) => {
      if (has3(e) && --n <= 0) {
        n = 0;
        off();
      }
    });
    el.addEventListener("dragover", (e) => {
      if (!has3(e)) return;
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "copy";
    }, true);
    el.addEventListener("drop", (e) => {
      if (!has3(e)) return;
      e.preventDefault();
      e.stopPropagation();
      n = 0;
      off();
      void this.take([...e.dataTransfer.files]);
    }, true);
    el.addEventListener("paste", (e) => {
      const F = [...e.clipboardData?.files ?? []];
      if (!F.length || e.clipboardData.getData("text/plain").trim()) return;
      e.preventDefault();
      e.stopPropagation();
      void this.take(F);
    }, true);
  }
  async open(a, el) {
    const { o } = this, app = o.d.app, menu2 = () => this.more(a, el.closest(".file")?.querySelector("[data-do=filemore]") ?? el);
    if (a.startsWith("+")) {
      const f2 = o.held()[+a.slice(1)];
      if (f2 && sortOf(extOf(f2.name)) === "picture") new Shot(app, this.url(f2), f2.name).open();
      else if (f2) menu2();
      return;
    }
    const f = this.list().find((x) => x.ref === a)?.file;
    if (!f) return o.d.toast("That file is not in the vault any more");
    const kind3 = sortOf(f.extension);
    if (kind3 === "picture") return new Shot(app, app.vault.getResourcePath(f), f.name).open();
    if (kind3 === "inside") return this.show(f);
    menu2();
  }
  async show(f) {
    const { workspace: w } = this.o.d.app;
    await this.o.leave();
    const l = w.getLeaf("tab");
    await l.openFile(f);
    w.setActiveLeaf(l, { focus: true });
  }
  more(a, from) {
    const { o } = this, { d } = o, app = d.app;
    if (a.startsWith("+")) {
      const i = +a.slice(1), was = o.held()[i]?.name;
      return d.menu(from, [{ t: "Remove", i: "trash", go: () => {
        if (o.held()[i]?.name === was) for (const f2 of o.held().splice(i, 1)) this.free(f2);
        o.draw();
      } }], "Actions for the file");
    }
    const f = this.list().find((x) => x.ref === a)?.file, kind3 = f ? sortOf(f.extension) : "other", mine = listed(o.text()).has(a), name2 = f?.name ?? a;
    d.menu(from, [
      !!f && (kind3 === "picture" || kind3 === "inside") && { t: "Open in a tab", i: "arrow-square-out", go: () => this.show(f) },
      !!f && kind3 === "paper" && !!app.openWithDefaultApp && { t: "Open in its own app", i: "arrow-square-out", go: () => app.openWithDefaultApp(f.path) },
      !!f && !!app.showInFolder && { t: "Show in folder", i: "file", go: () => app.showInFolder(f.path) },
      ...f && kind3 === "other" ? [{ p: "Not opened from here, because this kind of file can run something." }] : [],
      ...mine ? [{ t: "Remove", i: "trash", go: () => o.run(() => o.store().detach(o.path(), a), `${name2} removed`) }] : [{ p: "It is in the text of the note. Take it out there to remove it." }]
    ], `Actions for ${name2}`);
  }
};
var Shot = class extends import_obsidian8.Modal {
  constructor(app, src, name2) {
    super(app);
    this.modalEl.addClass("socd-shot");
    this.modalEl.setAttr("aria-label", name2);
    this.contentEl.createEl("img", { attr: { src, alt: name2 } }).addEventListener("click", () => this.close());
    this.contentEl.createEl("p", { text: name2 });
  }
};

// src/ui/iocs.ts
var word2 = (t) => TYPES[t]?.[0] ?? t;
var sign = (t) => icon(TYPES[t]?.[1] ?? "question");
var cut = (v) => v.length > 110 ? `${v.slice(0, 107)}...` : v;
var Iocs = class {
  o;
  typed = "";
  said = "";
  edit = null;
  does;
  constructor(o) {
    this.o = o;
    const { d } = o, with_ = (f) => (a, el) => {
      const i = o.list().find((x) => keyOf(x) === a);
      return i && f(i, el);
    };
    this.does = {
      iocadd: () => this.add(),
      iocfound: (_, el) => this.offer(el),
      iocsave: () => this.keep(),
      ioccancel: () => this.leave(),
      iocall: () => d.copy(o.list().map(shown).join("\n"), `${many(o.list().length, "indicator")} copied, made safe`),
      ioccopy: with_((i) => d.copy(shown(i), "Copied, made safe")),
      ioclook: with_((i) => o.lookUp?.(real(i.value))),
      iocmore: with_((i, el) => this.more(i, el))
    };
  }
  /** Indicators in the note that are not in the list yet. */
  found() {
    return inText(this.o.text(), this.o.list(), this.o.d.s.own);
  }
  html() {
    const L2 = this.o.list(), n = this.found().length;
    return html`<section class="iocs" aria-label="Indicators"><header><h3>Indicators${L2.length ? html` <span class="dim num">${L2.length}</span>` : ""}</h3>${n ? html`<button type="button" class="lk sm hasmenu" data-do="iocfound" data-k="ioc-found" aria-haspopup="menu" aria-expanded="false"><span>${n} found<span class="far"> in the ${this.o.lookUp ? "note" : "text"}</span></span>${icon("caret-down")}</button>` : ""}${L2.length > 1 ? html`<button type="button" class="ib" data-do="iocall" data-k="ioc-all" aria-label="Copy all, made safe">${icon("copy")}</button>` : ""}</header>
${L2.length ? html`<ul>${L2.map((i) => this.edit && keyOf(this.edit.was) === keyOf(i) ? this.form(this.edit) : this.row(i))}</ul>` : ""}<div class="iocadd"><textarea class="box" rows="1" data-k="ioc-add" aria-label="Add indicators" placeholder="Add an IP, domain, URL or hash" spellcheck="false">${this.typed}</textarea>${btn("Add", "iocadd")}</div>${this.said ? html`<p class="dim sm" role="status">${this.said}</p>` : ""}</section>`;
  }
  row(i) {
    const k = keyOf(i), v = shown(i), ours = ownedBy(real(i.value), this.o.d.s.own), b = (act2, sign2, label, c = "") => html`<button type="button" class="ib ${c}" data-do="${act2}" data-a="${k}" data-k="${act2}-${k}" aria-label="${label}"${c ? raw(' aria-haspopup="menu" aria-expanded="false"') : ""}>${icon(sign2)}</button>`;
    return html`<li class="ioc" data-ioc="${k}"><span title="${word2(i.type)}">${sign(i.type)}<span class="vh">${word2(i.type)}: </span></span><div><span class="v ${i.type === "hash" ? "mono" : ""} ${v.length > 110 ? "long" : ""}"${v.length > 110 ? html` title="${v}"` : ""}>${v}</span>${ours ? raw(' <span class="ours">Ours</span>') : ""}${i.note ? html`<p class="dim sm">${i.note}</p>` : ""}</div><span class="iact">${b("ioccopy", "copy", "Copy, made safe")}${ours || !this.o.lookUp ? "" : b("ioclook", "magnifying-glass", "Look up")}${b("iocmore", "dots-three-vertical", `More for ${cut(v)}`, "hasmenu")}</span></li>`;
  }
  form(e) {
    const types = [...Object.entries(TYPES).map(([k, [t]]) => [k, t]), ...e.type in TYPES ? [] : [e.type]];
    return html`<li class="iocedit"><textarea class="box ${e.type === "hash" ? "mono" : ""}" rows="1" data-ie="value" data-k="ioc-value" aria-label="Indicator" spellcheck="false">${e.value}</textarea><textarea class="box" rows="1" data-ie="note" data-k="ioc-note" aria-label="Note" placeholder="Note, such as what it did">${e.note}</textarea><div>${pick("type", types, e.type, "Type", { attr: "ie", c: "edged" })}${btn("Cancel", "ioccancel", { c: "small" })}${btn("Save", "iocsave", { c: "small main" })}</div></li>`;
  }
  /** Adds what is in the box. What was not understood stays in it. */
  async add() {
    const { o } = this, was = this.typed, { add: add2, twice, odd } = fromText(was, o.list());
    if (!was.trim()) return;
    if (add2.length || twice.length) this.typed = odd.join("\n");
    this.said = [!add2.length && twice.length ? `${twice.length > 1 ? "These are" : `${cut(shown(twice[0]))} is`} already in the list.` : "", odd.length ? `${odd.length > 1 ? "These were" : "This was"} not recognised. Check for typing mistakes.` : !add2.length && !twice.length ? "That is not an IP, domain, URL, hash or email address." : ""].filter(Boolean).join(" ");
    if (!add2.length) return o.draw();
    const undo = await o.save(addition(add2));
    if (!undo) {
      this.typed = [was, this.typed].filter(Boolean).join("\n");
      return o.draw();
    }
    if (add2.length > 1) o.d.toast(`${add2.length} indicators added`, undo);
  }
  /** The ones that are in the text of the note, to add with a click. */
  offer(from) {
    const { o } = this, { d } = o, put3 = async (L2) => {
      const undo = await o.save(addition(L2));
      if (!undo) return;
      if (!this.found().length) {
        d.closeMenu();
        d.focusKey("ioc-add");
      }
      if (L2.length > 1) d.toast(`${L2.length} indicators added`, undo);
    };
    d.menu(from, () => {
      const L2 = this.found();
      return [L2.length > 1 && { t: `Add all ${L2.length}`, i: "plus", go: () => put3(L2) }, L2.length > 1 && "-", ...L2.map((i) => ({ t: cut(shown(i)), html: sign(i.type), stay: true, go: () => put3([i]) }))];
    }, "Add from the note");
  }
  more(i, from) {
    const { o } = this, { d } = o;
    d.menu(from, [real(i.value) !== shown(i) && { t: "Copy the real value", i: "copy", go: () => d.copy(real(i.value), "Copied as it really is") }, { t: i.note ? "Edit" : "Edit or add a note", i: "note-pencil", go: () => {
      this.edit = { ...i, value: shown(i), was: i };
      o.draw();
      d.focusKey("ioc-note");
    } }, { t: "Remove", i: "trash", go: async () => {
      const undo = await o.save(removal(i), "ioc-add");
      if (undo) d.toast(`${cut(shown(i))} removed`, undo);
    } }], `Actions for ${shown(i)}`);
  }
  /** Saves the row that is being edited. A value that was not touched stays exactly as it is in the note. */
  async keep() {
    const { o, edit: e } = this;
    if (!e) return;
    const v = real(e.value.trim()), same3 = v === real(e.was.value);
    if (!v) return o.d.toast("An indicator needs a value");
    const now3 = { type: same3 || e.type !== e.was.type ? e.type : typeFor(v) || e.type, value: same3 ? e.was.value : v, note: e.note.trim() }, k = keyOf(now3);
    if (!same3 && k !== keyOf(e.was) && o.list().some((i) => keyOf(i) === k)) return o.d.toast("That one is already in the list");
    this.edit = null;
    if (now3.type === e.was.type && now3.value === e.was.value && now3.note === e.was.note) return o.draw(`iocmore-${k}`);
    if (!await o.save(change(e.was, now3), `iocmore-${k}`)) {
      this.edit = e;
      o.draw("ioc-value");
    }
  }
  leave() {
    const next = this.edit ? `iocmore-${keyOf(this.edit.was)}` : "";
    this.edit = null;
    this.o.draw(next);
  }
  /* ── the ticket passes on what happens in here. true: it was for this section ── */
  input(t) {
    if (t.dataset.ie && this.edit) {
      this.edit[t.dataset.ie] = t.value;
      return true;
    }
    if (t.dataset.k !== "ioc-add") return false;
    this.typed = t.value;
    if (this.said) {
      this.said = "";
      t.closest(".iocs")?.querySelector("[role=status]")?.remove();
    }
    return true;
  }
  key(e) {
    const t = e.target;
    if (e.key !== "Enter" || e.shiftKey || !t.matches("textarea")) return false;
    if (t.dataset.k === "ioc-add") void this.add();
    else if (t.dataset.ie) void this.keep();
    else return false;
    return true;
  }
  /** Escape stops editing a row, or empties the box for new ones. */
  escape() {
    if (this.edit) {
      this.leave();
      return true;
    }
    if (!this.typed || this.o.d.root.doc.activeElement?.dataset.k !== "ioc-add") return false;
    this.typed = this.said = "";
    this.o.draw();
    return true;
  }
  /** Something is typed that is not in the list yet. */
  get unsaved() {
    return !!this.edit || !!this.typed.trim();
  }
  /** The ticket is closing: whatever was typed and not saved yet is saved now. */
  async flush() {
    const row = this.edit ? this.keep() : null;
    if (this.o.lookUp) await row;
    if (fromText(this.typed, this.o.list()).add.length) await this.add();
    await row;
  }
  // a new case is made from what is in its list right after this is called, so there it does not wait for the row
};

// src/ui/prose.ts
var import_commands = require("@codemirror/commands");
var import_state8 = require("@codemirror/state");
var import_view3 = require("@codemirror/view");
var import_obsidian10 = require("obsidian");

// src/prose/edit.ts
var import_state5 = require("@codemirror/state");

// src/prose/infer.ts
var EVENT = [
  ["done", /\b(?:isolat(?:e|es|ed|ion)|contain(?:s|ed|ment)|quarantin(?:e|es|ed)|revok(?:e|es|ed)|terminate sessions|(?:password|credentials?|mfa|sessions?|tokens?|secret|key|account|user|role|grant|policy|rule) (?:(?:was|were|is|are|has been) )?(?:reset|changed|revoked|cleared|disabled|deleted|removed|locked|rotated)|resets? (?:the |their |his |her )?(?:password|mfa)|disabl(?:es|ed) the (?:account|user|key)|block(?:s|ed)? (?:the )?(?:sender|domain|address|ip|url|hash) (?:at|on|in)|re-?imag(?:es|ed)|escalat(?:es|ed|ion)|remediat\w*|taken down|takedown|acknowledged|(?:soc|analyst)\b[^.,]{0,25}\b(?:opens|opened|closes|closed|asks|asked|messages|messaged)|asked \w+ on teams|(?:ticket|case|rq\d+)\b[^.,]{0,25}\b(?:created|opened|closed|escalated|acknowledged)|sends? (?:the |a )?teams message|(?:den(?:y|ies|ied)|refus(?:es|ed)|reject(?:s|ed)|block(?:s|ed)) the (?:requests?|connection|traffic|file|download|sign-in|process))\b/i],
  ["alert", /\b(?:(?:the |an? |first |second |last |same )?alerts?|alerted|detections?|detects?|detected|rule (?:fires|fired|matches|matched)|fires|fired|flags|flagged|triggers|raises|raised|(?:the |same )?rule|verdict|reported)\b/i],
  ["email", /\b(?:e-?mails?|e-?mailed|inbox|mailbox|gmail|phish(?:ing)?|sender|recipients?|bounce|message (?:from|to|is|was|arrives|delivered)|subject line|spam)\b/i],
  ["file", /\b(?:downloads?|downloaded|downloading|(?:writes?|wrote|written|drops|dropped|saves|saved|copies|copied|renames|renamed|uploads|uploaded|modif(?:y|ies|ied)|extracts?|extracted|unzip(?:s|ped)?|creates|deletes|edits)\b[^.]{0,40}?(?:\bfiles?\b|\barchive\b|\bfolder\b|\bshortcut\b|\.[a-z0-9]{2,4}\b)|(?:files?|archive|shortcut|\S+\.[a-z0-9]{2,4})\b[^.]{0,20}? (?:is |was |are |were )?(?:written|created|saved|dropped|copied|deleted|uploaded|renamed|replaced|accessed|found))\b/i],
  ["user", /\b(?:sign(?:s|ed|ing)?[- ]?ins?|log(?:s|ged|ging)? (?:in|on|off|out)|logins?|logons?|rdp|authenticat\w*|mfa|push|okta|password|assum(?:es|ed)|types|typed|pastes|pasted|prompts?|asks(?! for)|asked(?! for)|says|approves|approved|answers|the user|session (?:starts|opens|begins))\b/i],
  ["web", /\b(?:connect(?:s|ed|ion|ions)?|dns|looks? up|resolv(?:e|es|ed)|https?|tcp|udp|urls?|websites?|site|visits?|visited|browse[sd]?|pages?|requests?|requested|asks? for|traffic|beacon\w*|domains?|port \d+|api calls?|redirect\w*|burst|bulk|clicks?|clicked|get|post|curl|zscaler|akamai|crawl\w*|calls)\b|\bh(?:tt|xx)ps?:/i],
  ["run", /\b(?:runs?|ran|running|execut(?:e|es|ed|ion)|launch(?:es|ed)?|spawn(?:s|ed)?|scripts?|commands?|install(?:s|ed|er)?|process(?:es)?|powershell|macro|scheduled task|cron|payload|invokes?|invoked|build|deploy\w*)\b|\b(?:starts?|started|opens?|opened) \S*\.\w{2,4}\b/i],
  ["host", /\b(?:boots?|booted|reboot\w*|restarts?|restarted|shut ?down)\b/i]
];
var THING = [["run", /\.(?:exe|ps1|bat|cmd|vbs|sh|py|js|msi|dll)\b|\bagent\b/i], ["host", /\b(?:host|server|laptop|workstation|device|machine|vm|instance|services?|sensor)\b/i]];
var RAISED = /^\W*(?:(?:the|an?|first|second|last|same|another) )?(?:akamai|falcon|crowdstrike|defender|zscaler|wiz|seraphic|mint|okta|sentinel|microsoft|fortigate|splunk|umbrella|edr|dlp)\b[^.]{0,40}\b(?:raises?|raised|flags?|flagged|detects?|detected|blocks?|blocked|fires|fired|alerts?|marks|marked|creates?|created|ticket|matches|matched|stops|stopped|updates the verdict)\b|\balerts? (?:text |event )?(?:is |was )?(?:raised|created|fires|fired|time|comes in|arrives|closes|ends)\b|\b(?:raises|raised|fires|fired|triggers|triggered) (?:the |an? |this |another )?(?:\S+ ){0,4}?(?:alerts?|rule|detection|ticket|incident)\b|\brule (?:fires|fired|matches|matched)\b/i;
function guess(t) {
  const s = t.slice(0, 400).replace(/\([^()]*\)/g, (x) => " ".repeat(x.length)).replace(/`(?:\\.|[^`])*`/g, (x) => /\s/.test(x) ? " run ".padEnd(x.length) : x);
  if (RAISED.test(s)) return "alert";
  let best, at2 = Infinity;
  for (const [k, r] of EVENT) {
    const i = s.search(r);
    if (i >= 0 && i < at2) {
      at2 = i;
      best = k;
    }
  }
  return best ?? THING.find(([, r]) => r.test(s))?.[0];
}
var APPS = [
  ["shell", "Command line", /^(?:cmd|powershell|powershell_ise|pwsh|bash|sh|zsh|dash|fish|wsl|terminal|windowsterminal|wt|command prompt|windows powershell)$/],
  ["script", "Script runner", /^(?:wscript|cscript|mshta|osascript|python[\d.]*w?|node|perl|ruby|java|javaw|php|deno|bun)$/],
  ["browser", "Browser", /^(?:chrome|msedge|firefox|safari|brave|opera|iexplore|edge|internet explorer|google chrome|microsoft edge|google chrome helper(?: \(.*)?)$/],
  ["office", "Office app", /^(?:winword|excel|powerpnt|onenote|acrord32|acrobat|visio|mspub|msaccess|word|powerpoint|microsoft (?:word|excel|powerpoint))$/],
  ["mail", "Mail app", /^(?:outlook|olk|thunderbird|microsoft outlook|mail)$/],
  ["remote", "Remote access", /^(?:psexec(?:64|svc)?|paexec|winrs|wsmprovhost|mstsc|rdpclip|ssh|sshd|scp|sftp|putty|plink|anydesk|teamviewer|screenconnect(?:\S*| client(?: service)?)|vncviewer|winvnc|screensharingagent|splashtop(?:\S*| (?:streamer|business|remote|sos))|rustdesk|ngrok)$/],
  ["tool", "Windows tool, often misused", /^(?:rundll32|regsvr32|certutil|bitsadmin|msiexec|installutil|regasm|regsvcs|cmstp|forfiles|wmic|schtasks|at|reg|sc|net|net1|nltest|vssadmin|wevtutil|bcdedit|fodhelper|msbuild)$/],
  ["tool", "Looks around the computer", /^(?:whoami|systeminfo|ipconfig|ifconfig|tasklist|quser|qwinsta|netstat|arp|nslookup|hostname|route|ps|id|uname|dsquery|adfind)$/],
  ["tool", "Transfers files", /^(?:curl|wget|rclone|ftp|winscp|robocopy)$/],
  ["tool", "Archive tool", /^(?:7z|7za|7zg|winrar|rar|unrar|tar|zip|unzip|gzip)$/],
  ["dev", "Developer tool", /^(?:git|code|code helper(?: \(.*)?|code - insiders|cursor|claude|devenv|idea64|pycharm64|npm|npx|yarn|pnpm|pip3?|docker|kubectl|terraform|gcc|clang|cl|make|cargo|go)$/],
  ["system", "Windows desktop", /^(?:(?:windows |file )?explorer)$/],
  ["system", "Part of Windows", /^(?:svchost|services|wininit|winlogon|userinit|lsass|taskhostw|taskeng|csrss|smss|spoolsv|dllhost|wmiprvse|conhost|sihost|splwow64|runtimebroker|system|searchindexer|werfault)$/],
  ["system", "Part of the system", /^(?:launchd|systemd|init|supervisord|cron|crond|kernel_task|sudo|login)$/]
];
var bare2 = (name2) => name2.toLowerCase().replace(/^.*[\\/]/, "").replace(/\.(?:exe|com|app)$/, "");
function appOf(name2) {
  const n = bare2(name2), x = APPS.find(([, , r]) => r.test(n));
  return x && { app: x[0], role: x[1] };
}
var NODES = [
  ["shell", "Command line", /^(?:shell|terminal|console)$/i],
  ["script", "Script", /^script runner$/i],
  ["browser", "Browser", /^web browser$/i],
  ["office", "Office app", /^office$/i],
  ["mail", "Mail app", /^(?:e-?mail app|mail client)$/i],
  ["system", "System", /^(?:part of windows|windows)$/i],
  ["tool", "Tool", /^windows tool$/i],
  ["remote", "Remote access", /^remote (?:tool|session)$/i],
  ["dev", "Developer tool", /^dev tool$/i],
  ["thing", "File", /^(?:folder|dll|module)$/i],
  ["net", "Network", /^(?:connection|network connection|ip|ip address|domain|url|dns)$/i],
  ["reg", "Registry key", /^registry$/i],
  ["service", "Service"],
  ["task", "Scheduled task", /^(?:task|cron job)$/i],
  ["person", "User", /^(?:account|user account)$/i],
  ["machine", "Computer", /^(?:host|server|laptop|device|workstation|endpoint)$/i]
];
var nodeOf = (word3) => {
  const w = word3.trim();
  return NODES.find(([, n, r]) => n.toLowerCase() === w.toLowerCase() || r?.test(w))?.[0];
};
var isApp = (n) => APPS.some(([a]) => a === n);
var WORD2 = /^(?:mail|system|at|code|services|make|go|cursor|terminal|login|init|id|route|node|word|edge|opera|brave|dash|fish|java|ruby|perl|arp|cargo|net|zip|rar|sc|cl|ps|sh|reg|hostname)$/i;
var OPTION = /^\s+(?:--?|\/)[a-z?]/i;
var OWN = [[/^net1?$/i, /^ (?:user|use|localgroup|group|view|start|stop|accounts|share|session)\b/i], [/^sc$/i, /^ (?:create|config|query|start|stop|delete|qc)\b/i], [/^reg$/i, /^ (?:add|query|delete|save|export|import)\b/i], [/^(?:powershell|pwsh)$/i, /^ (?:["'&$]|iex\b|(?:invoke|get|new|add|remove)-[a-z]|start-(?:process|job|bits))/i]];
function named(t) {
  const m2 = t.match(/^[a-z][\w.+-]*(?: [a-z][\w+-]*){0,2}/i)?.[0].split(" ");
  for (let k = m2?.length ?? 0; k > 0; k--) {
    const w = m2.slice(0, k).join(" "), rest = t.slice(w.length);
    if (!appOf(w) || !/^(?:$|[\s,;)])/.test(rest)) continue;
    const command = !rest.trim() || OPTION.test(rest) || OWN.some(([p, r]) => p.test(w) && r.test(rest));
    return command || !WORD2.test(w) ? { n: w.length, command } : null;
  }
  return null;
}
function program(t, bare4 = true) {
  let m2 = t.match(/^("?)((?:(?:[a-z]:)?[\\/.~%$](?:(?!\s[-/]\w)[^"])*?|[^\s"]*)[\\/])??([^\\/\s"]+\.(?:exe|com|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py|msi))(?=["\s,;)]|$)/i), k = m2 || !bare4 ? null : named(t);
  if (k) return [0, k.n];
  m2 ??= t.match(/^("?)((?:[^\s"]*[\\/])?)([^\\/\s"]+)/);
  if (!m2) return null;
  const at2 = m2[1].length + (m2[2]?.length ?? 0);
  return [at2, at2 + m2[3].length];
}
function hints(cmd, name2, parent, app = appOf(name2)?.app) {
  const out2 = [], say4 = (yes, t) => {
    if (yes) out2.push(t);
  };
  say4(/\b(?:powershell|pwsh)(?:\.exe)?["']?(?=\s)(?:(?!\s[-/](?:f|file|c|command)\s|\.ps1\b)[^])*?\s[-/\u2013\u2014]e(?:c|n(?:c(?:o(?:d[a-z]*)?)?)?)?(?:\s+|:)\S/i.test(cmd.slice(0, 2e3)), "Encoded command");
  say4((parent === "office" || parent === "mail") && (app === "shell" || app === "script" || app === "tool"), parent === "mail" ? "Started by a mail app" : "Started by an Office app");
  say4(/downloadstring|downloadfile|invoke-webrequest|\biwr\b|start-bitstransfer|-urlcache|bitsadmin.*\/transfer/i.test(cmd) || /\b(?:curl|wget|mshta|certutil|powershell|pwsh|msiexec|regsvr32)\b.*\bh(?:tt|xx)ps?(?::|\[:)/i.test(cmd), "Downloads something");
  say4(/\s[-/]w(?:in(?:dowstyle)?)?\s+hidden/i.test(cmd), "Hidden window");
  say4(/minidump|sekurlsa|procdump.*lsass|lsass.*\.dmp/i.test(cmd), "Reads passwords from memory");
  say4(/vssadmin.*delete|wmic.*shadowcopy.*delete|bcdedit.*recoveryenabled/i.test(cmd), "Deletes backups");
  say4(/\bschtasks\b.*\/create|\breg\b.*\badd\b.*\\run\b/i.test(cmd), "Starts again by itself");
  say4(/^(?:"[^"]*|[^"\s]*)(?:\\temp\\|\\appdata\\|\\downloads\\|\\users\\public\\|^\/tmp\/|\/downloads\/)[^"]*$/i.test(cmd.slice(0, cmd.toLowerCase().indexOf(name2.toLowerCase()) + name2.length)), "Runs from a user folder");
  return out2;
}
function decoded(cmd) {
  if (cmd.length > 1e5) return "";
  const m2 = cmd.match(/\s[-/\u2013\u2014]e(?:c|n(?:c(?:o(?:d[a-z]*)?)?)?)?(?:\s+|:)["']?([A-Za-z0-9+/=]{16,})/i) ?? cmd.match(/frombase64string\(\s*["']([A-Za-z0-9+/=]{16,})["']/i);
  if (!m2) return "";
  const t = decodeBase64(m2[1]).map((d) => d.text).find((t2) => /[a-z]{3}/i.test(t2) && (t2.match(/[\p{Script=Latin}\p{N}\s\p{P}\p{S}]/gu) ?? []).length > t2.length * 0.9);
  return t ? visibleName(t.replace(/\uFFFD+$/, "").trim().replace(/\s*[\r\n]\s*/g, " \u23CE ").replace(/\s+/g, " ")) : "";
}
var DOT2 = "(?:\\.|\\[\\.\\])";
var FACTS = [
  ["hash", /(?<![\w])(?:[a-f0-9]{64}|[a-f0-9]{40}|[a-f0-9]{32})(?![\w])/gi],
  ["user", new RegExp(`(?<![\\w.+-])[\\w.+-]+(?:@|\\[@\\]|\\[at\\])[\\w-]+(?:${DOT2}[\\w-]+)*${DOT2}[a-z]{2,}(?![\\w-])`, "gi")],
  ["ip", new RegExp(`(?<![\\w.\\]/])(?:\\d{1,3}${DOT2}){3}\\d{1,3}(?!\\w|${DOT2}\\w)`, "g")],
  ["domain", /(?:hxxps?(?::|\[:\])\/\/)?(?<![\w.\]-])(?:[\w-]+(?:\.|\[\.\]))*[\w-]+\[\.\](?:[\w-]+(?:\.|\[\.\]))*[a-z]{2,}(?![\w-]|\[)/gi],
  ["file", /(?<![\w\\/.-])[\w][\w.-]*\.(?:docm?|docx|xlsm?|xlsx|pptx?|pdf|zip|rar|7z|iso|img|lnk|hta|js|vbs|ps1|bat|msi|dmg|pkg|exe|dll|scr|html?|one)(?![\w\\/.-])/gi],
  ["host", /(?<![\w\\/.@:-])(?!(?:RQ|CVE|SHA|UTF|ISO|TIR|AKAM|DRP|RFC|KB|AS|F|T|T\d{4}|MS\d\d|AES|COVID|INC|PR|CHG|REQ|TASK|ID|UTC|GMT|HTTP|TLS|SMB|MD|CWE|CIS|NIST)-)[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+(?![\w\\/@-]|\.\w)/g]
];
var needle = (v) => new RegExp(`(?<![\\w+-]|\\w\\.|\\])${v.replace(/\[(?:@|at)\]/gi, "@").replaceAll("[.]", ".").replace(/[*+?^${}()|[\]\\]/g, "\\$&").replaceAll(".", "(?:\\.|\\[\\.\\])").replaceAll("@", "(?:@|\\[@\\]|\\[at\\])")}(?![\\w-]|(?:\\.|\\[\\.\\])\\w)`, "gi");
function factsOf(t) {
  const out2 = /* @__PURE__ */ new Map();
  let left3 = t.slice(0, 6e4);
  for (const [kind3, r] of FACTS) left3 = left3.replace(r, (w) => {
    if (kind3 === "host" && !(/\d/.test(w) && w.length > 5 && !/^[A-Z]{2,4}-[A-Z]{2,4}-\d{5,}/.test(w))) return w;
    if (kind3 === "ip" && w.replaceAll("[.]", ".").split(".").some((n) => +n > 255)) return w;
    const k = `${kind3} ${w.toLowerCase().replaceAll("[.]", ".").replace(/\[(?:@|at)\]/, "@")}`, had = out2.get(k);
    if (had) had.n++;
    else out2.set(k, { kind: kind3, value: w, n: 1 });
    return " ".repeat(w.length);
  });
  const L2 = [...out2.values()], order2 = ["user", "host", "ip", "domain", "file", "hash"];
  return order2.flatMap((k) => L2.filter((f) => f.kind === k).sort((a, b) => b.n - a.n));
}

// src/prose/timeline.ts
var MARK = /^\s*%% timeline(?: (events|steps|chain))? %%\s*$/i;
var mark2 = (s) => s === "events" ? "%% timeline %%" : `%% timeline ${s} %%`;
var FACTS2 = /^(?:details|facts):?\s*$/i;
var MONTHS3 = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
var MONTH = `(?:${MONTHS3})[a-z]*\\.?`;
var DATE = `(?:\\d{4}-\\d\\d-\\d\\d|(?:0\\d|1[0-2])-[0-3]\\d(?=,? \\d{1,2}:)|\\d{1,4}/\\d{1,2}/\\d{1,4}|\\d{1,2} ${MONTH},? \\d{4}|${MONTH} \\d{1,2},? \\d{4})`;
var ZONE = "(?: ?(?:UTC|GMT)(?:[+-]\\d{1,2}(?::?\\d\\d)?)?| ?(?:[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\\b|Z| ?\\+\\d\\d:?\\d\\d| ?\\((?:(?:UTC|GMT)(?: ?[+-]\\d{1,2}(?::?\\d\\d)?)?|[+-]\\d\\d:?\\d\\d|[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\\))?";
var CLOCK = `\\d{1,2}:\\d\\d(?::\\d\\d(?:\\.\\d+)?)?(?: ?[ap]\\.?m\\b\\.?)?${ZONE}`;
var SPAN = `${CLOCK}(?:(?: ?[-\u2013] ?| to )${CLOCK})?`;
var TIME = new RegExp(`^((?:\\*\\*|==|\`)*(?:(?:on|at|around|about|approx\\.?|approximately|by) |~ ?)*)(?:(${DATE})(?:((?:T|,? ))(${SPAN}))?|(${SPAN}))(?! ?[ap]\\.?m\\b)(?=$|[\\s,:;*=\`])([,:;]?)[*=\`]*[,:;]?\\s*(?:[-\u2013] )?`, "i");
var timeOf = (t) => t.replace(/\b[Ww]est\b/g, "####").match(TIME);
var LABEL2 = /^(\p{L}[\p{L}\p{N} ._()#/&'’,+-]{0,39})((?:\*\*|==)*:)(?=\s|$|\*\*|==)/u;
var COMMAND = /[\\/]|\.(?:exe|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|app|py)\b/i;
var WORDS = { alert: "detection alert", done: "response containment action", run: "execution", web: "web", email: "email", file: "file download", user: "user account", host: "host workstation endpoint server device" };
var NAMES2 = [["alert", "Detection"], ["run", "Execution"], ["web", "Web"], ["email", "Email"], ["file", "File"], ["user", "User"], ["host", "Host"], ["done", "Response"]];
var KIND = new Map(Object.entries(WORDS).flatMap(([k, w]) => w.split(" ").map((x) => [x, k])));
var kindOf2 = (word3) => KIND.get(word3.toLowerCase());
function dayOf(t, year = "") {
  if (/^\d\d-\d\d$/.test(t)) return year ? dayOf(`${year}-${t}`) : null;
  let m2 = t.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m2) return Date.UTC(+m2[1], +m2[2] - 1, +m2[3]) / 6e4;
  const n = (x) => MONTHS3.split("|").indexOf(x.slice(0, 3).toLowerCase());
  m2 = t.match(/^(\d{1,2}) ([a-z]+)\.?,? (\d{4})$/i);
  if (m2) return Date.UTC(+m2[3], n(m2[2]), +m2[1]) / 6e4;
  m2 = t.match(/^([a-z]+)\.? (\d{1,2}),? (\d{4})$/i);
  return m2 ? Date.UTC(+m2[3], n(m2[1]), +m2[2]) / 6e4 : null;
}
function clockOf(t) {
  const m2 = t.match(/^(\d{1,2}):(\d\d)(?::(\d\d(?:\.\d+)?))?(?: ?([ap])\.?m\b\.?)?/i);
  if (!m2) return null;
  const h = m2[4] ? +m2[1] % 12 + (/p/i.test(m2[4]) ? 12 : 0) : +m2[1];
  if (h > 23 || +m2[2] > 59) return null;
  const zone = t.slice(m2[0].length).match(new RegExp(`^${ZONE}`, "i"))[0].replace(/[ ()]/g, "").toUpperCase().replace(/^(?:Z|GMT)$/, "UTC");
  return { at: h * 60 + +m2[2] + +(m2[3] ?? 0) / 60, zone };
}
function clockIn([, , , sep, c1, c2]) {
  const t = c1 ?? c2, c = t ? clockOf(t) : null, west = c && t.match(sep?.toUpperCase() === "T" ? /-(?:0\d|1[0-2]):\d\d$/ : /(?<=\d:\d\d:\d\d(?:\.\d+)?) ?-(?:0\d|1[0-2]):\d\d$/);
  if (west) c.zone = west[0].trim();
  return c;
}
var WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var weekday = (t) => {
  const d = dayOf(t.trim().replace(/[T,]$/, ""));
  return d === null || Number.isNaN(d) ? "" : WEEK[new Date(d * 6e4).getUTCDay()];
};
function lasted(m2) {
  m2 = Math.floor(m2 + 1e-6);
  if (m2 < 1) return "";
  if (m2 < 60) return `${m2} min`;
  if (m2 < 1440) return `${Math.floor(m2 / 60)}h${m2 % 60 ? ` ${m2 % 60}m` : ""}`;
  const d = Math.floor(m2 / 1440), h = Math.floor(m2 % 1440 / 60);
  return `${d} ${d === 1 ? "day" : "days"}${h ? ` ${h}h` : ""}`;
}
var prose2 = (t) => {
  const L2 = t.split(/\s+/).slice(1);
  return L2.length > 2 && !/(?:^|\s)[-/]\w|[\\"=|&]/.test(t.slice(t.indexOf(" "))) && L2.filter((w) => /^[a-z]+[,.]?$/.test(w)).length > L2.length / 2;
};
var wideOf = (t) => [...t].reduce((n, c) => n + (/\d/.test(c) ? 0.6 : /[:. ,]/.test(c) ? 0.28 : 0.55), 0);
var space = (t) => t.match(/^\s*/)[0].length;
function timelines(text5, rows2) {
  const line4 = (r) => text5.slice(r.from, r.to), list4 = (r) => r?.kind === "li" && /^\s*[-*+]/.test(line4(r));
  rows2.forEach((h, i) => {
    if (h.kind !== "gap" || !h.hint || !list4(rows2[i + 1])) return;
    const L2 = text5.slice(h.from, rows2[i + 1].from - 1).split("\n"), gap = L2.at(-1).trim() ? 0 : 1, m2 = L2[L2.length - 1 - gap]?.match(MARK);
    if (!m2) return;
    const style = m2[1]?.toLowerCase() ?? "events", first = line4(rows2[i + 1]), base = space(first), sign2 = first[base], top2 = (r) => list4(r) && space(line4(r)) === base && line4(r)[base] === sign2, below = (r) => !!r && r.kind !== "gap" && (r.kind !== "code" || r.edge.includes("first") && !opens(r) ? space(line4(r)) > base && (r.kind !== "code" || !apart2(r)) : true), opens = (r) => {
      const f = text5.slice(text5.lastIndexOf("\n", r.from - 2) + 1, r.from - 1);
      return space(f) > base || space(f) === base && f[base] === sign2;
    }, apart2 = (r) => {
      const f = text5.lastIndexOf("\n", r.from - 2);
      return f < 1 || !text5.slice(text5.lastIndexOf("\n", f - 1) + 1, f).trim();
    };
    let end = i + 1;
    while (rows2[end + 1] && (top2(rows2[end + 1]) || below(rows2[end + 1]) || rows2[end + 1].kind === "gap" && !rows2[end + 1].hint && (top2(rows2[end + 2]) || below(rows2[end + 2])))) end++;
    const all = rows2.slice(i + 1, end + 1), tops = all.filter(top2), last3 = tops[tops.length - 1], facts2 = style === "steps" && tops.length > 1 && FACTS2.test(text5.slice(last3.at, last3.to)) && all[all.length - 1] !== last3 ? all.indexOf(last3) : all.length, stop = all.indexOf(facts2 < all.length ? tops[tops.length - 2] : last3);
    const zones = new Set(all.flatMap((r) => {
      const m3 = r.kind === "li" && top2(r) ? timeOf(text5.slice(r.at, r.to)) : null, z = m3 && clockIn(m3)?.zone;
      return z ? [z] : [];
    }));
    let n = 0, day3 = "", year = "", from = 0, zone = zones.size === 1 ? [...zones][0] : "", was = null, start3 = null, stopAt = 0, mixed = false, split2 = false, wide = 0;
    all.forEach((r, k) => {
      const p = r.tl = { style }, own3 = top2(r);
      if (own3) {
        p.top = true;
        if (style === "steps" && k < facts2) {
          p.n = ++n;
          p.done = r.mark === "\u2611";
        }
      }
      if (k >= facts2) p.fact = true;
      if (style !== "chain" && stop > 0 && k <= stop) p.rail = k === 0 ? "a" : k === stop ? "z" : "m";
      if (r.kind !== "li") return;
      let { at: at2 } = r;
      if (own3 && k < facts2 && style !== "chain") {
        const t = timeOf(text5.slice(at2, r.to));
        if (t) {
          const [whole4, lead, date4, sep = "", c1, c2, comma] = t, clock3 = c1 ?? c2, a = at2 + lead.length, b = a + (date4?.length ?? 0) + sep.length;
          if (date4 && clock3) p.day = [a, b];
          p.time = clock3 ? [b, b + clock3.length + comma.length] : [a, a + date4.length + comma.length];
          at2 += whole4.length;
          if (date4) {
            const was2 = from, short3 = !!year && /^\d\d-\d\d$/.test(date4);
            from = dayOf(date4, year);
            if (short3 && was2 && from !== null) {
              const off = from < was2 - 183 * 1440 ? 1 : from > was2 + 183 * 1440 && dayOf(date4, String(+year - 1)) >= was2 - 7 * 1440 ? -1 : 0;
              if (off) {
                year = String(+year + off);
                from = dayOf(date4, year);
              }
            }
            day3 = short3 ? `${year}-${date4}` : date4;
            year = date4.match(/\d{4}/)?.[0] ?? year;
          }
          const c = clockIn(t);
          if (c?.zone) zone = c.zone;
          {
            const w = text5.slice(...p.time), z = w.match(/\s?(?:UTC|GMT|Z),?$/i);
            if (z) p.zone = [p.time[0] + z.index, p.time[1]];
            wide = Math.max(wide, Math.min(wideOf(w), 9));
          }
          if (c) {
            const w = p.when = { at: (from ?? 0) + c.at, key: `${day3 && from === null ? day3 : day3 ? "known" : ""}|${zone}`, day: day3, own: !!date4 };
            if (was && was.key === w.key) {
              if (w.at < was.at) p.late = mixed = true;
              else {
                p.wait = lasted(w.at - was.at);
                p.long = w.at - was.at >= 60;
              }
            }
            if (!start3) start3 = w;
            if (start3.key !== w.key) split2 = true;
            else stopAt = Math.max(stopAt, w.at - start3.at);
            was = w;
          }
        }
      }
      const behind = (n2) => {
        at2 += n2;
        at2 += text5.slice(at2, r.to).match(/^(?:\*\*|==)*\s*/)[0].length;
      }, inside = () => at2 + text5.slice(at2, r.to).match(/^(?:\*\*|==)*/)[0].length;
      if (style === "chain") {
        const s = inside(), l2 = text5.slice(s, r.to).match(LABEL2), is = l2 && nodeOf(l2[1]);
        if (is) {
          at2 = s;
          p.is = is;
          if (isApp(is)) p.app = is;
          p.isAt = [s, s + l2[0].length];
          behind(l2[0].length);
        }
      }
      const inner2 = inside(), l0 = own3 || style !== "events" ? text5.slice(inner2, r.to).match(LABEL2) : null, l = style === "chain" && l0 && named(l0[1])?.command && named(l0[1]).n < l0[1].trim().length ? null : l0;
      if (l) {
        at2 = inner2;
        p.label = [at2, at2 + l[0].length];
        if (own3 && style === "events") {
          p.kind = kindOf2(l[1]);
          p.tag = !!p.kind || /^\p{Lu}\p{L}{1,11}$/u.test(l[1]);
        }
        behind(l[0].length);
      }
      if (own3 && style === "events" && k < facts2 && !p.kind) {
        const g = guess(text5.slice(at2, r.to).replace(/\*\*|==/g, ""));
        if (g) {
          p.kind = g;
          p.auto = true;
        }
      }
      p.text = at2;
      const whole3 = r.pairs.filter((x) => !text5.slice(at2, x.a).replace(/[*=`~]/g, "").trim() && !text5.slice(x.b, r.to).replace(/[*=`~]/g, "").trim());
      p.marked = style === "chain" ? r.pairs.some((x) => x.look === "mark") : style === "events" && own3 && at2 < r.to && whole3.some((x) => x.look === "mark");
      if (style === "chain" && at2 < r.to) {
        const up2 = all.slice(0, k).reverse().find((x) => x.kind === "li" && x.depth < r.depth)?.tl.app, a = Math.max(at2, ...whole3.map((x) => x.from)), b = Math.min(r.to, ...whole3.map((x) => x.to)), all1 = (COMMAND.test(text5.slice(at2, r.to)) || !!named(text5.slice(a, b))?.command) && whole3.length === r.pairs.length && !r.pieces.length && (whole3.some((x) => x.look === "code") || !prose2(text5.slice(a, b))), box2 = all1 ? void 0 : r.pairs.find((x) => x.look === "code" && x.from - at2 < 40 && !/[.,;:(]/.test(text5.slice(at2, x.a)));
        const s = inside(), [c, e] = all1 ? [a, b] : box2 ? [box2.from, box2.to] : [s, s + (text5.slice(s, r.to).match(/^[^\s*=`]+\.(?:exe|com|app|py|sh|ps1|bat|cmd)(?=[\s*=]|$)/i)?.[0].length ?? named(text5.slice(s, r.to).replace(/[*=`]/g, " "))?.n ?? 0)], cmd = text5.slice(c, e), n2 = cmd ? program(cmd) : null;
        if (all1) p.code = [a, b];
        if (n2) {
          p.name = [c + n2[0], c + n2[1]];
          const name2 = cmd.slice(...n2), x = appOf(name2) ?? appOf(cmd);
          p.app = x?.app;
          p.role = x?.role;
          p.hint = hints(cmd, name2, up2);
          p.plain = decoded(cmd);
        }
        if (p.is) {
          const app = !isApp(p.is) ? void 0 : p.is === "shell" && p.app ? p.app : p.is, said2 = text5.slice(...p.isAt).replace(/[*=:]/g, "").toLowerCase();
          if (app !== p.app || p.role?.toLowerCase() === said2) p.role = void 0;
          if (app !== p.app) p.hint = hints(cmd, n2 ? cmd.slice(...n2) : "", up2, app);
          p.app = app;
          if (!app && p.is !== "service" && p.is !== "task") {
            p.name = void 0;
            p.hint = [];
            p.plain = "";
          }
        }
      }
    });
    const kin = (k) => {
      const out2 = [];
      for (let i2 = k + 1; i2 < all.length && (all[i2].kind !== "li" || all[i2].depth > all[k].depth); i2++) if (all[i2].kind !== "gap") out2.push(all[i2]);
      return out2;
    };
    all.forEach((r, k) => {
      if (r.kind === "li" && (r.tl.top || style === "chain")) {
        const K2 = kin(k);
        r.tl.under = style === "chain" && K2.filter((x) => x.kind === "li").length || K2.length;
        r.tl.bad = K2.filter((x) => x.tl.marked).length;
      }
    });
    let level2 = 0;
    for (const r of all) {
      if (r.kind === "li") level2 = r.depth;
      r.tl.level = level2;
    }
    if (style === "chain") {
      const bad = (k) => !!all[k].tl.marked || kin(k).some((r) => r.tl.marked), later = (k, level3) => {
        for (let i2 = k + 1; i2 < all.length; i2++) {
          if (all[i2].kind !== "li" || all[i2].depth > level3) continue;
          if (all[i2].depth < level3) return false;
          if (bad(i2)) return true;
        }
        return false;
      }, more4 = (k, level3) => {
        const n2 = all.slice(k + 1).find((r) => r.kind === "li" && r.depth <= level3);
        return n2?.depth === level3;
      };
      all.forEach((r, k) => {
        const depth = r.tl.level, past2 = [];
        for (let l = 1; l <= depth; l++) if (more4(k, l)) past2.push([l - 1, later(k, l)]);
        r.tl.tree = { past: past2, hangs: r.kind !== "li" || !depth ? "" : bad(k) ? "bad" : later(k, depth) ? "side" : "plain" };
      });
    }
    const starts2 = all.flatMap((r, k) => r.kind === "li" && k < facts2 && (r.tl.top || style === "chain") ? [k] : []);
    if (facts2 < all.length) starts2.push(facts2);
    starts2.forEach((k, i2) => {
      let e = (starts2[i2 + 1] ?? all.length) - 1;
      while (e > k && all[e].kind === "gap") e--;
      for (let j = k; j <= e; j++) all[j].tl.card = k === e ? "one" : j === k ? "top" : j === e ? "end" : "mid";
    });
    const tick3 = all.filter((r) => r.tl.done).length, tags = all.some((r) => r.tl.tag || r.tl.auto), words5 = all.length ? text5.slice(all[0].from, all[all.length - 1].to) : "";
    const names2 = Math.max(0, ...all.filter((r) => r.tl.fact && r.tl.label).map((r) => Math.min(12, wideOf(text5.slice(...r.tl.label)))));
    for (const r of all) r.tl.wide = r.tl.fact ? names2 : wide;
    h.tl = { style, head: { style, count: style === "chain" ? all.filter((r) => r.kind === "li").length : style === "steps" ? n : tops.length, done: tick3, marked: all.filter((r) => r.tl.marked).length, look: all.filter((r) => r.tl.hint?.length).length, over: mixed || split2 ? "" : lasted(stopAt), mixed, wide, zone: zones.size > 1 ? "" : zone, who: style === "steps" ? [] : style === "events" ? factsOf(words5) : factsOf(words5).filter((f) => f.kind !== "file" || !/\.(?:exe|dll|scr|js)$/i.test(f.value)), tags, empty: all.every((r) => r.kind === "gap" || r.at === r.to), deep: Math.max(...all.map((r) => r.depth)) } };
  });
}

// src/prose/parse.ts
var LIST = /^(\s*)([-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?/;
var CODE2 = /(`+)(.+?)\1(?!`)/g;
var ESCAPED = /\\(?!==|\*\*)[!-/:-@[-`{-~]/g;
var WIKI = /!?\[\[([^[\]|]+)(?:\|([^\]]+))?\]\]/g;
var LINK3 = /!?\[([^[\]]+)\]\((?:[^()]|\([^()]*\))*\)/g;
var MARKED2 = [["mark", /==(?!\s)(.+?)==/g], ["s", /~~(?!\s)(.+?)~~/g]];
function inline2(t, at2, notes) {
  const pairs = [], pieces = [];
  let left3 = t;
  const off = (a, b) => {
    left3 = left3.slice(0, a) + "".repeat(b - a) + left3.slice(b);
  };
  const each = (r, f) => {
    for (const x of [...left3.matchAll(r)]) f(x.index, x[0], x);
  };
  const piece = (a, b, seen3, link) => {
    pieces.push({ from: at2 + a, to: at2 + b, seen: seen3 && [at2 + seen3[0], at2 + seen3[1]], link });
    off(a, b);
  };
  const pair = (look3, i, n, sign2) => {
    pairs.push({ look: look3, a: at2 + i, from: at2 + i + sign2, to: at2 + i + n - sign2, b: at2 + i + n });
  };
  for (const [a, b] of notes) if (b > at2) piece(Math.max(0, a - at2), Math.min(t.length, b - at2), null);
  if (t.length > 2e4) return { pairs, pieces };
  each(CODE2, (i, all, x) => {
    pair("code", i, all.length, x[1].length);
    off(i, i + all.length);
  });
  each(ESCAPED, (i) => piece(i, i + 2, [i + 1, i + 2]));
  each(WIKI, (i, all, x) => {
    const end = i + all.length - 2;
    piece(i, end + 2, [end - (x[2] ?? x[1].replace(/^.*\//, "")).length, end], true);
  });
  each(LINK3, (i, all, x) => {
    const s = i + all.indexOf("[") + 1;
    piece(i, i + all.length, [s, s + x[1].length], true);
  });
  const open2 = [];
  for (const x of left3.matchAll(/\*+/g)) {
    let i = x.index, n = x[0].length;
    const next = left3.slice(i + n).replace(/^(?:==|~~|\*)+/, "").slice(0, 1), prev = left3.slice(0, i).replace(/(?:==|~~|\*)+$/, "").slice(-1), opens = !!next.trim(), closes = i > 0 && (!!prev.trim() || !opens), both = opens && closes, all = n;
    while (closes && n && open2.length) {
      const o = open2[open2.length - 1], k = Math.min(2, n, o.n);
      if ((both || o.both) && (o.all + all) % 3 === 0 && all % 3) break;
      if (k === 1 && (/\w/.test(left3[o.i - 1] ?? "") || n === 1 && /\w/.test(left3[i + 1] ?? ""))) break;
      pairs.push({ look: k === 2 ? "b" : "i", a: at2 + o.i + o.n - k, from: at2 + o.i + o.n, to: at2 + i, b: at2 + i + k });
      i += k;
      n -= k;
      o.n -= k;
      if (!o.n) open2.pop();
    }
    if (n && opens) open2.push({ i, n, both, all });
  }
  for (const [look3, r] of MARKED2) each(r, (i, all) => {
    pair(look3, i, all.length, 2);
    off(i, i + 2);
    off(i + all.length - 2, i + all.length);
  });
  return { pairs: pairs.sort((x, y) => x.a - y.a || y.b - x.b), pieces: pieces.sort((x, y) => x.from - y.from) };
}
function parse(text5, open2 = -1) {
  const L2 = text5.split("\n"), code = fences(L2), rows2 = [], indents = [];
  let s = 0;
  const block3 = (i) => code.find(([a, b]) => i >= a && i <= b), starts2 = L2.map((l) => {
    const at2 = s;
    s += l.length + 1;
    return at2;
  });
  const row = (kind3, from, at2, to, o = {}) => {
    rows2.push({ kind: kind3, from, at: at2, to, depth: 0, mark: "", pairs: [], pieces: [], edge: "", under: null, ...o });
  };
  const bullet2 = (t) => {
    const r = rows2[rows2.length - 1];
    return !r || !/^\s/.test(t) ? null : r.kind === "li" ? r : r.under;
  };
  const notes = [...text5.matchAll(/(`+)[^\n]+?\1(?!`)|%%[\s\S]*?%%/g)].filter((x) => x[0].startsWith("%%")).map((x) => [x.index, x.index + x[0].length]).filter(([a]) => !block3(starts2.findLastIndex((s2) => s2 <= a)));
  L2.forEach((t, i) => {
    const from = starts2[i], to = from + t.length, c = block3(i);
    if (c) {
      if (i > c[0] && i < c[1]) row("code", from, from, to, { edge: `${i === c[0] + 1 ? " first" : ""}${i === c[1] - 1 ? " last" : ""}` });
      return;
    }
    const mine = notes.filter(([a, b]) => a < to && b > from), hint = mine.length > 0, seen3 = mine.reduceRight((v, [a, b]) => v.slice(0, Math.max(0, a - from)) + v.slice(b - from), t);
    if (!seen3.trim()) {
      const last3 = rows2[rows2.length - 1];
      if (from === open2 && !hint) row("text", from, to, to, { under: bullet2(t) });
      else if (last3?.kind === "gap" && (hint || last3.hint)) Object.assign(last3, { to, hint: true });
      else row("gap", from, from, to, { hint });
      return;
    }
    const li = t.match(LIST), hd = t.match(/^#{3,6}\s+/), qt = t.match(/^>\s?/), at2 = from + (li ?? hd ?? qt ?? t.match(/^\s*/))[0].length;
    let depth = 0;
    if (li) {
      const n = li[1].replace(/\t/g, "    ").length;
      while (indents.length && indents[indents.length - 1] >= n) indents.pop();
      depth = indents.length;
      indents.push(n);
    } else if (!/^\s/.test(t)) indents.length = 0;
    row(li ? "li" : hd ? "hd" : qt ? "qt" : "text", from, at2, to, { depth, mark: !li ? "" : li[3] ? li[3] === " " ? "\u2610" : "\u2611" : /\d/.test(li[2]) ? li[2] : "\u2022", under: li || hd || qt ? null : bullet2(t), ...inline2(text5.slice(at2, to), at2, mine) });
  });
  if (text5.includes("%% timeline")) timelines(text5, rows2);
  while (rows2[0]?.kind === "gap" && !rows2[0].tl) rows2.shift();
  while (rows2[rows2.length - 1]?.kind === "gap") rows2.pop();
  if (!rows2.length) row("text", text5.length, text5.length, text5.length);
  return rows2;
}
function hidden(rows2, length) {
  const out2 = [], add2 = (a, b) => {
    if (b > a) out2.push([a, b]);
  };
  add2(0, rows2[0].from);
  rows2.forEach((r, i) => {
    if (r.kind === "gap") add2(r.from, r.to);
    else {
      add2(r.from, r.at);
      for (const p of r.pairs) {
        add2(p.a, p.from);
        add2(p.to, p.b);
      }
      for (const p of r.pieces) if (p.seen) {
        add2(p.from, p.seen[0]);
        add2(p.seen[1], p.to);
      } else add2(p.from, p.to);
    }
    add2(r.to, rows2[i + 1] ? rows2[i + 1].from - 1 : length);
  });
  return out2.sort((x, y) => x[0] - y[0]);
}
function words3(text5, r, a = r.at, b = r.to) {
  if (r.kind === "gap") return "";
  let t = "", at2 = a;
  for (const [x, y] of hidden([{ ...r, from: r.at }], r.to)) {
    if (y <= at2) continue;
    if (x >= b) break;
    t += text5.slice(at2, Math.max(at2, x));
    at2 = Math.max(at2, y);
  }
  return at2 < b ? t + text5.slice(at2, b) : t;
}

// src/prose/edit.ts
var read = (text5, open2 = -1) => ({ text: text5, open: open2, rows: parse(text5, open2) });
var SIGN = { b: "**", i: "*", s: "~~", mark: "==", code: "`" };
var make = (d, changes, at2, more4 = 0, side2 = 1) => {
  const c = import_state5.ChangeSet.of(changes, d.text.length);
  return { changes: c, head: c.mapPos(at2, side2) + more4 };
};
function after2(d, e) {
  const t = e.changes.apply(import_state5.Text.of(d.text.split("\n"))).toString();
  return read(t, e.head && t.lastIndexOf("\n", e.head - 1) + 1);
}
var move = (d, head2) => ({ changes: import_state5.ChangeSet.empty(d.text.length), head: head2 });
function places(t, r) {
  const out2 = [{ lo: r.kind === "gap" ? r.from : r.at, hi: r.at, at: r.at }], wide = (p) => p.look === "code" || p.look === "mark";
  let i = r.at, s = 0, k = 0;
  const signs2 = r.pairs.flatMap((p) => [[p.a, p.from, wide(p)], [p.to, p.b, wide(p)]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), last3 = () => out2[out2.length - 1];
  while (i < r.to) {
    const sign2 = signs2[s], piece = r.pieces[k];
    if (sign2 && sign2[0] <= i) {
      s++;
      i = Math.max(i, sign2[1]);
      if (sign2[2]) out2.push({ lo: i, hi: i, at: i, sign: true });
      else {
        const l = last3();
        l.hi = i;
        if (l.sign || out2.length === 1) l.at = i;
      }
      continue;
    }
    if (piece && piece.from <= i) {
      k++;
      i = Math.max(i, piece.to);
      if (piece.seen) out2.push({ lo: i, hi: i, at: i });
      else last3().hi = i;
      continue;
    }
    i = Math.min((0, import_state5.findClusterBreak)(t, i), sign2?.[0] ?? r.to, piece?.from ?? r.to, r.to);
    out2.push({ lo: i, hi: i, at: i });
  }
  return out2;
}
var rowOf = (d, pos) => {
  let i = 0;
  while (d.rows[i + 1] && d.rows[i + 1].from <= pos) i++;
  return i;
};
var placeOf2 = (P, pos) => {
  let i = 0;
  while (P[i + 1] && P[i + 1].lo <= pos) i++;
  return i;
};
var beside = (d, i, dir) => {
  let k = i + dir;
  while (d.rows[k]?.kind === "gap") k += dir;
  return d.rows[k] ? k : -1;
};
var startOf2 = (d, i) => places(d.text, d.rows[i])[0].at;
var bullet = (d, i) => {
  const { under: under2 } = d.rows[i];
  return under2 ? d.rows.indexOf(under2) : i;
};
function settle(d, pos, dir = 0, mouse = false) {
  const i = rowOf(d, pos), r = d.rows[i];
  if (r.kind === "gap" || pos > r.to) {
    const up2 = r.kind === "gap" ? beside(d, i, -1) : i, down = beside(d, i, 1), k2 = dir > 0 && down >= 0 || up2 < 0 ? down : up2;
    return k2 > i ? startOf2(d, k2) : d.rows[k2].to;
  }
  if (pos === r.to) return pos;
  const P = places(d.text, r), k = placeOf2(P, pos);
  return mouse && k && k === P.length - 1 ? r.to : P[k].at;
}
function step(d, pos, dir, kind3, grow = false) {
  const i = rowOf(d, pos), r = d.rows[i], P = places(d.text, r), k = placeOf2(P, pos), end = P.length - 1;
  let j = k;
  if (dir > 0 ? k === end : k === 0) {
    if (dir > 0 && pos < r.to && !grow) return r.to;
    const n = beside(d, i, dir);
    return n < 0 ? dir > 0 ? r.to : P[0].at : dir > 0 ? startOf2(d, n) : d.rows[n].to;
  }
  if (!kind3) return P[k + dir].at;
  const of = (n) => P[n].sign ? -1 : kind3(d.text.slice(P[n - 1].hi, P[n].lo));
  if (dir > 0) {
    while (j < end && of(j + 1) <= 0) j++;
    if (j < end) {
      const c = of(j + 1);
      while (j < end && (of(j + 1) === c || of(j + 1) < 0)) j++;
    }
    while (j > k + 1 && P[j].sign) j--;
  } else {
    while (j > 0 && of(j) <= 0) j--;
    if (j > 0) {
      const c = of(j);
      while (j > 0 && (of(j) === c || of(j) < 0)) j--;
    }
    while (j < k - 1 && P[j + 1].sign) j++;
  }
  return P[j].at;
}
var past = (t, r) => r.to + (r.kind === "code" ? t.slice(r.to).match(/^\n[ \t]*(?:`{3,}|~{3,})[ \t]*(?=\n|$)/)?.[0].length ?? 0 : 0);
function cut2(d, a, b, typed, key8) {
  const { text: text5, rows: rows2 } = d, A = rowOf(d, a), B = rowOf(d, b), ra = rows2[A], rb = rows2[B], PA = places(text5, ra), PB = places(text5, rb), ka = placeOf2(PA, a), kb = placeOf2(PB, b);
  a = Math.min(Math.max(a, PA[ka].hi), ra.kind === "gap" ? ra.from : ra.to);
  b = PB[kb].lo;
  if (!typed && !(key8 && ra.kind === "li") && ka === 0 && A === (rows2[0].kind === "gap" ? 1 : 0) && B === rows2.length - 1 && kb === PB.length - 1) return { gone: [[0, text5.length]], at: 0 };
  const base = Math.min(ra.from, a), dead = new Uint8Array(rb.to - base + 1), mark3 = (x, y, v = 1) => {
    for (let i = Math.max(x, base); i < y && i - base < dead.length; i++) dead[i - base] = v;
  };
  const all = (x, y) => {
    for (let i = x; i < y; i++) if (!dead[i - base]) return false;
    return true;
  };
  const split2 = (ra.kind === "code" || rb.kind === "code") && rows2.slice(A, B).some((r, i) => rows2[A + i + 1].from - r.to > 1);
  const lines3 = A !== B && ka === 0 && kb === 0 && (typed || !rb.under || bullet(d, B) < A);
  if (split2) for (const r of rows2.slice(A, B + 1)) mark3(Math.max(a, r.at), Math.min(b, r.to));
  else if (lines3) {
    if (typed) mark3(a, past(text5, rows2[B - 1]));
    else mark3(ra.from, rb.from);
  } else mark3(a, b);
  for (const r of A === B ? [ra] : [ra, rb]) {
    for (const p of r.pieces) if (p.seen && p.from >= a && p.to <= b) mark3(p.from, p.to);
    for (const p of [...r.pairs].sort((x, y) => x.to - x.from - (y.to - y.from))) {
      const v = +all(p.from, p.to);
      mark3(p.a, p.from, v);
      mark3(p.to, p.b, v);
    }
  }
  const gone = [];
  for (let i = 0; i < dead.length; i++) if (dead[i]) {
    const from = i;
    while (dead[i]) i++;
    gone.push([base + from, Math.min(base + i, text5.length)]);
  }
  return { gone, at: a, one: !split2 && !lines3 && ra.kind !== "code" };
}
var spec = (gone) => gone.map(([from, to]) => ({ from, to }));
function remove(d, a, b, typed = false, key8 = false) {
  const c = cut2(d, a, b, typed, key8), e = make(d, spec(c.gone), c.at, 0, -1), now3 = after2(d, e);
  if (!c.one) return { ...e, head: settle(now3, e.head) };
  const A = d.rows[rowOf(d, a)], B = d.rows[rowOf(d, b)], L2 = [...letters2(d, A), ...A === B ? [] : letters2(d, B)].filter((l) => !c.gone.some(([x, y]) => l.from >= x && l.to <= y)), at2 = [];
  if (alike(letters2(now3, now3.rows[rowOf(now3, e.head)]), L2)) return { ...e, head: settle(now3, e.head) };
  const k = L2.filter((l) => l.to <= c.at).length, s = compose(L2, at2);
  return { changes: import_state5.ChangeSet.of([{ from: A.at, to: B.to, insert: s }], d.text.length), head: A.at + (k ? at2[k - 1] + L2[k - 1].t.length : at2[0]) };
}
function type(d, a, b, s, arm) {
  if (s === "`" && (a !== b || has(d, a, a, "code"))) {
    const e2 = toggle(d, a, b, "code", () => 1);
    if (e2) return e2;
  }
  if (a !== b) {
    const was = d.rows.slice(rowOf(d, a), rowOf(d, b) + 1).flatMap((r2) => letters2(d, r2)).find((l) => l.from >= a && l.from < b && !blank(l)), steps = [remove(d, a, b, true)];
    let m2 = after2(d, steps[0]);
    const go = (e2) => {
      steps.push(e2);
      m2 = after2(m2, e2);
      return e2.head;
    };
    let head2 = go(type(m2, steps[0].head, steps[0].head, s, arm));
    const part2 = () => m2.rows[rowOf(m2, head2)].pairs.some((p) => p.look === "code" && p.from <= head2 - s.length && head2 <= p.to && p.to - p.from > s.length);
    if (was && !s.includes("\n")) {
      for (const k2 of ["code", ...ALL]) if (was.looks.has(k2) && !part2() && !has(m2, head2 - s.length, head2, k2)) {
        const e2 = toggle(m2, head2 - s.length, head2, k2, () => 1);
        if (e2) head2 = go(e2);
      }
    }
    return { changes: steps.map((e2) => e2.changes).reduce((x, y) => x.compose(y)), head: head2 };
  }
  const r = d.rows[rowOf(d, a)], { pairs } = r, first = d.text.slice(r.at, a);
  if (s === " " && r.kind === "li" && (first === r.mark || /^[-*+]$/.test(first))) return make(d, [{ from: r.at, to: a }], r.at);
  let at2 = a;
  if (/^\s/.test(s)) for (let p; p = pairs.find((p2) => p2.from === at2); ) at2 = p.a;
  for (const p of pairs) if (p.look === "i") {
    if (p.b === at2 && /^\w/.test(s)) at2 = p.to;
    else if (p.a === at2 && /\w$/.test(s)) at2 = p.from;
  }
  const sign2 = arm ? SIGN[arm] : "", e = make(d, [{ from: at2, insert: sign2 + s + sign2 }], at2, sign2.length + s.length, -1);
  if (r.kind === "code" || at2 < r.at || /[*=~`%[\]\\\n]/.test(s)) return e;
  const L2 = letters2(d, r), k = L2.filter((l) => l.to <= at2).length, looks = [...pairs.filter((p) => p.from <= at2 && at2 <= p.to).map((p) => p.look), ...arm ? [arm] : []], fresh6 = [];
  for (let i = 0; i < s.length; ) {
    const from2 = i;
    i = (0, import_state5.findClusterBreak)(s, i);
    const t2 = s.slice(from2, i);
    fresh6.push({ from: at2, to: at2, t: t2, seen: t2, looks: new Set(looks) });
  }
  const now3 = after2(d, e), n = now3.rows[rowOf(now3, e.head)];
  L2.splice(k, 0, ...fresh6);
  if (n.kind !== r.kind || alike(letters2(now3, n), L2)) return e;
  const from = [], t = compose(L2, from), last3 = k + fresh6.length - 1;
  return { changes: import_state5.ChangeSet.of([{ from: r.at, to: r.to, insert: t }], d.text.length), head: r.at + from[last3] + L2[last3].t.length };
}
var indent = (d, r) => d.text.slice(r.from, r.at).match(/^\s*/)[0].length;
var before = (d, i) => d.text.slice(d.rows[i].from, d.rows[i].at);
function shift(d, a, b, dir, head2 = b) {
  const { rows: rows2 } = d, all = rows2.map((_, i) => i), L2 = [...new Set(all.slice(rowOf(d, a), rowOf(d, b) + 1).map((i) => bullet(d, i)))].filter((i) => rows2[i].kind === "li"), top2 = L2[0];
  if (top2 == null) return null;
  const deep = rows2[top2].depth, least = Math.min(...L2.map((i) => rows2[i].depth));
  let up2 = top2 - 1;
  while (up2 >= 0 && !(rows2[up2].kind === "li" && rows2[up2].depth <= (dir > 0 ? deep : deep - 1))) {
    if (rows2[up2].tl?.head) return null;
    if (dir > 0 && rows2[up2].kind !== "li" && rows2[up2].kind !== "gap" && !/^\s/.test(d.text.slice(rows2[up2].from))) return null;
    up2--;
  }
  if (up2 < 0 || dir > 0 && rows2[up2].depth < deep) return null;
  const child2 = rows2.findIndex((r, k) => k > up2 && k < top2 && r.kind === "li" && r.depth > deep), by2 = (dir < 0 ? indent(d, rows2[up2]) : child2 > 0 ? indent(d, rows2[child2]) : indent(d, rows2[up2]) + 4) - indent(d, rows2[top2]);
  for (let k = L2[L2.length - 1] + 1; rows2[k] && (rows2[k].kind !== "li" ? rows2[k].kind === "gap" || rows2[k].under : rows2[k].depth > least); k++) if (rows2[k].kind === "li") L2.push(k);
  const to = (i) => Math.max(rows2[i].under ? to(bullet(d, i)) + 2 : 0, indent(d, rows2[i]) + by2);
  return make(d, all.filter((i) => L2.includes(bullet(d, i))).map((i) => {
    const { from } = rows2[i], n = to(i) - indent(d, rows2[i]);
    return n > 0 ? { from, insert: " ".repeat(n) } : { from, to: from - n };
  }), head2);
}
var leave = (d) => {
  const n = d.text.length;
  return make(d, [{ from: n, insert: "\n" }], n, 1, -1);
};
function erase(d, pos, dir, kind3) {
  const { text: text5, rows: rows2 } = d, i = rowOf(d, pos), r = rows2[i], P = places(text5, r);
  let k = placeOf2(P, pos);
  while (P[dir < 0 ? k : k + 1]?.sign) k += dir;
  if (dir < 0 ? k > 0 : P[k + 1]) {
    if (kind3) {
      const to = step(d, pos, dir, kind3);
      return remove(d, Math.min(pos, to), Math.max(pos, to), false, true);
    }
    return dir < 0 ? remove(d, P[k - 1].hi, P[k].lo, false, true) : remove(d, P[k].hi, P[k + 1].lo, false, true);
  }
  const n = rows2[i + dir], empty2 = r.at === r.to, between = n && (dir < 0 ? r.from - n.to : n.from - r.to) > 1;
  if (dir < 0) {
    if (r.kind === "li" && r.depth) return shift(d, pos, pos, -1);
    if (r.tl?.top && n?.tl?.head) return empty2 && n.tl.head.count < 2 && !rows2[i + 1]?.tl ? make(d, [{ from: marker(d, i - 1)[0], to: r.to }], r.to) : plainList(d, pos);
    if (r.tl?.top && !empty2) return remove(d, rows2[beside(d, i, -1)].to, r.at);
    if (empty2 && r.kind !== "code" && n) {
      const m2 = rows2[i + 1], twice = n.kind === "gap" && !n.hint && m2?.kind === "gap";
      return make(d, [twice ? { from: n.from, to: m2.from } : { from: r.from - 1, to: r.to }], settle(d, n.to, -1), 0, -1);
    }
    if (r.at > r.from && r.kind !== "text") return make(d, [{ from: r.from, to: r.at }], pos);
    if (r.kind === "code" && empty2 && r.edge.includes("first") && r.edge.includes("last")) {
      const L2 = text5.split("\n"), row = text5.slice(0, r.from).split("\n").length - 1, [a, b] = fences(L2).find(([x, y]) => row > x && row < y), at2 = L2.slice(0, a).join("\n").length + (a ? 1 : 0);
      return make(d, [{ from: at2, to: at2 + L2.slice(a, b + 1).join("\n").length }], at2, 0, -1);
    }
    if (!n) return null;
    if (n.kind === "gap") return n.hint ? move(d, d.rows[beside(d, i, -1)].to) : make(d, [{ from: n.from, to: r.from }], pos);
    return between ? move(d, n.to) : remove(d, n.to, r.at);
  }
  if (!n || between || n.hint) return null;
  if (n.kind === "gap") return make(d, [{ from: r.to, to: n.to }], pos, 0, -1);
  return remove(d, r.to, n.at);
}
function marker(d, i) {
  let from = d.rows[i].from;
  for (const l of d.text.slice(from, d.rows[i + 1].from - 1).split("\n")) {
    if (MARK.test(l)) return [from, from + l.length];
    from += l.length + 1;
  }
  return [from, from];
}
var headOf = (d, pos) => {
  let i = rowOf(d, pos);
  if (!d.rows[i].tl) return -1;
  while (d.rows[i].tl?.head === void 0) i--;
  return i;
};
function plainList(d, pos) {
  const h = headOf(d, pos);
  if (h < 0) return null;
  const [from, to] = marker(d, h);
  return make(d, [{ from, to: to + 1 }], pos);
}
function timeline(d, pos, style) {
  const { text: text5, rows: rows2 } = d, h = headOf(d, pos), i = rowOf(d, pos), r = rows2[i];
  if (h >= 0) {
    const [from, to] = marker(d, h);
    return make(d, [{ from: from + text5.slice(from, to).search(/\S/), to, insert: mark2(style) }], pos);
  }
  if (r.kind === "code" || r.kind === "qt" || r.kind === "gap" || text5.slice(r.at, r.to).startsWith("|")) return null;
  const item = (r2) => !!r2 && (r2.kind === "li" || !!r2.under) && !r2.tl;
  if (item(r)) {
    const go = (k, by2) => {
      for (; ; ) if (item(rows2[k + by2])) k += by2;
      else if (rows2[k + by2]?.kind === "gap" && !rows2[k + by2].hint && item(rows2[k + 2 * by2])) k += 2 * by2;
      else return k;
    }, a = go(i, -1), b = go(i, 1), base = indent(d, rows2[a]);
    const signs2 = rows2.slice(a, b + 1).filter((r2) => r2.kind === "li" && indent(d, r2) === base).map((r2) => {
      const from = r2.from + base;
      return { from, to: from + text5.slice(from).match(/^(?:[-*+]|\d+[.)])/)[0].length, insert: "-" };
    });
    return make(d, [{ from: rows2[a].from, insert: `${" ".repeat(base)}${mark2(style)}
` }, ...signs2.filter((s) => text5.slice(s.from, s.to) !== "-")], pos);
  }
  const empty2 = r.at === r.to, up2 = empty2 ? rows2[i - 1] : r, start3 = `${empty2 ? "" : "\n"}${up2 && up2.kind !== "gap" && up2.kind !== "hd" ? "\n" : ""}${mark2(style)}
- `;
  let e = null;
  for (const more4 of rows2[i + 1] && rows2[i + 1].kind !== "gap" ? ["\n", "\n\n"] : ["", "\n", "\n\n"]) {
    e = make(d, [{ from: empty2 ? r.from : r.to, to: r.to, insert: start3 + more4 }], r.to, 0, -1);
    e = { ...e, head: (empty2 ? r.from : r.to) + start3.length };
    const now3 = after2(d, e), k = rowOf(now3, e.head);
    if (now3.rows[k].tl?.top && now3.rows[k - 1].tl?.head?.count === 1 && !now3.rows[k + 1]?.tl) break;
  }
  return e;
}
function clean3(d, e) {
  if (e.changes.empty) return e;
  const heads = d.rows.flatMap((r, i) => r.tl?.head ? [marker(d, i)] : []);
  if (!heads.length) return e;
  const now3 = after2(d, e), gone = [];
  for (const [a] of heads) {
    const from = e.changes.mapPos(a, 1), nl = now3.text.indexOf("\n", from), to = nl < 0 ? now3.text.length : nl + 1;
    if (MARK.test(now3.text.slice(from, nl < 0 ? to : nl)) && !now3.rows.some((r, i) => r.tl?.head && marker(now3, i)[0] === from)) gone.push({ from, to });
  }
  if (!gone.length) return e;
  const c = import_state5.ChangeSet.of(gone, now3.text.length);
  return { changes: e.changes.compose(c), head: c.mapPos(e.head), ...e.anchor == null ? {} : { anchor: c.mapPos(e.anchor) } };
}
function apart(d, r, at2) {
  for (let p; p = r.pairs.find((p2) => at2 === p2.to || at2 === p2.from); ) at2 = at2 === p.to ? p.b : p.a;
  const L2 = r.pairs.filter((p) => p.from < at2 && at2 < p.to).sort((x, y) => x.to - x.from - (y.to - y.from)).map((p) => d.text.slice(p.a, p.from));
  return { at: at2, close: L2.join(""), open: L2.reverse().join("") };
}
function enter(d, pos) {
  const { text: text5, rows: rows2 } = d, i = rowOf(d, pos), r = rows2[i], n = rows2[i - 1], empty2 = r.at === r.to, line4 = (t) => make(d, [{ from: pos, insert: t }], pos);
  if (r.kind === "code") return empty2 && r.edge === " last" && !rows2[i + 1] ? make(d, [{ from: r.from - 1, to: r.to }, { from: text5.length, insert: "\n" }], text5.length, 1, -1) : line4("\n" + text5.slice(r.from, pos).match(/^\s*/)[0]);
  if (r.kind === "text" && pos === r.to && /^(```|~~~)[\w-]*$/.test(text5.slice(r.at, r.to))) return make(d, [{ from: pos, insert: `

${text5.slice(r.at, r.at + 3)}` }], pos, 1, -1);
  if (empty2 && r.kind === "li") return shift(d, pos, pos, -1) ?? make(d, [{ from: r.from, to: r.to, insert: n && n.kind !== "gap" ? "\n" : "" }], r.to);
  const { at: at2, close, open: open2 } = apart(d, r, pos), first = at2 <= places(text5, r)[0].hi, sign2 = before(d, bullet(d, i)).replace(/\[[xX]\]/, "[ ]").replace(/\d+/, (x) => String(+x + 1));
  if (r.under && first) return make(d, [{ from: r.from, to: r.at, insert: sign2 }], r.at);
  if (empty2 && r.at > r.from) return make(d, [{ from: r.from, to: r.to }], r.to);
  if (first && !empty2 && (r.kind === "text" || r.kind === "hd")) return make(d, [{ from: r.from, insert: "\n" }], r.from, 0, -1);
  let a = at2, b = at2;
  if (!first) while (b < r.to && text5[b] === " ") b++;
  if (close) while (a > r.at && text5[a - 1] === " ") a--;
  const next = r.kind === "li" || r.under ? sign2 : r.kind === "qt" ? before(d, i) : "";
  return make(d, [{ from: a, to: b, insert: close + "\n" + next + open2 }], b);
}
var ALL = ["mark", "b", "i", "s", "code"];
var blank = (l) => !l.seen.trim();
function letters2(d, r, a = r.at, b = r.to) {
  if (r.kind === "gap") return [];
  const { text: text5 } = d, P = places(text5, r), out2 = [], add2 = (from, to, seen3) => {
    if (from >= a && to <= b) out2.push({ from, to, t: text5.slice(from, to), seen: seen3, looks: new Set(r.pairs.filter((p) => p.from <= from && to <= p.to).map((p) => p.look)) });
  };
  for (let k = 1; k < P.length; k++) if (!P[k].sign) {
    const from = P[k - 1].hi, to = P[k].lo, piece = r.pieces.find((p) => p.from === from && p.seen);
    add2(from, to, piece ? text5.slice(...piece.seen) : text5.slice(from, to));
  }
  for (const p of r.pieces) if (!p.seen) add2(p.from, p.to, "");
  return out2.sort((x, y) => x.from - y.from);
}
function write(L2, sign2, text5, at2 = []) {
  const long = (i, k) => {
    let j = i;
    while (L2[j]?.looks.has(k)) j++;
    return j;
  }, open2 = [], first = {};
  let out2 = "";
  for (const k of ALL) for (let i = 0; i < L2.length; i++) if (L2[i].looks.has(k)) {
    let a = i, b = long(i, k);
    i = b;
    if (k !== "code") {
      while (a < b && blank(L2[a])) L2[a++].looks.delete(k);
      while (b > a && blank(L2[b - 1])) L2[--b].looks.delete(k);
    }
  }
  L2.forEach((l, i) => {
    const more4 = [...l.looks].some((k) => !open2.includes(k)), bad = open2.findIndex((k) => !l.looks.has(k) || k === "code" && more4);
    if (bad >= 0) for (const k of open2.splice(bad).reverse()) out2 += sign2(k, first[k], true);
    if (!blank(l) || l.looks.has("code")) for (const k of [...l.looks].filter((k2) => !open2.includes(k2)).sort((x, y) => +(x === "code") - +(y === "code") || long(i, y) - long(i, x))) {
      open2.push(k);
      first[k] = i;
      out2 += sign2(k, i, false);
    }
    at2.push(out2.length);
    out2 += text5(l);
  });
  for (const k of open2.reverse()) out2 += sign2(k, first[k], true);
  at2.push(out2.length);
  return out2;
}
var alike = (A, B) => A.length === B.length && A.every((l, i) => blank(l) || l.seen === B[i].seen && [...l.looks].sort().join() === [...B[i].looks].sort().join());
function compose(L2, at2) {
  const go = () => {
    at2.length = 0;
    return write(L2, signs(L2), (l) => l.t, at2);
  }, right2 = (t2) => {
    const d = read(`- ${t2}`);
    return alike(letters2(d, d.rows[0]), L2);
  }, was = L2.map((l) => [...l.looks]), t = go();
  if (right2(t)) return t;
  for (const l of L2) l.looks.delete("i");
  const u = go();
  if (right2(u)) return u;
  L2.forEach((l, i) => {
    l.looks = new Set(was[i]);
  });
  return go();
}
var signs = (L2) => (k, i) => {
  if (k !== "code") return SIGN[k];
  let t = "";
  for (let j = i; L2[j]?.looks.has("code"); j++) t += L2[j].t;
  return "`".repeat(Math.max(0, ...(t.match(/`+/g) ?? []).map((x) => x.length)) + 1);
};
var hit = (l, a, b) => l.from < b && l.to > a;
var joined = (d, a, b) => d.rows.slice(rowOf(d, a), rowOf(d, b) + 1).filter((r) => r.kind !== "gap" && r.kind !== "code");
function has(d, a, b, look3) {
  if (a === b) return d.rows[rowOf(d, a)].pairs.some((p) => p.look === look3 && p.from <= a && a <= p.to);
  const L2 = joined(d, a, b).flatMap((r) => letters2(d, r)).filter((l) => hit(l, a, b) && !blank(l));
  return L2.length > 0 && L2.every((l) => l.looks.has(look3));
}
function toggle(d, a, b, look3, kind3, stay2 = -1) {
  const on = has(d, a, b, look3), r = d.rows[rowOf(d, a)];
  if (a === b) {
    const p = r.pairs.find((p2) => p2.look === look3 && p2.from <= a && a <= p2.to), L2 = letters2(d, r), k = L2.findIndex((l) => l.to === a || p && l.from === a);
    if (p && a === p.to) return move(d, p.b);
    const near2 = (i) => !!L2[i] && (p ? L2[i].looks.has(look3) : kind3(L2[i].seen) === 1);
    if (k < 0 || !near2(k) || !p && !near2(k + 1) || r.kind === "code") return null;
    let x = k, y = k;
    while (near2(x - 1)) x--;
    while (near2(y + 1)) y++;
    return toggle(d, L2[x].from, L2[y].to, look3, kind3, a);
  }
  const changes = [];
  let from = -1, to = -1, grown = 0;
  for (const r2 of joined(d, a, b)) {
    const L2 = letters2(d, r2), was = d.text.slice(r2.at, r2.to), run = (i) => {
      let x2 = i, y2 = i;
      while (L2[x2 - 1]?.looks.has("code")) x2--;
      while (L2[y2 + 1]?.looks.has("code")) y2++;
      return [x2, y2];
    }, pick2 = /* @__PURE__ */ new Set();
    L2.forEach((l, i) => {
      if (!hit(l, a, b)) return;
      const [x2, y2] = look3 !== "code" && l.looks.has("code") ? run(i) : [i, i];
      for (let j = x2; j <= y2; j++) pick2.add(j);
    });
    let first = Math.min(...pick2), last3 = Math.max(...pick2);
    while (first <= last3 && blank(L2[first])) pick2.delete(first++);
    while (last3 > first && blank(L2[last3])) pick2.delete(last3--);
    if (!pick2.size) continue;
    for (const i of pick2) {
      const l = L2[i];
      if (on) {
        l.looks.delete(look3);
        if (look3 === "code") l.t = plain2(l.t, L2[i + 1]?.t);
      } else {
        l.looks.add(look3);
        if (look3 === "code") l.t = l.seen;
      }
    }
    if (look3 === "code" && !on) {
      const [x2, y2] = run(first);
      for (const k of ALL) if (k !== "code" && !L2.slice(x2, y2 + 1).every((l) => l.looks.has(k))) for (let j = x2; j <= y2; j++) L2[j].looks.delete(k);
    }
    const at2 = [], now3 = compose(L2, at2);
    if (look3 === "i" && !on && !L2.some((l) => l.looks.has("i"))) continue;
    let x = 0, y = 0;
    while (x < was.length && was[x] === now3[x]) x++;
    while (y < was.length - x && was[was.length - 1 - y] === now3[now3.length - 1 - y]) y++;
    changes.push({ from: r2.at + x, to: r2.to - y, insert: now3.slice(x, now3.length - y) });
    if (stay2 >= 0) {
      const i = L2.findIndex((l) => l.from >= stay2);
      return { changes: import_state5.ChangeSet.of(changes, d.text.length), head: r2.at + at2[i < 0 ? L2.length : i] };
    }
    if (from < 0) from = r2.at + at2[first];
    to = r2.at + grown + at2[last3] + L2[last3].t.length;
    grown += now3.length - was.length;
  }
  return from < 0 ? null : { changes: import_state5.ChangeSet.of(changes, d.text.length), anchor: from, head: to };
}
function untick(d, pos, dir) {
  const only = (a, b) => a <= b && /^[*=~]*$/.test(d.text.slice(a, b)), p = d.rows[rowOf(d, pos)].pairs.find((p2) => p2.look === "code" && (dir < 0 ? pos === p2.from || only(p2.b, pos) : pos === p2.to || only(pos, p2.a)));
  return p ? toggle(d, p.from, p.to, "code", () => 1, pos) : null;
}
var plain2 = (t, next = "") => /^[*`~=%[]$/.test(t) || t === "\\" && /^[!-/:-@[-`{-~]/.test(next) ? "\\" + t : t;
function trim2(d, pos) {
  let from = pos, end = pos;
  while (d.text[from - 1] === " ") from--;
  if (from === pos) return [];
  for (const p of [...d.rows[rowOf(d, pos)].pairs].sort((x, y) => x.to - y.to)) if (p.to === end && p.look !== "code") end = p.b;
  return end > pos ? [{ from, to: pos }, { from: end, insert: d.text.slice(from, pos) }] : [];
}
var esc3 = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var TAG = { b: ["<b>", "</b>"], i: ["<i>", "</i>"], s: ["<s>", "</s>"], mark: ['<span style="background-color:#ffe08a;color:#1c1c1c">', "</span>"], code: ["<code>", "</code>"] };
function copy2(d, a, b) {
  const A = rowOf(d, a), B = rowOf(d, b), text5 = [], md2 = [], pre = [];
  let html2 = "";
  const open2 = [], list4 = (n, tag = "ul") => {
    while (open2.length > n || n && open2.length === n && open2[n - 1] !== tag) html2 += `</${open2.pop()}>`;
    while (open2.length < n) {
      open2.push(open2.length === n - 1 ? tag : "ul");
      html2 += `<${open2[open2.length - 1]}>`;
    }
  };
  for (let i = A; i <= B; i++) {
    const r = d.rows[i], P = places(d.text, r), whole3 = A !== B && (i > A || a <= P[0].hi), li = r.kind === "li" && whole3, below = i > A ? r.under : null, L2 = letters2(d, r).filter((l) => (i > A || l.from >= a) && (i < B || l.to <= b)), seen3 = L2.map((l) => l.seen).join("");
    if (r.kind === "gap") {
      text5.push("");
      md2.push(r.tl?.head ? mark2(r.tl.style) : "");
      continue;
    }
    if (i === A && whole3 && d.rows[i - 1]?.tl?.head) md2.push(mark2(r.tl.style));
    text5.push(li ? r.tl?.n ? `${r.tl.n}.${r.tl.done ? " (done)" : ""} ${seen3}` : `${"    ".repeat(r.depth)}${/\d/.test(r.mark) ? r.mark : "-"}${r.mark === "\u2610" ? " [ ]" : r.mark === "\u2611" ? " [x]" : ""} ${seen3}` : below ? `${"    ".repeat(below.depth)}  ${seen3}` : seen3);
    const fence2 = r.kind === "code" && whole3;
    md2.push((fence2 && r.edge.includes("first") ? `${d.text.slice(d.text.lastIndexOf("\n", r.from - 2) + 1, r.from)}` : whole3 ? before(d, i) : "") + write(L2, signs(L2), (l) => l.t) + (fence2 && r.edge.includes("last") ? d.text.slice(r.to, past(d.text, r)) : ""));
    if (r.kind === "code") {
      pre.push(esc3(seen3));
      if (i < B && d.rows[i + 1].kind === "code") continue;
      list4(0);
      html2 += `<pre>${pre.splice(0).join("\n")}</pre>`;
      continue;
    }
    const t = write(L2, (k, _, end) => TAG[k][+end], (l) => esc3(l.seen));
    if (below && html2.endsWith("</li>")) {
      html2 = `${html2.slice(0, -5)}<br>${t}</li>`;
      continue;
    }
    list4(li ? r.depth + 1 : 0, r.tl?.n ? "ol" : "ul");
    html2 += li ? `<li>${r.tl?.done ? "(done) " : ""}${t}</li>` : A === B ? t : `<p>${r.kind === "hd" ? `<b>${t}</b>` : t}</p>`;
  }
  list4(0);
  return { text: text5.join("\n"), md: md2.join("\n"), html: html2 };
}
function paste2(d, a, b, s) {
  if (d.rows[bullet(d, rowOf(d, a))].kind === "li") s = s.replace(/^[ \t]*%% timeline(?: \w+)? %%[ \t]*\n/gm, "");
  const L2 = s.replace(/\r\n?/g, "\n").replace(/[\u00a0\u202f]/g, " ").replace(/[\u200b\ufeff]/g, "").replace(/^(\s*)[•◦▪‣·○●■]\s*/gm, "$1- ").replace(/^\t+/gm, (t2) => "    ".repeat(t2.length)).replace(/(?:[ \t]*\n)+[ \t]*$/, "").split("\n"), i = rowOf(d, a), r = d.rows[i];
  if (!L2.join("")) return a === b ? move(d, a) : remove(d, a, b);
  const begins = a <= places(d.text, r)[0].hi, up2 = bullet(d, i), li = d.rows[up2].kind === "li", dash = LIST.test(L2[0]) || MARK.test(L2[0]);
  if (r.kind === "code") return type(d, a, b, L2.join("\n"));
  if (L2.length === 1 && !(li && dash)) return type(d, a, b, begins ? L2[0].trimStart() : dash ? L2[0].trim() : L2[0]);
  const own3 = before(d, up2).replace(/\[[xX]\]/, "[ ]").replace(/([-*+.)\]]) +$/, "$1 "), pad = own3.match(/^\s*/)[0], space2 = (l) => l.match(/^\s*/)[0].length, code = fences(L2), base = Math.min(...L2.filter((l, k) => LIST.test(l) && !code.some(([x, y]) => k > x && k <= y)).map(space2), 99);
  let h = up2;
  while (d.rows[h].tl && !d.rows[h].tl.top && !d.rows[h].tl.head) h--;
  const top2 = d.rows[h].tl?.top ? before(d, h).match(/^\s*[-*+]/)[0] : "", fit2 = (l) => top2 && LIST.test(l) && space2(l) === top2.length - 1 ? l.replace(/^\s*(?:[-*+]|\d+[.)])/, top2) : l;
  let near2 = false, hang = false;
  const t = !li ? L2.join("\n") : L2.flatMap((l, k) => {
    const c2 = code.find(([x, y]) => k >= x && k <= y);
    if (c2 && k === c2[0]) hang = !LIST.test(l) && !(near2 && /^\s/.test(l));
    if (c2 && k && (hang || k > c2[0])) return !l.trim() ? "" : hang ? `${pad}  ${l.slice(Math.min(space2(L2[c2[0]]), space2(l)))}` : pad + l.slice(Math.min(base, space2(l)));
    near2 = LIST.test(l) || near2 && /^\s+\S/.test(l);
    return !k ? dash ? l.replace(LIST, "") : l.trim() : !l.trim() ? [] : near2 ? fit2(pad + l.slice(Math.min(base, space2(l)))) : own3 + l.trim();
  }).join("\n");
  if (a !== b && t.includes("\n")) {
    const x = remove(d, a, b, true), f = paste2(after2(d, x), x.head, x.head, s);
    return { changes: x.changes.compose(f.changes), head: f.head };
  }
  if (a !== b || !t.includes("\n")) return type(d, a, b, !li && !begins && dash ? `
${t}` : t);
  const c = apart(d, r, a);
  return make(d, [{ from: c.at, insert: c.close + (!li && !begins && dash ? "\n" : "") + t + c.open }], c.at, c.close.length + (!li && !begins && dash ? 1 : 0) + t.length, -1);
}

// src/prose/find.ts
var MINE = /^\s*(?:$|[-*+]\s|[-*+]$|\d+[.)]\s)|^\s+\S/;
function blocks(text5) {
  if (!text5.includes("%% timeline")) return [];
  const out2 = [], L2 = text5.split("\n"), code = fences(L2), top2 = text5.match(PROPS)?.[0].length ?? 0;
  let at2 = 0;
  const starts2 = L2.map((l) => {
    const a = at2;
    at2 += l.length + 1;
    return a;
  });
  for (let i = 0; i < L2.length; i++) {
    if (starts2[i] < top2 || !MARK.test(L2[i]) || code.some(([a, b]) => i >= a && i <= b)) continue;
    let j = i;
    while (j + 1 < L2.length && (MINE.test(L2[j + 1]) && !MARK.test(L2[j + 1]) || code.some(([a, b]) => a > i && a <= j + 1 && j < b))) j++;
    const part2 = L2.slice(i, j + 1).join("\n"), rows2 = read(part2).rows.filter((r) => r.tl && !r.tl.head);
    if (!rows2.length) continue;
    const to = starts2[i] + past(part2, rows2[rows2.length - 1]);
    out2.push({ from: starts2[i], to, mark: starts2[i] + L2[i].length });
    while (i + 1 < L2.length && starts2[i + 1] <= to) i++;
  }
  return out2;
}
function refold(old, next, folds, to, gone = () => false, same3 = () => false) {
  const list4 = (t) => {
    const { rows: rows2 } = read(t), plain4 = (a, b) => t.slice(a, b).replace(/==/g, "");
    return rows2.flatMap((r, i) => r.tl?.under ? [{ from: r.from, own: plain4(r.at, r.to), all: plain4(r.at, rows2[i + r.tl.under].to) }] : []);
  };
  const was = list4(old), now3 = list4(next), known3 = new Set(was.map((x) => x.own)), out2 = /* @__PURE__ */ new Set();
  for (const f of folds) {
    const w = was.find((x2) => x2.from === f);
    if (!w) continue;
    const at2 = to(f), L2 = now3.filter((x2) => !out2.has(x2.from)).sort((a, b) => Math.abs(a.from - at2) - Math.abs(b.from - at2)), here2 = L2.find((x2) => x2.from === at2);
    const x = (same3(f) ? here2 : void 0) ?? L2.find((x2) => x2.all === w.all) ?? (gone(f) ? void 0 : here2 && (here2.own === w.own || !known3.has(here2.own)) ? here2 : L2.find((x2) => x2.own === w.own));
    if (x) out2.add(x.from);
  }
  return [...out2].sort((a, b) => a - b);
}
function around(text5, pos) {
  const b = blocks(text5).find((b2) => pos >= b2.from && pos <= b2.to);
  if (b) return { doc: read(text5.slice(b.from, b.to)), off: b.from, end: b.to, block: true };
  const off = Math.min(pos, text5.match(PROPS)?.[0].length ?? 0), body2 = text5.slice(off), line4 = text5.lastIndexOf("\n", pos - 1) + 1, nl = text5.indexOf("\n", line4), empty2 = !text5.slice(line4, nl < 0 ? void 0 : nl).trim();
  return { doc: read(body2, empty2 ? Math.max(0, line4 - off) : -1), off, end: text5.length, block: false };
}

// src/prose/events.ts
var import_state6 = require("@codemirror/state");

// src/prose/gather.ts
var M = `(?:${MONTHS.join("|")})[a-z]*\\.?`;
var DAY2 = `\\d{4}-\\d\\d-\\d\\d|\\d{1,2}(?:st|nd|rd|th)? ${M},? \\d{4}|${M} \\d{1,2}(?:st|nd|rd|th)?,? \\d{4}`;
var CLOCK2 = "\\d{1,2}:\\d\\d(?::\\d\\d(?:[.,]\\d+)?)?(?: ?[ap]\\.?m\\b\\.?)?";
var ZONE2 = "(?: ?(?:UTC|GMT|Z)\\b)?";
var TIME2 = new RegExp(`(?<![\\w:./-])(?:(?:(?:on|at) )?(${DAY2})(?:T|,? (?:\\(?(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?\\)?,? )?(?:at )?(?:(?:around|about|approximately|approx\\.?) |~ ?)?)(${CLOCK2})${ZONE2}|(?:at )?(${CLOCK2})${ZONE2},? (?:on )?(${DAY2})|(?:at )?(${CLOCK2})${ZONE2})(?!\\w|:\\w|-\\d)(?! ?[ap]\\.?m\\b)(?! ?(?:UTC|GMT|Z)\\b)(?! ?(?:[ECMP][SD]T|IST|CET|BST|[+-]\\d))`, "gi");
var ANYDAY = new RegExp(`(?<![\\w-])(?:${DAY2})(?![\\w-])`, "gi");
var PLACE = "(?:(?:(?!UTC|GMT)[A-Z][a-z]+(?: [A-Z][a-z]+)?|your|their|his|her|my|our) time\\b|(?:Europe|America|Asia|Africa|Australia|Pacific|Atlantic|Indian|US)/[A-Z])";
var ZONES = "(?:[ECMP][SD]?T|[ecmp][sd]t|CES?T|EES?T|WES?T|A[CEKW][SD]?T|NZ[SD]?T|H[SD]?T|IST|BST|MSK|JST|KST|SGT|HKT|GST|(?:Eastern|Central|Mountain|Pacific)(?! (?:[A-Z]{2}|[Oo]ffice|[Tt]eam|[Rr]egion|[Bb]ranch|[Ss]ite))|[Ll]ocal(?! (?:admin|account|user|group|service|system|polic|file|folder|disk|drive|host|machine|computer|device|server|network|log|sign|IT|script|process|copy|scan)))\\b";
var ELSEWHERE = new RegExp(`\\d:\\d\\d(?::\\d\\d(?:[.,]\\d+)?)?(?: ?[apAP]\\.?[mM]\\b\\.?)? ?(?:\\(?(?:UTC|GMT|Z)? ?[+-]\\d|\\(?${ZONES}|\\(?${PLACE}|(?!(?:GET|PUT|POST|HOST|REST|CERT|NOT)\\b)[A-Z]{2,4}T\\b)|\\((?:${ZONES}|(?:UTC|GMT) ?[+-]\\d[\\d:]*)\\)`);
var ALLIN = new RegExp(`(?:(?:(?<!\\b(?:several|many|multiple|few|two|three|four|five|\\d) )\\b[Tt]ime(?:s|stamps?)|\\b(?:[Ll]og|[Ee]vent) time)(?: (?:below|above|here|shown|given|listed|noted|logged|reported|recorded|written|in (?:the|this) \\w+))*(?:,? (?:are|is)(?: all)?(?: (?:shown|given|listed|noted|logged|reported|recorded|written))?(?: in)?| in| ?[:=])|\\b[Aa]ll time(?:s|stamps)|\\b[Tt]ime(?:s|stamps?)?(?= ?\\()|^[^\\w\\n]*(?:[Aa]ll )?[Tt]ime ?zone\\W+(?:is |in )?) ?\\W{0,3}(?:the |US )?(?:${ZONES}|(?:UTC|GMT) ?[+-](?!0{1,2}(?::?00)?\\b)\\d|[+-](?!00:?00)\\d\\d:?\\d\\d|${PLACE})`, "m");
var OTHERDAY = /\b(?:yesterday|today|tomorrow|(?:next|following|previous|last) (?:day|morning|evening|night|week)|days? (?:before|after|later|earlier)|later that week|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{1,2}\/\d{1,2}\/\d{2,4}|(?<![\w.\]/]\]?)(?!24\/7)(?:(?:0?[1-9]|1[0-2])\/(?:0?[1-9]|[12]\d|3[01])|(?:1[3-9]|2\d|3[01])\/(?:0?[1-9]|1[0-2]))(?![\w/%])(?! (?:of|engines?|vendors?|detections?|hits?|users?|hosts?|accounts?|attempts?|devices?|emails?|files?)\b)|\d{1,2}(?:st|nd|rd|th)? (?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may(?! (?:have|be|not|also)\b)|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?!\.?,? \d{4})|(?:jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|ember|tember|ober)?\.? \d{1,2}(?:st|nd|rd|th)?\b(?!,? \d{4}))/i;
var ASIDE = /\b(?:search(?:ed|es)?|window|quer(?:y|ied|ies)|time ?frame|time range|look ?back|between|covering|baseline|checked (?:from|the last)|last \d+ (?:days|hours)|as of|until|next steps?|timegenerated)\b|\| ?where\b|\|\s*\w+\s*=/i;
var plain3 = (t) => t.split(/(`[^`]*`)/).map((x, i) => i % 2 ? x : x.replace(/!?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/!?\[([^[\]]+)\]\((?:[^()]|\([^()]*\))*\)/g, "$1").replace(/%%.*?%%/g, "")).join("");
var bare3 = (t) => {
  const cut6 = parse(t).flatMap((r) => r.pairs).filter((p) => p.look === "s" || (p.look === "b" || p.look === "mark") && !/[^\s([{*_=~>|-]/.test(t[p.a - 1] ?? " ")).flatMap((p) => p.look === "s" ? [[p.a, p.b]] : [[p.a, p.from], [p.to, p.b]]).sort((a, b) => b[0] - a[0]);
  for (const [a, b] of cut6) t = t.slice(0, a) + t.slice(b);
  return t;
};
var shown4 = (t) => t.replace(/^[ \t]*%%(?! timeline)(?:(?!%%)[^])*%%(?! timeline)|<!--(?:(?!<!--)[^])*?-->/gm, (x) => x.replace(/[^\n]/g, " "));
function written(note) {
  const L2 = shown4(note.slice(note.match(PROPS)?.[0].length ?? 0)).split("\n"), code = fences(L2), out2 = [];
  let inside = false;
  L2.forEach((l, i) => {
    if (/^\s*%% timeline/.test(l)) inside = true;
    else if (inside && l.trim() && !/^\s*[-*+]\s|^\s+\S/.test(l)) inside = false;
    out2.push(inside || code.some(([a, b]) => i >= a && i <= b) || /^\s*\|/.test(l) ? "" : l);
  });
  return out2;
}
var sentences = (l) => l.split(/(?<=[^\s.][^\s.][.!?]["')\]]?)\s+(?=["'(`]?[\p{Lu}\d`])/u);
var iso2 = (day3, clock3) => parseTime(`${day3.replace(/(\d)(?:st|nd|rd|th)/, "$1")} ${clock3}`);
function eventsIn(note, known3 = []) {
  const out2 = known3.map(([at2, text5]) => ({ at: at2, sec: false, text: text5 })), W = written(note), away2 = ALLIN.test(note), tops = [], days = new Set(W.filter((l) => l.length <= 4e3).flatMap((l) => l.match(ANYDAY) ?? []).map((d) => iso2(d, "00:00"))), only = days.size === 1 ? W.join("\n").match(ANYDAY)[0] : "";
  let over2 = "", title = "", gone = false, last3 = "", peak = 0, spent = false;
  const pad = (l) => l.search(/\S/);
  for (const [i, raw2] of W.entries()) {
    const head2 = /^#{1,6}\s/.test(raw2), said2 = raw2.length > 4e3 ? "" : raw2.match(ANYDAY)?.[0] ?? (OTHERDAY.test(raw2) ? "?" : "");
    if (head2) {
      over2 = title = said2;
      tops.length = 0;
      if (said2) last3 = "";
    }
    if (!raw2.trim()) gone = true;
    if (!raw2.trim() || raw2.length > 4e3 || head2) continue;
    if (gone && !/^\s*[-*+]\s|^\s+\S/.test(raw2)) over2 = title;
    gone = false;
    while (tops.length && tops.at(-1)[0] >= pad(raw2)) tops.pop();
    const opens = /:[*_\s]*$/.test(raw2) || !/\w/.test(raw2.replace(ANYDAY, "").replace(OTHERDAY, "")), next = said2 && W.slice(i + 1).find((l) => l.trim());
    if (next && pad(next) > pad(raw2) && (opens || said2 === "?" && !/\d:\d\d/.test(raw2))) tops.push([pad(raw2), said2]);
    else if (opens && said2) over2 = said2;
    if (opens && said2) last3 = "";
    let day3 = tops.at(-1)?.[1] || over2 || only;
    if (day3 === "?") day3 = "";
    for (const s of sentences(plain3(bare3(raw2)).replace(/^\s*(?:[-*+>]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, ""))) {
      const m2 = [...s.matchAll(TIME2)][0], near2 = m2 && (m2[1] ?? m2[4]), any = s.match(ANYDAY)?.[0], own3 = near2 || (any && /^(?:on )?$/i.test(s.slice(0, s.indexOf(any))) ? any : "");
      if (own3) day3 = own3;
      else if (OTHERDAY.test(s) || any && m2) {
        day3 = "";
        continue;
      } else if (any) day3 = any;
      if (!m2 || !day3 || ASIDE.test(s)) continue;
      const utc = /\d(?: ?[ap]\.?m\.?)? ?(?:UTC|GMT|Z)\b/i.test(m2[0]) && !/\d:\d\d/.test(s.slice(0, m2.index));
      if (!utc && (away2 || ELSEWHERE.test(s))) continue;
      const clock3 = (m2[2] ?? m2[3] ?? m2[5]).replace(/[.,]\d+/, ""), when2 = iso2(day3, clock3);
      if (!when2) continue;
      const at2 = Date.parse(when2);
      if (own3 || any || last3 !== day3) spent = false;
      if (!own3 && !any && last3 === day3 && (spent || peak - at2 >= 12 * 36e5)) {
        spent = true;
        continue;
      }
      peak = last3 === day3 ? Math.max(peak, at2) : at2;
      last3 = day3;
      const secs2 = clock3.match(/^\d+:\d\d:(\d\d)/)?.[1];
      const lead = s.slice(0, m2.index).trim(), rest = s.slice(m2.index + m2[0].length).replace(/^ ?\((?:UTC|GMT)\)/i, "").replace(/^\s*(?![-–] ?\d{1,2}:\d\d)[,:;)\]-]*\s*/, ""), text5 = !lead || /^(?:at|on|around|about|by|then)$/i.test(lead) ? rest : /^[^,]{0,40}:$/.test(lead) ? `${lead} ${rest}` : s;
      if (/^[^:]{0,40}:\s*`?$/.test(lead) && rest.replace(/\([^)]*\)|[`.\s]/g, "").length < 12) continue;
      const t = text5.replace(/\s+/g, " ").trim().replace(/[.;,]$/, "");
      if (t.replace(/[^\p{L}]/gu, "").length < 6) continue;
      out2.push({ at: Date.parse(when2) + (secs2 ? +secs2 * 1e3 : 0), sec: !!secs2, text: cut3(t[0].toUpperCase() + t.slice(1)) });
    }
  }
  const words5 = (t) => (t.replace(TIME2, " ").replace(ANYDAY, " ").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !/^(?:the|an?|was|were|is|are|has|been|at|on)$/.test(w)), done2 = [];
  out2.sort((a, b) => a.at - b.at);
  const marks3 = (t) => [...new Set(t.replace(TIME2, " ").replace(ANYDAY, " ").toLowerCase().match(/[\w.[\]@-]*\d[\w.[\]@-]*|\b(?:fail|succe|block|allow|den(?:y|ie)|(?:not|never|no)\b)/g) ?? [])].sort().join(" ");
  for (const f of out2) {
    const W2 = words5(f.text), twin = done2.find((g) => Math.abs(g.at - f.at) < 6e4 && !(g.sec && f.sec && g.at !== f.at) && marks3(g.text) === marks3(f.text) && (() => {
      const V = words5(g.text), [a, b] = W2.length < V.length ? [W2, V] : [V, W2];
      let i = 0;
      for (const w of b) if (w === a[i]) i++;
      return i === a.length;
    })());
    if (!twin) done2.push(f);
    else if (f.text.length > twin.text.length) Object.assign(twin, f);
  }
  return done2.slice(0, 200);
}
function cut3(t) {
  if (t.length <= 240) return t;
  const at2 = Math.max(t.lastIndexOf(", ", 230), t.lastIndexOf(". ", 230), t.lastIndexOf("; ", 230));
  return `${t.slice(0, at2 > 90 ? at2 : t.lastIndexOf(" ", 230))}...`;
}
var two = (n) => String(n).padStart(2, "0");
function bullets(L2) {
  let was = "";
  return L2.map(({ at: at2, sec, text: text5 }) => {
    const x = new Date(at2), day3 = x.toISOString().slice(0, 10), s = `${day3 === was ? "" : `${day3} `}${two(x.getUTCHours())}:${two(x.getUTCMinutes())}${sec ? `:${two(x.getUTCSeconds())}` : ""} UTC ${text5}`;
    was = day3;
    return s;
  });
}
var EXE = "[\\w.$~-]+\\.(?:exe|com|scr|ps1|bat|cmd|vbs|js|hta|msi|sh|py)";
var NAME2 = `(?<![\\w\\\\/.$~:(-])["'\`(]{0,2}((?:[A-Za-z]:\\\\(?:[^"'\`<>|:]*?\\\\)??|[^\\s"'\`<>|(][^\\s"'\`<>|]*[\\\\/]|[\\\\/])?${EXE})["'\`)]{0,2}`;
var STARTS2 = "(?:then )?(?:started|starts|launched|launches|spawned|spawns|ran|runs|executed|executes|called|calls|(?:created|creates|opened|opens)(?= (?:the |a |an |another |child )*process ))";
var BY = "(?:which |that )?(?:was |is |were )?(?:started|launched|spawned|run|opened|executed|created) (?:by|from) (?:the |a |an |parent process |parent )*";
var LINK4 = new RegExp(`${NAME2}(?: \\([^)]{0,60}\\))?(?:,? ${BY}${NAME2})?,? (?:which |that |and )?(?:in turn )?${STARTS2} (?:the |a |an |another |child process |process |command )*${NAME2}`, "gi");
var BACK = new RegExp(`${NAME2}(?: \\([^)]{0,60}\\))?,? ${BY}${NAME2}`, "gi");
var AND = new RegExp(`^,? and ${NAME2}(?=[.,;)]|\\s*$)`, "i");
var ROW = /^\|\s*`?([A-Za-z][A-Za-z ]{2,34})`?\s*\|\s*(\S.*?)\s*\|$/;
var MAYBE = /\b(?:no|not|never|neither|without|if|whether|unlikely|likely|unclear|suspect(?:s|ed)?|assum(?:e|es|ed)|could|might|would|normally|usually|possibly|probably|maybe|perhaps|may(?! \d))\b|n't\b/i;
var HOST = "(?=[\\w-]*\\d)[A-Z][A-Z0-9-]{3,}\\b";
var ONHOST = new RegExp(`\\b[Oo]n (?:the )?(?:host |computer |server |laptop |device |machine )?(${HOST})`, "g");
var HOSTFIELD = /^(?:computer ?name|device ?name|computer|host ?name)$/i;
var RUNS = new RegExp(`${EXE.slice(EXE.indexOf("\\."))}`, "i");
var ARROW = /\s*(?:→|⟶|➜|-{1,2}>|=>)\s*/;
var keyOf4 = (t) => {
  const n = program(t, false);
  return (n ? t.slice(...n) : t).toLowerCase();
};
var FIELD = [["self", true, /^(?:process ?)?command ?line$|^processcommandline$/i], ["self", false, /^(?:image ?file ?name|file ?name|image|process ?name|newprocessname|filepath|process)$/i], ["up", true, /^parent ?(?:process ?)?command ?line$|^initiatingprocesscommandline$/i], ["up", false, /^parent ?(?:base ?file ?name|image|process(?: ?name)?|image ?file ?name)$|^initiatingprocessfilename$/i], ["top", true, /^grand ?parent ?(?:process ?)?command ?line$/i], ["top", false, /^grand ?parent ?(?:base ?file ?name|image|image ?file ?name|process(?: ?name)?)$|^initiatingprocessparentfilename$/i]];
var FIELDLINE = /^["']?([A-Za-z][\w ./()-]{1,40})["']?\s*(?::|=|\t|\s{2,})\s*(\S.*?),?$/;
var unquoted = (t) => t.trim().replace(/^(["'`])((?:(?!\1).)*)\1$/, "$2").trim();
var PID = /^(?:(?:new|target)? ?process ?id|pid)$/;
var PPID = /^(?:parent ?(?:process ?)?(?:id|pid)|ppid|initiatingprocessid)$/;
var field2 = (l) => l.match(FIELDLINE)?.[1].trim().toLowerCase() ?? "";
var parts3 = (t) => {
  const n = program(t, false);
  return n ? [t.slice(0, n[0]).replace(/["'`]/g, "").toLowerCase(), t.slice(n[1]).replace(/^["'`)\s]+/, "").trim()] : ["", ""];
};
var differ = ([f, x], [g, y]) => !!x && !!y && x !== y || !!f && !!g && f !== g;
function treeIn(note, all = false) {
  const body2 = note.slice(note.match(PROPS)?.[0].length ?? 0), many2 = new Set([...body2.matchAll(ONHOST), ...body2.matchAll(/^[^\w\n]*(?:computer ?name|device ?name|computer|host ?name)[^\w\n]+([\w.-]+)/gim)].map((m2) => m2[1].toLowerCase())).size > 1;
  const cmd = /* @__PURE__ */ new Map(), up2 = /* @__PURE__ */ new Map(), order2 = [], last3 = /* @__PURE__ */ new Map(), notes = /* @__PURE__ */ new Map(), nameOf2 = (k) => k.slice(0, k.lastIndexOf(" "));
  let lost = false, host = "", grew = null;
  const key8 = (v) => `${host}|${keyOf4(v)}`, read3 = /* @__PURE__ */ new Map(), of = (k) => {
    const t = cmd.get(k);
    let p = read3.get(t);
    if (!p) read3.set(t, p = parts3(t));
    return p;
  };
  const add2 = (v) => {
    const n = key8(v), k = `${n} ${order2.length}`;
    order2.push(k);
    cmd.set(k, v);
    use(n, k);
    return k;
  }, use = (n, k) => {
    last3.set(n, [...(last3.get(n) ?? []).filter((o) => o !== k), k]);
  };
  const see = (v) => {
    const n = key8(v), p = parts3(v), [f, x] = p, all2 = last3.get(n) ?? [], L3 = all2.filter((o) => !differ(of(o), p)), k = L3.findLast((o) => {
      const [g, y] = of(o);
      return x ? x === y : !!f && f === g && !y;
    }) ?? L3.find((o) => o === all2.at(-1)) ?? L3.findLast((o) => !!f && of(o)[0] === f);
    grew = null;
    if (!k) return add2(v);
    grow(k, v);
    use(n, k);
    return k;
  }, grow = (k, v) => {
    const was = cmd.get(k);
    if (v.length > was.length && (parts3(v)[1] || !of(k)[1])) {
      grew = [k, was];
      cmd.set(k, v);
    }
  };
  const link = (a, b, on = "") => {
    const p = on || see(unquoted(a)), v = unquoted(b);
    let c = see(v);
    if (c === p && (grew || v !== cmd.get(p))) {
      if (grew) cmd.set(...grew);
      up2.set(c = add2(v), p);
      return c;
    }
    for (let x = p; x; x = up2.get(x)) if (x === c) {
      if (grew) {
        cmd.set(...grew);
        up2.set(c = add2(v), p);
      } else lost = true;
      return c;
    }
    if (up2.has(c) && up2.get(c) !== p) {
      if (grew) cmd.set(...grew);
      const n = nameOf2(c), old = order2.find((o) => up2.get(o) === p && nameOf2(o) === n && !differ(of(o), parts3(v)));
      if (old) grow(old, v);
      c = old ?? add2(v);
      use(n, c);
    }
    up2.set(c, p);
    return c;
  };
  let box2 = /* @__PURE__ */ new Map(), more4 = [];
  const pid = /* @__PURE__ */ new Map(), is = (k, r) => {
    const id = more4.find((l) => r.test(field2(l)))?.match(FIELDLINE)[2];
    if (!k || !id) return;
    if ((pid.get(k) ?? id) !== id) lost = true;
    pid.set(k, id);
  };
  const flush = () => {
    host = many2 ? box2.get("=host")?.toLowerCase() ?? "" : "";
    const act2 = box2.get("=act") ?? "";
    const v = (w) => box2.get(`${w}1`) ?? box2.get(`${w}0`) ?? "", [self, par, top2] = [act2 && !/process[ _]?(?:creat|start|rollup)/i.test(act2) ? "" : v("self"), v("up"), v("top")], under2 = (k, l) => {
      notes.set(k, (notes.get(k) ?? /* @__PURE__ */ new Set()).add(l));
    };
    if (self && par) {
      const k = link(par, self, top2 && link(top2, par));
      is(k, PID);
      is(up2.get(k), PPID);
      for (const l of more4) {
        const f = field2(l);
        if ([...notes.get(k) ?? []].some((o) => o !== l && field2(o) === f)) lost = true;
        under2(k, l);
      }
      for (const [w, l, q] of [["self", "Image", k], ["up", "Image", up2.get(k)]]) {
        const path = box2.get(`${w}0`);
        if (path && /[\\/]/.test(path) && q && !cmd.get(q).toLowerCase().includes(path.toLowerCase())) under2(q, `${l}: ${path}`);
      }
    } else if (top2 && par) {
      link(top2, par);
      if (more4.length) lost = true;
    } else if (box2.size || more4.length) lost = true;
    box2 = /* @__PURE__ */ new Map();
    more4 = [];
    host = "";
  };
  for (const raw2 of [...(all ? body2 : shown4(body2)).split("\n"), ""]) {
    if (raw2.length > 5e3) {
      lost = true;
      continue;
    }
    const item = (t) => t.replace(/^\s*(?:[-*+>]|\d+[.)])\s+/, "").trim(), pair = (t) => t.match(FIELDLINE) ?? t.match(ROW);
    const own3 = all ? item(raw2) : item(raw2).replace(/^(\*\*|==)([^*=:]{1,42})(:?)\1/, "$2$3"), known3 = pair(own3)?.[1].trim() ?? "", l = all ? own3 : FIELD.some(([, , r]) => r.test(known3)) ? own3.replace(/^([^:=]{1,42}[:=]\s*)(\*\*|==)(.+)\2$/, "$1$3") : item(plain3(bare3(raw2))), f = pair(l), F = f && FIELD.find(([, , r]) => r.test(f[1].trim()));
    const what = f && (/^(?:action ?type|event_simplename)$/i.test(f[1].trim()) ? "=act" : HOSTFIELD.test(f[1].trim()) ? "=host" : "");
    if (what) {
      if (box2.has(what)) flush();
      box2.set(what, unquoted(f[2]));
      if (!all) continue;
    }
    if (F) {
      const k = `${F[0]}${F[1] ? 1 : 0}`;
      if (box2.has(k)) flush();
      box2.set(k, unquoted(!all && l.startsWith("|") ? f[2].replaceAll("\\|", "|") : f[2]));
      continue;
    }
    if (!l) {
      flush();
      continue;
    }
    if (all) {
      const k = f && `=${f[1].trim().toLowerCase()}`;
      if (!k) return "";
      if (box2.has(k)) flush();
      box2.set(k, "");
      more4.push(l);
      continue;
    }
    const P = l.split(ARROW).map((p) => unquoted(p.replace(/(?<=[^\s.\\/])\.$/, "")));
    if (P.length > 1 && P.every((p) => p.length < 400 && new RegExp(`^${NAME2}`, "i").test(p))) {
      P.slice(1).forEach((p, i) => link(P[i], p));
      continue;
    }
    if (!RUNS.test(l)) continue;
    const no = (m2) => MAYBE.test(sentences(l.slice(0, m2.index)).at(-1)) || /\?["')\]]?$/.test(sentences(l.slice(m2.index))[0].trim());
    const where = (m2) => {
      host = many2 ? ([...l.slice(0, m2.index).matchAll(ONHOST)].at(-1) ?? [...sentences(l.slice(m2.index))[0].matchAll(ONHOST)][0])?.[1].toLowerCase() ?? "" : "";
    };
    BACK.lastIndex = 0;
    for (let m2; m2 = BACK.exec(l); BACK.lastIndex = m2.index + m2[0].lastIndexOf(m2[2])) if (!no(m2)) {
      where(m2);
      link(m2[2], m2[1]);
    }
    LINK4.lastIndex = 0;
    for (let m2, from = "", child2 = "", end = -1; m2 = LINK4.exec(l); LINK4.lastIndex = end) {
      const by2 = m2[1] === child2 && m2.index <= end && /^["'`)]{0,2},? and (?!in turn)/i.test(m2[0].slice(m2[0].indexOf(m2[1]) + m2[1].length)) ? from : m2[1];
      if (!no(m2)) {
        where(m2);
        link(by2, m2[3]);
        const more5 = l.slice(m2.index + m2[0].length).match(AND);
        if (more5) link(by2, more5[1]);
      }
      from = by2;
      child2 = m2[3];
      end = m2.index + m2[0].lastIndexOf(m2[3]);
    }
    host = "";
  }
  flush();
  if (!up2.size || all && (lost || order2.length > 1e3)) return "";
  const L2 = [], kids = /* @__PURE__ */ new Map();
  for (const c of order2) if (up2.has(c)) kids.set(up2.get(c), [...kids.get(up2.get(c)) ?? [], c]);
  const go = (k, d) => {
    if (!all && L2.length >= 40) return;
    const t = cmd.get(k), pad = "    ".repeat(d);
    L2.push(`${pad}- ${t.includes("`") ? t : `\`${t}\``}`);
    if (all) for (const n of notes.get(k) ?? []) L2.push(`${pad}  ${n}`);
    for (const c of kids.get(k) ?? []) go(c, d + 1);
  };
  for (const k of order2) if (!up2.has(k) && kids.has(k)) go(k, 0);
  const out2 = L2.join("\n");
  if (!all) return out2;
  const low2 = out2.toLowerCase();
  return note.split("\n").every((r) => {
    const l = r.replace(/^\s*(?:[-*+>]|\d+[.)])\s+/, ""), v = l.trim().match(FIELDLINE)?.[2] ?? l.trim().match(/^\|[^|]*\|\s*(\S.*?)\s*\|$/)?.[1];
    return !v || low2.includes(unquoted(v).toLowerCase());
  }) ? out2 : "";
}

// src/prose/events.ts
var make2 = (d, changes, head2, side2 = 1) => {
  const c = import_state6.ChangeSet.of(changes, d.text.length);
  return { changes: c, head: c.mapPos(head2, side2) };
};
var rowAt = (d, pos) => {
  let i = 0;
  while (d.rows[i + 1] && d.rows[i + 1].from <= pos) i++;
  return i;
};
function block2(d, pos) {
  let i = rowAt(d, pos);
  if (!d.rows[i].tl) return null;
  while (!d.rows[i].tl.head) i--;
  const head2 = d.rows[i].tl;
  let e = i + 1;
  while (d.rows[e]?.tl && !d.rows[e].tl.head) e++;
  return { rows: d.rows.slice(i + 1, e), head: head2 };
}
function itemAt(d, pos) {
  const b = block2(d, pos);
  if (!b) return null;
  const L2 = b.rows.filter((r) => r.from <= pos && r.kind === "li" && (b.head.style === "chain" || r.tl.top));
  return L2[L2.length - 1] ?? null;
}
function tick(d, pos) {
  const r = itemAt(d, pos);
  if (!r?.tl.n) return null;
  const t = d.text.slice(r.from, r.at), at2 = r.from + t.match(/^\s*[-*+]\s+/)[0].length;
  return make2(d, [{ from: at2, to: r.at, insert: r.tl.done ? "" : "[x] " }], Math.max(pos, r.at));
}
function suspect(d, pos) {
  const r = itemAt(d, pos);
  if (!r || r.tl.style === "steps" || r.at === r.to) return null;
  const { label, isAt, time } = r.tl;
  let from = label || isAt ? r.tl.text : time ? afterTime(d, r) : r.at;
  from += d.text.slice(from, r.to).match(/^\s*/)[0].length;
  if (from >= r.to) return null;
  if (r.tl.marked) {
    const L2 = r.pairs.filter((p) => p.look === "mark");
    return make2(d, L2.flatMap((p) => [{ from: p.a, to: p.from }, { from: p.to, to: p.b }]).sort((a, b) => a.from - b.from), pos);
  }
  const c = r.tl.code, w = d.text.slice(from, r.to);
  if (c && !r.pairs.length && !w.includes("`") && /==(?!\s*$)/.test(w)) return make2(d, [{ from: c[0], insert: "==`" }, { from: c[1], insert: "`==" }], pos, -1);
  const e = has(d, from, r.to, "mark") ? null : toggle(d, from, r.to, "mark", () => 1, Math.max(from, pos));
  return e && { changes: e.changes, head: pos < from ? pos : e.head };
}
function afterTime(d, r) {
  let at2 = r.tl.time[1];
  for (let x; x = r.pairs.find((p) => p.to === at2); ) at2 = x.b;
  return at2 + d.text.slice(at2, r.to).match(/^[,:]?\s*(?:[-–] )?/)[0].length;
}
function setKind(d, pos, kind3) {
  const r = itemAt(d, pos);
  if (!r || r.tl.style === "steps") return null;
  const t = r.tl, tree = t.style === "chain", { time } = t, label = tree ? t.isAt : t.kind && !t.auto ? t.label : void 0, name2 = (tree ? NODES : NAMES2).find((n) => n[0] === kind3)?.[1] ?? "", word3 = name2 && `${name2}: `;
  if (kind3 && !name2) return null;
  if (label) {
    if (kind3) return make2(d, [{ from: label[0], to: label[0] + d.text.slice(...label).match(/^[^*=:]*/)[0].length, insert: name2 }], Math.max(pos, label[1]));
    let [a, end] = label;
    for (let x; x = r.pairs.find((p) => p.a < a && p.b > a && !d.text.slice(p.from, a).trim() && (p.b <= end || !d.text.slice(end, p.to).trim())); ) {
      a = x.a;
      end = Math.max(end, x.b);
    }
    if (r.pairs.some((p) => p.to === end)) a -= d.text.slice(r.at, a).match(/\s*$/)[0].length;
    else end += d.text.slice(end, r.to).match(/^\s*/)[0].length;
    return make2(d, [{ from: a, to: end }], Math.max(pos, end));
  }
  if (!word3) return null;
  const at2 = time ? afterTime(d, r) : r.at;
  const gap = at2 > r.at && !/\s/.test(d.text[at2 - 1]) ? " " : "";
  return make2(d, [{ from: at2, insert: gap + word3 }], Math.max(pos, at2));
}
function nights(tops) {
  const out2 = /* @__PURE__ */ new Set();
  let was = -1, on = false;
  for (const r of tops) {
    const w = r.tl.when;
    if (r.tl.day || w?.own) on = false;
    else if (!w && r.tl.time) {
      on = false;
      was = -1;
    }
    if (w) {
      const c = (w.at % 1440 + 1440) % 1440;
      if (!w.own && was >= 1080 && c < 360) on = true;
      was = c;
    }
    if (on) out2.add(r);
  }
  return out2;
}
function arrange(d, pos, order2) {
  const b = block2(d, pos), tops = b.rows.filter((r) => r.tl.top), end = past(d.text, b.rows[b.rows.length - 1]), now3 = order2(tops);
  if (!now3) return null;
  const own3 = itemAt(d, pos), out2 = [], late = nights(tops);
  let day3 = "", head2 = 0, len = 0;
  for (const r of now3) {
    const x = d.text.slice(r.from, tops[tops.indexOf(r) + 1]?.from ?? end).replace(/(?:\n[ \t]*)+$/, ""), was = r.at === r.to && !x.includes("\n") ? d.text.slice(r.from, r.to) : x, w = r.tl.when, at2 = r.tl.day ?? r.tl.time, date4 = at2 && d.text.slice(...at2);
    let t = was;
    if (w?.own && /^\d\d-\d\d/.test(date4 || "") && /^\d{4}-/.test(w.day) && day3.slice(0, 4) !== w.day.slice(0, 4)) {
      const p = at2[0] - r.from;
      t = `${t.slice(0, p)}${w.day.slice(0, 5)}${t.slice(p)}`;
    }
    if (w) {
      if (!w.own && w.day && w.day !== day3 && !late.has(r)) {
        const p = r.tl.time[0] - r.from;
        t = `${t.slice(0, p)}${w.day} ${t.slice(p)}`;
      }
      if (late.has(r)) day3 = "";
      else if (w.day) ({ day: day3 } = w);
    } else if (date4 && !/^\d{1,2}:/.test(date4)) day3 = date4.replace(/[\sT,:]+$/, "");
    if (r === own3) head2 = len + t.length - (was.length - Math.min(was.length, Math.max(0, pos - r.from)));
    out2.push(t);
    len += t.length + 1;
  }
  return { changes: import_state6.ChangeSet.of([{ from: tops[0].from, to: end, insert: out2.join("\n") }], d.text.length), head: tops[0].from + head2 };
}
function sort(d, pos) {
  if (!block2(d, pos)?.head.head.mixed) return null;
  return arrange(d, pos, (tops) => {
    if (nights(tops).size || new Set(tops.flatMap((r) => r.tl.when?.key ?? [])).size > 1) return null;
    let at2 = -Infinity;
    return tops.map((r, i) => {
      at2 = r.tl.when?.at ?? at2;
      return { r, at: at2, i };
    }).sort((x, y) => x.at === y.at ? x.i - y.i : x.at - y.at).map((x) => x.r);
  });
}
function family(d, r) {
  const b = block2(d, r.at).rows, k = b.indexOf(r);
  let e = k + 1;
  while (b[e] && (b[e].kind !== "li" || b[e].depth > r.depth)) e++;
  while (b[e - 1].kind === "gap") e--;
  return b.slice(k, e);
}
function move2(d, pos, dir) {
  const r = itemAt(d, pos);
  if (!r || r.tl.fact) return null;
  const b = block2(d, pos).rows, L2 = b.filter((x2) => x2.kind === "li" && x2.depth === r.depth), next = L2[L2.indexOf(r) + dir];
  if (!next || next.tl.fact) return null;
  if (r.tl.style === "events") return arrange(d, pos, (tops) => {
    const now3 = [...tops], i = now3.indexOf(r);
    [now3[i], now3[i + dir]] = [now3[i + dir], now3[i]];
    return now3;
  });
  const [x, y] = dir > 0 ? [r, next] : [next, r];
  if (b.slice(b.indexOf(x), b.indexOf(y)).some((q) => q.kind === "li" && q.depth < r.depth)) return null;
  const X = family(d, x), Y = family(d, y), end = past(d.text, Y[Y.length - 1]), xe = past(d.text, X[X.length - 1]), xs = d.text.slice(x.from, xe), mid = d.text.slice(xe, y.from), ys = d.text.slice(y.from, end);
  return { changes: import_state6.ChangeSet.of([{ from: x.from, to: end, insert: ys + mid + xs }], d.text.length), head: r === x ? pos + ys.length + mid.length : pos - xs.length - mid.length };
}
function siblings(d, pos) {
  const r = itemAt(d, pos);
  if (!r || r.tl.fact) return [];
  const b = block2(d, pos).rows, k = b.indexOf(r);
  let a = k, z = k;
  const higher = (x) => x.kind === "li" && x.depth < r.depth;
  while (a > 0 && !higher(b[a - 1])) a--;
  while (b[z + 1] && !higher(b[z + 1])) z++;
  return b.slice(a, z + 1).filter((x) => x.kind === "li" && x.depth === r.depth && !x.tl.fact);
}
function movable(d) {
  const out2 = /* @__PURE__ */ new Set();
  let open2 = [];
  const shut2 = (g) => {
    if (g.length > 1) for (const x of g) out2.add(x);
  }, end = () => {
    open2.forEach(shut2);
    open2 = [];
  };
  for (const r of d.rows) {
    if (!r.tl || r.tl.head) {
      end();
      continue;
    }
    if (r.kind !== "li") continue;
    while (open2.length && open2[open2.length - 1][0].depth > r.depth) shut2(open2.pop());
    if (r.tl.fact) continue;
    const g = open2[open2.length - 1];
    if (g && g[0].depth === r.depth) g.push(r);
    else open2.push([r]);
  }
  end();
  return out2;
}
var endOf = (d, r) => {
  const F = family(d, r);
  return past(d.text, F[F.length - 1]);
};
function moveTo(d, pos, to) {
  const r = itemAt(d, pos), L2 = siblings(d, pos), i = r ? L2.indexOf(r) : -1;
  if (i < 0 || to === i || !L2[to]) return null;
  if (r.tl.style === "events") return arrange(d, pos, (tops) => {
    const now4 = tops.filter((x) => x !== r);
    now4.splice(now4.indexOf(L2[to]) + (to > i ? 1 : 0), 0, r);
    return now4;
  });
  let now3 = d, at2 = pos, all = null;
  for (let k = i; k !== to; k += Math.sign(to - i)) {
    const e = move2(now3, at2, to > i ? 1 : -1);
    if (!e) return null;
    all = all ? all.compose(e.changes) : e.changes;
    now3 = after2(now3, e);
    at2 = e.head;
  }
  return { changes: all, head: at2 };
}
var CLOCKS = /\d{1,2}:\d\d(?::\d\d(?:\.\d+)?)?(?: ?[ap]\.?m\b\.?)?/i;
var DAY3 = 1440;
function written2(d, pos) {
  const r = itemAt(d, pos);
  if (!r || r.tl.style !== "events" || r.tl.fact) return null;
  const t = r.tl, s = t.time ? d.text.slice(...t.time) : "", m2 = s.match(CLOCKS), c = m2 ? clockOf(s.slice(m2.index)) : null;
  const own3 = t.day ? [t.day[0], t.day[0] + d.text.slice(...t.day).replace(/(?:T|,?\s*)$/, "").length] : t.time && !m2 ? [t.time[0], t.time[0] + s.replace(/[,:;\s]+$/, "").length] : null;
  const day3 = t.when?.day || (own3 ? d.text.slice(...own3) : "");
  return { r, day: day3 ? dayOf(day3) : null, clock: c ? Math.floor(c.at) : null, zone: c?.zone || "UTC", at: m2 ? [t.time[0] + m2.index, t.time[0] + m2.index + m2[0].length] : null, date: own3 };
}
function timeAt(d, pos, now3 = Date.now()) {
  const w = written2(d, pos);
  if (!w) return null;
  if (w.clock === null && w.day === null) return { at: null, zone: w.zone };
  return { at: ((w.day ?? Math.floor(now3 / 6e4 / DAY3) * DAY3) + (w.clock ?? 0)) * 6e4, zone: w.zone };
}
function setTime(d, pos, at2) {
  const w = written2(d, pos);
  if (!w) return null;
  const day3 = date(iso(at2)), clock3 = stamp(iso(at2)).slice(day3.length + 1), minute = Math.floor(at2 / 6e4), picked = minute - minute % DAY3, L2 = [];
  const moved2 = w.day !== picked && !(w.day === null && w.date);
  if (!moved2 && w.clock === minute % DAY3 && w.r.tl.time) return null;
  if (!w.r.tl.time) L2.push({ from: w.r.at, insert: `${day3} ${clock3} UTC, ` });
  else if (!w.at) {
    if (w.date) L2.push({ from: w.date[0], to: w.date[1], insert: `${w.day === null ? d.text.slice(...w.date) : day3} ${clock3}` });
  } else {
    const [a, b] = w.at, z = d.text[b] === "Z", front = !w.date && moved2 ? `${day3} ` : "";
    if (w.date && w.day !== null) {
      L2.push({ from: w.date[0], to: w.date[1], insert: day3 });
      if (d.text[w.date[1]] === "T") L2.push({ from: w.date[1], to: w.date[1] + 1, insert: " " });
    }
    L2.push({ from: a, to: b + (z ? 1 : 0), insert: `${front}${clock3}${z ? " UTC" : ""}` });
  }
  const old = w.r.tl.when?.day;
  if (old && moved2) {
    const tops = block2(d, pos).rows.filter((x) => x.tl.top && !x.tl.fact), next = tops.slice(tops.indexOf(w.r) + 1).find((x) => x.tl.time);
    if (next?.tl.when && !next.tl.when.own && !next.tl.day && next.tl.when.day === old) L2.push({ from: next.tl.time[0], insert: `${old} ` });
  }
  if (!L2.length) return null;
  const changes = import_state6.ChangeSet.of(L2, d.text.length);
  return { changes, head: changes.mapPos(w.r.to, 1) };
}
function child(d, pos, first = false) {
  const r = itemAt(d, pos);
  if (!r || r.tl.fact) return null;
  const F = family(d, r), kid = F.find((x2) => x2.kind === "li" && x2 !== r), own3 = d.text.slice(r.from, r.at).match(/^(\s*)([-*+]|\d+[.)])/), sign2 = kid ? d.text.slice(kid.from, kid.at).match(/^\s*(?:[-*+]|\d+[.)])/)?.[0] ?? `${own3[1]}    -` : `${own3[1]}    ${own3[2]}`, at2 = first ? r.to : past(d.text, F[F.length - 1]), x = `
${sign2} `;
  return { changes: import_state6.ChangeSet.of([{ from: at2, insert: x }], d.text.length), head: at2 + x.length };
}
function enterItem(d, pos, folded2) {
  const r = itemAt(d, pos);
  if (!r || pos !== r.to || r.at === r.to || !r.tl.under || r.tl.fact) return null;
  if (!folded2) {
    const F2 = family(d, r);
    return F2[1].kind === "li" ? child(d, pos, true) : null;
  }
  const F = family(d, r), x = `
${d.text.slice(r.from, r.at).match(/^\s*(?:[-*+]|\d+[.)])/)[0]} `, at2 = past(d.text, F[F.length - 1]);
  return { changes: import_state6.ChangeSet.of([{ from: at2, insert: x }], d.text.length), head: at2 + x.length };
}
var FIELDS = /^\W*(?:grand ?)?parent ?(?:process|image|base ?file|command)|^\W*initiatingprocess/im;
var starts = (p) => {
  const t = p.replace(/^\s*[-*+]\s+/, "").trim();
  return /^"[^"]+"(?=\s|$)|^[a-z]:\\|^[^\s"()]+\.(?:exe|com|app|dll|ps1|sh|bat|cmd|vbs|js|hta|scr|py|msi)(?=[\s,;]|$)/i.test(t) || !!named(t);
};
var links = (l) => {
  const P = l.split(/\s*(?:→|⟶|➜|-{1,2}>|=>)\s*/);
  return P.some((p) => (p.match(/"/g)?.length ?? 0) % 2) || (P.some((p) => /\s[-/]\w/.test(p)) || /[^\s-](?:-{1,2}>|=>)|(?:->|=>)\S/.test(l)) && !P.every(starts) ? [l] : P;
};
function pasted(style, t) {
  if (style === "chain") {
    const tree = FIELDS.test(t) && treeIn(t, true);
    if (tree) return tree;
    const L2 = t.trim().split("\n");
    return L2.map((l) => {
      const strong = links(l), weak = l.split(/\s+>\s+/), P = strong.length > 1 ? strong : weak.length > 1 && weak.every((p) => /^"?\S+\.(?:exe|com|app)\b/i.test(p)) ? weak : null;
      return !P || P.some((p) => !p.trim()) ? l : P.map((p, i) => `${"    ".repeat(i)}- ${p.replace(/^\s*[-*+]\s+/, "").trim()}`).join("\n");
    }).join("\n");
  }
  if (style !== "events") return t;
  let day3 = "";
  return t.split("\n").map((l) => {
    const m2 = l.match(/^(\s*(?:[-*+]\s+)?)["[]?(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d(?::\d\d)?)(?:[.,]\d+)?(?!\s?(?:[apAP]\.?[mM]\b|\(?(?:UTC|GMT|Z)?\s?[+-](?!00:?00)\d|\(?(?:[ECMP][SD]T|CES?T|EES?T|WES?T|IST|BST|AE[SD]T|JST|SGT)\b))(\s?(?:Z|UTC|GMT|\+00:?00))?(?![\w:+]|\s?-\d\d:?\d\d(?![\d:]))["\]]?[\s,;|]*(?:[-–] )?(?=[^\s.,;"'\])])/);
    if (!m2) {
      if (/\d:\d\d|\d{4}-\d\d-\d\d/.test(l)) day3 = "";
      return l;
    }
    const same3 = m2[2] === day3;
    day3 = m2[2];
    return `${m2[1]}${same3 ? "" : `${m2[2]} `}${m2[3]}${m2[4] ? " UTC" : ""}, ${l.slice(m2[0].length)}`;
  }).join("\n");
}
var two2 = (n) => String(n).padStart(2, "0");
var day2 = (t) => new Date(t).toISOString().slice(0, 10);
var clock2 = (t) => {
  const x = new Date(t);
  return `${two2(x.getUTCHours())}:${two2(x.getUTCMinutes())} UTC`;
};
function add(d, pos, now3) {
  const b = block2(d, pos);
  if (!b) return null;
  const tops = b.rows.filter((r) => r.tl.top && !r.tl.fact), last3 = tops[tops.length - 1], k = b.rows.indexOf(last3);
  let e = k;
  while (b.rows[e + 1] && !b.rows[e + 1].tl.top) e++;
  while (b.rows[e].kind === "gap") e--;
  const known3 = tops.map((r) => r.tl.when?.day).filter(Boolean).pop(), sure = !nights(tops).has(last3), when2 = now3 == null ? "" : `${known3 === day2(now3) && sure ? "" : `${day2(now3)} `}${clock2(now3)}, `, pad = d.text.slice(last3.from, last3.at).match(/^\s*[-*+]/)[0];
  if (last3.at === last3.to && last3 === b.rows[e]) return make2(d, [{ from: last3.to, insert: when2 }], last3.to);
  const x = `
${pad} ${when2}`;
  return { changes: import_state6.ChangeSet.of([{ from: past(d.text, b.rows[e]), insert: x }], d.text.length), head: past(d.text, b.rows[e]) + x.length };
}
function filled(d, pos, list4) {
  const b = block2(d, pos);
  if (!b?.head.head.empty || !list4.length) return null;
  const last3 = b.rows[b.rows.length - 1], [, pad, sign2] = d.text.slice(b.rows[0].from, b.rows[0].at).match(/^(\s*)([-*+])/), x = list4.map((l) => pad + (/^\s*- /.test(l) ? l.replace("-", sign2) : `${sign2} ${l}`)).join("\n");
  return { changes: import_state6.ChangeSet.of([{ from: b.rows[0].from, to: past(d.text, last3), insert: x }], d.text.length), head: b.rows[0].from + x.length };
}
function started(d, pos, style, list4) {
  const at2 = d.rows[rowAt(d, pos)], e = at2.tl || at2.kind === "li" ? null : timeline(d, pos, style);
  if (!e) return null;
  const f = filled(after2(d, e), e.head, list4);
  return f && { changes: e.changes.compose(f.changes), head: f.head };
}
function writeKinds(d, pos) {
  const L2 = block2(d, pos)?.rows.filter((r) => r.tl.auto) ?? [];
  return L2.length ? make2(d, L2.map((r) => {
    const at2 = r.tl.time ? afterTime(d, r) : r.at;
    return { from: at2, insert: `${at2 > r.at && !/\s/.test(d.text[at2 - 1]) ? " " : ""}${NAMES2.find((n) => n[0] === r.tl.kind)[1]}: ` };
  }), pos) : null;
}

// src/ui/drag.ts
var import_view = require("@codemirror/view");
function drag(h, view, at2, from, down) {
  const { doc } = h, r = itemAt(doc, at2), L2 = siblings(doc, at2), i = r ? L2.indexOf(r) : -1;
  if (i < 0 || L2.length < 2) return;
  const dom = view.dom.ownerDocument, win = dom.defaultView, grip = down.target.closest("button");
  let x = down.clientX, y = down.clientY, to = i, on = false, frame = 0, boxes = [];
  let scroll = view.scrollDOM;
  while (scroll && !(scroll.scrollHeight > scroll.clientHeight + 1 && /auto|scroll/.test(win.getComputedStyle(scroll).overflowY))) scroll = scroll.parentElement;
  const line4 = (pos) => {
    const b = view.lineBlockAt(pos);
    return Array.isArray(b.type) ? b.type.find((x2) => x2.type === import_view.BlockType.Text) ?? b : b;
  };
  const ends = L2.map((x2) => from + endOf(doc, x2));
  const top2 = (k) => line4(from + L2[k].from).top + view.documentTop, bottom = (k) => line4(ends[k]).bottom + view.documentTop;
  const show3 = () => {
    let gap = 0;
    while (gap < L2.length && y > (top2(gap) + bottom(gap)) / 2) gap++;
    to = gap > i ? gap - 1 : gap;
    const q = view.contentDOM.getBoundingClientRect(), [held, mark3, label] = boxes, seen3 = scroll?.getBoundingClientRect() ?? { top: 0, bottom: win.innerHeight }, side2 = `left:${q.left}px;width:${q.width}px;`;
    const a = Math.max(top2(i), seen3.top), z = Math.min(bottom(i), seen3.bottom), at3 = (gap < L2.length ? top2(gap) : bottom(L2.length - 1)) - 1;
    held.style.cssText = `${side2}top:${a}px;height:${Math.max(0, z - a)}px`;
    held.hidden = z <= a;
    mark3.style.cssText = `${side2}top:${at3}px`;
    mark3.hidden = to === i || at3 < seen3.top - 2 || at3 > seen3.bottom;
    label.style.cssText = `left:${x + 14}px;top:${y + 12}px`;
    label.style.left = `${Math.max(8, Math.min(x + 14, win.innerWidth - label.offsetWidth - 8))}px`;
  };
  const roll = () => {
    frame = win.requestAnimationFrame(roll);
    if (!scroll) return;
    const q = scroll.getBoundingClientRect(), by2 = y < q.top + 48 ? y - q.top - 48 : y > q.bottom - 48 ? y - q.bottom + 48 : 0;
    if (by2) {
      scroll.scrollTop += Math.max(-24, Math.min(24, by2 / 4));
      show3();
    }
  };
  const moved2 = (e) => {
    x = e.clientX;
    y = e.clientY;
    if (!on) {
      if (Math.abs(e.clientY - down.clientY) + Math.abs(e.clientX - down.clientX) < 5) return;
      on = true;
      grip.dataset.dragged = "1";
      boxes = ["socd-held", "socd-drop", "socd-ghost"].map((c) => dom.body.appendChild(Object.assign(dom.createElement("div"), { className: c })));
      boxes[2].textContent = copy2(doc, r.at, r.to).text.trim() || "Empty";
      dom.body.classList.add("socd-dragging");
      roll();
    }
    show3();
  };
  const scrolled = () => {
    if (on) show3();
  };
  const landed = (pos, height) => {
    win.requestAnimationFrame(() => {
      if (!view.dom.isConnected) return;
      const q = view.contentDOM.getBoundingClientRect(), box2 = dom.body.appendChild(Object.assign(dom.createElement("div"), { className: "socd-landed" }));
      box2.style.cssText = `left:${q.left}px;width:${q.width}px;top:${line4(pos).top + view.documentTop}px;height:${height}px`;
      win.setTimeout(() => box2.remove(), 700);
    });
  };
  const stop = (drop2) => {
    win.removeEventListener("pointermove", moved2, true);
    win.removeEventListener("pointerup", up2, true);
    win.removeEventListener("pointercancel", cancel, true);
    win.removeEventListener("keydown", key8, true);
    win.removeEventListener("blur", cancel);
    win.removeEventListener("scroll", scrolled, true);
    win.cancelAnimationFrame(frame);
    for (const b of boxes) b.remove();
    dom.body.classList.remove("socd-dragging");
    if (drop2 && on && to !== i && view.dom.isConnected) {
      const e = moveTo(doc, at2, to), height = bottom(i) - top2(i);
      h.focus();
      h.put(e);
      if (e && h.doc !== doc) return;
      if (e) landed(from + e.head, height);
    }
  };
  const up2 = () => stop(true), cancel = () => stop(false), key8 = (e) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    cancel();
  };
  delete grip.dataset.dragged;
  win.addEventListener("pointermove", moved2, true);
  win.addEventListener("pointerup", up2, true);
  win.addEventListener("pointercancel", cancel, true);
  win.addEventListener("keydown", key8, true);
  win.addEventListener("blur", cancel);
  win.addEventListener("scroll", scrolled, true);
}

// src/ui/lines.ts
var import_obsidian9 = require("obsidian");
var STYLES = [["events", "Timeline of events", "git-commit-vertical"], ["steps", "Steps to tick off", "list-checks"], ["chain", "Process tree", "git-fork"]];
var under = (m2, title, icon2, fill2) => {
  m2.addItem((x) => {
    x.setTitle(title).setIcon(icon2);
    fill2(x.setSubmenu());
  });
};
var UNSORTED = "These times cannot be put in order, because their days or time zones are different";
var sorted = (h, at2) => {
  const e = sort(h.doc, at2);
  if (!e) h.say(UNSORTED);
  return e;
};
function kindMenu(h, m2, r) {
  const L2 = ["siren", "terminal", "globe", "mail", "file", "user", "monitor", "shield-check"];
  NAMES2.forEach(([k, name2], i) => {
    m2.addItem((x) => x.setTitle(name2).setIcon(L2[i]).setChecked(r.tl.kind === k && !r.tl.auto).onClick(() => h.put(setKind(h.doc, r.at, k))));
  });
  if (r.tl.kind && !r.tl.auto) m2.addItem((x) => x.setTitle("No label").setIcon("minus").onClick(() => h.put(setKind(h.doc, r.at, null))));
  m2.addSeparator();
  m2.addItem((x) => x.setTitle("Key event").setIcon("flag").setChecked(!!r.tl.marked).onClick(() => h.put(suspect(h.doc, r.at))));
}
var PIC = { shell: "terminal", script: "scroll-text", browser: "globe", office: "file-pen-line", mail: "mail", system: "settings", tool: "crosshair", remote: "square-arrow-out-up-right", dev: "code", thing: "file", net: "network", reg: "key-round", service: "activity", task: "calendar-clock", person: "user", machine: "monitor" };
function nodeMenu(h, m2, r) {
  const { is } = r.tl, put3 = (k) => () => h.put(setKind(h.doc, r.at, k)), all = (to, app) => {
    for (const [k, name2] of NODES) if (isApp(k) === app) to.addItem((x) => x.setTitle(name2).setIcon(PIC[k]).setChecked(is === k).onClick(put3(is === k ? null : k)));
  }, other2 = is && !isApp(is) && NODES.find((n) => n[0] === is)[1];
  m2.addItem((x) => x.setTitle("Automatic").setIcon("wand-2").setChecked(!is).onClick(put3(null)));
  all(m2, true);
  under(m2, other2 ? `Something else: ${other2}` : "Something else", "shapes", (s) => all(s, false));
}
var markItem = (h, m2, r) => {
  m2.addItem((x) => x.setTitle(r.tl.marked ? "Not suspicious" : "Mark as suspicious").setIcon("alert-triangle").setDisabled(!suspect(h.doc, r.at)).onClick(() => h.put(suspect(h.doc, r.at))));
};
var found = (k, note, times = []) => k === "events" ? bullets(eventsIn(note, times)) : k === "chain" ? treeIn(note).split("\n").filter(Boolean) : [];
function act(h, what, at2, e) {
  const { doc } = h, i = rowOf(doc, at2), first = (doc.rows[i].tl?.head ? doc.rows[i + 1] : doc.rows[i]).at;
  if (what === "add") {
    h.focus();
    h.put(add(doc, first));
  } else if (what === "sort") h.put(sorted(h, first));
  else if (what === "fill") {
    h.focus();
    h.put(filled(doc, first, found(block2(doc, first).head.style, h.note?.() ?? "", h.times?.())));
  } else if (what === "more" || what === "grip") {
    const m2 = new import_obsidian9.Menu();
    lineMenu(h, m2, what === "grip" ? at2 : first, what === "more");
    m2.showAtMouseEvent(e);
  } else if (what === "when") pickTime(h, at2, e.target.closest("button").getBoundingClientRect());
  else {
    const r = itemAt(doc, at2);
    if (r) press(h, r, e);
  }
}
function pickTime(h, at2, from) {
  const { doc } = h, was = timeAt(doc, at2);
  if (was) pickWhen(h.win.document, from, { ...was, done: (t) => {
    h.focus();
    h.put(setTime(h.doc, at2, t));
  } });
}
function press(h, r, e) {
  if (r.tl.style === "steps") return h.put(tick(h.doc, r.at));
  const m2 = new import_obsidian9.Menu();
  if (r.tl.style === "chain") {
    markItem(h, m2, r);
    m2.addSeparator();
    nodeMenu(h, m2, r);
  } else kindMenu(h, m2, r);
  const b = e.target.closest("button"), q = b?.getBoundingClientRect();
  if (b && q?.width) m2.showAtPosition({ x: q.left, y: q.bottom + 6 }, b.ownerDocument);
  else m2.showAtMouseEvent(e);
}
function lineMenu(h, m2, at2, whole3 = false) {
  const { doc } = h, b = block2(doc, at2), r = itemAt(doc, at2), row = doc.rows[rowOf(doc, at2)], can = STYLES.filter(([s]) => timeline(doc, at2, s));
  if (!can.length) return false;
  const item = (t, i, go) => {
    m2.addItem((x) => x.setTitle(t).setIcon(i).onClick(() => {
      h.focus();
      h.put(go());
    }));
  };
  if (b && r && !whole3) {
    if (r.tl.n) item(r.tl.done ? "Open this step again" : "Tick this step off", "check", () => tick(h.doc, at2));
    if (b.head.style === "chain") item(r.tl.marked ? "Not suspicious" : "Mark as suspicious", "alert-triangle", () => suspect(h.doc, at2));
    if (b.head.style === "chain") under(m2, "What it is", "shapes", (s) => nodeMenu(h, s, r));
    if (b.head.style === "chain") item("Add a process under it", "corner-down-right", () => child(h.doc, at2));
    if (b.head.style === "events") {
      m2.addItem((x) => x.setTitle("Set date and time").setIcon("calendar").onClick((e) => {
        const p = e;
        h.focus();
        pickTime(h, at2, { left: p.clientX || 200, top: p.clientY || 200, bottom: p.clientY || 200 });
      }));
      under(m2, "Label", "tag", (s) => kindMenu(h, s, r));
      item("Add a detail", "corner-down-right", () => child(h.doc, at2));
    }
    if (move2(doc, at2, -1)) item("Move up", "arrow-up", () => move2(h.doc, at2, -1));
    if (move2(doc, at2, 1)) item("Move down", "arrow-down", () => move2(h.doc, at2, 1));
  }
  const tall = b?.rows.filter((x) => x.tl.under).map((x) => x.from) ?? [];
  if (whole3 && tall.length && h.shut) {
    const all = tall.every((p) => h.folds.includes(p));
    m2.addItem((x) => x.setTitle(all ? "Unfold all" : "Fold all").setIcon(all ? "chevrons-up-down" : "chevrons-down-up").onClick(() => h.shut(all ? h.folds.filter((p) => !tall.includes(p)) : [.../* @__PURE__ */ new Set([...h.folds, ...tall])])));
  }
  if (b?.head.style === "events") {
    item("Add an event with the time now", "clock", () => add(h.doc, at2, Date.now()));
    if (b.rows.some((x) => x.tl.auto)) item("Write the labels into the text", "tag", () => writeKinds(h.doc, at2));
    if (b.head.head.mixed) item("Sort by time", "arrow-down-narrow-wide", () => sorted(h, at2));
  }
  if (b) copyItem(h, m2, at2);
  const can1 = !b && row.kind !== "li" && !row.under, told = ["events", "chain"].flatMap((k) => {
    const L2 = can1 ? found(k, h.note?.() ?? "", h.times?.()) : [];
    return L2.length ? [[k, L2]] : [];
  });
  under(m2, b ? "Show as" : row.kind === "li" || row.under ? "Make a timeline or process tree" : "Insert timeline or process tree", "git-commit-vertical", (s) => {
    for (const [k, title, i] of can) s.addItem((x) => x.setTitle(title).setIcon(i).setChecked(b?.head.style === k).onClick(() => {
      h.focus();
      h.put(timeline(h.doc, at2, k));
    }));
    if (told.length) s.addSeparator();
    for (const [k, L2] of told) s.addItem((x) => x.setTitle(k === "events" ? `Timeline from this note, ${many(L2.length, "event")}` : `Process tree from this note, ${many(L2.length, "process", "processes")}`).setIcon("wand-2").onClick(() => {
      h.focus();
      h.put(started(h.doc, at2, k, L2));
    }));
  });
  if (b) item("Back to a plain list", "list", () => plainList(h.doc, at2));
  return true;
}
var copyItem = (h, m2, at2) => {
  m2.addItem((x) => x.setTitle("Copy with safe links").setIcon("clipboard-copy").onClick(() => void copyAll(h, at2)));
};
var inert2 = (t) => defangNames(defangAll(t));
async function copyAll(h, at2) {
  const b = block2(h.doc, at2), win = h.win;
  if (!b) return;
  const { text: text5, html: html2 } = copy2(h.doc, b.rows[0].at, b.rows[b.rows.length - 1].to);
  try {
    await win.navigator.clipboard.write([new win.ClipboardItem({ "text/plain": new win.Blob([inert2(text5)], { type: "text/plain" }), "text/html": new win.Blob([inert2(html2)], { type: "text/html" }) })]);
    h.say("Timeline copied");
  } catch {
    h.say("Copying was blocked. Click in the text and try again");
  }
}
var CHANGED = "The text was changed in the meantime, so nothing was done. Try again";
function belowAt(text5, pos) {
  const L2 = text5.split("\n"), n = (p) => text5.slice(0, p).split("\n").length - 1, i = n(pos), box2 = fences(L2).find(([a, z]) => i >= a && i <= z), b = around(text5, pos);
  let to = Math.max(box2 ? box2[1] : i, b.block ? n(b.end) : i);
  const whole3 = [...fences(L2), ...blocks(text5).map((x) => [n(x.from), n(x.to)])];
  while (to + 1 < L2.length && L2[to + 1].trim()) {
    to++;
    for (const [a, z] of whole3) if (to >= a && to < z) to = z;
  }
  return L2.slice(0, to + 1).join("\n").length;
}
function decoded2(t) {
  const s = t.trim(), out2 = [];
  if (s.length < 6 || s.length > 2e5) return out2;
  const p = /%[0-9a-f]{2}/i.test(s) ? decodePercentEscapes(s) : s;
  if (p !== s) out2.push({ name: "Web address code (%20)", text: p });
  const hex = /^(?:0x)?[0-9a-f]{2}(?:[\s,:-]?(?:0x)?[0-9a-f]{2}){3,}$/i.test(s) ? decodeHex(s) : null;
  if (hex) out2.push({ name: "Hex", text: hex });
  if (/^[A-Za-z0-9+/_\-\s]{12,}={0,2}$/.test(s) && !/\s\S{1,11}\s/.test(s)) {
    for (const d of decodeBase64(s)) if (/\p{L}/u.test(d.text) && (d.text.match(/[\p{Script=Latin}\p{N}\s\p{P}\p{S}]/gu) ?? []).length > d.text.length * 0.9) {
      out2.push({ name: `Base64${d.as === "UTF-8" ? "" : ", as PowerShell writes it"}`, text: d.text });
      break;
    }
  }
  if (/^\d{10,19}(?:\.\d+)?$/.test(s)) {
    const T = readTimestamp(s);
    if (T.length) out2.push({ name: "Time", text: T.map((r) => `${r.iso}  (${r.assumption})`).join("\n") });
  }
  return out2;
}
function copied(safe3) {
  const L2 = leftIn(safe3).map((w) => visibleName(w)).map((w) => w.length > 60 ? `${w.slice(0, 57)}...` : w), more4 = L2.length - 3;
  return L2.length ? `Copied. Check what was left as it is: ${L2.slice(0, 3).join(", ")}${more4 > 0 ? ` and ${more4} more` : ""}` : "Copied, made safe";
}
var shown5 = (t) => t.replace(/\r\n?/g, "\n").split(/([\n\t])/).map((s, i) => i % 2 ? s : visibleName(s)).join("");
function safeMenu(m2, w) {
  const safe3 = defangIn(w.t), real2 = refangIn(w.t), D = decoded2(w.t);
  let n = 0;
  const item = (t, i, go) => {
    n++;
    m2.addItem((x) => x.setTitle(t).setIcon(i).setSection("title").onClick(() => void go()));
  };
  if (safe3 !== w.t) {
    item("Defang", "shield", () => w.replace(safe3));
    item("Copy defanged", "copy", async () => {
      try {
        await w.win.navigator.clipboard.writeText(safe3);
        w.say(copied(safe3));
      } catch {
        w.say("Copying was blocked. Click in the text and try again");
      }
    });
  }
  if (real2 !== w.t) item("Refang", "shield-off", () => w.replace(real2));
  if (w.below) for (const d of D) item(`Decode ${d.name}`, "binary", () => w.below(derivedCallout(`decoded from ${d.name.replace(/[,(].*$/, "").trim().toLowerCase()}`, shown5(d.text))));
  return n > 0;
}

// src/ui/timeline.ts
var import_state7 = require("@codemirror/state");
var import_view2 = require("@codemirror/view");
var ICON = { alert: "warning", done: "shield-check", run: "code", web: "globe-hemisphere-west", email: "envelope-simple", file: "file", user: "user", host: "monitor" };
var NODE = { shell: "terminal", script: "code", browser: "globe-hemisphere-west", office: "note-pencil", mail: "envelope-simple", system: "gear-six", tool: "crosshair", remote: "arrow-square-out", dev: "braces", thing: "file", net: "share-network", reg: "key", service: "pulse", task: "clock-countdown", person: "user", machine: "monitor" };
var nodeName = (n) => NODES.find((x) => x[0] === n)[1];
var WHO = { user: ["user", "Person"], host: ["monitor", "Computer"], ip: ["share-network", "IP address"], domain: ["globe-hemisphere-west", "Domain"], file: ["file", "File"], hash: ["fingerprint-simple", "Hash"] };
var TITLE = {
  events: ["Timeline", "timeline", "Add an event", "Time and what happened, such as 09:41 UTC User opened the attachment", "event"],
  steps: ["Steps", "list-checks", "Add a step", "What has to be done", ""],
  chain: ["Process tree", "process-tree", "Add a process", "Program or command, such as powershell.exe -enc ...", "process"]
};
var name = (k) => NAMES2.find((n) => n[0] === k)[1];
var look = import_state7.StateEffect.define();
var looked = import_state7.StateField.define({ create: () => "", update: (v, tr) => {
  for (const e of tr.effects) if (e.is(look)) v = e.value;
  return v;
} });
var Bit = class extends import_view2.WidgetType {
  act;
  eq(o) {
    return o.key === this.key;
  }
  toDOM(view) {
    const e = view.dom.ownerDocument.createElement(this.tag), { act: act2 } = this;
    e.className = this.cls;
    e.contentEditable = "false";
    const x = this.draw();
    fill(e, typeof x === "string" ? html`${x}` : x);
    e.addEventListener("mousedown", (x2) => {
      const b = x2.target.closest("button");
      if (!b) return;
      x2.preventDefault();
      if (!view.hasFocus && !/^(?:who|fold|all)$/.test(b.dataset.tl ?? "")) view.focus();
    });
    e.addEventListener("pointerdown", (x2) => {
      if (!x2.button && !x2.ctrlKey && x2.target.closest("[data-tl=drag]")) {
        x2.preventDefault();
        act2?.("drag", this.place(view, e), x2, view);
      }
    });
    e.addEventListener("click", (x2) => {
      const b = x2.target.closest("[data-tl]");
      if (!b) return;
      x2.stopPropagation();
      if (b.dataset.tl === "drag") {
        if (!b.dataset.dragged) act2?.("grip", this.place(view, e), x2, view);
        delete b.dataset.dragged;
        return;
      }
      if (b.dataset.tl === "all") {
        b.closest(".tl-who").classList.add("all");
        view.requestMeasure();
      } else act2?.(b.dataset.tl, this.place(view, e), x2, view, b.dataset.v);
    });
    return e;
  }
  /** The place in the text it belongs to. */
  place(view, e) {
    return view.posAtDOM(e);
  }
  ignoreEvent(e) {
    return !!e.target.closest?.("button");
  }
};
var Sign = class extends Bit {
  key;
  tag = "span";
  cls = "tl-front";
  t;
  still;
  constructor(t, act2, still2) {
    super();
    this.t = t;
    this.act = act2;
    this.still = still2;
    this.key = ["front", t.style, t.kind, t.auto, t.done, t.marked, t.n, t.is, t.app, t.role, t.wait, t.late, !!t.day, t.long, still2].join();
  }
  draw() {
    const { t } = this, pic = t.style === "steps" ? t.done ? "check" : "" : t.style === "chain" ? t.is ? NODE[t.is] : t.marked ? "warning" : t.app ? NODE[t.app] : "app-window" : t.kind ? ICON[t.kind] : t.marked ? "flag" : "", in1 = t.style === "steps" && !t.done ? html`<span>${t.n}</span>` : pic ? icon(pic) : "";
    const say4 = t.style === "steps" ? t.done ? "Done. Open it again" : `Step ${t.n}. Tick it off` : t.style === "chain" ? `${t.is ? nodeName(t.is) : t.role ?? (t.app ? nodeName(t.app) : "Process")}${t.marked ? ", suspicious" : ""}. Change what it is` : t.kind ? `${name(t.kind)}${t.auto ? ", read from the words" : ""}. Change what kind it is` : "Say what kind it is";
    return html`${t.wait && !t.day && !t.late ? html`<span class="tl-gap">${t.wait} later</span>` : t.late ? html`<span class="tl-gap late">Earlier than the one above</span>` : ""}${this.still ? html`<span class="tl-sign">${in1}</span>` : html`<button type="button" class="tl-sign" tabindex="-1" data-tl="sign" aria-label="${say4}">${in1}</button>`}`;
  }
};
var Tag = class extends Bit {
  key;
  tag = "span";
  cls = "tl-tag";
  kind;
  still;
  constructor(kind3, act2, still2) {
    super();
    this.kind = kind3;
    this.act = act2;
    this.still = still2;
    this.key = `tag ${kind3} ${still2}`;
  }
  draw() {
    const { kind: k } = this;
    return this.still ? html`<span class="tl-lb auto">${k ? name(k) : ""}</span>` : html`<button type="button" class="tl-lb auto ${k ? "" : "none"}" tabindex="-1" data-tl="kind" title="${k ? "Read from the words. Click to change it" : "Say what kind it is"}">${k ? name(k) : "Label"}</button>`;
  }
};
var badges = (L2) => L2.length ? html`<span class="tl-hints">${L2.map((h) => html`<span class="tl-hint">${h}</span>`)}</span>` : "";
var Program = class extends Bit {
  key;
  tag = "span";
  cls = "tl-prog";
  n;
  t;
  constructor(n, t) {
    super();
    this.n = n;
    this.t = t;
    this.key = `prog ${n} ${t.role} ${t.hint?.join()}`;
  }
  draw() {
    return html`<b>${visibleName(this.n)}</b>${this.t.role ? html`<span class="tl-role">${this.t.role}</span>` : ""}${badges(this.t.hint ?? [])}`;
  }
};
var Tail = class extends Bit {
  key;
  tag = "span";
  cls = "tl-tail";
  t;
  shut;
  more;
  constructor(t, shut2, more4, act2) {
    super();
    this.t = t;
    this.shut = shut2;
    this.more = more4;
    this.act = act2;
    this.key = `tail ${t.under} ${t.bad} ${shut2} ${more4} ${more4 && [t.role, t.hint]}`;
  }
  draw() {
    const { t, shut: shut2 } = this, n = t.under ?? 0;
    return html`${this.more ? html`${t.role ? html`<span class="tl-role">${t.role}</span>` : ""}${badges(t.hint ?? [])}` : ""}${n ? html`<button type="button" class="tl-fold" tabindex="-1" data-tl="fold" aria-expanded="${String(!shut2)}" aria-label="${shut2 ? "Show what is under it" : "Fold what is under it"}">${icon(shut2 ? "caret-right" : "caret-down")}${shut2 ? `${n} more` : ""}${shut2 && t.bad ? html`<b>${t.bad} suspicious</b>` : ""}</button>` : ""}`;
  }
};
var Tools = class extends Bit {
  key;
  tag = "span";
  cls = "tl-tools";
  when;
  grip;
  constructor(when2, grip, act2) {
    super();
    this.when = when2;
    this.grip = grip;
    this.act = act2;
    this.key = `tools ${when2} ${grip}`;
  }
  draw() {
    return html`${this.when ? html`<button type="button" class="tl-when" tabindex="-1" data-tl="when" aria-label="Pick date and time">${icon("calendar-blank")}</button>` : ""}${this.grip ? html`<button type="button" class="tl-drag" tabindex="-1" data-tl="drag" aria-label="Drag to move">${icon("dots-six-vertical")}</button>` : ""}`;
  }
};
var Decoded = class extends Bit {
  key;
  tag = "span";
  cls = "tl-plain";
  t;
  constructor(t) {
    super();
    this.t = t;
    this.key = `plain ${t}`;
  }
  draw() {
    return html`<span class="tl-role">Decoded</span><span class="tl-code">${this.t.length > 600 ? `${this.t.slice(0, 600)}...` : this.t}</span>`;
  }
};
var Hint = class extends Bit {
  key;
  tag = "span";
  cls = "tl-ph";
  t;
  constructor(t) {
    super();
    this.t = t;
    this.key = `ph ${t}`;
  }
  draw() {
    return this.t;
  }
};
var Next = class extends Bit {
  key;
  tag = "div";
  cls;
  s;
  n;
  constructor(s, n, act2) {
    super();
    this.s = s;
    this.n = n;
    this.act = act2;
    this.cls = `socd tl-w tl-next tl-${s}`;
    this.key = `next ${s} ${n}`;
  }
  draw() {
    const [, , add2, , what] = TITLE[this.s];
    return html`<button type="button" tabindex="-1" data-tl="add">${icon("plus")}<span>${add2}</span></button>${this.n ? html`<button type="button" class="tl-fill" tabindex="-1" data-tl="fill">${icon("note-pencil")}<span>Fill from this note, ${many(this.n, what, what === "process" ? "processes" : `${what}s`)}</span></button>` : ""}`;
  }
  place(view, e) {
    const p = view.posAtDOM(e);
    return view.state.sliceDoc(Math.max(0, p - 1), p) === "\n" ? p - 1 : p;
  }
  get estimatedHeight() {
    return 44;
  }
};
var short2 = (f) => f.kind === "hash" ? `${f.value.slice(0, 8)}...${f.value.slice(-4)}` : f.value;
var Title = class extends Bit {
  key;
  tag = "span";
  cls = "socd tl-w tl-title";
  h;
  lit;
  still;
  constructor(h, act2, lit = "", still2 = false) {
    super();
    this.h = h;
    this.act = act2;
    this.lit = lit;
    this.still = still2;
    this.key = `title ${JSON.stringify(h)} ${lit} ${still2}`;
  }
  draw() {
    const { h, lit } = this, [title, pic] = TITLE[h.style], b = (what, i, label) => html`<button type="button" class="ib" tabindex="-1" data-tl="${what}" aria-label="${label}">${icon(i)}</button>`;
    const more4 = h.empty ? "" : h.style === "steps" ? `${h.done} of ${h.count} done` : [h.style === "chain" ? many(h.count, "process", "processes") : `${many(h.count, "event")}${h.over ? ` over ${h.over}` : ""}`, h.style === "chain" ? "" : h.marked ? many(h.marked, "key event") : "", h.style === "events" && h.zone ? h.zone : ""].filter(Boolean).join(" \xB7 ");
    return html`<span class="tl-hl">${icon(pic)}<b>${title}</b><span class="tl-more">${more4}</span>${h.style === "chain" && h.marked ? html`<span class="tl-more bad">${h.marked} suspicious</span>` : ""}${h.style === "chain" && h.look ? html`<span class="tl-more look">${h.look} worth a look</span>` : ""}${h.style === "steps" && !h.empty ? html`<span class="tl-bar" aria-hidden="true"><i style="width:${h.count ? Math.round(h.done / h.count * 100) : 0}%"></i></span>` : ""}${h.mixed && !this.still ? html`<button type="button" class="lk" tabindex="-1" data-tl="sort">Sort by time</button>` : ""}<span class="sp"></span>${this.still ? "" : b("add", "plus", TITLE[h.style][2])}${b("more", "dots-three-vertical", "More")}</span>${h.who.length ? html`<span class="tl-who ${h.who.length > 6 ? "cut" : ""}">${h.who.map((f) => {
      const v = f.value.toLowerCase();
      return html`<button type="button" tabindex="-1" data-tl="who" data-v="${v}" aria-pressed="${String(lit === v)}" title="${WHO[f.kind][1]}: ${f.value}. Click to show where it is">${icon(WHO[f.kind][0])}<span>${short2(f)}</span></button>`;
    })}${h.who.length > 6 ? html`<button type="button" class="tl-rest" tabindex="-1" data-tl="all">${h.who.length - 6} more</button>` : ""}</span>` : ""}`;
  }
  ignoreEvent() {
    return true;
  }
  /** The same heading, drawn again: when all names are shown they stay. */
  updateDOM(e) {
    const all = !!e.querySelector(".tl-who.all");
    fill(e, this.draw());
    if (all) e.querySelector(".tl-who")?.classList.add("all");
    return true;
  }
};
function branches({ past: past2, hangs }, depth) {
  const bit = (bad, level2, y, w, h) => {
    const c = bad ? "var(--crit)" : "var(--rail)";
    return `linear-gradient(${c},${c}) calc(var(--st)*${level2} + var(--bx)) ${y}/${w} ${h} no-repeat`;
  };
  const L2 = hangs ? [bit(hangs === "bad" || hangs === "side", depth - 1, "0px", "2px", "calc(var(--mid) + 1px)"), bit(hangs === "bad", depth - 1, "calc(var(--mid) - 1px)", "var(--bw)", "2px")] : [];
  L2.push(...past2.map(([l, bad]) => bit(bad, l, "0px", "2px", "100%")));
  return L2.length ? `--tree:${L2.join(",")};` : "";
}
function hiddenBy(d, folds) {
  const out2 = /* @__PURE__ */ new Set();
  for (const p of folds) {
    const k = rowOf(d, p), x = d.rows[k];
    for (let i = k + 1; d.rows[i]?.tl && !d.rows[i].tl.head && (d.rows[i].kind !== "li" || d.rows[i].depth > x.depth); i++) out2.add(d.rows[i]);
  }
  return out2;
}
var own2 = (t) => !t.fact && !!(t.top || t.style === "chain" && t.tree && t.card && t.card !== "mid" && t.card !== "end");
function lineOf(r, d, gone, shut2, off) {
  const t = r.tl, h = d.rows.slice(0, d.rows.indexOf(r)).reverse().find((x) => x.tl?.head)?.tl.head, on = own2(t), mark3 = r.kind === "li" && r.mark !== "\u2022";
  return {
    cls: `${mark3 ? "tl-mk " : ""}socd tl-row tl-${t.style} tl-${t.card ?? "free"}${on ? " tl-top" : ""}${r.kind === "gap" ? " tl-air" : ""}${r.kind === "li" && !on && !(t.top && t.fact) ? " tl-dot" : ""}${t.fact ? t.top ? " tl-facts" : " tl-fact" : ""}${t.rail ? ` tl-rail-${t.rail}` : ""}${t.kind ? ` tl-k-${t.kind}` : ""}${t.done ? " tl-done" : ""}${t.marked ? t.style === "chain" ? " tl-bad" : " tl-key" : ""}${t.long ? " tl-long" : ""}${t.day ? " tl-dated" : ""}${t.wait && !t.day || t.late ? " tl-wait" : ""}${on && t.style === "events" && !t.time ? " tl-untimed" : ""}${gone ? " tl-gone" : ""}${shut2 ? " tl-folded" : ""}${off ? " tl-off" : ""}`,
    css: `${mark3 ? `--m:"${r.mark}";` : ""}--d:${t.style === "chain" ? `${t.level};--deep:${Math.max(1, h?.deep ?? 1)}` : Math.min(4, t.level ?? 0)};--tw:${(t.style === "events" || t.fact) && t.wide ? (t.wide + (t.fact ? 1.2 : 0.55)).toFixed(2) : 0}em;--lw:${h?.tags && t.style === "events" ? 5.9 : 0}em;${t.tree ? branches(t.tree, t.level ?? 0) : ""}`
  };
}
var TIME3 = import_view2.Decoration.mark({ class: "tl-tm" });
var ZONE3 = import_view2.Decoration.mark({ class: "tl-zn" });
var LABEL3 = import_view2.Decoration.mark({ class: "tl-lb own" });
var BOLD = import_view2.Decoration.mark({ class: "tl-nm" });
var IS = import_view2.Decoration.mark({ class: "tl-is" });
var COLON = import_view2.Decoration.mark({ class: "tl-co" });
var NAME3 = import_view2.Decoration.mark({ class: "tl-exe" });
var COMMAND2 = import_view2.Decoration.mark({ class: "tl-cmd" });
var HIT = import_view2.Decoration.mark({ class: "tl-hit" });
var around2 = (d) => d.rows.flatMap(({ at: at2, tl: t }) => !t || t.head ? [] : [...t.day ? [import_view2.Decoration.mark({ class: "tl-day", attributes: { "data-day": [weekday(d.text.slice(...t.day)), t.wait && !t.late ? `${t.wait} later` : ""].filter(Boolean).join(" \xB7 "), "data-slim": t.wait && !t.late ? `+${t.wait}` : weekday(d.text.slice(...t.day)) } }).range(at2, t.day[1])] : [], ...t.time ? [TIME3.range(...t.time)] : [], ...t.isAt ? [IS.range(...t.isAt)] : [], ...t.label ? [(t.tag ? LABEL3 : BOLD).range(...t.label)] : []]);
function rowsOf2(d, p) {
  const out2 = [], still2 = !!p.still, go = still2 ? /* @__PURE__ */ new Set() : movable(d), put3 = (w, at2, side2) => {
    out2.push(import_view2.Decoration.widget({ widget: w, side: side2 }).range(at2));
  };
  d.rows.forEach((r, i) => {
    const t = r.tl;
    if (!t || t.head) return;
    const on = own2(t), empty2 = on && r.at === r.to, shut2 = p.folds.includes(r.from), h = d.rows.slice(0, i).reverse().find((x) => x.tl?.head).tl.head;
    if (on) put3(new Sign(t, p.act, still2), r.at, -3);
    if (empty2 && !still2) put3(new Hint(TITLE[t.style][3]), r.to, 1);
    if (on && t.style === "events" && h.tags && !t.tag && !empty2) put3(new Tag(t.auto ? t.kind : void 0, p.act, still2), t.label && !t.tag ? t.label[0] : t.text ?? r.at, -2);
    const over2 = !!t.name && !!t.code && (t.name[0] > t.code[0] + 1 || t.name[1] < t.code[1] - 1);
    if (over2) put3(new Program(d.text.slice(...t.name), t), r.at, -1);
    if (t.name) out2.push(NAME3.range(...t.name));
    if (t.code) out2.push(COMMAND2.range(...t.code));
    if (t.zone && t.zone[1] > t.zone[0]) out2.push(ZONE3.range(...t.zone));
    if (t.tag) out2.push(COLON.range(t.label[1] - 1, t.label[1]));
    if (t.under || !over2 && (t.role || t.hint?.length)) put3(new Tail(t, shut2, !over2, p.act), r.to, 2);
    if (t.plain) put3(new Decoded(t.plain), r.to, 3);
    if (!still2 && r.kind === "li" && !t.fact && (t.top || t.style === "chain")) {
      const when2 = t.style === "events", grip = go.has(r);
      if (when2 || grip) put3(new Tools(when2, grip, p.act), r.to, 4);
    }
    const next = d.rows[i + 1];
    if (!still2 && (!next?.tl || next.tl.head)) {
      const at2 = past(d.text, r), last3 = at2 >= d.text.length;
      out2.push(import_view2.Decoration.widget({ widget: new Next(t.style, h.empty ? p.more?.(t.style) ?? 0 : 0, p.act), side: last3 ? 5 : -5, block: true }).range(last3 ? at2 : at2 + 1));
    }
  });
  if (p.lit) for (const m2 of d.text.matchAll(needle(p.lit))) {
    const r = d.rows[rowOf(d, m2.index)];
    if (r.tl && !r.tl.head && m2.index >= r.at && m2.index + m2[0].length <= r.to) out2.push(HIT.range(m2.index, m2.index + m2[0].length));
  }
  return out2;
}
function dimmed(d, lit) {
  const out2 = /* @__PURE__ */ new Set();
  if (!lit) return out2;
  let group2 = [], all = [];
  const has3 = (g) => g.some((r) => d.text.slice(r.at, r.to).search(needle(lit)) >= 0), end = () => {
    if (group2.length) all.push(group2);
    group2 = [];
    if (all.some(has3)) {
      for (const g of all) if (!has3(g)) for (const r of g) out2.add(r);
    }
    all = [];
  };
  for (const r of d.rows) {
    if (!r.tl || r.tl.head) {
      end();
      continue;
    }
    if (own2(r.tl) && group2.length) {
      all.push(group2);
      group2 = [];
    }
    group2.push(r);
  }
  end();
  return out2;
}
var SLIM = 520;
var fit = (v) => {
  const w = v.contentDOM.clientWidth, s = w < SLIM, px = `${w}px`;
  if (w && v.scrollDOM.style.getPropertyValue("--tl-w") !== px) {
    v.scrollDOM.style.setProperty("--tl-w", px);
    v.requestMeasure();
  }
  if (v.scrollDOM.dataset.tl === "slim" !== s) {
    if (s) v.scrollDOM.dataset.tl = "slim";
    else delete v.scrollDOM.dataset.tl;
    v.requestMeasure();
  }
};

// src/ui/prose.ts
var by = import_state8.Annotation.define();
var kind2 = (c) => !c.trim() ? 0 : /[\p{L}\p{N}_]/u.test(c) ? 1 : 2;
var model = import_state8.StateField.define({
  create: (s) => read(s.doc.toString()),
  update(d, tr) {
    if (!tr.docChanged && !tr.selection) return d;
    const line4 = tr.newDoc.lineAt(tr.newSelection.main.head), was = d.open < 0 ? -1 : tr.changes.mapPos(d.open, 1);
    const open2 = !line4.text.trim() && (line4.from === was || tr.docChanged && tr.annotation(by) !== "note") ? line4.from : -1;
    return !tr.docChanged && open2 === d.open ? d : read(tr.newDoc.toString(), open2);
  }
});
var LOOK = { b: import_view3.Decoration.mark({ tagName: "b" }), i: import_view3.Decoration.mark({ tagName: "em" }), s: import_view3.Decoration.mark({ tagName: "s" }), mark: import_view3.Decoration.mark({ tagName: "mark" }), code: import_view3.Decoration.mark({ tagName: "code" }) };
var LINK5 = import_view3.Decoration.mark({ class: "ln" });
var GONE = import_view3.Decoration.replace({});
var HERE = import_view3.Decoration.line({ class: "here" });
var fold = import_state8.StateEffect.define();
var folded = import_state8.StateField.define({
  create: () => [],
  update(was, tr) {
    let L2 = was;
    for (const e of tr.effects) if (e.is(fold)) L2 = e.value;
    if (!L2.length || L2 === was && !tr.docChanged && !tr.selection) return L2;
    if (tr.docChanged && L2 === was) L2 = refold(tr.startState.doc.toString(), tr.newDoc.toString(), L2, (p) => tr.changes.mapPos(p, 1), (p) => tr.changes.mapPos(p, 1, import_state8.MapMode.TrackAfter) === null, (p) => !tr.changes.touchesRange(p));
    const d = tr.state.field(model), { head: head2 } = tr.state.selection.main, r = d.rows[rowOf(d, head2)];
    const now3 = [...new Set(L2)].filter((p) => {
      const x = d.rows[rowOf(d, p)];
      return x.from === p && !!x.tl?.under && !hiddenBy(d, [p]).has(r);
    });
    return now3.length === was.length && now3.every((p, i) => p === was[i]) ? was : now3;
  }
});
var anew = import_state8.StateEffect.define();
var turns = import_state8.StateField.define({ create: () => 0, update: (n, tr) => tr.effects.some((e) => e.is(anew)) ? n + 1 : n });
function paint2(d, p) {
  const gone = hiddenBy(d, p.folds), off = dimmed(d, p.lit), out2 = rowsOf2(d, p);
  d.rows.forEach((r, i) => {
    const t = r.tl && !r.tl.head ? lineOf(r, d, gone.has(r), p.folds.includes(r.from), off.has(r)) : null, bare4 = words3(d.text, r) ? "" : " bare";
    out2.push(import_view3.Decoration.line({ attributes: t ? { class: `${t.cls}${r.kind === "code" ? ` r-code${r.edge}` : ""}${bare4}`, style: t.css } : { class: `r-${r.kind}${r.edge}${r.under ? " under" : ""}${bare4}${(r.under ?? r).mark.length > 2 ? " wide" : ""}${r.tl ? " tl-h" : ""}`, style: `--d:${Math.min(4, (r.under ?? r).depth)};`, "data-m": r.mark } }).range(i ? r.from : 0));
    if (r.kind !== "gap") {
      for (const p2 of r.pairs) out2.push(LOOK[p2.look].range(p2.from, p2.to));
      for (const p2 of r.pieces) if (p2.link && p2.seen) out2.push(LINK5.range(...p2.seen));
    }
  });
  for (const [a, b] of hidden(d.rows, d.text.length)) {
    const h = d.rows.find((r) => r.from === a && r.to === b && r.tl?.head);
    out2.push((h ? import_view3.Decoration.replace({ widget: new Title(h.tl.head, p.act, p.lit, p.still) }) : GONE).range(a, b));
  }
  return import_view3.Decoration.set(out2, true);
}
function caret(d, head2, goal, assoc = 0) {
  const H = hidden(d.rows, d.text.length), side2 = head2 > d.rows[rowOf(d, head2)].at && H.some(([a]) => a === head2) ? -1 : H.some(([, b]) => b === head2) ? 1 : assoc;
  return import_state8.EditorSelection.cursor(head2, side2, void 0, goal);
}
var one = (r) => import_state8.EditorSelection.create([r]);
var tidy2 = import_state8.EditorState.transactionFilter.of((tr) => {
  if (tr.annotation(by) || tr.isUserEvent("input.type.compose") || !(tr.docChanged || tr.selection)) return tr;
  const d = tr.startState.field(model), was = tr.startState.selection.main;
  if (tr.docChanged) {
    const L2 = [];
    tr.changes.iterChanges((a2, b2, _x, _y, t2) => {
      L2.push([a2, b2, t2.toString()]);
    });
    if (L2.length !== 1) return tr;
    const [a, b, t] = L2[0], e = clean3(d, !t ? remove(d, a, b) : (t.includes("\n") ? paste2 : type)(d, a, b, t));
    return { changes: e.changes, selection: one(caret(after2(d, e), e.head)), annotations: by.of("us"), userEvent: tr.annotation(import_state8.Transaction.userEvent), scrollIntoView: true };
  }
  const s = tr.newSelection.main, mouse = tr.isUserEvent("select.pointer");
  let { head: head2 } = s;
  const k = rowOf(d, head2);
  if (mouse && s.anchor < head2 && head2 === d.rows[k].from && k > rowOf(d, s.anchor)) {
    let i = k - 1;
    while (i && d.rows[i].kind === "gap") i--;
    head2 = d.rows[i].to;
  }
  head2 = settle(d, head2, Math.sign(head2 - was.head), mouse);
  const anchor = s.empty ? head2 : settle(d, s.anchor), T = was.empty && head2 !== was.head ? tr.startState.changes(trim2(d, was.head)) : null;
  if (T && !T.empty) return { changes: T, selection: { anchor: T.mapPos(anchor), head: T.mapPos(head2) }, annotations: [by.of("us"), import_state8.Transaction.addToHistory.of(false)], scrollIntoView: tr.scrollIntoView };
  return [tr, { selection: one(s.empty ? caret(d, head2, s.goalColumn, s.assoc) : import_state8.EditorSelection.range(anchor, head2, s.goalColumn)) }];
});
var last2 = { text: "", md: "" };
var Prose = class {
  view;
  o;
  eye;
  /** Switched on while nothing was selected: the next word starts with it. */
  arm = null;
  /** Counts the changes someone made, here or in the note, so an open menu knows that its places are no longer right. Spaces that go by themselves when the focus leaves do not count. */
  turn = 0;
  /** Nothing was done here since the focus came, so Tab moves on instead of moving a bullet. */
  fresh = true;
  away = false;
  constructor(parent, text5, o) {
    this.o = o;
    const doc = whole2(text5), key8 = (key9, run, more4) => ({ key: key9, run, shift: more4, preventDefault: true }), mac = (mac2, run) => ({ mac: mac2, run, preventDefault: true });
    this.view = new import_view3.EditorView({
      parent,
      root: o.root,
      state: import_state8.EditorState.create({ doc, selection: one(caret(read(doc), settle(read(doc), doc.length))), extensions: [
        model,
        folded,
        looked,
        turns,
        tidy2,
        import_view3.EditorView.decorations.compute([model, folded, looked, turns], (s) => paint2(s.field(model), { act: this.act, folds: s.field(folded), lit: s.field(looked), more: (k) => this.told(k) })),
        import_view3.EditorView.decorations.compute([model, "selection"], (s) => {
          const d = s.field(model), i = rowOf(d, s.selection.main.head);
          return import_view3.Decoration.set(HERE.range(i ? d.rows[i].from : 0));
        }),
        import_state8.Prec.low(import_view3.EditorView.decorations.compute([model], (s) => import_view3.Decoration.set(around2(s.field(model)), true))),
        import_view3.EditorView.lineWrapping,
        (0, import_commands.history)(),
        (0, import_view3.placeholder)(o.hint),
        import_view3.EditorView.scrollHandler.of((_, r) => this.reveal(r)),
        import_view3.EditorView.contentAttributes.of({ "aria-label": o.label, "data-k": o.key }),
        import_view3.EditorView.updateListener.of((u) => {
          if (u.selectionSet || u.docChanged) this.arm = null;
          if (u.docChanged && u.transactions.some((t) => t.docChanged && t.annotation(by) !== "note")) o.wrote(this.text);
          if (u.transactions.some((t) => t.docChanged && (t.annotation(by) === "note" || t.annotation(import_state8.Transaction.userEvent)))) this.turn++;
        }),
        import_view3.EditorView.inputHandler.of((_, from, to, t) => {
          const { main } = this.view.state.selection;
          if (this.view.composing) return false;
          const [a, b] = from === to && main.empty ? [main.head, main.head] : [from, to];
          return this.put(t.includes("\n") ? paste2(this.doc, a, b, t) : t ? type(this.doc, a, b, t, this.arm ?? void 0) : remove(this.doc, a, b), "input.type");
        }),
        import_view3.EditorView.domEventHandlers({
          beforeinput: (e) => {
            if (e.isComposing || this.view.composing) return false;
            const { from, to } = this.view.state.selection.main, [r] = e.getTargetRanges(), other2 = !!r && from === to && !(r.startContainer === r.endContainer && r.startOffset === r.endOffset);
            if (e.inputType === "insertText" && e.data && !other2) {
              e.preventDefault();
              return this.put(type(this.doc, from, to, e.data, this.arm ?? void 0), "input.type");
            }
            if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") {
              e.preventDefault();
              return this.enter();
            }
            return false;
          },
          mousedown: () => {
            this.fresh = false;
            return false;
          },
          focus: () => {
            if (!this.away) this.fresh = !this.view.dom.matches(":active");
            this.away = false;
          },
          blur: () => {
            this.away = this.on;
            if (!this.away) this.leave();
            o.left();
          },
          // away: another app is in front, and the cursor is still here
          copy: (e) => this.copy(e),
          cut: (e) => {
            if (!this.copy(e)) return false;
            const { from, to } = this.view.state.selection.main;
            return from === to || this.put(remove(this.doc, from, to), "delete.cut");
          },
          paste: (e) => {
            e.preventDefault();
            return this.paste(e.clipboardData?.getData("text/plain") ?? "", e.clipboardData?.getData("text/markdown"));
          },
          dragstart: (e) => {
            e.preventDefault();
            return true;
          },
          contextmenu: (e) => this.menu(e),
          drop: (e) => {
            e.preventDefault();
            const t = e.dataTransfer?.getData("text/plain"), at2 = this.view.posAtCoords(e, false);
            if (t) {
              this.put({ changes: this.view.state.changes(), head: settle(this.doc, at2, 0, true) }, "select");
              this.view.focus();
              this.paste(t);
            }
            return true;
          }
        }),
        import_state8.Prec.high(import_view3.keymap.of([
          key8("ArrowLeft", () => this.go(-1), () => this.go(-1, true)),
          key8("ArrowRight", () => this.go(1), () => this.go(1, true)),
          key8("ArrowUp", () => this.line(-1), () => this.line(-1, true)),
          key8("ArrowDown", () => this.line(1), () => this.line(1, true)),
          { ...key8("Mod-ArrowLeft", () => this.go(-1, false, true), () => this.go(-1, true, true)), mac: "Alt-ArrowLeft" },
          { ...key8("Mod-ArrowRight", () => this.go(1, false, true), () => this.go(1, true, true)), mac: "Alt-ArrowRight" },
          { ...key8("Home", () => this.edge(-1), () => this.edge(-1, true)) },
          { ...key8("End", () => this.edge(1), () => this.edge(1, true)) },
          { mac: "Cmd-ArrowLeft", run: () => this.edge(-1), shift: () => this.edge(-1, true), preventDefault: true },
          { mac: "Cmd-ArrowRight", run: () => this.edge(1), shift: () => this.edge(1, true), preventDefault: true },
          { ...key8("Mod-Home", () => this.end(-1), () => this.end(-1, true)), mac: "Cmd-ArrowUp" },
          { ...key8("Mod-End", () => this.end(1), () => this.end(1, true)), mac: "Cmd-ArrowDown" },
          { key: "PageUp", run: import_commands.cursorPageUp, shift: import_commands.selectPageUp },
          { key: "PageDown", run: import_commands.cursorPageDown, shift: import_commands.selectPageDown },
          { key: "Mod-a", run: import_commands.selectAll, preventDefault: true },
          mac("Ctrl-b", () => this.go(-1)),
          mac("Ctrl-f", () => this.go(1)),
          mac("Ctrl-p", () => this.line(-1)),
          mac("Ctrl-n", () => this.line(1)),
          mac("Ctrl-a", () => this.edge(-1)),
          mac("Ctrl-e", () => this.edge(1)),
          mac("Ctrl-h", () => this.del(-1)),
          mac("Ctrl-d", () => this.del(1)),
          mac("Ctrl-k", () => this.del(1, "row")),
          key8("Backspace", () => this.del(-1), () => this.del(-1)),
          key8("Delete", () => this.del(1), () => this.del(1)),
          { key: "Mod-Backspace", mac: "Alt-Backspace", run: () => this.del(-1, "word"), preventDefault: true },
          { key: "Mod-Delete", mac: "Alt-Delete", run: () => this.del(1, "word"), preventDefault: true },
          mac("Cmd-Backspace", () => this.del(-1, "row")),
          mac("Cmd-Delete", () => this.del(1, "row")),
          key8("Enter", () => this.enter(), () => this.enter()),
          key8("Alt-ArrowUp", () => this.put(move2(this.doc, this.at.head, -1), "move.line")),
          key8("Alt-ArrowDown", () => this.put(move2(this.doc, this.at.head, 1), "move.line")),
          { key: "Tab", run: () => this.tab(1), shift: () => this.tab(-1) },
          key8("Mod-b", () => this.look("b")),
          key8("Mod-i", () => this.look("i")),
          key8("Mod-Enter", () => this.put(tick(this.doc, this.at.head) ?? suspect(this.doc, this.at.head), "input")),
          ...import_commands.historyKeymap
        ]))
      ] })
    });
    const { view } = this;
    this.eye = new (o.root.defaultView ?? window).ResizeObserver(() => {
      const inner2 = view.viewState;
      if (inner2) inner2.mustMeasureContent = true;
      fit(view);
      view.requestMeasure();
    });
    this.eye.observe(view.contentDOM);
  }
  get doc() {
    return this.view.state.field(model);
  }
  get folds() {
    return this.view.state.field(folded);
  }
  get at() {
    return this.view.state.selection.main;
  }
  get text() {
    return this.view.state.doc.toString();
  }
  /** The cursor is in it. */
  get on() {
    const { dom, contentDOM } = this.view;
    return dom.ownerDocument.activeElement === contentDOM;
  }
  put(e, event) {
    this.fresh = false;
    if (e) e = clean3(this.doc, e);
    if (e) this.view.dispatch({ changes: e.changes, selection: one(e.anchor == null || e.anchor === e.head ? caret(after2(this.doc, e), e.head) : import_state8.EditorSelection.range(e.anchor, e.head)), annotations: by.of("us"), userEvent: event, scrollIntoView: true });
    return true;
  }
  /** Through the filter above, so spaces left at the end of a bold word go behind it. */
  to(head2, grow = false, goal, assoc) {
    this.fresh = false;
    this.view.dispatch({ selection: one(grow ? import_state8.EditorSelection.range(this.at.anchor, head2, goal) : import_state8.EditorSelection.cursor(head2, assoc, void 0, goal)), userEvent: "select", scrollIntoView: true });
    return true;
  }
  /* ── moving ── */
  /** Something else in the note was written. */
  again() {
    if (this.doc.rows.some((r) => r.tl?.head?.empty)) this.view.dispatch({ effects: anew.of(null) });
  }
  go(dir, grow = false, word3 = false) {
    const { head: head2, from, to, empty: empty2 } = this.at;
    if (!grow && !empty2) {
      const end = dir < 0 ? from : to;
      return this.to(word3 ? step(this.doc, end, dir, kind2) : end);
    }
    return this.to(step(this.doc, head2, dir, word3 ? kind2 : void 0, grow), grow);
  }
  line(dir, grow = false) {
    const { doc, view, at: at2 } = this;
    let r = grow || at2.empty ? at2 : import_state8.EditorSelection.cursor(dir < 0 ? at2.from : at2.to);
    const from = r.head;
    const top2 = (p, side2 = 1) => view.coordsAtPos(p, side2)?.top ?? NaN, own3 = doc.rows[rowOf(doc, from)], first = places(doc.text, own3)[0].at, named2 = dir < 0 && Math.abs(top2(first) - top2(from, r.assoc < 0 ? -1 : 1)) < 6;
    for (let i = 0; i < 6; i++) {
      r = view.moveVertically(r, dir > 0);
      const k = doc.rows[rowOf(doc, r.head)];
      if (k.kind !== "gap" && !(named2 && k === own3 && r.head <= first)) break;
    }
    const to = settle(doc, r.head, dir);
    if (dir > 0 && to === from && !grow && doc.rows[doc.rows.length - 1].kind === "code") return this.put(leave(doc), "input");
    return this.to(to, grow, r.goalColumn, r.assoc);
  }
  edge(dir, grow = false) {
    const { doc, view, at: at2 } = this, r = doc.rows[rowOf(doc, at2.head)], to = view.moveToLineBoundary(at2, dir > 0);
    return this.to(settle(doc, Math.max(places(doc.text, r)[0].at, Math.min(r.to, to.head))), grow, void 0, to.assoc);
  }
  end(dir, grow = false) {
    return this.to(settle(this.doc, dir < 0 ? 0 : this.doc.text.length, dir < 0 ? 1 : -1), grow);
  }
  /* ── writing ── */
  del(dir, what = "letter") {
    const { doc } = this, { from, to, head: head2 } = this.at;
    if (from !== to) return this.put(remove(doc, from, to), "delete.selection");
    if (what === "row") {
      const r = doc.rows[rowOf(doc, head2)], end = dir < 0 ? places(doc.text, r)[0].at : r.to;
      if (end !== head2) return this.put(remove(doc, Math.min(head2, end), Math.max(head2, end), false, true), "delete.line");
    }
    const e = what === "letter" ? untick(doc, head2, dir) : null;
    if (e) return this.put(e, "input.format");
    return this.put(erase(doc, head2, dir, what === "word" ? kind2 : void 0), dir < 0 ? "delete.backward" : "delete.forward");
  }
  enter() {
    const { doc } = this, { from, to } = this.at;
    if (from === to) return this.put(enterItem(doc, from, this.folds.includes(doc.rows[rowOf(doc, from)].from)) ?? enter(doc, from), "input");
    const a = remove(doc, from, to), b = enter(after2(doc, a), a.head);
    return this.put({ changes: a.changes.compose(b.changes), head: b.head }, "input");
  }
  tab(dir) {
    const { doc } = this, { anchor, head: head2 } = this.at, r = doc.rows[rowOf(doc, head2)];
    if (this.fresh || r.kind !== "li" && !r.under) return false;
    const e = shift(doc, Math.min(anchor, head2), Math.max(anchor, head2), dir, head2);
    return this.put(e && { ...e, anchor: e.changes.mapPos(anchor, 1) }, "input.indent");
  }
  look(k) {
    const { from, to, empty: empty2 } = this.at, e = toggle(this.doc, from, to, k, kind2);
    if (this.doc.rows[rowOf(this.doc, from)].kind === "code") return true;
    if (e) return this.put(e, "input.format");
    if (empty2) this.arm = this.arm === k ? null : k;
    return true;
  }
  copy(e) {
    const { from, to } = this.at, c = e.clipboardData;
    if (!c) return false;
    e.preventDefault();
    if (from === to) return true;
    const x = copy2(this.doc, from, to);
    last2 = x;
    c.setData("text/plain", x.text);
    c.setData("text/html", x.html);
    c.setData("text/markdown", x.md);
    return true;
  }
  paste(text5, md2 = "") {
    const t = text5.replace(/\r\n?/g, "\n"), own3 = md2 || (t && t === last2.text ? last2.md : t), { from, to } = this.at;
    if (!own3.trim()) {
      if (!t) this.o.say("There is no text to paste");
      return true;
    }
    const r = this.doc.rows[rowOf(this.doc, from)], code = r.kind === "code" || r.pairs.some((p) => p.look === "code" && p.from <= from && to <= p.to);
    const b = md2 || code ? null : block2(this.doc, from);
    return this.put(paste2(this.doc, from, to, code ? t : b ? pasted(b.head.style, own3) : own3), "input.paste");
  }
  /* ── timelines ── */
  act = (what, at2, e, _v, text5) => {
    if (what === "fold") {
      const { from } = this.doc.rows[rowOf(this.doc, at2)];
      this.shut(this.folds.includes(from) ? this.folds.filter((p) => p !== from) : [...this.folds, from]);
    } else if (what === "who") this.view.dispatch({ effects: look.of(this.view.state.field(looked) === text5 ? "" : text5) });
    else if (what === "drag") drag(this.host, _v, at2, 0, e);
    else act(this.host, what, at2, e);
  };
  /** What the note tells, counted. The answer is kept while the note and the times of the ticket are the same. */
  count;
  told(k) {
    const note = this.o.note?.() ?? "", times = this.o.times?.() ?? [], of = JSON.stringify([note, times]);
    if (this.count?.of !== of) this.count = { of, n: {} };
    return this.count.n[k] ??= found(k, note, times).length;
  }
  /** Folds bullets. A cursor that would disappear goes to the end of the bullet it is under. */
  shut(folds) {
    const { doc } = this, r = doc.rows[rowOf(doc, this.at.head)], p = folds.find((p2) => hiddenBy(doc, [p2]).has(r));
    this.view.dispatch({ effects: fold.of(folds), ...p == null ? {} : { selection: one(caret(doc, doc.rows[rowOf(doc, p)].to)) } });
  }
  /** For one menu or click. When someone changed the text since, it keeps to the old text and writes nothing. */
  get host() {
    const p = this, { turn: turn2, doc } = p, when2 = (go) => {
      if (turn2 === p.turn) go();
      else p.o.say(CHANGED);
    };
    return { get doc() {
      return turn2 === p.turn ? p.doc : doc;
    }, get folds() {
      return p.folds;
    }, win: p.view.dom.ownerDocument.defaultView, shut: (L2) => when2(() => p.shut(L2)), put: (e) => when2(() => p.put(e, "input")), focus: () => p.view.focus(), say: (m2) => p.o.say(m2), times: () => p.o.times?.() ?? [], note: () => p.o.note?.() ?? "" };
  }
  /** What Defang is about: the selection, or the word under the click. */
  words() {
    const { from, to } = this.at, { text: text5 } = this, start3 = text5.lastIndexOf("\n", from - 1) + 1, nl = text5.indexOf("\n", to), w = wordAt(text5.slice(start3, nl < 0 ? void 0 : nl), from - start3, to - start3), [a, b] = w ? [w[0] + start3, w[1] + start3] : [from, from], t = text5.slice(a, b), { turn: turn2 } = this, put3 = (at2, end, t2, head2) => {
      const changes = this.view.state.changes({ from: at2, to: end, insert: t2 });
      this.put({ changes, head: head2 }, "input");
    };
    const same3 = () => turn2 === this.turn && this.text.slice(a, b) === t || (this.o.say(CHANGED), false);
    return { t, win: this.host.win, say: this.o.say, replace: (t2) => {
      if (same3()) put3(a, b, t2, a + t2.length);
    }, below: (t2) => {
      if (!same3()) return;
      const at2 = belowAt(this.text, b), code = t2.split("\n").slice(1).map((l) => l.replace(/^> ?/, "")).join("\n");
      put3(at2, at2, `

${code}`, at2 + 2 + code.length);
    } };
  }
  /** The button above the text: starts a timeline where the cursor is. */
  start(el) {
    const m2 = new import_obsidian10.Menu(), at2 = this.at.head, r = el.getBoundingClientRect();
    if (!lineMenu(this.host, m2, at2, !!block2(this.doc, at2))) {
      this.o.say("A timeline cannot start inside a code block, a quote or a table");
      return;
    }
    m2.showAtPosition({ x: r.left, y: r.bottom + 4 }, el.ownerDocument);
  }
  menu(e) {
    e.preventDefault();
    const m2 = new import_obsidian10.Menu(), add2 = (t, icon2, go) => {
      m2.addItem((i) => i.setTitle(t).setIcon(icon2).onClick(() => {
        this.view.focus();
        go();
      }));
    }, { ownerDocument: doc } = this.view.dom, p = this.view.posAtCoords({ x: e.clientX, y: e.clientY }), { from, to } = this.at;
    if (p != null && (p < from || p > to)) this.view.dispatch({ selection: one(caret(this.doc, p)) });
    add2("Bold", "bold", () => this.look("b"));
    add2("Italic", "italic", () => this.look("i"));
    add2("Highlight", "highlighter", () => this.look("mark"));
    add2("Code", "code", () => this.look("code"));
    m2.addSeparator();
    if (safeMenu(m2, this.words())) m2.addSeparator();
    if (lineMenu(this.host, m2, this.at.head)) m2.addSeparator();
    add2("Cut", "scissors", () => doc.execCommand("cut"));
    add2("Copy", "copy", () => doc.execCommand("copy"));
    add2("Paste", "clipboard-paste", async () => {
      try {
        this.paste(await doc.defaultView.navigator.clipboard.readText());
      } catch {
        this.o.say("Pasting was blocked. Press Cmd V instead");
      }
    });
    m2.showAtMouseEvent(e);
    return true;
  }
  /** Keeps the cursor in sight. The editor can do this too, but the one in Obsidian 1.15 forgets what is covered when the cursor is in the last line. */
  reveal(r) {
    const { view, o } = this, box2 = view.dom.closest("[data-s]");
    if (!box2) return false;
    view.requestMeasure({ key: "reveal", read: () => {
      const c = view.coordsAtPos(Math.min(r.head, view.state.doc.length), r.assoc < 0 ? -1 : 1), b = box2.getBoundingClientRect();
      if (!c) return 0;
      const up2 = c.top - b.top - 12;
      return up2 < 0 ? up2 : Math.max(0, c.bottom - b.bottom + 12 + o.foot);
    }, write: (by2) => {
      if (by2) box2.scrollTop += by2;
    } });
    return true;
  }
  /* ── from outside ── */
  /** The text was changed in the note. The cursor stays where it is, and Undo does not take that change back. */
  set(text5) {
    const now3 = whole2(text5), { state } = this.view;
    if (now3 === this.text) return;
    const c = state.changes(parts(this.text, now3)), { open: open2 } = this.doc, d = read(now3, open2 < 0 ? open2 : c.mapPos(open2, 1)), { anchor, head: head2 } = this.at, to = (p) => settle(d, c.mapPos(p, 1));
    this.view.dispatch({ changes: c, selection: one(anchor === head2 ? caret(d, to(head2)) : import_state8.EditorSelection.range(to(anchor), to(head2))), annotations: [by.of("note"), import_state8.Transaction.addToHistory.of(false)] });
  }
  focus() {
    this.view.focus();
    this.fresh = true;
  }
  blur() {
    this.view.contentDOM.blur();
  }
  leave() {
    const { at: at2, doc, view } = this, T = at2.empty ? trim2(doc, at2.head) : [], c = view.state.changes(T);
    this.arm = null;
    view.dispatch({ changes: c, selection: { anchor: settle(read(c.apply(view.state.doc).toString()), c.mapPos(at2.head)) }, annotations: [by.of("us"), import_state8.Transaction.addToHistory.of(false)] });
  }
  destroy() {
    this.eye.disconnect();
    this.view.destroy();
  }
};
var whole2 = (t) => t.replace(/\r\n?/g, "\n").replace(/(^|\n)([ \t]*(?:[-*+]|\d+[.)]))$/, "$1$2 ");
var Still = class {
  view;
  eye;
  /** open: a link to a note was clicked. menu: a right click, or the button for more. */
  constructor(parent, text5, o) {
    const doc = parent.ownerDocument, act2 = (what, at2, e, _v, text6) => {
      if (what === "fold") {
        const { from } = this.doc.rows[rowOf(this.doc, at2)];
        this.view.dispatch({ effects: fold.of(this.folds.includes(from) ? this.folds.filter((p) => p !== from) : [...this.folds, from]) });
      } else if (what === "who") this.view.dispatch({ effects: look.of(this.view.state.field(looked) === text6 ? "" : text6) });
      else if (what === "more") o.menu(e);
    };
    this.view = new import_view3.EditorView({ parent, root: doc, state: import_state8.EditorState.create({ doc: text5, extensions: [
      model,
      folded,
      looked,
      import_state8.EditorState.readOnly.of(true),
      import_view3.EditorView.editable.of(false),
      import_view3.EditorView.lineWrapping,
      import_view3.EditorView.decorations.compute([model, folded, looked], (s) => paint2(s.field(model), { act: act2, folds: s.field(folded), lit: s.field(looked), still: true })),
      import_state8.Prec.low(import_view3.EditorView.decorations.compute([model], (s) => import_view3.Decoration.set(around2(s.field(model)), true))),
      import_view3.EditorView.domEventHandlers({
        click: (e) => {
          const s = doc.getSelection(), ln = e.target.closest(".ln");
          if (!ln || s && !s.isCollapsed) return false;
          const p = this.view.posAtDOM(ln), x = this.doc.rows.flatMap((r) => r.pieces).find((x2) => x2.link && x2.from <= p && p < x2.to), name2 = x && this.doc.text.slice(x.from, x.to).match(/^!?\[\[([^\]|]+)/)?.[1];
          if (!name2) return false;
          o.open(name2.trim(), e.metaKey || e.ctrlKey);
          return true;
        },
        contextmenu: (e) => {
          e.preventDefault();
          e.stopPropagation();
          o.menu(e);
          return true;
        }
      })
    ] }) });
    parent.addEventListener("mousedown", (e) => {
      if (!e.button && !e.target.closest("button")) e.stopPropagation();
    }, true);
    const { view } = this;
    this.eye = new (doc.defaultView ?? window).ResizeObserver(() => {
      const inner2 = view.viewState;
      if (inner2) inner2.mustMeasureContent = true;
      fit(view);
      view.requestMeasure();
    });
    this.eye.observe(view.contentDOM);
  }
  get doc() {
    return this.view.state.field(model);
  }
  get folds() {
    return this.view.state.field(folded);
  }
  destroy() {
    this.eye.disconnect();
    this.view.destroy();
  }
};

// src/ui/ticket.ts
var PROP = { created: "createdAt", alerted: "detectedAt", responded: "respondedAt", resolved: "resolvedAt" };
var SECTION = { desc: "Summary", next: "Next steps" };
var TEXTS = ["desc", "next"];
var HINT = { desc: ["Description", "What happened, in a sentence or two. This is the Summary section of the note."], next: ["Next steps", "What is left to do. This is the Next steps section of the note."] };
var noteHints = (h) => ({ desc: ["Description", `What happened. This is the ${h.desc} section of the note.`], next: ["Close note", "How it was closed. This is the Close Notes section of the note."] });
async function openTicket(d, path, focus = "") {
  const c = d.cases.get(path);
  if (!c) throw new Error("That case is no longer on the board.");
  new Ticket(d, c, await d.cases.ticket(path)).show(focus || "opennote");
}
var Ticket = class _Ticket extends Win {
  /** The case being shown. For a new case this is only a draft: nothing is written until it is added. */
  c;
  t;
  file;
  dropped = false;
  docked;
  /** Everything written below the properties of the note, to find indicators in. */
  all;
  iocs;
  files;
  /** The texts as they were last read or saved, to tell what was changed here from what was changed in the note. */
  base;
  prose = {};
  /** The markup on screen, to tell whether there is anything new to draw. */
  drawn = "";
  /** There is something new to draw, but a field was being typed in. It is drawn when the cursor leaves that field. */
  stale = false;
  said = "";
  timers = {};
  typed = /* @__PURE__ */ new Set();
  work = Promise.resolve();
  /** Saves that are not done yet. Until they are, the note still has an older text than the one here. */
  busy = 0;
  /** Past cases that share something with this one. Null until they have been read. */
  seen = null;
  constructor(d, c, t, docked = false) {
    super(d, true, docked);
    this.c = { ...c };
    this.t = { desc: t.desc, next: t.next, held: t.held ?? [] };
    this.heads = { ...t.heads ?? SECTION };
    if (t.heads) this.hints = noteHints(this.heads);
    this.base = { desc: t.desc, next: t.next };
    this.all = t.all ?? "";
    this.docked = docked;
    this.file = c.path ? this.store.file(c.path) : null;
    this.iocs = new Iocs({ d, list: () => this.c.iocs, text: () => this.file ? this.all : `${this.t.desc}
${this.t.next}`, save: (x, next) => this.mark(x, next), draw: (next) => {
      d.fallback = next ?? "";
      this.draw();
    }, ...this.file ? { lookUp: async (v) => {
      await this.flush();
      this.close();
      await d.plugin.lookUp([v], true);
    } } : {} });
    this.files = new Files({ d, store: () => this.store, path: () => this.path, held: () => this.t.held, text: () => this.all, draw: () => this.redraw(), leave: async () => {
      await this.flush();
      this.close();
    }, run: (job, m2) => this.withUndo(job, m2) });
    this.files.watch(this.contentEl);
    if (c.path) this.back = `open-${c.path}`;
    else this.back = "new";
    if (docked) this.contentEl.setAttr("role", "region");
    this.box.addEventListener("focusout", (e) => {
      if (/^(newpart|tag)$/.test(e.target?.dataset?.f ?? "") && !this.drawing && this.box.doc.hasFocus()) this.addTyped();
      if (this.stale) d.later(() => {
        if (this.stale && this.box.isConnected) this.renew();
      });
    });
    this.box.addEventListener("paste", (e) => {
      const t2 = e.target, v = e.clipboardData?.getData("text/plain") ?? "", at2 = t2.matches?.("[data-time]") && /(?:^|[\s,])\d{4}\b/.test(v) && parseTime(v);
      if (!at2) return;
      e.preventDefault();
      t2.value = stamp(at2);
      t2.removeAttribute("aria-invalid");
      this.change(d, e);
    });
    this.box.addEventListener("contextmenu", (e) => {
      const r = e.target.closest(".ioc");
      if (!r) return;
      e.preventDefault();
      e.stopPropagation();
      this.does.iocmore(r.dataset.ioc, r.querySelector("[data-do=iocmore]"));
    });
    Object.assign(this.does, this.iocs.does, this.files.does, {
      untag: async (a) => {
        await this.tagged((T) => this.keepKind(T.filter((t2) => t2 !== a)));
        if (!this.typing()) d.focusKey("w-tag");
      },
      copyact: () => copyPart(d, this.path, "activity"),
      copyclose: () => copyPart(d, this.path, "close"),
      copyteams: (a) => copyPart(d, this.path, "teams", +a),
      seen: (a) => this.other(a),
      add: () => this.close(),
      drop: () => {
        this.dropped = true;
        this.close();
      },
      copyid: () => d.copy(this.c.id, "Ticket number copied"),
      opennote: async () => {
        await this.flush();
        const p = this.path;
        this.close();
        await d.plugin.openNote(p, true);
      },
      addho: async () => {
        await this.flush();
        await addCase(d, this.c);
      },
      attach: async () => {
        await this.flush();
        new Pick(d, this.store, this.c, "child").show("pq");
      },
      partof: async (_, el) => {
        await this.flush();
        this.parentMenu(el.isConnected ? el : this.box.querySelector("[data-do=partof]") ?? el);
      },
      partopen: (a) => this.other(a),
      partmore: (a, el) => this.partMenu(a, el),
      part: async (a) => {
        const p = this.store.get(a);
        if (!p) return;
        const S2 = d.s.statuses, to = isDone(p, d.s) ? 0 : S2.findIndex((x) => x.done);
        await d.act(() => this.store.save(a, moveFields(p, to, S2)), `${short(p)} ${S2[to].done ? "finished" : "opened again"}`);
      },
      line: (a, el) => this.prose[a]?.start(el),
      step: (a) => this.step(+a),
      stampnow: async (a) => {
        await this.set({ [PROP[a]]: iso(Date.now()) });
        if (!this.typing()) d.focusKey(`w-${a}`);
      },
      pickwhen: (a, el) => {
        const f = a, to = async (at2) => {
          if (stamp(at2) === stamp(this.c[f])) return;
          await this.set({ [PROP[f]]: at2 });
          if (!this.typing()) d.focusKey(`pick-${f}`);
        };
        el.focus();
        pickWhen(el.ownerDocument, el.getBoundingClientRect(), { at: ms(this.c[f]) || null, done: (t2) => void to(iso(t2)), ...f !== "created" && this.c[f] && { clear: () => void to("") } });
      },
      who: (_, el) => d.menu(el, () => [...withTeam(d.s.team, this.c.who)].map((n) => ({ t: n, html: avatar(n), on: this.c.who.includes(n), stay: true, go: () => this.late((c2) => ({ assignees: c2.who.includes(n) ? c2.who.filter((w) => w !== n) : [...c2.who, n] })) })), "Assignees")
    });
  }
  /** The buttons for what the note already has. */
  copies() {
    const t = this.all, L2 = [activity(t) ? btn("Copy Activity", "copyact", { i: "copy" }) : "", closeNotes(t) ? btn("Copy close notes", "copyclose", { i: "copy" }) : "", ...messages(t).map((m2, i, all) => btn(all.length > 1 ? m2.name : "Copy Teams message", "copyteams", { a: i, i: "copy" }))].filter(Boolean);
    return L2.length ? html`${L2}` : "";
  }
  looked = false;
  look() {
    if (this.looked || !this.file || this.store !== this.d.cases) return;
    this.looked = true;
    void seenBefore(this.d, this.c).then((L2) => {
      this.seen = L2;
      if (L2.length && this.box.isConnected) this.renew();
    }, (e) => console.error("SOC Desk", e));
  }
  /* ── subtasks ── */
  /** The subtask that is being typed in. */
  part = "";
  /** Opens another one of the same kind in the place of this one. */
  async other(path, focus = "") {
    if (this.docked) return this.d.plugin.openNote(path, true);
    await this.flush();
    this.close();
    await openTicket(this.d, path, focus);
  }
  partsBox() {
    const { store: s, d } = this, P = s.parts(this.c), end = (p) => isDone(p, d.s), n = P.filter(end).length;
    return html`<section class="tbox pbox"><h3 class="th">Subtasks<span class="num">${P.length ? `${n} of ${P.length} finished` : ""}</span><button type="button" class="btn quiet" data-do="attach" data-k="attach" aria-label="Attach an existing ${s === d.cases ? "case" : "task"} as a subtask">${icon("link-simple")}Attach<span class="wd">existing</span></button></h3>
${P.length ? html`<div class="rows parts">${P.map((p) => html`<div class="${end(p) ? "end" : ""}">${p.incident ? tile(p.kind) : html`<button type="button" class="ptick" role="checkbox" aria-checked="${tf(end(p))}" data-do="part" data-a="${p.path}" data-k="part-${p.path}" aria-label="Finished: ${p.title}">${icon(end(p) ? "check-circle" : "circle")}</button>`}<button type="button" class="g" data-do="partopen" data-a="${p.path}" data-k="partopen-${p.path}" title="Open ${p.full}">${p.id ? html`<b class="num">${p.id}</b> ` : ""}${p.title}</button>${p.incident ? html`<span class="dim sm">${d.s.statuses[p.col].label}</span>` : ""}<button type="button" class="ib hasmenu" data-do="partmore" data-a="${p.path}" data-k="partmore-${p.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${p.title}">${icon("dots-three-vertical")}</button></div>`)}</div>` : ""}
<div class="padd">${icon("plus")}<input data-f="newpart" data-k="w-newpart" value="${this.part}" placeholder="Add a subtask" aria-label="New subtask" autocomplete="off"></div></section>`;
  }
  /** Changes the note, reads it again and offers Undo. */
  async withUndo(job, message) {
    await this.flush();
    let u = null;
    await this.queue(async () => {
      u = await job();
      await this.reread();
    });
    this.redraw();
    if (u) this.d.toast(message, () => this.queue(async () => {
      await u();
      await this.reread();
    }).then(() => this.redraw()));
  }
  /** Someone went on in a field of this ticket while something was saved. The focus stays there. */
  typing() {
    const a = this.box.doc.activeElement;
    return !!a && this.box.contains(a) && a.matches("input,textarea,[contenteditable=true]");
  }
  /** Draws again, but waits while a title or time is being typed: what is in it would be lost. A time that was only pasted is saved already. The two fields that add something keep their text. */
  redraw() {
    const a = this.box.doc.activeElement;
    if (a && this.box.contains(a) && (this.file ? /^(title|id|created|alerted|responded|resolved|due|start|from)$/ : /^(created|alerted|responded|resolved|due|start|from)$/).test(a.dataset.f ?? "") && !(a.matches("[data-time]") && a.value === stamp(this.c[a.dataset.f]))) this.renew();
    else this.draw();
  }
  async reread() {
    this.all = (await this.store.texts(this.path)).all;
    this.fresh();
  }
  /* ── tags ── */
  /** The tags that are not shown somewhere else already, such as the one for the alert type. A new case has only what was typed: it gets the tag of its type when it is added. */
  ownTags() {
    if (!this.file) return this.c.tags;
    const at2 = kindTagAt(this.c.tags, this.c.kind);
    return this.c.tags.filter((_, i) => i !== at2);
  }
  /** The same list, but the alert type stays what it is. */
  keepKind(tags, _added = []) {
    return this.file ? holdKind(tags, this.c.kind, this.c.title) : tags;
  }
  tag = "";
  /** Changes the tags. The new list is only made when it is saved, because a save that is still running may change them too. */
  async tagged(edit2) {
    return this.late((c) => ({ tags: edit2(c.tags) }));
  }
  async late(edit2) {
    if (!this.file) return this.set(edit2(this.c));
    await this.queue(async () => {
      this.fresh();
      await this.store.save(this.path, edit2(this.c));
      this.fresh();
    });
    this.redraw();
  }
  /** Other is a case without any tag that means an alert type, so all of those go. What was a chip is named, because it goes too. */
  noKind() {
    const gone = this.ownTags().filter(kindOfTag);
    void this.tagged((T) => T.filter((t) => !kindOfTag(t)));
    if (gone.length) this.d.toast(`${gone.join(", ")} ${gone.length > 1 ? "were" : "was"} taken out of the tags, because ${gone.length > 1 ? "they stand" : "it stands"} for an alert type`);
  }
  /** Takes what is typed in one of the two fields that add something. The field is empty at once, so the next one can be typed while this one is saved. */
  take(f) {
    const v = this[f], e = this.box.querySelector(`[data-f=${f === "tag" ? f : "newpart"}]`);
    this[f] = "";
    if (e) e.value = "";
    return v;
  }
  /** Adds what is still typed in those two, when the cursor leaves them or the ticket closes. A drawing in between leaves it in the field, as it is. */
  addTyped() {
    if (this.tag) void this.addTag();
    if (this.part) void this.addPart();
  }
  tagBox() {
    const mine = this.ownTags(), have = new Set(this.c.tags.map((t) => t.toLowerCase())), all = [...new Set(this.store.all().flatMap((c) => c.tags))].filter((t) => !have.has(t.toLowerCase())).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
    return html`<dt class="tagdt">Tags</dt><dd><div class="tags">${mine.map((t) => html`<span class="tagc"><span class="cut" title="${t}">${t}</span><button type="button" data-do="untag" data-a="${t}" data-k="untag-${t}" aria-label="Remove the tag ${t}">${icon("x")}</button></span>`)}<input data-f="tag" data-k="w-tag" value="${this.tag}" list="${this.tagList}" placeholder="${mine.length ? "Add" : "Add a tag"}" aria-label="Add a tag" autocomplete="off" spellcheck="false"><datalist id="${this.tagList}">${all.slice(0, 200).map((t) => html`<option value="${t}"></option>`)}</datalist></div></dd>`;
  }
  tagList = `socd-tags-${Math.random().toString(36).slice(2, 8)}`;
  /** Adds what is typed: one tag, or more with commas between them. stay: the cursor stays for the next one. */
  async addTag(stay2 = false) {
    const typed = this.take("tag").split(",").map((t) => t.trim().replace(/^[#\s]+/, "")).filter(Boolean);
    if (!typed.length) return;
    const lacks = (T) => (t) => !T.some((x) => x.toLowerCase() === t.toLowerCase()), L2 = [...new Set(typed.map(cleanTag).filter(Boolean))].filter(lacks(this.c.tags));
    if (L2.length) await this.tagged((T) => this.keepKind([...T, ...L2.filter(lacks(T))], L2));
    else this.draw();
    const other2 = [...new Set(typed)].filter((t) => cleanTag(t) !== t).map((t) => cleanTag(t) ? `${t} was written as ${cleanTag(t)}, the way Obsidian allows it in a tag` : `${t} was left out, because a tag needs at least one letter`).join(". "), say4 = L2.length ? other2 : typed.some(cleanTag) ? "It already has that tag" : "A tag needs at least one letter";
    if (say4) this.d.toast(say4);
    if (stay2 && !this.typing()) this.d.focusKey("w-tag");
  }
  /** What waited for the note of a new one is saved next to it. */
  async withFiles(r) {
    const { held } = this.t;
    if (!held.length) return r.undo;
    const file = this.store.file(r.path), read3 = () => this.d.app.vault.read(file), made = await read3();
    await this.files.ready;
    if (!held.length) return r.undo;
    try {
      let is = "", same3 = false;
      const u = await this.store.attach(r.path, await Promise.all(held.map(async (f) => ({ name: f.name, data: await f.arrayBuffer() }))), (was, now3) => {
        same3 = was === made;
        is = now3;
      });
      return async () => {
        if (!same3 || await read3() !== is) throw new Error(`${file.basename} was changed after it was added, so it is kept.`);
        await u();
        await r.undo();
      };
    } catch (e) {
      this.d.fail(new Error(`It was added, but without its attachments. ${e instanceof Error ? e.message : ""}`));
      return r.undo;
    }
  }
  /** The field that says what this is a part of. */
  partOf() {
    const p = this.store.parentOf(this.c);
    return html`<dt>Part of</dt><dd><span class="pick"><button type="button" class="fld hasmenu ${p ? "" : "nr"}" data-do="partof" data-k="w-partof" aria-haspopup="menu" aria-expanded="false" title="${p?.full}"><span class="vh">Part of: </span><span class="cut">${p ? short(p) : "Nothing"}</span></button>${icon("caret-down")}</span></dd>`;
  }
  async addPart(stay2 = false) {
    const title = this.take("part").replace(/\s+/g, " ").trim();
    if (!title) return;
    let u = null;
    await this.queue(async () => {
      u = await this.store.addPart(this.path, title);
    });
    if (u) await this.d.act(() => u, "Subtask added");
    this.fresh();
    if (stay2 && !this.typing()) this.d.focusKey("w-newpart");
  }
  partMenu(path, el) {
    const { d, store: s } = this, p = s.get(path);
    if (p) d.menu(el, [{ t: "Open", i: "sidebar-simple", go: () => this.other(path) }, { t: "Open note", i: "note-pencil", go: async () => {
      await this.flush();
      this.close();
      await d.plugin.openNote(path, s === d.cases);
    } }, "-", { t: "Take out of this", i: "x", go: () => takeOut(d, s, p) }], `Actions for ${nameOf(p)}`);
  }
  parentMenu(el) {
    const { d, store: s, c } = this, p = s.parentOf(c), pick2 = () => {
      new Pick(d, s, c, "parent").show("pq");
    };
    if (!p) return pick2();
    d.menu(el, [{ t: `Open ${short(p)}`, i: "sidebar-simple", go: () => this.other(p.path) }, { t: "Change parent", i: "link-simple", go: pick2 }, { t: "Take out", i: "x", go: () => takeOut(d, s, c) }], "Part of");
  }
  /** Where its note is kept. */
  get store() {
    return this.d.cases;
  }
  get path() {
    return this.file?.path ?? "";
  }
  get done() {
    return isDone(this.c, this.d.s);
  }
  label() {
    return `Ticket ${nameOf(this.c)}`;
  }
  filesBox() {
    return this.files.html();
  }
  /** The two texts, a box each. */
  texts(L2) {
    return html`${L2.map((k) => html`<section class="tbox"><h3 class="th" data-sec="${this.heads[k]}">${this.hints[k][0]}<button type="button" class="btn quiet" data-do="line" data-a="${k}" data-k="line-${k}" aria-haspopup="menu" aria-label="Timeline in ${this.hints[k][0]}">${icon("plus")}Timeline</button></h3><div class="prose" data-text="${k}"></div></section>`)}`;
  }
  hints = HINT;
  heads = SECTION;
  html() {
    const { c, d } = this, { s } = d, isNew = !this.file, noted = inHandover(d, c), before2 = ms(c.responded) && startOf(c) && Math.floor(ms(c.responded) / 6e4) < Math.floor(startOf(c) / 6e4);
    const time = (f, label, now3 = false) => html`<div class="when"><input class="fld num" data-f="${f}" data-time data-k="w-${f}" value="${stamp(c[f])}" placeholder="Not set" aria-label="${label}, UTC" autocomplete="off" spellcheck="false"><button type="button" class="ib" tabindex="-1" data-do="pickwhen" data-a="${f}" data-k="pick-${f}" aria-label="Pick ${label.toLowerCase()} date and time">${icon("calendar-blank")}</button>${now3 && !c[f] ? html`<button type="button" class="btn small" data-do="stampnow" data-a="${f}" data-k="now-${f}" aria-label="Set ${label.toLowerCase()} to now">Now</button>` : ""}</div>`;
    const top2 = html`<div class="wh" data-sev="${c.sev}">${tile(c.kind || "Other", "big")}<input class="ed idn" data-f="id" data-k="w-id" aria-label="Ticket number" placeholder="Add ticket number" value="${c.id}" autocomplete="off" spellcheck="false">${c.id ? html`<button type="button" class="ib" data-do="copyid" data-k="copyid" aria-label="Copy ticket number" title="Copy ticket number">${icon("copy")}</button>` : ""}<span class="sp"></span><span class="saved" role="status"><span class="hint">${isNew ? "Not added yet" : "Click any field to edit"}</span></span>${this.docked ? html`<button type="button" class="ib" data-do="opennote" data-k="opennote" aria-label="Go to the note">${icon("note-pencil")}</button>` : html`<button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon("x")}</button>`}</div>`;
    const main = html`<textarea class="ed title" rows="1" data-f="title" data-k="w-title" aria-label="Title" placeholder="${isNew ? "Paste the alert title" : "Alert title"}">${c.title}</textarea>
<section class="clocksw" aria-label="SLA">${this.clocks()}</section>
<section><h3>Progress</h3><div class="steps" role="group" aria-label="Progress">${STEPS.map((n, k) => html`<button type="button" role="checkbox" aria-checked="${tf(k < c.step)}" class="${k === c.step ? "now" : ""}" data-do="step" data-a="${k}" data-k="step-${k}">${icon(k < c.step ? "check-circle" : "circle")}${n}</button>`)}</div></section>${isNew ? "" : this.partsBox()}${seenBox(this.seen)}`;
    const side2 = html`<aside class="wside">${isNew ? html`${btn("Add case", "add", { c: "main", i: "plus", k: "addnew", off: !(c.title || c.id) })}${btn("Cancel", "drop")}` : html`${this.docked ? "" : btn("Open note", "opennote", { c: "main", i: "note-pencil" })}${btn(noted ? "In the handover" : "Add to handover", "addho", { i: noted ? "check" : "clipboard-text", off: noted })}${this.copies()}`}
<dl class="fields"><dt>Status</dt><dd>${pick("col", s.statuses.map((x, i) => [String(i), x.label]), String(c.col), "Status")}</dd>
<dt>Severity</dt><dd data-sev="${c.sev}">${pick("sev", [...c.sev ? [] : [["", "Not rated"]], ...withOwn(SEVERITIES.map((x) => x[1]), c.sev)], c.sev, "Severity", { c: `sv ${c.sev ? "" : "nr"}` })}</dd>
<dt>Alert type</dt><dd>${pick("kind", withOwn(Object.keys(KINDS).filter((k) => k !== "Other" || c.kind === "Other" || !guessKind(c.title)), c.kind), c.kind || "Other", "Alert type", { pre: tile(c.kind || "Other") })}</dd>
<dt>Assignee</dt><dd><span class="pick"><button type="button" class="fld hasmenu" data-do="who" data-k="w-who" aria-haspopup="menu" aria-expanded="false" title="${c.who.join(", ")}"><span class="vh">Assignee: </span>${avatars(c.who, true)}<span class="cut">${c.who.join(", ") || "No one"}</span></button>${icon("caret-down")}</span></dd>
<dt>Verdict</dt><dd>${pick("verdict", [["", "Not set"], ...withOwn(VERDICTS.map((x) => x[1]), c.verdict).map((v) => [v, said(v)])], c.verdict, "Verdict", { c: this.done && !c.verdict && c.incident ? "ask" : "" })}</dd>
${this.tagBox()}${isNew ? "" : this.partOf()}<dt>Created</dt><dd>${time("created", "Created")}</dd><dt>Alert time</dt><dd>${time("alerted", "Alert time")}</dd><dt>Responded</dt><dd>${time("responded", "Responded", true)}</dd>${before2 ? raw('<dd class="warn">Earlier than the alert.</dd>') : ""}
<dt>Resolved</dt><dd>${time("resolved", "Resolved", this.done)}</dd>${c.rule ? html`<dt>Rule</dt><dd class="num ruled">${c.rule}</dd>` : ""}</dl><p class="dim sm">Times are in UTC.${this.docked ? "" : " The SLA starts at the alert time, or at the created time if that is empty."}</p>${this.iocs.html()}</aside>`;
    return this.docked ? html`${top2}<div class="wb" data-s="wb"><div class="wm">${main}</div>${side2}<div class="wm">${this.texts(["desc", "next"])}${this.files.html()}</div></div>` : html`${top2}<div class="wb" data-s="wb"><div class="wm">${main}${this.texts(isNew ? ["desc"] : ["desc", "next"])}${this.files.html()}</div>${side2}</div>`;
  }
  /** What is known about this case, to start a timeline with. */
  times() {
    return timesOf(this.c);
  }
  /** Everything the note says, to find events and processes in. */
  told() {
    return this.all || TEXTS.map((k) => this.t[k]).join("\n\n");
  }
  clocks() {
    const { c } = this, p = this.d.s.sla, no = noClock(c, p);
    if (no) return html`<p class="dim">${no}</p>`;
    return html`<div class="clocks">${[0, 1].map((k) => {
      const x = clock(c, k, p, this.done, Date.now());
      return html`<div class="clock ${x.cls}"><p>${x.label}<span>Target ${x.target}</span></p><strong>${x.text}</strong><div class="meter"><i style="width:${x.off ? 0 : (1 - x.share) * 100}%"></i></div><p class="sm num">${x.end ? `${k ? "Resolved" : "Responded"} ${stamp(iso(x.end))} UTC` : `Due ${stamp(iso(x.due))} UTC`}</p></div>`;
    })}</div>`;
  }
  draw() {
    if (this.drawing) {
      this.again = true;
      return;
    }
    if (this.d.waiting(() => this.draw())) return;
    this.drawing = true;
    try {
      this.paint();
    } finally {
      this.drawing = false;
    }
    if (this.again) {
      this.again = false;
      this.draw();
    }
  }
  /** Taking a field away that is being typed in makes it report its change, which asks for another drawing in the middle of this one. That one comes after it. */
  drawing = false;
  again = false;
  paint() {
    this.stale = false;
    this.look();
    const now3 = this.box.doc.activeElement?.dataset.k?.match(/^now-(.+)$/);
    if (now3) this.d.fallback = `w-${now3[1]}`;
    (this.docked ? this.contentEl : this.modalEl).setAttr("aria-label", this.label());
    const { box: box2, d } = this, first = !box2.firstElementChild, h = this.html();
    this.drawn = h.text;
    d.keep(box2, () => {
      if (first) fill(box2, h);
      else {
        const now4 = box2.doc.createElement("div");
        fill(now4, h);
        swap(box2, now4);
      }
    });
    if (this.said) this.say(this.said);
    if (first) {
      for (const k of TEXTS) if (box2.querySelector(`[data-text=${k}]`)) this.prose[k] = new Prose(box2.querySelector(`[data-text=${k}]`), this.t[k], { key: `w-${k}`, label: this.hints[k][0], hint: this.hints[k][1], root: d.root.doc, foot: this.docked ? 27 : 0, wrote: (t) => this.wrote(k, t), left: () => void this.keep(k), say: (m2) => d.toast(m2), times: () => this.times(), note: () => this.told() });
    }
  }
  /** Something it shows may be different by now. A field that is being typed in is left alone. */
  renew() {
    this.fresh();
    const on = this.box.doc.activeElement?.dataset.f;
    if (this.html().text !== this.drawn && !(this.box.contains(this.box.doc.activeElement) && /^(title|id|created|alerted|responded|resolved|due|start|from|newpart|tag)$/.test(on ?? ""))) this.draw();
    else this.stale = this.html().text !== this.drawn;
  }
  grab(k) {
    const p = this.prose[k.slice(2)];
    if (!p || !k.startsWith("w-")) return false;
    p.focus();
    return true;
  }
  escape() {
    if (this.iocs.escape()) return true;
    if (this.part || this.tag) {
      this.part = this.tag = "";
      this.draw();
      return true;
    }
    const p = TEXTS.map((k) => this.prose[k]).find((p2) => p2?.on);
    p?.blur();
    return !!p;
  }
  tick() {
    const { c } = this, p = this.d.s.sla;
    if (noClock(c, p)) return;
    this.box.querySelectorAll(".clock").forEach((e, k) => {
      const x = clock(c, k, p, this.done, Date.now()), t = e.querySelector("strong");
      if (x.end || x.off) return;
      if (t.textContent !== x.text) t.textContent = x.text;
      e.className = `clock ${x.cls}`;
      e.querySelector(".meter i").style.width = `${(1 - x.share) * 100}%`;
    });
  }
  /* ── saving ── */
  say(h) {
    this.said = typeof h === "string" ? html`${h}` : h;
    const e = this.box.querySelector(".saved");
    if (e) fill(e, this.said);
  }
  /** A text could not be saved. It is tried again by itself, and until then nothing says that all is well. */
  lost = false;
  tries = 0;
  saved() {
    if (this.lost && this.typed.size) return this.say(html`${icon("warning")}<span>Text not saved</span>`);
    this.lost = false;
    this.tries = 0;
    this.say(html`${icon("check-circle")}<span>Saved to note</span>`);
  }
  /** Runs one save after the other, so two quick edits never cross. quiet: a failure was already reported. */
  queue(job, quiet2 = false) {
    this.busy++;
    const p = this.work.then(job);
    this.work = p.catch(() => void 0).then(() => {
      if (!--this.busy) this.outside(this.path);
    });
    return p.then(() => {
      this.saved();
      this.d.draw();
    }, (e) => {
      this.say(html`${icon("warning")}<span>Not saved</span>`);
      if (!quiet2) this.d.fail(e);
    });
  }
  /** Changes properties: straight into the note, or into the draft while the case is new. */
  async set(props) {
    if (!this.file) {
      this.draft(props);
      await new Promise((r) => this.d.later(r));
      if (!this.box.isConnected) return;
      this.redraw();
      for (const k of TEXTS) this.prose[k]?.again();
      return;
    }
    await this.queue(async () => {
      await this.store.save(this.path, props);
      this.fresh();
    });
    this.redraw();
  }
  fresh() {
    this.c = { ...this.store.get(this.path) ?? this.c };
  }
  /** Saves a change of the indicators and gives the way back, or null when it could not be saved. */
  async mark([edit2, back2], next = "") {
    if (!this.file) {
      const put3 = (f) => {
        this.c.iocs = readIocs(f(this.c.iocs));
        this.d.fallback = next;
        this.draw();
      };
      put3(edit2);
      return () => put3(back2);
    }
    let u = null;
    await this.queue(async () => {
      u = await this.store.iocs(this.path, edit2, back2);
      this.fresh();
    });
    this.d.fallback = next;
    this.draw();
    const undo = u;
    return undo && (() => this.queue(async () => {
      await undo();
      this.fresh();
    }).then(() => this.draw()));
  }
  draft(p) {
    const { c, d } = this, t = (k) => str(p[k]);
    if ("status" in p) {
      c.status = t("status");
      c.col = d.s.statuses.findIndex((x) => x.id === c.status);
      c.step = this.done ? 4 : Math.min(c.step, 3);
    }
    if ("progress" in p) c.step = Number(p.progress) / 25;
    if ("severity" in p) c.sev = SEVERITIES.find((x) => x[0] === p.severity)?.[1] ?? t("severity");
    if ("verdict" in p) c.verdict = VERDICTS.find((x) => x[0] === p.verdict)?.[1] ?? t("verdict");
    if ("assignees" in p) c.who = p.assignees;
    if ("tags" in p) c.tags = p.tags;
    for (const k of Object.keys(PROP)) if (PROP[k] in p) c[k] = t(PROP[k]);
  }
  async step(k) {
    const { c, d } = this, S2 = d.s.statuses, step2 = k < c.step ? k : k + 1, active = Math.max(1, S2.findIndex((x, i) => i > 0 && !x.done));
    const to = step2 === 4 ? S2.findIndex((x) => x.done) : this.done || c.col === 0 && step2 ? active : c.col;
    await this.set({ ...to === c.col ? {} : moveFields(c, to, S2), progress: step2 * 25 });
    if (this.done && !this.c.verdict && this.c.incident) d.focusKey("w-verdict");
  }
  input(_, e) {
    if (this.iocs.input(e.target)) return;
    const t = e.target, f = t.dataset.f;
    if (!f || t.matches("select,[data-time]")) return;
    if (f === "newpart") {
      this.part = t.value;
      return;
    }
    if (f === "tag") {
      this.tag = t.value;
      if (/,\s*$/.test(t.value) || (e.inputType === "insertReplacementText" || !e.inputType)) void this.addTag(true);
      return;
    }
    if (f === "title" || f === "id") {
      if (!this.file) {
        this.c[f] = t.value.replace(/\n/g, " ");
        const a = this.box.querySelector("[data-k=addnew]");
        if (a) a.disabled = !(this.c.title.trim() || this.c.id.trim());
      }
      return;
    }
  }
  wrote(k, text5) {
    this.t[k] = text5;
    if (!this.file) {
      for (const x of TEXTS) if (x !== k) this.prose[x]?.again();
      return;
    }
    this.typed.add(k);
    this.say("Typing");
    window.clearTimeout(this.timers[k]);
    this.timers[k] = window.setTimeout(() => void this.keep(k), 1200);
  }
  async keep(k, again = false) {
    window.clearTimeout(this.timers[k]);
    if (!this.file || !this.typed.has(k)) return;
    const v = this.t[k], was = this.base[k];
    this.typed.delete(k);
    this.base[k] = v;
    await this.queue(() => this.store.saveText(this.path, this.heads[k], v, was).catch((e) => {
      this.base[k] = was;
      this.typed.add(k);
      this.retry(k);
      throw e;
    }), again);
  }
  /** Tries a text again in five seconds, for as long as the ticket is open and a dozen times after that. */
  retry(k) {
    this.lost = true;
    if (!this.box.isConnected && ++this.tries > 12) return;
    window.clearTimeout(this.timers[k]);
    this.timers[k] = window.setTimeout(() => void this.keep(k, true), 5e3);
  }
  async flush() {
    for (const k of [...this.typed]) await this.keep(k);
    await this.work;
  }
  unsaved() {
    this.addTyped();
    if (!this.file) return this.quitting();
    return this.file && (this.typed.size || this.busy || this.iocs.unsaved) ? async () => {
      await this.iocs.flush();
      await this.flush();
    } : null;
  }
  change(d, e) {
    const t = e.target, f = t.dataset.f, v = t.value, { c } = this;
    if (!f || f === "newpart" || f === "tag") return;
    if (t.matches("[data-time]")) {
      const at2 = parseTime(v);
      if (at2 === null || f === "created" && !at2) {
        t.setAttribute("aria-invalid", "true");
        d.toast("Write the time like Dec 29 2026 4:09 PM");
        return;
      }
      if (at2 !== c[f] && stamp(at2) !== stamp(c[f])) void this.set({ [PROP[f]]: at2 });
      else d.later(() => this.draw());
      return;
    }
    if (f === "title" || f === "id") return this.name(f, v.replace(/\s+/g, " ").trim());
    if (f === "col") {
      if (+v !== c.col) void this.set(moveFields(c, +v, d.s.statuses)).then(() => {
        if (this.done && !this.c.verdict && this.c.incident) d.focusKey("w-verdict");
      });
      return;
    }
    if (f === "kind") {
      if (!this.file) c.kind = v;
      if (v === "Other") this.noKind();
      else if (this.file) void this.tagged(() => withKind(this.ownTags(), v));
      else this.draw();
      return;
    }
    void this.set(f === "sev" ? { severity: idOf(SEVERITIES, v) } : { verdict: idOf(VERDICTS, v) });
  }
  name(f, v) {
    const { c, d } = this;
    if (!this.file) {
      const p = f === "title" ? splitTitle(v) : null;
      if (p) {
        c.title = p.title;
        if (p.id) {
          c.id = p.id;
          c.rule = p.rule;
          c.kind = guessKind(p.title);
        } else if (p.rule) c.rule = p.rule;
        if (!c.kind) c.kind = guessKind(p.title);
      } else c.id = v;
      return void d.later(() => this.draw());
    }
    if (f === "title" && !v) {
      d.toast("A case needs a title");
      return void d.later(() => this.draw());
    }
    const full = joinTitle(this.store.get(this.path) ?? c, { [f]: v });
    if (full === c.full) return void d.later(() => this.draw());
    if (!full) {
      d.toast("A case needs a title or a number");
      return void d.later(() => this.draw());
    }
    void this.queue(async () => {
      await this.store.retitle(this.path, full);
      this.fresh();
      this.back = `open-${this.path}`;
    }).then(() => this.draw());
  }
  key(d, e) {
    if (this.iocs.key(e)) return true;
    const t = e.target;
    if (e.key === "Enter" && t.dataset.f === "newpart") {
      void this.addPart(true);
      return true;
    }
    if (e.key === "Enter" && t.dataset.f === "tag") {
      void this.addTag(true);
      return true;
    }
    if (e.key === "Enter" && t.dataset.f === "title") {
      t.blur();
      d.focusKey("w-desc");
      return true;
    }
    if (e.key === "Enter" && t.matches("input.fld,input.idn")) {
      t.blur();
      return true;
    }
    return false;
  }
  /** The note was edited somewhere else. Whatever is being typed here right now is kept. While something is being saved it waits: the note is read again after that. */
  outside(path) {
    if (!this.file || this.busy) return;
    if (path !== this.path) return this.renew();
    void this.store.ticket(path).then((x) => {
      if (this.busy || !this.box.isConnected) return;
      this.all = x.all;
      for (const k of TEXTS) if (x.heads && x.heads[k] !== this.heads[k]) {
        if (this.typed.has(k)) continue;
        this.heads[k] = x.heads[k];
        this.hints = noteHints(this.heads);
        this.t[k] = this.base[k] = x[k];
        this.prose[k]?.set(x[k]);
      } else if (safe(x[k]) !== safe(this.base[k])) {
        this.t[k] = joined2(this.base[k], this.t[k], x[k]);
        this.base[k] = x[k];
        this.prose[k]?.set(this.t[k]);
      }
      for (const k of TEXTS) this.prose[k]?.again();
      this.renew();
    }).catch(() => void 0);
  }
  ends() {
    for (const k of TEXTS) this.prose[k]?.destroy();
    void this.iocs.flush();
    this.files.end();
  }
  async add(title) {
    const { c, d, t } = this, kind3 = c.kind || guessKind(c.title), r = await d.cases.create({ ...c, full: title, kind: kind3 }, t);
    d.board.moved = r.path;
    d.board.col = c.col;
    this.back = `open-${r.path}`;
    return this.withFiles(r);
  }
  /** A new one that is still open when Obsidian quits is added, as closing it would. */
  quitting() {
    const title = [this.c.id.trim(), this.c.rule, this.c.title.trim()].filter(Boolean).join(" - ");
    return title ? async () => {
      await this.iocs.flush();
      return this.add(title);
    } : null;
  }
  closed() {
    this.addTyped();
    this.ends();
    const { c, d, t } = this;
    if (this.file) {
      void this.flush().then(() => {
        d.draw();
        const L2 = [...this.typed];
        if (L2.length) d.toast("What you typed could not be saved yet", null, ["Copy it", () => d.copy(L2.map((k) => t[k]).join("\n\n"), "Text copied")]);
      });
      return;
    }
    const title = [c.id.trim(), c.rule, c.title.trim()].filter(Boolean).join(" - "), typed = title || t.desc.trim() || t.next.trim() || c.iocs.length || c.tags.length || t.held.length;
    if (!typed) return;
    const again = () => {
      new _Ticket(d, c, t).show("w-title");
    };
    if (this.dropped || !title) {
      if (!this.dropped) kept = { c, t };
      d.toast("New case was not added", null, ["Bring it back", () => {
        kept = null;
        again();
      }]);
      return;
    }
    void d.act(() => this.add(title), `${nameOf(c)} added to ${d.s.statuses[c.col].label}`).then((ok) => {
      if (ok) d.focusKey(this.back);
      else d.toast("It was not added", null, ["Bring it back", again]);
    });
  }
};
function joined2(base, ours, theirs) {
  const s = safe(base), end = safe(ours) === s && ours.startsWith(s) ? ours.slice(s.length) : "";
  return /^\s/.test(end) ? theirs + end : merge(base.startsWith(s) ? s : base, ours, theirs);
}
var kept = null;
var takeKept = () => {
  const k = kept;
  kept = null;
  return k;
};
var withTeam = (team, who) => [...team, ...who.filter((w) => !team.includes(w))];
function swap(old, now3) {
  if (now3.matches("[data-text]")) return;
  if (old.parentElement && !now3.querySelector("[data-text]")) {
    old.replaceWith(now3);
    return;
  }
  [...now3.children].forEach((n, i) => {
    swap(old.children[i], n);
  });
}

// src/ui/board.ts
var fresh2 = () => ({ q: "", fil: "all", open: {}, more: {}, col: -1, moved: "" });
var FILTERS = {
  all: ["All", () => true],
  soon: ["Due soon", isSoon, "--med"],
  late: ["Late", isLate, "--crit"],
  high: ["High and above", (c) => c.sev === "Critical" || c.sev === "High"],
  free: ["Unassigned", (c) => !c.who.length]
};
var HEX2 = '<path d="M8 1.6 13.6 4.8v6.4L8 14.4 2.4 11.2V4.8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
var GLYPH = ["", '<path d="M8 4.2v7.6l3.3-1.9V6.1z" fill="currentColor"/>', '<path d="M6.4 5.8v4.4M9.6 5.8v4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', '<path d="m5.5 8.1 1.8 1.8 3.3-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>', '<path d="M5.4 8h5.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'].map((g) => raw(`<svg viewBox="0 0 16 16" aria-hidden="true">${HEX2}${g}</svg>`));
var tone = (i, s) => !s.statuses[i] ? 4 : s.statuses[i].done ? 3 : Math.min(i, 2);
var HINTS = ["Nothing waiting. Press New case to add one.", "Nothing in progress. Drag a case here when you start on it.", "You are not waiting on anyone.", "Nothing closed today.", "The archive is empty."];
var ring = (c) => html`<span class="ring"><svg class="r" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6"/><circle cx="12" cy="12" r="10.6" pathLength="100" stroke-dasharray="${c.end || c.late ? 100 : Math.round(c.share * 100)} 100"/></svg>${icon(c.end ? c.late ? "x" : "check" : "pulse")}</span>`;
function card(d, c, now3) {
  const { s } = d, k = live(c, s, now3), done2 = isDone(c, s), known3 = c.kind in KINDS ? c.kind : "Other", up2 = d.cases.parentOf(c), P = d.cases.parts(c);
  const left3 = k ? html`<span class="sla ${k.off ? "idle off" : k.cls}" data-sla="${c.path}" title="${k.label} target: ${k.target}. Due ${stamp(iso(k.due))} UTC.">${k.off ? "" : ring(k)}<span>${k.short}</span></span>` : !c.sev && !done2 && c.incident ? html`<button type="button" class="nover" data-do="fix" data-a="${c.path}" data-field="sev" data-k="fs-${c.path}">Set severity</button>` : raw('<span class="sla idle off">No SLA</span>');
  const right2 = !done2 ? html`<span class="prog"><span class="vh">Step ${Math.min(c.step + 1, 4)} of 4: </span><i aria-hidden="true">${STEPS.map((_, i) => html`<s class="${i < c.step ? "f" : i === c.step ? "now" : ""}"></s>`)}</i>${STEPS[Math.min(c.step, 3)]}</span>` : c.verdict ? html`<span class="res">${said(c.verdict)}</span>` : !c.incident ? raw('<span class="res">Closed</span>') : html`<button type="button" class="nover" data-do="fix" data-a="${c.path}" data-field="verdict" data-k="fv-${c.path}">Set verdict</button>`;
  return html`<article class="case ${done2 ? "done" : ""} ${d.board.moved === c.path ? "moved" : ""}" draggable="true" data-n="${c.path}" data-sev="${c.sev}">${tile(known3)}<span class="id">${c.id || "No number"}</span>${sevTag(c.sev)}${avatars(c.who)}
<h3><button type="button" class="open" data-do="open" data-a="${c.path}" data-k="open-${c.path}">${c.title || "Untitled case"}</button></h3>
<p class="c2">${known3}, ${madeAt(c) ? html`<span class="cw">created </span>${day(madeAt(c))}` : "no created date"}${up2 ? html`, part of ${short(up2)}` : ""}${P.length ? html`, ${P.filter((p) => isDone(p, s)).length} of ${P.length} subtasks done` : ""}</p><button type="button" class="ib more hasmenu" data-do="more" data-a="${c.path}" data-k="more-${c.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${nameOf(c)}">${icon("dots-three-vertical")}</button>
<div class="c3">${left3}${right2}</div></article>`;
}
function draw2(d) {
  if (!d.cases.ready) return empty("kanban", "Reading your case notes", "This takes a moment when Obsidian starts.");
  if (reshelve(d.s, d.cases.all())) d.plugin.save();
  const { s, board: b } = d, now3 = Date.now(), all = d.cases.top(), open2 = all.filter((c) => !isDone(c, s) && !isOld(c, s, now3)), q = b.q.trim().toLowerCase(), qv = real(q), narrow = !!q || b.fil !== "all", by2 = order(s, now3);
  const hit2 = (c) => (b.fil === "all" || !isDone(c, s)) && FILTERS[b.fil][1](c, s, now3) && (!q || [c.id, c.title, c.full, c.kind, c.sev, c.verdict, c.rule, ...c.tags, ...c.who].join(" ").toLowerCase().includes(q) || c.iocs.some((i) => real(i.value).toLowerCase().includes(qv)) || d.cases.parts(c).some((p) => p.full.toLowerCase().includes(q))), shown6 = all.filter(hit2);
  const C = columns(s), lists = C.map((x) => shown6.filter((c) => placeOf(s, "Board", c, now3) === x.at).sort(by2)), folds = C.map((c) => foldOf(s, "Board", c, !!q && lists[c.at].length > 0));
  b.col = pickCol(C, b.col, (i) => open2.some((c) => c.col === i));
  return html`<div class="bar"><div class="find">${icon("magnifying-glass")}<input type="search" data-find data-k="q" placeholder="Find a case" aria-label="Find a case" value="${b.q}"><kbd>/</kbd></div>
<div class="fil" role="group" aria-label="Filter cases" data-s="fil">${Object.keys(FILTERS).map((k) => {
    const [t, f, c] = FILTERS[k], n = k === "all" ? -1 : all.filter((x) => !isDone(x, s) && f(x, s, now3)).length;
    return html`<button type="button" data-do="fil" data-a="${k}" data-k="fil-${k}" aria-pressed="${tf(k === b.fil)}">${t}${n < 0 ? "" : html`<b ${n && c ? html`style="--hx:var(${c})"` : ""}>${n}</b>`}</button>`;
  })}${narrow ? raw('<button type="button" data-do="clear" data-k="clear">Clear</button>') : ""}</div>
${warn(d, "cases")}${d.cases.broken.size ? html`<button type="button" class="nover" data-do="unread" data-k="unread">${icon("warning")}${many(d.cases.broken.size, "note")} cannot be read</button>` : ""}${btn("New case", "new", { c: "main", i: "plus" })}</div>
<div class="colsw" role="group" aria-label="Column">${C.map(({ at: i, ...x }) => html`<button type="button" data-do="col" data-a="${i}" data-k="col-${i}" data-tone="${tone(i, s)}" aria-pressed="${tf(i === b.col)}">${GLYPH[tone(i, s)]}${x.label.replace(" Response", "")} ${lists[i].length}</button>`)}</div>
<div class="cols" data-s="cols" style="--cols:${widths(folds)}">${C.map((col) => {
    const { at: i, ...x } = col, L2 = lists[i], aside = q || x.done ? [] : L2.filter((c) => isOld(c, s, now3)), main = L2.filter((c) => !aside.includes(c)), op = !!b.open[i], cap = (b.more[i] || 1) * 50;
    const list4 = (L3, k) => html`${L3.slice(0, cap).map((c) => card(d, c, now3))}${L3.length > cap ? html`<button type="button" class="btn" data-do="more50" data-a="${i}" data-k="m50-${i}${k}">Show ${Math.min(50, L3.length - cap)} more of ${L3.length - cap}</button>` : ""}`;
    return html`<section class="col ${folds[i] === "min" ? "min" : ""} ${i === b.col ? "sel" : ""}" data-col="${i}" data-tone="${tone(i, s)}" aria-label="${x.label}">${folds[i] === "min" ? strip(col, L2.length, GLYPH[tone(i, s)]) : ""}<header>${GLYPH[tone(i, s)]}<h2>${x.label}</h2><span class="n">${L2.length}</span>${folds[i] === "open" ? foldButton(col) : ""}</header><div class="list" data-s="list-${i}">${list4(main, "a")}${main.length || narrow && aside.length ? "" : html`<p class="empty">${narrow ? "No matches here." : HINTS[tone(i, s)]}</p>`}
${aside.length ? html`<div class="grp"><button type="button" data-do="grp" data-a="${i}" data-k="grp-${i}" aria-expanded="${tf(op)}">${icon("caret-down")}<span>${aside.length} older<span class="cw"> than 30 days</span></span></button><button type="button" class="lk sm" data-do="tidy" data-k="tidy-${i}">Tidy up</button></div>${op ? list4(aside, "b") : ""}` : ""}</div></section>`;
  })}</div>`;
}
function after3(d) {
  d.board.moved = "";
}
function badge(d) {
  const now3 = Date.now(), hot = d.cases.top().filter((c) => !isDone(c, d.s) && !isOld(c, d.s, now3) && (isSoon(c, d.s, now3) || isLate(c, d.s, now3)));
  return hot.length ? html`<span class="badge ${hot.some((c) => isLate(c, d.s, now3)) ? "hot" : ""}" title="${many(hot.length, "case")} late or due soon"><span class="vh">, </span>${hot.length}<span class="vh"> late or due soon</span></span>` : "";
}
async function moveTo2(d, c, to) {
  const { s } = d, again_ = wasShelved(s, c);
  if (shelve(d, "Board", d.cases, c, to) || c.col === to || !s.statuses[to]) return;
  const done2 = !!s.statuses[to].done, again = isDone(c, s) && !done2 && c.resolved, name2 = nameOf(c);
  await d.act(
    async () => {
      const u = await d.cases.save(c.path, moveFields(c, to, s.statuses));
      d.board.moved = c.path;
      d.board.col = to;
      if (!done2 && isOld({ ...c, col: to }, s)) d.board.open[to] = true;
      return async () => {
        await u();
        if (again_()) d.plugin.save();
      };
    },
    `${done2 ? `${name2} closed${c.verdict || !c.incident ? "" : ". It still needs a verdict"}` : again ? `${name2} reopened. Its resolved time was cleared` : `${name2} moved to ${s.statuses[to].label}`}${tucked(s, "Board", to)}`
  );
}
function more(d, path, from) {
  const c = d.cases.get(path);
  if (!c) return;
  d.menu(from, [
    { t: "Open ticket", i: "sidebar-simple", go: () => openTicket(d, path) },
    { t: "Open note", i: "note-pencil", go: () => d.plugin.openNote(path, true) },
    inHandover(d, c) ? { p: "Already in the handover" } : { t: "Add to handover", i: "clipboard-text", go: () => addCase(d, c) },
    { t: "Copy Activity", i: "copy", go: () => copyPart(d, path, "activity") },
    c.id && { t: "Copy ticket number", i: "copy", go: () => d.copy(c.id, "Ticket number copied") },
    "-",
    ...partItems(d, d.cases, c, (f) => openTicket(d, path, f)),
    "-",
    ...placeItems(from, d.s, placeOf(d.s, "Board", c), (i) => moveTo2(d, d.cases.get(path) ?? c, i)),
    deleteItem(d, d.cases, c, "case", from)
  ], `Actions for ${nameOf(c)}`);
}
var TidyUp = class extends Win {
  picked = /* @__PURE__ */ new Set();
  verdict = "";
  constructor(d) {
    super(d);
    this.does.go = () => {
      const L2 = this.list().filter((c) => this.picked.has(c.path));
      this.close();
      return this.finish(L2);
    };
  }
  label() {
    return "Close old cases";
  }
  list() {
    return this.d.cases.top().filter((c) => isOld(c, this.d.s)).sort((a, b) => madeAt(a) - madeAt(b));
  }
  html() {
    const L2 = this.list(), n = L2.filter((c) => this.picked.has(c.path)).length;
    return html`${head("Close old cases", "list-checks")}<div class="dlg" data-s="dlg"><p>${many(L2.length, "case has", "cases have")} been open for more than 30 days. Pick the ones that are finished.</p><div><label class="all"><input type="checkbox" class="ck" data-all data-k="t-all"${L2.length && n === L2.length ? raw(" checked") : ""}> Select all</label><div class="rows">${L2.map((c) => html`<label><input type="checkbox" class="ck" data-old="${c.path}" data-k="t-${c.path}"${this.picked.has(c.path) ? raw(" checked") : ""}>${tile(c.kind)}<span class="g"><b>${c.title}</b><span class="dim sm">${c.id || "No number"}, created ${day(madeAt(c))}, ${this.d.s.statuses[c.col].label}</span></span></label>`)}</div></div>
<label class="f">Verdict for these${pick("verdict", [["", "Leave empty"], ...VERDICTS.map((v) => v[1])], this.verdict, "Verdict for these", { c: "edged" })}</label>
<p class="dim sm">Each note is set to Done. The resolved time stays empty, because the real time is not known. Nothing is moved or deleted.</p><footer>${btn("Cancel", "close", { k: "cancel" })}${btn(n ? `Close ${many(n, "case")}` : "Close cases", "go", { c: "main", off: !n })}</footer></div>`;
  }
  change(_, e) {
    const t = e.target;
    if (t.matches("select")) {
      this.verdict = t.value;
      return;
    }
    if (t.matches("[data-all]")) this.picked = new Set(t.checked ? this.list().map((c) => c.path) : []);
    else if (t.dataset.old) {
      if (t.checked) this.picked.add(t.dataset.old);
      else this.picked.delete(t.dataset.old);
    }
    this.draw();
  }
  async finish(L2) {
    const { d, verdict } = this, to = d.s.statuses.find((x) => x.done);
    await d.act(async () => {
      const back2 = [], all = async () => {
        for (const u of back2) await u();
      };
      try {
        for (const c of L2) back2.push(await d.cases.save(c.path, { status: to.id, progress: 100, completed: iso(Date.now()).slice(0, 10), ...verdict ? { verdict: idOf(VERDICTS, verdict) } : {} }));
      } catch (e) {
        await all();
        throw e;
      }
      return all;
    }, `${many(L2.length, "case")} closed`);
  }
};
var Unread = class extends Win {
  store;
  constructor(d, store2 = d.cases) {
    super(d);
    this.store = store2;
    this.does.goto = (a) => {
      this.close();
      return d.plugin.openNote(a);
    };
  }
  label() {
    return "Notes that cannot be read";
  }
  html() {
    const L2 = [...this.store.broken];
    return html`${head("Notes that cannot be read", "warning")}<div class="dlg" data-s="dlg"><p>${many(L2.length, "note is", "notes are")} missing from the board, because Obsidian cannot read the properties at the top. Open the note in Source mode to correct them. It then appears by itself.</p><div class="rows">${L2.map(([p, why]) => html`<div><span class="g wrapg"><b>${p.replace(/^.*\//, "").replace(/\.md$/, "")}</b><span class="dim sm">${why}</span></span>${btn("Open note", "goto", { a: p, c: "small" })}</div>`)}</div><footer>${btn("Close", "close", { c: "main", k: "done" })}</footer></div>`;
  }
};
var does4 = {
  unread: (d) => {
    new Unread(d).show("done");
  },
  open: (d, a) => openTicket(d, a),
  fix: (d, a, el) => openTicket(d, a, `w-${el.dataset.field}`),
  more,
  new: (d) => {
    const k = takeKept();
    new Ticket(d, k?.c ?? newCase(d.s), k?.t ?? { desc: "", next: "" }).show("w-title");
  },
  fil: (d, a) => {
    d.board.fil = d.board.fil === a ? "all" : a;
    d.board.more = {};
    d.draw();
  },
  clear: (d) => {
    Object.assign(d.board, { q: "", fil: "all", more: {} });
    d.fallback = "q";
    d.draw();
  },
  col: (d, a) => {
    d.board.col = +a;
    d.draw();
  },
  grp: (d, a) => {
    d.board.open[+a] = !d.board.open[+a];
    d.board.more[+a] = 1;
    d.draw();
  },
  more50: (d, a) => {
    const list4 = () => [...d.root.querySelectorAll(`.col[data-col="${+a}"] .case .open`)], n = list4().length;
    d.board.more[+a] = (d.board.more[+a] || 1) + 1;
    d.draw();
    if (d.root.doc.activeElement === d.root.doc.body) list4()[n]?.focus();
  },
  tidy: (d) => {
    new TidyUp(d).show("t-all");
  }
};
function input2(d, e) {
  const t = e.target;
  if (t.dataset.k === "q") {
    d.board.q = t.value;
    d.board.more = {};
    d.draw();
  }
}
function key2(d, e) {
  const t = e.target;
  if (e.key === "Escape" && t.dataset.k === "q" && d.board.q) {
    d.board.q = "";
    d.draw();
    return true;
  }
  return walkCards(d, e, (p) => d.cases.get(p), (c, to) => moveTo2(d, c, to));
}
function walkCards(d, e, get, move3) {
  const t = e.target, step2 = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step2 || !t.matches(".case .open")) return false;
  const c = get(t.dataset.a), side2 = /Left|Right/.test(e.key), C = [...t.closest(".cols").querySelectorAll(".col")], at2 = C.indexOf(t.closest(".col"));
  if (!c) return false;
  if (e.shiftKey) {
    if (e.repeat) return true;
    const to = C[at2 + step2];
    if (side2 && to) void move3(c, +to.dataset.col);
    return true;
  }
  if (!side2) {
    const L2 = [...t.closest(".list").querySelectorAll(".open")];
    L2[L2.indexOf(t) + step2]?.focus();
    return true;
  }
  const y = t.getBoundingClientRect().top, off = (x) => Math.abs(x.getBoundingClientRect().top - y);
  for (let i = at2 + step2; C[i]; i += step2) {
    const L2 = [...C[i].querySelectorAll(".case .open")].filter((x) => x.checkVisibility());
    if (L2.length) {
      L2.reduce((a, b) => off(b) < off(a) ? b : a).focus();
      break;
    }
  }
  return true;
}
var drag2 = (d, el) => dragCards(d, el, "Board", (p) => d.cases.get(p), (c, to) => moveTo2(d, c, to), more);
function dragCards(d, el, tab, get, move3, menu2) {
  let path = "";
  const end = () => {
    path = "";
    for (const k of el.querySelectorAll(".over,.drag")) k.classList.remove("over", "drag");
  }, near2 = (e, q) => e.target?.closest?.(q) ?? null;
  el.addEventListener("contextmenu", (e) => {
    const c = d.tab === tab ? near2(e, ".case") : null;
    if (!c) return;
    e.preventDefault();
    e.stopPropagation();
    menu2(d, c.dataset.n, c.querySelector(".more"));
  });
  el.addEventListener("dragstart", (e) => {
    const c = d.tab === tab ? near2(e, ".case") : null;
    if (!c || !e.dataTransfer) return;
    path = c.dataset.n;
    const x = get(path);
    e.dataTransfer.setData("text/plain", x ? x.id || x.title : "");
    e.dataTransfer.effectAllowed = "move";
    d.root.win.setTimeout(() => c.addClass("drag"));
    c.addEventListener("dragend", end, { once: true });
  });
  el.addEventListener("dragover", (e) => {
    if (!path) return;
    const c = near2(e, ".col");
    for (const k of el.querySelectorAll(".col.over")) if (k !== c) k.classList.remove("over");
    if (c) {
      e.preventDefault();
      e.stopPropagation();
      c.classList.add("over");
    }
  });
  el.addEventListener("drop", (e) => {
    const c = near2(e, ".col"), p = path;
    if (!p || !c) return;
    e.preventDefault();
    e.stopPropagation();
    path = "";
    const x = get(p);
    if (x) void move3(x, +c.dataset.col);
  });
  el.addEventListener("dragend", end);
}
function tick2(d) {
  const now3 = Date.now();
  for (const e of d.root.querySelectorAll("[data-sla]")) {
    const c = d.cases.get(e.dataset.sla), k = c && live(c, d.s, now3);
    if (!k || k.end || k.off) continue;
    const t = e.lastElementChild;
    if (t.textContent !== k.short) t.textContent = k.short;
    if (!e.classList.contains(k.cls)) e.className = `sla ${k.cls}`;
    const v = `${k.late ? 100 : Math.round(k.share * 100)} 100`, r = e.querySelectorAll("circle")[1];
    if (r && r.getAttribute("stroke-dasharray") !== v) r.setAttribute("stroke-dasharray", v);
  }
}

// src/ui/boards.ts
var COLOURS = [["#2f6bff", "Blue"], ["#8b47f5", "Purple"], ["#d92e84", "Pink"], ["#d42346", "Red"], ["#ff7a1a", "Orange"], ["#10803f", "Green"], ["#0b7f9c", "Teal"], ["#66717c", "Grey"]];
var dot = (b) => html`<i class="bdot ${b ? "" : "all"}" aria-hidden="true"${b ? html` style="--t:${b.colour || COLOURS[0][0]}"` : ""}></i>`;
var openBoard = (d, B = d.tasks.boards()) => B.find((b) => b.id === d.work.area);
function open(d, id) {
  d.work.area = d.s.board = id;
  d.work.more = {};
  d.work.col = -1;
  d.plugin.save();
  d.draw();
}
var switcher = (at2) => html`<button type="button" class="btn hasmenu bsw" data-do="boards" data-k="boards" aria-haspopup="menu" aria-expanded="false" title="${at2?.title ?? "All boards"}"><span class="vh">Board: </span>${dot(at2)}<span class="cut">${at2?.title ?? "All boards"}</span>${icon("caret-down")}</button>`;
function menu(d, _, from) {
  const B = d.tasks.boards(), at2 = openBoard(d, B), one2 = at2?.path ? at2 : null;
  d.menu(from, [
    { t: "All boards", html: dot(), on: !at2, go: () => open(d, "") },
    ...B.map((b) => ({ t: b.title, html: dot(b), on: b === at2, go: () => open(d, b.id) })),
    "-",
    { t: "New board", i: "plus", go: () => {
      new BoardWin(d).show("b-name");
    } },
    one2 && { t: "Edit board", i: "note-pencil", go: () => {
      new BoardWin(d, one2).show("b-name");
    } },
    one2 && one2 !== B[0] && { t: "Delete board", i: "trash", go: () => ask2(d, one2, B[0], from) }
  ], "Boards");
}
function ask2(d, b, main, from) {
  const n = d.tasks.all().filter((t) => t.project === b.id).length;
  d.menu(from, [{ p: `Delete the board "${b.title}"? ${n ? `Its ${many(n, "task")} will move to ${main.title}.` : "There is nothing on it."}` }, { t: "Cancel", i: "x", go: () => void 0 }, { t: "Delete board", i: "trash", go: () => d.act(async () => {
    const u = await d.tasks.dropBoard(b.id);
    open(d, n ? main.id : "");
    return async () => {
      await u();
      open(d, b.id);
    };
  }, `${b.title} deleted${n ? `. Its ${many(n, "task")} moved to ${main.title}` : ""}`) }], `Delete ${b.title}`);
}
function moveItem(d, t, from) {
  const B = d.tasks.boards(), at2 = d.tasks.boardOf(B)(t);
  if (B.length < 2 || d.tasks.parentOf(t)) return false;
  return { t: "Move to another board", i: "kanban", go: () => d.menu(from, B.map((b) => ({ t: b.title, html: dot(b), on: b === at2, go: () => b === at2 ? void 0 : d.act(() => d.tasks.move(t.path, b.id), `Moved to ${b.title}`) })), "Move to another board") };
}
var BoardWin = class extends Win {
  name;
  colour;
  busy = false;
  bad = "";
  b;
  constructor(d, b) {
    super(d);
    this.b = b;
    this.name = b?.title ?? "";
    const used = d.tasks.boards().map((x) => x.colour || COLOURS[0][0]);
    this.colour = b ? b.colour : (COLOURS.find((c) => !used.includes(c[0])) ?? COLOURS[0])[0];
    this.back = "boards";
    this.does.colour = (a) => {
      this.colour = a;
      this.draw();
    };
    this.does.save = () => this.save();
  }
  label() {
    return this.b ? "Edit board" : "New board";
  }
  html() {
    const now3 = this.colour || COLOURS[0][0], own3 = COLOURS.some((c) => c[0] === now3) ? COLOURS : [[now3, "Its own colour"], ...COLOURS];
    return html`${head(this.label(), "kanban")}<div class="dlg" data-s="dlg">${this.b ? "" : html`<p>A board has its own tasks, requests and goals, in the same columns as your other boards.</p>`}
<label class="f">Name<input class="fld" data-f="name" data-k="b-name" value="${this.name}" placeholder="For example: Detection engineering" autocomplete="off" maxlength="60" aria-describedby="socd-bbad"${this.bad ? raw(' aria-invalid="true"') : ""}><span class="bad" id="socd-bbad" role="alert">${this.bad}</span></label>
<div class="f"><p id="socd-bcol">Colour</p><div class="swatches" role="radiogroup" aria-labelledby="socd-bcol">${own3.map(([c, n]) => html`<button type="button" role="radio" aria-checked="${tf(c === now3)}" aria-label="${n}" title="${n}" data-do="colour" data-a="${c}" data-k="b-${c}" style="--t:${c}">${c === now3 ? icon("check") : ""}</button>`)}</div></div>
<footer>${btn("Cancel", "close", { k: "cancel" })}${btn(this.b ? "Save" : "Add board", "save", { c: "main", x: this.name.trim() ? raw("") : raw("disabled") })}</footer></div>`;
  }
  input(_, e) {
    const t = e.target;
    if (t.dataset.f !== "name") return;
    this.name = t.value;
    if (this.bad) {
      this.bad = "";
      this.draw();
    }
    const b = this.box.querySelector("[data-do=save]");
    if (b) b.disabled = !this.name.trim();
  }
  key(_, e) {
    const t = e.target;
    if (e.key === "Enter" && t.dataset.f === "name") {
      void this.save();
      return true;
    }
    const step2 = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step2 || !t.matches(".swatches button")) return false;
    const L2 = [...t.parentElement.querySelectorAll("button")], n = L2[(L2.indexOf(t) + step2 + L2.length) % L2.length];
    this.colour = n.dataset.a;
    n.focus();
    this.draw();
    return true;
  }
  async save() {
    const { d, b } = this, name2 = this.name.replace(/\s+/g, " ").trim(), { colour } = this, bad = d.tasks.badName(name2, b?.id);
    if (this.busy) return;
    if (bad) {
      this.bad = bad;
      this.draw();
      d.focusKey("b-name");
      return;
    }
    if (b && name2 === b.title && colour === b.colour) {
      this.close();
      return;
    }
    this.busy = true;
    const was = d.work.area;
    const ok = await d.act(async () => {
      if (b) return d.tasks.editBoard(b.id, name2, colour);
      const r = await d.tasks.newBoard(name2, colour);
      open(d, r.id);
      return async () => {
        await r.undo();
        if (d.work.area === r.id) open(d, was);
      };
    }, b ? "Board saved" : `${name2} added. New tasks go on this board`);
    this.busy = false;
    if (ok) {
      this.close();
    }
  }
};
var does5 = { boards: menu, newboard: (d) => {
  new BoardWin(d).show("b-name");
} };

// src/ui/intel.ts
var intel_exports = {};
__export(intel_exports, {
  after: () => after4,
  badge: () => badge2,
  change: () => change2,
  does: () => does7,
  draw: () => draw4,
  fresh: () => fresh3,
  input: () => input4,
  key: () => key4,
  watch: () => watch2
});

// src/ui/lookup.ts
var lookup_exports = {};
__export(lookup_exports, {
  does: () => does6,
  draw: () => draw3,
  input: () => input3,
  key: () => key3,
  toLookup: () => toLookup
});
var list3 = (w) => w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w[w.length - 1]}`;
var low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
var dot2 = (s) => /[.!?]$/.test(s) ? s : `${s}.`;
var now = (d) => d.plugin.lk.list[d.plugin.lk.sel];
var exact = (v, link) => {
  if (typeOf(v)) return [v];
  if (link && /^https?:/i.test(v)) try {
    return [new URL(v).href];
  } catch {
  }
  return split(v);
};
function toLookup(d, values, go = false) {
  const lk = d.plugin.lk;
  lk.text = values.map((v) => defang(refang(v))).join("\n");
  lk.given = { text: lk.text, values: values.flatMap((v) => exact(v.trim(), go)) };
  lk.msg = go ? "" : `${many(values.length, "indicator is", "indicators are")} ready. Nothing is sent until you press Look up.`;
  d.go("Lookup");
  d.focusKey("lkgo");
  if (go) void lk.start();
}
function say(d, e) {
  const s = d.plugin.lk.score(e);
  return [`${defang(e.v)} (${e.t || "not recognised"}): ${s.label}${s.n != null ? `, ${s.n} out of 100` : ""}`, ...s.rows.map((r) => `- ${r.n}: ${[r.a.head, ...r.a.more].map(dot2).join(" ")}`), ...s.skip.filter((x) => SOURCES[x[0]] && e.r[x[0]]).map((x) => `- ${x[0]}: ${x[1]}.`), ...s.fail.map((f) => `- ${f[0]}: no answer. ${f[1]}`), ...e.state === "done" ? [`Checked ${stamp(iso(e.at))} UTC`] : []].join("\n");
}
function detail(d, e) {
  const lk = d.plugin.lk, s = lk.score(e), name2 = html`<h2 class="wrap ${e.v.length > 40 ? "long mono" : ""}">${defang(e.v)}</h2>`, box2 = (x) => html`<div class="scroll lkres ${lk.fresh ? "fresh" : ""}" data-s="lk-${e.v}">${x}</div>`;
  if (e.state === "checking") {
    const L2 = lk.asks(e), left3 = L2.filter((n) => !e.r[n]);
    return box2(html`<div class="band lband idle" aria-busy="true"><span class="sc xl sk"></span><div>${name2}<p class="vd">${left3.length === L2.length ? `Checking ${many(L2.length, "source")}` : `Waiting for ${list3(left3)}`}</p><p class="dim">${e.t}</p></div></div><div class="body"><section><h3 class="vh">Sources</h3>${L2.map((n) => {
      const r = e.r[n];
      return html`<div class="src"><h4>${n}</h4><div>${r ? html`<p class="fnd">${"fail" in r ? "No answer" : r.head}</p><p class="dim">${"fail" in r ? r.fail : r.more[0]}</p>` : e.wait[n] ? html`<p class="dim">${e.wait[n]}.</p>` : raw('<div aria-hidden="true"><p class="sk" style="width:60%">Finding</p><p class="sk" style="width:38%;margin-top:8px">Reason</p></div>')}</div>${r ? raw("<span></span>") : raw('<span class="sk" aria-hidden="true">Points</span>')}</div>`;
    })}</section></div>`);
  }
  if (e.state !== "done") return box2(html`<div class="band lband idle"><span class="sc xl">${icon(s.icon)}</span><div>${name2}<p class="vd">${s.label}</p><p>${e.state === "own" ? `This is ${e.own === "company" ? "one of our own addresses" : "an internal address"}, so nothing was sent to any outside source. Check it in CrowdStrike or Wiz instead.` : e.state === "odd" ? "This does not look like an IP, domain, URL, hash or email address. Check it for typing mistakes." : `Recognised as ${/^[aeiou]/i.test(e.t) ? "an" : "a"} ${phrase(e.t)}. Press Look up to check it.`}</p></div></div>${e.t ? html`<div class="body"><section><h3>In your notes</h3>${seen(d, e)}</section></div>` : ""}`);
  const bad = s.rows.filter((r) => r.a.worry || r.share >= 0.2), zone = s.n == null ? -1 : s.n >= 60 ? 2 : s.n >= 20 ? 1 : 0, facts2 = /* @__PURE__ */ new Map();
  for (const n of NAMES) {
    const r = e.r[n];
    if (r && !("fail" in r)) {
      for (const [k, v] of r.facts ?? []) if (!facts2.has(k)) facts2.set(k, v);
    }
  }
  const asked = NAMES.filter((n) => e.r[n]), why = s.fail.length && s.n == null ? `${list3(s.fail.map((f) => f[0]))} did not answer, so a low score here would not mean it is safe.` : !asked.length ? "No source was asked, because no key is saved for this type of indicator. Add one in Sources and keys." : s.n == null ? s.rows.length ? "Only the site this link is on was checked, not the link itself, so this does not say the page is safe. Links that hold one of our own addresses are never sent whole." : "None of the sources has a record of it. That does not prove it is safe." : bad.length ? `${bad.length} of ${many(s.rows.length, "source")} raised a concern. Strongest: ${s.rows[0].n}, ${low(s.rows[0].a.head)}.` : `${s.rows.length === 1 ? `${s.rows[0].n} did not raise a concern` : `None of the ${s.rows.length} sources raised a concern`}. That does not prove it is safe.`;
  return box2(html`<div class="band lband ${s.cls}"><span class="sc xl" role="img" aria-label="${s.n != null ? `Score ${s.n} out of 100` : "No score"}">${s.n ?? icon(s.icon)}</span><div>${name2}<p class="vd">${icon(s.icon)}${s.label}</p><p>${why}</p><p class="dim sm">${e.t}, checked ${when(e.at)}</p><div class="acts">${asked.length ? html`${btn("Copy result", "lkcopy", { c: "main", i: "copy" })}<button type="button" class="btn hasmenu" data-do="lkcase" data-k="lkcase" aria-haspopup="menu" aria-expanded="false">Add to case${icon("caret-down")}</button>` : btn("Sources and keys", "sources", { c: "main", i: "gear-six", k: "sources2" })}${btn("Check again", "lkagain", { i: "arrows-clockwise" })}</div></div></div>
<div class="body">${s.fail.map((f) => html`<div class="fail" role="status">${icon("warning")}<p><b>${f[0]} did not answer.</b> ${f[1]}</p>${btn("Try again", "lkagain", { c: "small", k: `again-${f[0]}` })}</div>`)}
${s.rows.length || s.skip.length ? html`<section><h3>${s.n == null ? "What we have so far" : `Why it scored ${s.n}`}</h3>${s.n == null ? "" : html`<div class="scale" role="img" aria-label="${s.n} on a scale of 0 to 100. Under 20 is no threat found, 20 to 59 is suspicious, 60 and over is likely malicious."><div class="z">${["#12a35c", "#ffc81f", "#dd1730"].map((c, i) => html`<i style="--zc:${c}" class="${i === zone ? "on" : ""}"></i>`)}</div><div class="m" style="left:${Math.min(99.5, Math.max(0.5, s.n))}%"><b>${s.n}</b></div><div class="l" aria-hidden="true"><span><b>0 to 19</b>No threat found</span><span><b>20 to 59</b>Suspicious</span><span><b>60 and over</b>Likely malicious</span></div></div>`}
<div>${s.rows.map((r) => html`<div class="src ${r.share >= 0.6 ? "late" : r.a.worry || r.share >= 0.2 ? "risk" : "ok"}"><h4>${r.n}</h4><div><p class="fnd">${r.a.head}</p><ul>${r.a.more.map((m2) => html`<li>${m2}</li>`)}</ul>${r.a.link ? html`<button type="button" class="lk sm" data-do="url" data-a="${r.a.link}" data-k="rep-${r.n}">Open on ${r.n}${icon("arrow-square-out")}</button>` : ""}</div><div><p class="pts num"><b>${r.pts}</b> <span class="dim">of ${r.max} points</span></p><div class="meter"><i style="width:${r.max ? r.pts / r.max * 100 : 0}%"></i></div></div></div>`)}</div>
${s.skip.length ? html`<p class="dim ruleup">Not counted: ${s.skip.map((k) => `${k[0]} (${k[1]})`).join(", ")}.</p>` : ""}</section>` : ""}
<div class="duo">${facts2.size ? html`<section><h3>About this ${phrase(e.t)}</h3><dl class="kv">${[...facts2].map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl></section>` : ""}<section><h3>In your notes</h3>${seen(d, e)}</section></div>
${s.n == null ? "" : html`<details><summary class="dim" data-k="how">${icon("caret-down")}How the score is worked out</summary><p class="dim how">Each source can add a set number of points: ${s.rows.map((r) => `${r.n} ${r.max}`).join(", ")}. VirusTotal gives all of its points once 10 vendors flag something. This one got ${s.got} of ${s.of} possible points, which is ${s.of ? Math.round(s.got / s.of * 100) : 0} out of 100. If any source raises a concern, the score is at least 20. You can change the points in Sources and keys.</p></details>`}</div>`);
}
function seen(d, e) {
  if (!e.seen) return raw('<p class="dim up">Searching your notes.</p>');
  if (!e.seen.length) return raw('<p class="dim up">Not in any of your case or hunt notes.</p>');
  return html`<dl class="kv">${e.seen.slice(0, 6).map((p) => {
    const c = d.cases.get(p), h = d.plugin.hunts.get(p), file = p.replace(/^.*\//, "").replace(/\.md$/, "");
    return html`<dt>${c ? c.id || "Case" : h ? "Hunt" : "Note"}</dt><dd>${c ? c.title : h ? h.title : file}<br><button type="button" class="lk" data-do="${c ? "open" : h ? "hunt" : "note"}" data-a="${p}" data-k="seen-${p}">${c ? "Open ticket" : h ? "Open hunt" : "Open note"}</button></dd>`;
  })}</dl>${e.seen.length > 6 ? html`<p class="dim up">And ${many(e.seen.length - 6, "more note")}.</p>` : ""}`;
}
function draw3(d) {
  const lk = d.plugin.lk, L2 = lk.list, e = now(d), keys = NAMES.filter(lk.hasKey).length;
  const left3 = html`<div class="lq scroll" data-s="lq"><textarea class="box mono" data-find data-k="lktext" spellcheck="false" aria-label="Indicators to look up" placeholder="Paste IPs, domains, URLs or hashes, one per line">${lk.text}</textarea>${btn("Look up", "lkgo", { c: "main", i: "magnifying-glass" })}<p class="dim sm">${lk.msg || (keys ? "Nothing is sent until you press Look up. Our own addresses are never sent." : "No keys saved yet, so only your own notes are searched. Add your keys in Sources and keys.")}</p>
${L2.length ? html`<div class="lqh"><h2>${many(L2.length, "result")}</h2>${btn("Copy all", "lkall", { c: "small" })}</div><div class="hits" data-s="hits">${L2.map((l, i) => {
    const r = lk.score(l);
    return html`<button type="button" class="hit ${r.cls}" data-do="lksel" data-a="${i}" data-k="hit-${i}"${i === lk.sel ? raw(' aria-current="true"') : ""}><span class="sc ${l.state === "checking" ? "sk" : ""}">${l.state === "checking" ? "" : r.n ?? icon(r.icon)}</span><div><b title="${defang(l.v)}">${defang(l.v)}</b><span>${r.label}</span></div></button>`;
  })}</div>` : ""}${btn("Sources and keys", "sources", { i: "gear-six", c: "small" })}</div>`;
  return html`<div class="split lkp">${left3}${e ? detail(d, e) : empty("magnifying-glass", "Check an indicator", "Paste an IP, domain, URL or hash. You get one score, the reasons behind it, and where it appears in your own notes.")}</div>`;
}
function input3(d, e) {
  const t = e.target;
  if (t.dataset.k === "lktext") d.plugin.lk.text = t.value;
}
function key3(d, e) {
  if (!(e.metaKey || e.ctrlKey) || e.key !== "Enter" || e.target.dataset.k !== "lktext") return false;
  void d.plugin.lk.start();
  return true;
}
var Sources = class extends Win {
  editing = "";
  value = "";
  old = [];
  constructor(d) {
    super(d);
    void this.look();
    Object.assign(this.does, {
      key: (a) => {
        this.editing = a;
        this.value = "";
        this.draw();
        d.focusKey("newkey");
      },
      nokey: () => {
        const k = this.editing;
        this.editing = "";
        this.draw();
        d.focusKey(`key${k}`);
      },
      savekey: () => this.save(),
      delkey: (a) => {
        const n = a, was = keyOf2(d.app, n);
        return d.act(() => {
          setKey(d.app, n, "");
          this.editing = "";
          return () => setKey(d.app, n, was);
        }, `${n} key removed`);
      },
      copykeys: async () => {
        const L2 = await copyKeys(d.app);
        this.old = [];
        this.draw();
        d.draw();
        d.toast(`${many(L2.length, "key")} copied from Responder`);
      }
    });
  }
  async look() {
    this.old = await keysInResponder(this.d.app);
    if (this.old.length) this.draw();
  }
  label() {
    return "Sources and keys";
  }
  html() {
    const { d } = this, p = d.s.points;
    return html`${head("Sources and keys", "gear-six")}<div class="dlg" data-s="dlg"><p>Keys are kept in Obsidian's own secret storage on this computer, not in the plugin's settings file. Points decide how much each source counts towards the score.</p>
${this.old.length ? html`<div class="fail">${icon("key")}<p>Responder already has a key for ${list3(this.old)}.</p>${btn("Copy here", "copykeys", { c: "small" })}</div>` : ""}<div class="rows">${NAMES.map((n) => {
      const has3 = !!keyOf2(d.app, n), points = html`<label class="sm pt"><input type="number" class="box num" min="0" max="100" data-pts="${n}" data-k="pts-${n}" value="${p[n]}"${has3 ? "" : raw(" disabled")} aria-label="Points for ${n}">points</label>`;
      return this.editing === n ? html`<div class="keyrow"><span class="g"><b>${n}</b><span class="dim sm">Paste the key from ${SOURCES[n].site}</span></span><input type="password" class="box mono" data-key data-k="newkey" value="${this.value}" aria-label="Key for ${n}" autocomplete="off" spellcheck="false">${btn("Save key", "savekey", { c: "main small" })}${has3 ? btn("Remove", "delkey", { a: n, c: "small" }) : ""}${btn("Cancel", "nokey", { c: "small" })}</div>` : html`<div><span class="g"><b>${n}</b><span class="dim sm">${SOURCES[n].what}</span></span><span class="sm has ${has3 ? "ok" : "idle"}">${icon(has3 ? "check-circle" : "circle")}${has3 ? "Key saved" : "No key"}</span>${btn(has3 ? "Change" : "Add key", "key", { a: n, c: "small" })}${SOURCES[n].points || p[n] ? points : raw('<span class="sm dim pt">facts only</span>')}</div>`;
    })}</div><footer>${btn("Done", "close", { c: "main", k: "done" })}</footer></div>`;
  }
  save() {
    const n = this.editing;
    if (!n) return;
    const v = this.value.trim();
    if (!v) return this.d.toast("Paste the key first");
    setKey(this.d.app, n, v);
    this.editing = "";
    this.value = "";
    this.draw();
    this.d.draw();
    this.d.toast(`${n} key saved`);
    this.d.focusKey(`key${n}`);
  }
  input(_, e) {
    const t = e.target;
    if (t.matches("[data-key]")) this.value = t.value;
  }
  change(d, e) {
    const t = e.target;
    if (!t.dataset.pts) return;
    d.s.points = { ...d.s.points, [t.dataset.pts]: Math.min(100, Math.max(0, Math.round(+t.value) || 0)) };
    d.plugin.save();
    this.draw();
    d.draw();
  }
  key(_, e) {
    if (e.key !== "Enter" || !e.target.matches("[data-key]")) return false;
    this.save();
    return true;
  }
};
var does6 = {
  lkgo: (d) => {
    void d.plugin.lk.start();
  },
  lkagain: (d) => {
    const e = now(d);
    if (e) void d.plugin.lk.start(e.state === "done" ? e : void 0);
  },
  sources: (d) => {
    new Sources(d).show("done");
  },
  note: (d, a) => d.plugin.openNote(a),
  lksel: (d, a) => {
    d.plugin.lk.sel = +a;
    d.plugin.lk.fresh = false;
    d.draw();
    d.root.querySelector(".lkres")?.scrollTo(0, 0);
  },
  lkcopy: (d) => {
    const e = now(d);
    return e && d.copy(say(d, e), "Result copied, with addresses made safe");
  },
  lkall: (d) => d.copy(d.plugin.lk.list.map((e) => say(d, e)).join("\n\n"), `${many(d.plugin.lk.list.length, "result")} copied`),
  lkcase: (d, _a, el) => {
    const e = now(d);
    if (!e) return;
    const s = d.plugin.lk.score(e), line4 = `${defang(e.v)}: ${low(s.label)}${s.n != null ? `, ${s.n} out of 100` : ""}. ${s.rows.map((r) => `${r.n}: ${dot2(low(r.a.head))}`).join(" ")}`.trim(), L2 = openCases(d.cases.top(), d.s);
    d.menu(el, [{ p: L2.length ? "Add this result to" : "There is no open case on your board." }, ...L2.map((c) => ({ t: `${nameOf(c)} ${c.id ? c.title : ""}`.trim().slice(0, 48), html: tile(c.kind), go: () => d.act(async () => {
      const t = await d.cases.texts(c.path), undo = await d.cases.saveText(c.path, "Summary", `${t.desc}${t.desc ? "\n\n" : ""}${line4}`);
      try {
        const back2 = await d.cases.iocs(c.path, ...addition([{ type: typeFor(e.v), value: e.v, note: "" }]));
        return async () => {
          await back2();
          await undo();
        };
      } catch (x) {
        await undo();
        throw x;
      }
    }, `Added to ${nameOf(c)}`, ["Open", () => openTicket(d, c.path)]) }))], "Add to case");
  }
};

// src/ui/intel.ts
var FILTERS2 = ["All", "Unread", "High and above"];
var VIEWS = [["Reader", "newspaper"], ["Table", "table"]];
var fresh3 = () => ({
  q: "",
  fil: "All",
  state: "",
  path: "",
  all: {},
  more: 1,
  /** A hunt was opened from the table. The table is still the chosen view, and at is where it was scrolled to. */
  peek: false,
  at: null,
  sort: "date",
  down: true,
  wide: {}
});
var asTable = (d) => d.s.intelView === "Table" && !d.intel.peek;
var value = (i) => (i[1] ?? "").replace(/`/g, "").trim();
var usable = (x) => x.ioc.map(value).filter((v) => typeOf(refang(v)));
var group = (date4) => {
  const t = Date.now();
  return !date4 ? "No date" : date4 === iso(t).slice(0, 10) ? "Today" : date4 === iso(t - DAY).slice(0, 10) ? "Yesterday" : day(date4);
};
var now2 = (d) => d.plugin.hunts.get(d.intel.path);
var fits = (d, h, sev) => d.intel.fil === "All" || (d.intel.fil === "Unread" ? !!h && (!d.plugin.hunts.isRead(h) || h.path === d.intel.path && !asTable(d)) : /critical|high/i.test(sev));
var inState = (d, t) => !d.intel.state || stateOf(t) === d.intel.state;
var norm = (t) => refang(t).replace(/hxxp/gi, "http").toLowerCase();
var has2 = (d, t) => {
  const q = norm(d.intel.q).trim();
  return !q || norm(t.join(" ")).includes(q);
};
var listed2 = (d, i) => fits(d, i, i.sev) && inState(d, d.plugin.hunts.status(i)) && has2(d, [i.title, i.src, ...i.sum, ...i.ioc.map(value), ...i.att.map((a) => `${a[1]} ${a[2]}`)]);
function draw4(d) {
  const st2 = d.intel, { hunts } = d.plugin, all = hunts.all();
  if (!hunts.ready) return empty("newspaper", "Reading your hunt notes", "This takes a moment the first time.");
  const table3 = asTable(d), lost = missing(d, "hunts");
  if (!all.length && !(table3 && hunts.lines().length)) return empty("newspaper", lost ? "The hunts folder is not there" : "No hunt notes yet", lost ? `The settings say ${d.s.hunts}, and this vault has no folder with that name.` : `They are read from ${d.s.hunts}. When a new one is added there, it shows up here by itself. The folder can be changed in the plugin's settings.`, warn(d, "hunts"));
  const bar2 = html`<div class="bar ibar"><div class="find">${icon("magnifying-glass")}<input type="search" data-find data-k="iq" placeholder="Find a hunt or indicator" aria-label="Find a hunt or indicator" value="${st2.q}"><kbd>/</kbd></div><div class="fil" role="group" aria-label="Filter intel">${FILTERS2.map((f) => html`<button type="button" data-do="ifil" data-a="${f}" data-k="ifil-${f}" aria-pressed="${tf(f === st2.fil)}">${f}</button>`)}</div>${pick("istate", [["", "Any status"], ...STATES.map((s) => [s, `${say2(s)} (${all.filter((h) => hunts.state(h) === s).length})`])], st2.state, "Status", { c: "edged istate" })}${warn(d, "hunts") || warn(d, "tracker")}
${table3 ? html`${btn(html`Columns${icon("caret-down")}`, "icols", { c: "hasmenu", x: raw('aria-haspopup="menu" aria-expanded="false"') })}${btn(html`<span class="t">Copy table</span>`, "icopy", { i: "copy", x: raw('aria-label="Copy table"') })}` : ""}<div class="seg" role="group" aria-label="Show as">${VIEWS.map(([v, i]) => html`<button type="button" data-do="iview" data-a="${v}" data-k="iview-${v}" aria-pressed="${tf(v === "Table" === table3)}" aria-label="${v}">${icon(i)}<span class="t">${v}</span></button>`)}</div></div>`;
  const none = html`<p class="empty">No hunts match${st2.q ? ` "${st2.q}"` : ""}. <button type="button" class="lk" data-do="iclear" data-k="iclear">Clear</button></p>`;
  if (table3) return html`${bar2}${grid2(d, rowsOf3(d), none)}`;
  const show3 = all.filter((i) => listed2(d, i));
  if (show3.length && !show3.some((i) => i.path === st2.path)) st2.path = show3[0].path;
  const x = show3.length ? now2(d) : void 0;
  if (x) hunts.markRead(x);
  const cap = st2.more * 60, list4 = show3.slice(0, cap), days = [...new Set(list4.map((i) => group(i.date)))];
  return html`${bar2}<div class="split intel"><div class="il"><div class="scroll" data-s="il">${days.map((g) => {
    const L2 = list4.filter((i) => group(i.date) === g);
    return html`<h2>${g}<span class="num">${L2.length}</span></h2>${L2.map((i) => {
      const old = hunts.isRead(i), is = hunts.state(i);
      return html`<button type="button" class="ti ${old ? "" : "new"} ${is === "Closed" ? "shut" : ""}" data-do="hunt" data-a="${i.path}" data-k="ti-${i.path}" data-sev="${i.sev}"${i === x ? raw(' aria-current="true"') : ""}><span class="dot"></span><b>${i.title}${old ? "" : raw('<span class="vh"> (unread)</span>')}</b><div>${sevTag(i.sev)}${is === "Open" ? "" : stateTag(is)}<span>${i.src}</span></div></button>`;
    })}`;
  })}${show3.length ? "" : none}${show3.length > cap ? btn(`Show more of ${show3.length - cap}`, "imore", { c: "small" }) : ""}</div></div>
${x ? article(d, x) : empty("newspaper", "Nothing to show", "Clear the search or the filter to see your hunts again.")}</div>`;
}
var LOOK2 = { Open: ["idle", "circle"], "In Progress": ["risk", "hourglass-medium"], Closed: ["ok", "check-circle"] };
var say2 = (s) => s === "In Progress" ? "In progress" : s;
var stateTag = (s) => html`<span class="st ${LOOK2[s][0]}">${icon(LOOK2[s][1])}${say2(s)}</span>`;
async function setState(d, h, to) {
  const was = h && d.plugin.hunts.state(h);
  if (!h || was === to) return;
  await d.act(() => d.plugin.hunts.setStatus(h, to), to === "Closed" ? "Hunt closed" : to === "In Progress" ? "Hunt is in progress" : "Hunt is open again");
}
function stateMenu(d, path, from, more4 = []) {
  const h = d.plugin.hunts.get(path);
  if (h) d.menu(from, [...more4, ...STATES.map((s) => ({ t: say2(s), on: d.plugin.hunts.state(h) === s, go: () => setState(d, h, s) })), "-", { t: "Open hunt note", i: "note-pencil", go: () => d.plugin.openNote(path) }], `Status of ${h.title}`);
}
function watch2(d, el) {
  el.addEventListener("contextmenu", (e) => {
    const on = e.target, t = d.tab === "Intel" ? on.closest(".ti,.trk tbody tr") : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    const td = on.closest("td"), picked = String(d.root.win.getSelection()).trim(), flat2 = (c) => c.innerText.replace(/\s+/g, " ").trim();
    const copy3 = td ? [{ t: picked ? "Copy selection" : "Copy cell", i: "copy", go: () => d.copy(picked || td.innerText.trim(), "Copied") }, { t: "Copy row", i: "table", go: () => d.copy([...t.children].map((c) => flat2(c)).join("	"), "Row copied") }] : [];
    if (t.dataset.a) stateMenu(d, t.dataset.a, t.matches(".ti") ? t : t.querySelector(".stb") ?? t, copy3.length ? [...copy3, "-"] : []);
    else d.menu(t, copy3, "Copy");
  });
}
function change2(d, e) {
  const t = e.target;
  if (t.dataset.f === "istate") {
    d.intel.state = t.value;
    d.intel.more = 1;
    d.draw();
  }
}
var WIDE = { date: 100, severity: 84, status: 118, source: 126, "threat type": 130, "hunt type": 86, "incident link": 102, iocs: 186, cve: 148, reference: 146, "hunt note": 146 };
var REST = 252;
var RANK = ["", "Low", "Medium", "High", "Critical"];
var sevOf = (t) => RANK.find((r) => r && t.toLowerCase().startsWith(r.toLowerCase())) ?? "";
var STATE = [[/^closed|^done/i, "ok", "check-circle"], [/progress/i, "risk", "hourglass-medium"], [/./, "idle", "circle"]];
var cols = (d) => d.plugin.hunts.cols().map((c) => [colKey(c), c.replace(/\s*\(.*\)$/, "")]).filter(([k]) => !d.s.intelHide.includes(k));
var val = (l, k) => l.v[k] || (k === "status" ? l.hunt?.status : k === "severity" ? l.hunt?.sev : "") || "";
function rowsOf3(d) {
  const { sort: k, down } = d.intel, rank3 = (l) => k === "date" ? l.date : k === "severity" ? String(RANK.indexOf(sevOf(val(l, k))) || "") : ((k === "hunt note" ? l.hunt?.title : void 0) ?? val(l, k)).toLowerCase();
  return d.plugin.hunts.lines().filter((l) => fits(d, l.hunt, val(l, "severity")) && inState(d, val(l, "status")) && has2(d, [l.hunt?.title ?? "", ...Object.values(l.v)])).sort((a, b) => {
    const x = rank3(a), y = rank3(b);
    return (!x !== !y ? x ? -1 : 1 : (down ? -1 : 1) * x.localeCompare(y, "en", { numeric: true })) || b.date.localeCompare(a.date);
  });
}
function few(d, L2, id) {
  const all = d.intel.wide[id], n = L2.length > 4 && !all ? 3 : L2.length;
  return html`${L2.slice(0, n).map((v) => html`<button type="button" class="chip" data-do="icp" data-a="${v}" title="Copy ${v}">${v}</button>`)}${L2.length > 4 ? html`<button type="button" class="lk sm" data-do="iwide" data-a="${id}" data-k="w-${id}">${all ? "Show less" : `${L2.length - n} more`}</button>` : ""}`;
}
function cell2(d, l, k) {
  const t = val(l, k), h = l.hunt;
  if (k === "date") return html`<span class="num">${group(l.date)}</span>`;
  if (k === "severity") {
    const v = sevOf(t);
    return v ? sevTag(v) : html`${t}`;
  }
  if (k === "status") {
    const s = STATE.find((x) => x[0].test(t));
    const body2 = s ? html`<span class="st ${s[1]}">${icon(s[2])}${t}</span>` : html``;
    return h ? html`<button type="button" class="stb hasmenu" data-do="istatus" data-a="${h.path}" data-k="is-st-${l.id}" aria-haspopup="menu" aria-expanded="false" title="Change the status"><span class="vh">Status: </span>${s ? body2 : "Set"}${icon("caret-down")}</button>` : body2;
  }
  if (k === "iocs") return few(d, items(t), `${l.id}:i`);
  if (k === "cve") return few(d, t.split(/[\s,;]+/).filter(Boolean), `${l.id}:c`);
  if (k === "reference") {
    const L2 = t.match(/https?:\/\/[^\s,;)\]>]+/g);
    return L2 ? html`${L2.map((u) => html`<button type="button" class="lk" data-do="url" data-a="${u}" title="${u}">${raw(esc2(u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "")).replace(/\./g, "<wbr>."))}</button>`)}` : html`${t}`;
  }
  if (k === "incident link") {
    const id = t.match(/\b(?:RQ|AKAM)[\w-]*\d/)?.[0], c = id ? d.cases.all().find((x) => x.id === id) : null;
    return c ? html`<button type="button" class="lk" data-do="open" data-a="${c.path}" data-k="io-${l.id}">${id}</button>` : md(t);
  }
  if (k === "hunt note") return h ? html`<button type="button" class="lk" data-do="hunt" data-a="${h.path}" data-k="ih-${l.id}">${h.title}${d.plugin.hunts.isRead(h) ? "" : raw('<span class="vh"> (unread)</span>')}</button>` : md(t);
  return md(t);
}
function grid2(d, L2, none) {
  const st2 = d.intel, C = cols(d), cap = st2.more * 60;
  const wide = (k) => L2.length && L2.every((l) => !val(l, k).trim()) ? Math.min(WIDE[k] ?? 88, 88) : WIDE[k], min = C.reduce((n, [k]) => n + (wide(k) ?? REST), 0);
  return html`<div class="trk scroll" data-s="it" tabindex="-1"><table style="min-width:${min}px"><colgroup>${C.map(([k]) => html`<col${wide(k) ? html` style="width:${wide(k)}px"` : ""}>`)}</colgroup><thead><tr>${C.map(([k, t]) => html`<th scope="col"${k === st2.sort ? html` aria-sort="${st2.down ? "descending" : "ascending"}"` : ""}><button type="button" data-do="isort" data-a="${k}" data-k="is-${k}">${t}${k === st2.sort ? icon(st2.down ? "arrow-down" : "arrow-up") : ""}</button></th>`)}</tr></thead>
<tbody>${L2.slice(0, cap).map((l) => {
    const h = l.hunt, fresh6 = !!h && !d.plugin.hunts.isRead(h);
    return html`<tr class="${l.off ? "off" : ""} ${fresh6 ? "new" : ""}" data-sev="${sevOf(val(l, "severity"))}"${h ? html` data-do="hunt" data-a="${h.path}"` : ""}>${C.map(([k]) => html`<td data-c="${k}">${cell2(d, l, k)}</td>`)}</tr>`;
  })}</tbody></table>${L2.length ? "" : none}${L2.length > cap ? btn(`Show more of ${L2.length - cap}`, "imore", { c: "small" }) : ""}</div>`;
}
function copyTable(d) {
  const C = cols(d), L2 = rowsOf3(d), one2 = (t) => t.replace(/\s+/g, " ").trim();
  const plain4 = (l, k) => k === "hunt note" ? l.hunt?.title ?? "" : k === "date" && l.date ? l.date.split("-").reverse().join("/") : val(l, k).replace(/\*\*|`/g, "");
  const page2 = `<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse"><thead><tr>${C.map((c) => `<th align="left" valign="top">${esc2(c[1])}</th>`).join("")}</tr></thead><tbody>${L2.map((l) => `<tr>${C.map(([k]) => {
    const t = esc2(plain4(l, k));
    return `<td valign="top" style="mso-number-format:'\\@'">${l.off ? `<s>${t}</s>` : t || "&nbsp;"}</td>`;
  }).join("")}</tr>`).join("")}</tbody></table>`;
  return d.copyTable(page2, [C.map((c) => c[1]), ...L2.map((l) => C.map(([k]) => one2(plain4(l, k))))].map((r) => r.join("	")).join("\n"), `${many(L2.length, "row")} copied. Paste ${L2.length === 1 ? "it" : "them"} into Teams or Excel`);
}
function article(d, x) {
  const all = d.intel.all[x.path], open2 = (f) => d.plugin.hunts.byName(f), M2 = (t) => md(t, open2), listed3 = huntListed(d, x), ok = usable(x).length;
  const sec = (id, ic, t, body2, acts = "") => body2 ? html`<section data-part="${id}"><h3>${icon(ic)}${t}${acts ? html`<span class="acts">${acts}</span>` : ""}</h3>${body2}</section>` : "", kv = (L2) => L2.length ? html`<dl class="kv">${L2.map((k) => html`<dt>${M2(k[0])}</dt><dd>${M2(k[1] ?? "")}</dd>`)}</dl>` : "";
  const parts4 = [["sum", "What happened", x.sum.length], ["imp", "Affects us?", x.imp || x.rel.length], ["did", "Checks", x.done.length], ["key", "Key details", x.key.length], ["ioc", "Indicators", x.ioc.length || x.none.length], ["att", "Techniques", x.att.length], ["q", "Queries", x.q.length]].filter((p) => p[2]);
  return html`<article class="art scroll" data-s="art-${x.path}" data-sev="${x.sev}"><header class="band"><div class="meta">${sevTag(x.sev)}<span class="dim">${x.date ? `${day(x.date)}, ` : ""}${x.src}</span></div><h2>${x.title}</h2><div class="acts"><div class="seg states" role="radiogroup" aria-label="Status of this hunt">${STATES.map((s) => html`<button type="button" role="radio" aria-checked="${tf(s === d.plugin.hunts.state(x))}" data-do="iset" data-a="${s}" data-k="iset-${s}">${icon(LOOK2[s][1])}${say2(s)}</button>`)}</div>${btn("Open hunt note", "note", { a: x.path, c: "main", i: "note-pencil" })}${btn(listed3 ? "In the handover" : "Add to handover", "addti", { i: listed3 ? "check" : "clipboard-text", off: listed3 })}${x.url ? btn("Open article", "url", { a: x.url, i: "arrow-square-out" }) : ""}</div></header>
<div class="toc" role="group" aria-label="Jump to">${parts4.map((p) => html`<button type="button" data-do="jump" data-a="${p[0]}" data-k="j-${p[0]}">${p[1]}${p[0] === "ioc" && x.ioc.length ? ` ${x.ioc.length}` : p[0] === "q" ? ` ${x.q.length}` : ""}</button>`)}</div>
<div class="body">${sec("sum", "newspaper", "What happened", x.sum.length ? html`${x.sum.map((p) => html`<p class="lead">${M2(p)}</p>`)}` : "")}
${sec("imp", "shield-check", "Does it affect us?", x.imp || x.rel.length ? html`${x.imp ? html`<p class="say">${M2(x.imp)}</p>` : ""}${kv(x.rel)}` : "")}
${sec("did", "list-checks", "What has been checked", x.done.length ? html`<ul class="did">${x.done.map((t) => {
    const no = undone(t);
    return html`<li class="${no ? "no" : "yes"}">${icon(no ? "hourglass-medium" : "check-circle")}<span>${no ? raw('<span class="vh">Still open: </span>') : ""}${M2(t)}</span></li>`;
  })}</ul>` : "")}
${sec("key", "clipboard-text", "Key details", kv(x.key))}
${sec("ioc", "crosshair", x.ioc.length ? `Indicators (${x.ioc.length})` : "Indicators", x.ioc.length ? html`<table class="tbl"><thead><tr><th scope="col">Type</th><th scope="col">Value</th><th scope="col">Context</th><th><span class="vh">Actions</span></th></tr></thead><tbody>${(all ? x.ioc : x.ioc.slice(0, 8)).map((i, k) => {
    const v = value(i);
    return html`<tr><td>${i[0].replace(/^Hash \((.*)\)$/, "$1")}</td><td class="mono">${v}</td><td>${M2(i[2] ?? "")}</td><td><button type="button" class="ib" data-do="cpone" data-a="${k}" data-k="c1-${k}" aria-label="Copy ${v}" title="Copy">${icon("copy")}</button>${typeOf(refang(v)) ? html`<button type="button" class="ib" data-do="lkone" data-a="${k}" data-k="l1-${k}" aria-label="Look up ${v}" title="Look up">${icon("magnifying-glass")}</button>` : ""}</td></tr>`;
  })}</tbody></table>${x.ioc.length > 8 ? html`<button type="button" class="lk up" data-do="iocall" data-k="iocall">${all ? "Show the first 8" : `Show all ${x.ioc.length}`}</button>` : ""}${x.none.map((i) => i[2] ? html`<p class="dim up">${i[0]}: ${M2(i[2])}</p>` : "")}` : x.none.length ? html`<p>No indicators have been published. ${x.none.map((i) => html`${M2(i[2] ?? "")} `)}</p>` : "", x.ioc.length ? html`${btn("Copy all", "cpioc", { c: "small", i: "copy" })}${ok ? btn(`Look up ${ok}`, "lkioc", { c: "small", i: "magnifying-glass" }) : ""}` : "")}
${sec("att", "target", "Attack techniques", x.att.length ? html`<ul class="atts">${x.att.map((a) => html`<li><b>${a[1]}</b>${a[2]}<span>${a[0]}</span></li>`)}</ul>` : "")}
${sec("q", "code", `Hunting queries (${x.q.length})`, x.q.length ? html`${x.q.map((q, i) => html`<div class="qy"><details><summary data-k="qs-${x.path}-${i}">${icon("caret-down")}${q[0]}</summary><pre tabindex="0">${q[1]}</pre></details>${btn("Copy", "cpq", { a: i, c: "small", i: "copy", x: html`aria-label="Copy ${q[0]}"` })}</div>`)}` : "")}</div></article>`;
}
function badge2(d) {
  const n = d.plugin.hunts.unread();
  return n ? html`<span class="badge" title="${n} unread"><span class="vh">, </span>${n}<span class="vh"> unread</span></span>` : "";
}
function input4(d, e) {
  const t = e.target;
  if (t.dataset.k === "iq") {
    d.intel.q = t.value;
    d.intel.more = 1;
    d.draw();
  }
}
function key4(d, e) {
  if (e.key !== "Escape" || e.target.dataset.k !== "iq" || !d.intel.q) return false;
  d.intel.q = "";
  d.draw();
  return true;
}
function after4(d) {
  const st2 = d.intel, e = st2.at && asTable(d) ? d.root.querySelector(".trk") : null;
  if (e) {
    [e.scrollTop, e.scrollLeft] = st2.at;
    st2.at = null;
  }
}
var leave2 = (d) => {
  const e = asTable(d) ? d.root.querySelector(".trk") : null;
  if (e) d.intel.at = [e.scrollTop, e.scrollLeft];
};
function more2(d) {
  const all = () => [...d.root.querySelectorAll(".il .ti,.trk tbody tr")], n = all().length;
  d.intel.more++;
  d.draw();
  const e = d.root.doc.activeElement === d.root.doc.body ? all()[n] : null;
  (e?.matches("tr") ? e.querySelector("button") : e)?.focus();
}
var does7 = {
  hunt: (d, a, el) => {
    const sel = d.root.win.getSelection();
    if (!d.plugin.hunts.get(a) || String(sel) && el.contains(sel.anchorNode)) return;
    if (el.closest(".trk")) {
      d.plugin.hunts.markRead(d.plugin.hunts.get(a));
      d.draw();
      return d.plugin.openNote(a);
    }
    leave2(d);
    d.intel.path = a;
    d.intel.peek = d.s.intelView === "Table";
    if (d.tab !== "Intel" || !listed2(d, d.plugin.hunts.get(a))) Object.assign(d.intel, { q: "", fil: "All", state: "" });
    if (d.tab !== "Intel") d.go("Intel");
    else d.draw();
  },
  istatus: (d, a, el) => stateMenu(d, a, el),
  iset: (d, a) => setState(d, now2(d), a),
  iview: (d, a) => {
    leave2(d);
    d.intel.peek = false;
    if (d.s.intelView !== a) {
      d.s.intelView = a;
      d.plugin.save();
    }
    d.draw();
  },
  isort: (d, a) => {
    const st2 = d.intel;
    if (st2.sort === a) st2.down = !st2.down;
    else Object.assign(st2, { sort: a, down: a === "date" || a === "severity" });
    d.draw();
  },
  icols: (d, _, el) => d.menu(el, () => [...d.plugin.hunts.cols().map((c) => {
    const k = colKey(c), off = d.s.intelHide.includes(k);
    return { t: c.replace(/\s*\(.*\)$/, ""), on: !off, stay: true, go: () => {
      const { s } = d;
      if (!off && cols(d).length < 2) return;
      s.intelHide = off ? s.intelHide.filter((x) => x !== k) : [...s.intelHide, k];
      d.plugin.save();
      d.draw();
    } };
  }), "-", { t: "Open the tracker note", i: "note-pencil", go: () => d.plugin.openNote(d.s.tracker) }], "Columns"),
  icopy: (d) => copyTable(d),
  icp: (d, a) => d.copy(a, "Copied"),
  iwide: (d, a) => {
    d.intel.wide[a] = !d.intel.wide[a];
    d.draw();
  },
  ifil: (d, a) => {
    d.intel.fil = a;
    d.intel.more = 1;
    d.draw();
  },
  iclear: (d) => {
    Object.assign(d.intel, { q: "", fil: "All", state: "" });
    d.fallback = "iq";
    d.draw();
  },
  imore: more2,
  jump: (d, a) => {
    const to = d.root.querySelector(`[data-part="${a}"]`), art = to?.closest(".art");
    if (!to || !art) return;
    art.scrollTo({ top: art.scrollTop + to.getBoundingClientRect().top - art.getBoundingClientRect().top - (art.querySelector(".toc")?.offsetHeight ?? 0), behavior: d.root.win.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  },
  addti: (d) => {
    const x = now2(d);
    return x && addHunt(d, x);
  },
  iocall: (d) => {
    d.intel.all[d.intel.path] = !d.intel.all[d.intel.path];
    d.draw();
  },
  cpioc: (d) => {
    const x = now2(d);
    return x && d.copy(x.ioc.map(value).join("\n"), `${x.ioc.length} copied`);
  },
  cpone: (d, a) => {
    const x = now2(d);
    return x && d.copy(value(x.ioc[+a]), "Copied");
  },
  cpq: (d, a) => {
    const x = now2(d);
    return x && d.copy(x.q[+a][1], "Query copied");
  },
  lkone: (d, a) => {
    const x = now2(d);
    if (x) toLookup(d, [value(x.ioc[+a])]);
  },
  lkioc: (d) => {
    const x = now2(d);
    if (x) toLookup(d, usable(x));
  }
};

// src/ui/phishing.ts
var phishing_exports = {};
__export(phishing_exports, {
  after: () => after5,
  does: () => does8,
  draw: () => draw5,
  drop: () => drop,
  fresh: () => fresh4,
  input: () => input5,
  key: () => key5,
  leave: () => leave3,
  update: () => update
});

// src/phishing/mail.ts
var import_obsidian11 = require("obsidian");

// src/phishing/rows.ts
var hostOf3 = (u) => {
  try {
    return new URL(u).hostname;
  } catch {
    return "";
  }
};
var TABS = ["Details", "Authentication", "URLs", "Attachments", "Transmission", "X-headers"];
var FREE = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|aol|icloud|me|proton|protonmail|gmx|mail|zoho|yandex|tutanota|inbox|qq|163)\.(com|net|org|me|ch|de|ru|co\.uk|fr|es|it|ie)$/i;
var cut4 = (s, n = 600) => s.length > n ? `${s.slice(0, n)}\u2026` : s;
var clean4 = (s, n) => cut4(visibleName(s.replace(/[\r\n\t]+/g, " ")).replace(/ — /g, ", ").trim(), n);
var domain = (a) => a.includes("@") ? a.slice(a.lastIndexOf("@") + 1).toLowerCase().replace(/(?<![>.\s])[>.\s]+$/, "") : "";
var SHARED = /(^|\.)(sharepoint|onmicrosoft)\.com$/i;
var same2 = (a, b) => !!a && !!b && (SHARED.test(a) ? a.toLowerCase() === b.toLowerCase() : apexDomain(a) === apexDomain(b));
var up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var bytes = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${Math.round(n / 1024)} KB` : many(n, "byte");
var secs = (t) => `${day(t)}, ${new Date(t).toISOString().slice(11, 19)} UTC`;
var IP = /(?:\d{1,3}\.){3}\d{1,3}|[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){3,7}/i;
function ipIn(from) {
  const t = from.replace(/\b(?:helo|ehlo)[=\s]+[^\s()]+/gi, ""), at2 = t.indexOf("("), all = (s) => s.split(/[\s()[\],;]+/).map((w) => w.replace(/^IPv6:/i, "").replace(/^([\d.]+):\d+$/, "$1")).filter((w) => /^IP/.test(typeOf(w)));
  return (at2 < 0 ? [] : all(t.slice(at2))).pop() ?? all(at2 < 0 ? t : t.slice(0, at2))[0] ?? "";
}
function origin(r, h) {
  const val2 = (n) => h.find((x) => x.name.toLowerCase() === n)?.value ?? "", spf = r.headers.auth.find((a) => a.mechanism === "spf" && !/ARC/.test(a.assertedBy))?.detail ?? "";
  const tries = [
    ["the SPF check", spf.match(/sender IP is ([^\s)]+)/i)?.[1] ?? ""],
    ["Received-SPF", val2("received-spf").match(/client-ip=([^\s;]+)/i)?.[1] ?? ""],
    ["X-Originating-IP", val2("x-originating-ip")],
    ["X-Sender-IP", val2("x-sender-ip")],
    ...r.headers.hops.map((p) => [`step ${p.n} of the delivery`, ipIn(p.from)])
  ];
  for (const [from, text5] of tries) {
    const ip = /^IP/.test(typeOf(text5)) ? text5 : text5.match(IP)?.[0] ?? "";
    if (!/^IP/.test(typeOf(ip)) || ownedBy(ip, [])) continue;
    const hop = r.headers.hops.find((p) => p.from.includes(ip)), names2 = (hop?.from ?? "").split(/[\s()[\]]+/).filter((w) => typeOf(w.replace(/\.$/, "")) === "Domain");
    return { ip, from, name: names2[names2.length - 1]?.replace(/\.$/, "") ?? "" };
  }
  return null;
}
var LOOKALIKE = /^(the name "|reads as "|one character away|has "|starts with )/;
var soft = (f) => /^has ".*" in front, but belongs to/.test(f);
var signer = (detail2) => {
  const d = detail2.match(/header\.(?:d|i)=@?([^\s;]+)/i)?.[1] ?? "";
  return domain(d) || d;
};
var RESULT = { pass: ["Pass", "good"], fail: ["Fail", "bad"], hardfail: ["Fail", "bad"], permerror: ["Broken record", "bad"], softfail: ["Soft fail", "warn"], neutral: ["Neutral", "warn"], none: ["None", "warn"], temperror: ["Could not be checked", "warn"], bestguesspass: ["Best guess pass", "warn"] };
function rowsOf4(r, h, own3, brands = []) {
  const out2 = [], count2 = {}, add2 = (tab, n, v, o = {}) => {
    out2.push({ id: `${tab}-${count2[tab] = (count2[tab] ?? -1) + 1}`, tab, n, ...o, v: defangAll(v || "None"), ...o.y ? { y: defangAll(o.y) } : {} });
  };
  const id = (l) => {
    const v = r.headers.identities.find((x) => x.label === l)?.value ?? "";
    return v === "not recorded" ? "" : v;
  };
  const from = r.headers.fromAddress, dom = domain(from);
  const auth = (m2) => {
    const L2 = r.headers.auth.filter((a) => a.mechanism === m2 && !/ARC/.test(a.assertedBy));
    return (m2 === "dkim" ? L2.find((a) => a.result === "pass" && same2(signer(a.detail), dom)) : void 0) ?? L2[0];
  }, first = h.find((x) => x.name.toLowerCase() === "from")?.value ?? "";
  const dmarc = auth("dmarc")?.result, src = origin(r, h), look3 = (d) => typeOf(d) && !ownedBy(d, own3) ? d : void 0;
  const D = (n, v, o) => add2("Details", n, clean4(v), o);
  D("From", from || id("From"), {
    q: look3(dom),
    ...!from ? { k: "warn", y: "No readable address.", s: "No sender address" } : dmarc === "pass" ? { k: "good", y: "DMARC passed, so it really came from this domain." } : dmarc ? { k: "warn", y: "DMARC did not pass, so this address could be faked.", s: "Sender could be faked" } : { k: "warn", y: "The headers hold no DMARC result, so the address is not proven.", s: "Sender not proven" }
  });
  const shown6 = id("From").replace(/<[^<>]*>\s*$/, "").replace(/^\s*"|"\s*$/g, "").trim(), hides = r.headers.observations.find((o) => /display name contains an address/i.test(o.text));
  if (shown6 && shown6 !== from) D("Display name", shown6, hides ? { k: "bad", y: "The name shows a different address from the real one.", s: "Name hides the real address" } : {});
  const known3 = brands.map((b) => b.trim().toLowerCase()).filter((b) => b && !b.startsWith("#")), mine = known3.some((b) => b.includes(".") ? dom === b || dom.endsWith(`.${b}`) : apexDomain(dom).split(".")[0] === b);
  const says = skeleton(shown6.replace(/\S+@\S+/g, " ").normalize("NFKC"));
  const uses = dom && !mine && ownedBy(dom, own3) !== "company" ? known3.map((b) => apexDomain(b).split(".")[0]).find((b) => b.length > 4 && new RegExp(`(?<![\\p{L}\\p{N}])${skeleton(b).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu").test(says)) : void 0;
  if (uses) D("Name in use", `The shown name says ${uses}, the address is from ${dom}`, { k: "warn", y: "Anyone can type any name in front of an address.", s: "Name of a known company" });
  if (r.senderFacts.length && ownedBy(dom, own3) !== "company") D("Sender domain", dom, { k: r.senderFacts.every(soft) ? "warn" : "bad", y: `${up(r.senderFacts.map((f) => clean4(f)).join(". "))}.`, s: "Look-alike sender", q: look3(dom) });
  if (first && r.headers.observations.some((o) => /encoded words in From changes/i.test(o.text))) D("Hidden characters", "The From line reads differently once decoded", { k: "bad", s: "From line is disguised" });
  const reply = id("Reply-To"), rd = (reply.match(/@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi) ?? []).map((x) => x.slice(1).toLowerCase()).find((x) => !same2(x, dom)) ?? domain(reply);
  if (!reply) D("Reply-To", "");
  else if (!rd || same2(rd, dom)) D("Reply-To", reply, rd ? { k: "good", y: "Same domain as the sender." } : {});
  else D("Reply-To", reply, { q: look3(rd), ...FREE.test(rd) || dmarc !== "pass" ? { k: "bad", y: "Replies go to a different domain from the sender.", s: "Replies go elsewhere" } : { k: "warn", y: "Replies go to a different domain. Mailing services often do this.", s: "Replies go elsewhere" } });
  const back2 = id("Return-Path"), bd = domain(back2);
  D("Return-Path", back2.replace(/^<|>$/g, ""), !back2 ? {} : !bd ? { y: "Empty, which is normal for delivery notices." } : same2(bd, dom) ? { k: "good", y: "Matches the From address.", q: look3(bd) } : { q: look3(bd), y: "Bounces go to a different domain. Mailing services often do this.", ...dmarc === "pass" ? {} : { k: "warn", s: "Bounces go elsewhere" } });
  if (id("Sender")) D("Sender", id("Sender"), same2(domain(id("Sender")), dom) ? {} : { y: "A different account handed this in for the From address." });
  D("To", id("To"));
  if (id("Cc")) D("Cc", id("Cc"));
  const sent = Date.parse(id("Date")), got = r.headers.hops.map((p) => p.at).filter((x) => !!x), gap = sent && got.length ? Math.abs(Date.parse(got[got.length - 1]) - sent) : 0;
  D("Sent", sent ? secs(new Date(sent).toISOString()) : id("Date"), gap > 864e5 ? { k: "warn", y: `The date in the email is ${many(Math.round(gap / 864e5), "day")} away from when it arrived.`, s: "Date does not fit" } : {});
  const re2 = /^\s*(re|fw|fwd|aw|sv|wg)\s*:/i.exec(id("Subject")), thread = id("In-Reply-To") || id("References");
  D("In-Reply-To", id("In-Reply-To"), re2 && !thread ? { k: "warn", y: `The subject starts with "${re2[0].trim()}", but this is not a reply to anything.`, s: "Fake reply" } : {});
  D("Message-ID", id("Message-ID"));
  if (src) {
    D("Originating IP", defang(src.ip), { y: `Taken from ${src.from}.`, q: src.ip });
    if (src.name) D("Reverse DNS", src.name, { q: look3(src.name) });
  } else D("Originating IP", "", { y: "The headers do not show a public address." });
  const twice = r.headers.observations.filter((o) => /^There are \d+ /.test(o.text));
  if (twice.length) D("Repeated headers", clean4(twice.map((o) => o.text.split(".")[0]).join(". ")), { k: "warn", y: "Mail apps do not agree on which copy they show.", s: "Repeated headers" });
  if (r.notes.length) D("Not everything was read", clean4(r.notes.join(" ")), { k: "warn", s: "Not everything was read" });
  const A = (n, m2, why) => {
    const a = auth(m2);
    if (!a) return add2("Authentication", n, "Not recorded", { y: "The headers hold no result for this check." });
    const [w, k] = (Object.hasOwn(RESULT, a.result) ? RESULT[a.result] : void 0) ?? [clean4(up(a.result), 40), "warn"], [y, worse, also] = why(a), who = a.assertedBy.startsWith("no asserting") || /no asserting/.test(a.assertedBy) ? "" : ` Checked by ${clean4(a.assertedBy, 90)}.`, kk = worse ?? k;
    add2("Authentication", n, w, { k: kk, y: clean4(y) + who, s: kk === "good" ? void 0 : k === "good" ? `${n} is for another domain` : a.result === "none" ? m2 === "dkim" ? "Not signed" : `No ${n}` : `${n} ${w === "Fail" ? "failed" : w.toLowerCase()}`, q: m2 === "spf" && src ? src.ip : void 0, also });
  };
  A("SPF", "spf", (a) => {
    const d = a.detail.match(/(?:smtp\.mailfrom|envelope-from|smtp\.helo)=<?"?([^\s;>"]+)/i)?.[1] ?? "", at2 = domain(d) || d;
    return a.result === "pass" ? at2 && dom && !same2(at2, dom) ? [`It passed for ${at2}, not for the From domain.`, dmarc === "pass" ? "good" : "warn", at2] : ["The sending server is allowed to send for this domain."] : [`${src ? defang(src.ip) : "The sending server"} is not ${a.result === "fail" || a.result === "hardfail" ? "allowed" : "clearly allowed"} to send for ${at2 || dom || "this domain"}.`, void 0, at2];
  });
  A("DKIM", "dkim", (a) => {
    const d = a.detail.match(/header\.(?:d|i)=@?([^\s;]+)/i)?.[1] ?? "", at2 = domain(d) || d;
    return a.result === "pass" ? at2 && dom && !same2(at2, dom) ? [`Signed by ${at2}, not by the From domain.`, dmarc === "pass" ? "good" : "warn", at2] : [`Signed by ${at2 || "the sending domain"}.`, void 0, at2] : a.result === "none" ? ["The message is not signed."] : ["The signature does not match, so the message may have been changed."];
  });
  A("DMARC", "dmarc", (a) => {
    const p = a.detail.match(/\b(?:p|action)=(\w+)/i)?.[1]?.toLowerCase();
    return a.result === "pass" ? ["SPF or DKIM proves the From domain."] : a.result === "none" ? ["The From domain has not said what to do with forged mail."] : [`Neither SPF nor DKIM matches the From domain.${p ? ` What was done: ${p === "none" ? "nothing, it was delivered" : p}.` : ""}`];
  });
  const comp = auth("compauth");
  if (comp) add2("Authentication", "Microsoft check", (Object.hasOwn(RESULT, comp.result) ? RESULT[comp.result][0] : void 0) ?? up(clean4(comp.result, 40)), { k: comp.result === "pass" ? "good" : comp.result === "fail" ? "bad" : "warn", y: `Microsoft's own combined result.${/reason=(\d+)/.test(comp.detail) ? ` Reason code ${RegExp.$1}.` : ""}`, s: comp.result === "fail" ? "Microsoft check failed" : void 0 });
  const arc = r.headers.auth.filter((a) => /ARC/.test(a.assertedBy));
  if (arc.length) add2("Authentication", "Passed on", [...new Set(arc.map((a) => `${a.mechanism.toUpperCase()} ${a.result}`))].map((x) => clean4(x, 40)).join(", "), { y: "What an earlier server says it saw. It is a claim, not a check by the receiving server." });
  const source = [r.htmlSource, ...r.forwarded.map((f) => f.htmlSource)].join("\n");
  const srcs = [...source.matchAll(/<img\b[^<>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s<>]+))/gi)].map((m2) => decodeEntities(m2[1] ?? m2[2] ?? m2[3] ?? "").trim()), pics = /* @__PURE__ */ new Map(), every = decodeEntities([source, r.text, ...r.forwarded.map((f) => f.text)].join("\n"));
  for (const s of srcs) pics.set(s, (pics.get(s) ?? 0) + 1);
  const isPic = (l) => pics.has(l.raw) && every.split(l.raw).length - 1 <= pics.get(l.raw);
  const links2 = r.links.filter((l) => !isPic(l)), images = r.links.filter((l) => isPic(l) && /^https?:/i.test(l.target));
  links2.forEach((l, i) => {
    let to = l.target;
    if (/^https?:/i.test(to) && !/^https?:\/\/[^/\\]/i.test(to)) try {
      to = new URL(to).href;
    } catch {
    }
    const flags = l.flags.filter((f) => !(LOOKALIKE.test(f) && ownedBy(to, own3) === "company")), why = flags.map((f) => /^shown as a link to/.test(f) ? `The text says ${clean4(f.match(/^shown as a link to (.+?), points at/)?.[1] ?? "something else", 120)}, but the link goes elsewhere` : up(clean4(f))), mail = /^(mailto|tel|sms|cid):/i.test(l.target);
    const notes = [l.wrappedBy ? `Unwrapped from ${clean4(l.wrappedBy, 60)}` : "", l.origin ? `In the attached email ${clean4(l.origin, 80)}` : ""].filter(Boolean), near2 = same2(l.host, dom);
    if (mail) return add2("URLs", `Link ${i + 1}`, clean4(l.target), { y: /^mailto/i.test(l.target) ? "Opens a new email." : void 0 });
    add2("URLs", `Link ${i + 1}`, clean4(defang(to)), { q: /^https?:/i.test(to) && !ownedBy(to, own3) ? to : void 0, ...why.length ? { k: flags.every(soft) ? "warn" : "bad", y: [...why, ...notes].join(". ") + ".", s: l.flags.some((f) => /^shown as/.test(f)) ? "Link goes elsewhere" : /bare IP/.test(l.flags.join()) ? "Link to a bare IP" : "Odd link" } : near2 && dmarc === "pass" ? { k: "good", y: ["Same domain as the sender", ...notes].join(". ") + "." } : notes.length ? { y: notes.join(". ") + "." } : {} });
  });
  if (images.length) add2("URLs", "Pictures", many(images.length, "remote picture"), { y: `Not loaded here. From ${[...new Set(images.map((l) => clean4(defang(l.host), 80)))].slice(0, 4).join(", ")}.` });
  if (r.droppedLinks) add2("URLs", "More", many(r.droppedLinks, "further link"), { y: "Too many to list." });
  r.attachments.forEach((a, i) => {
    const f = fileRow(a);
    add2("Attachments", clean4(a.filename, 120), f.v, { ...f, file: i });
    if (a.sha256) add2("Attachments", "SHA-256", a.sha256, { q: a.sha256, mono: true, y: a.exact ? void 0 : "Worked out from the text as read, so it may differ from the file as sent." });
    const linked = /* @__PURE__ */ new Set([...a.pdf?.uris ?? [], ...(a.pdf?.parsed?.links ?? []).map((l) => l.uri), ...(a.office?.externalTargets ?? []).map((t) => t.target)]);
    for (const u of /* @__PURE__ */ new Set([...linked, ...within(a)])) if (/^https?:/i.test(u)) {
      const known4 = r.links.some((l) => l.target === u), calm = !linked.has(u) && (known4 || ownedBy(u, own3) === "company"), y = known4 ? "Also in the email itself." : `Only in ${clean4(a.filename, 80)}, not in the email itself.`;
      add2("URLs", a.pdf ? "In the PDF" : "In the file", clean4(defang(u)), { file: i, q: ownedBy(u, own3) ? void 0 : u, ...same2(hostOf3(u), dom) ? { k: "good", y: "Same domain as the sender." } : calm ? { y } : { k: "warn", y, s: "Link inside a file" } });
    }
  });
  if (r.inlineImages.length) add2("Attachments", "Pictures", many(r.inlineImages.length, "picture"), { y: "Shown inside the email itself." });
  r.headers.hops.forEach((p, i) => {
    const d = p.delaySec, who = (s) => s === "not recorded" ? "an unnamed server" : clean4(defang(s.replace(/\s*\(.*$/s, "")), 120);
    add2("Transmission", p.at ? new Date(p.at).toISOString().slice(11, 19) : `Step ${p.n}`, `${who(p.from)} to ${who(p.by)}`, { y: !i ? `First server to handle it${p.at ? `, ${day(p.at)}` : ""}.` : d == null ? "No time given." : d < 0 ? "The clocks of these two servers do not agree." : d < 60 ? `${many(d, "second")} later.` : `${dur(d * 1e3)} later.`, ...d != null && d > 3600 ? { k: "warn", s: "Held up on the way" } : {} });
  });
  const NOTE = [
    [/^x-mailer$|^x-php/i, (v) => /phpmailer|php|python|perl|swiftmailer|sendblaster|leaf/i.test(v) ? { k: "warn", y: "Often used by scripts rather than mail apps.", s: "Sent by a script" } : {}],
    [/^x-(originating|sender)-ip$/i, (v) => {
      const ip = v.match(IP)?.[0] ?? "";
      return typeOf(ip) && !ownedBy(ip, []) ? { q: ip } : {};
    }],
    [/^x-ms-exchange-organization-scl$/i, (v) => +v >= 5 ? { k: "warn", y: "Microsoft scored it as likely spam.", s: "Scored as spam" } : {}]
  ];
  for (const x of h.filter((x2) => /^x-/i.test(x2.name)).slice(0, 80)) {
    const o = NOTE.find(([k]) => k.test(x.name))?.[1](x.value) ?? {};
    add2("X-headers", clean4(x.name, 60), clean4(x.value, 400), o);
  }
  return out2;
}
var NAMESPACE = /^https?:\/\/(www\.w3\.org|schemas\.(microsoft|openxmlformats)\.(com|org)|ns\.adobe\.com)\//i;
function within(a) {
  if (a.contentType === "message/rfc822" || / image$/.test(a.sniffed)) return [];
  const pdf2 = (a.pdfTextIocs ?? []).filter((x) => x.ioc.type === "url").map((x) => x.ioc.value);
  if (a.pdf || a.office || a.ole) return pdf2;
  const is = (type2, name2) => type2.test(a.contentType) || name2.test(a.filename), read3 = () => previewText(a.bytes, 2e6, a.charset).text, L2 = (text5, web) => extractLinks(text5, web, []).links.map((l) => l.target);
  const all = is(/calendar|vcard/i, /\.(ics|vcf)$/i) ? L2(read3().replace(/\r?\n[ \t]/g, "").replace(/\\n/gi, "\n").replace(/\\([\\,;])/g, "$1"), "") : [...is(/html|svg|xml/i, /\.(x?html?|shtml?|svg|hta)$/i) ? L2("", read3()) : [], ...a.inside.filter((x) => x.startsWith("url: ")).map((x) => unwrapUrl(decodeEntities(refangIoc(x.slice(5).replace(/ \(own asset\)$/, "")))).target)];
  return [...new Set(all)].filter((u) => /^https?:/i.test(u) && !NAMESPACE.test(u)).slice(0, 100);
}
function fileRow(a) {
  const p = a.pdf?.parsed, acts = p?.actions ?? [], runs = acts.filter((x) => /JavaScript|Launch|SubmitForm|ImportData|RichMedia/i.test(x.type)), opens = runs.some((x) => /open|document/i.test(x.trigger)), marks3 = [...a.pdf?.markers ?? [], ...p?.hiddenMarkers ?? [], ...p?.escapedMarkers ?? []].map((m2) => m2.name).join(" ");
  const bad = [], odd = [], say4 = (f) => up(clean4(f));
  if (p?.scripts.length || /JavaScript|\/JS\b/i.test(marks3)) bad.push([`Has a script${opens ? " set to run when opened" : ""}. It was not run here`, "PDF runs a script"]);
  if (runs.some((x) => /Launch/i.test(x.type)) || /Launch/i.test(marks3)) bad.push(["Tries to start another program", "PDF starts a program"]);
  if (runs.some((x) => /SubmitForm/i.test(x.type))) bad.push(["Has a form that sends what is typed to a website", "PDF sends form data"]);
  if (p?.embeddedFiles.length) odd.push([`Has ${many(p.embeddedFiles.length, "file")} hidden inside it`, "File inside the PDF"]);
  if (a.pdf?.encrypted) odd.push(["Locked with a password, so not everything could be read", "Locked PDF"]);
  const KNOWN = [
    [/content-id by its own|were rebuilt here|^the text scan|^only the first/i, "", ""],
    [/^password-protected Office/i, "warn", "Locked file"],
    [/disk image/i, "bad", "Disk image"],
    [/^archive/i, "warn", "Archive attached"],
    [/double extension|bidirectional/i, "bad", "Disguised file name"],
    [/but (the|its first) bytes/i, "bad", "Disguised file type"],
    [/executable|carry script|shortcut/i, "bad", "File that can run"],
    [/macro/i, "warn", "Can carry macros"],
    [/could not be decoded/i, "warn", "Could not be read"],
    [/^script and markup names found/i, "warn", "Page with a script or form"],
    [/^RTF object/i, "warn", "Embedded object"]
  ];
  for (const f of a.facts) {
    const [, k, s] = KNOWN.find(([r]) => r.test(f)) ?? [null, "", ""];
    if (k) (k === "bad" ? bad : odd).push([say4(f), s]);
  }
  if (a.ole) {
    const f = flaggedOleEntries(a.ole).flatMap((e) => e.why);
    if (f.some((w) => /macro/.test(w))) bad.push(["Has macros", "Has macros"]);
    else if (f.some((w) => /embedded/.test(w))) odd.push(["Has a file or object inside it", "Embedded object"]);
  }
  const said2 = new Set(a.office ? flaggedEntries(a.office).map((e) => e.name) : []), wrong = (a.office?.files ?? []).filter((f) => (f.mismatch || !said2.has(f.name)) && (/executable|LNK/.test(f.sniffed) || f.mismatch && !/match no file signature/.test(f.mismatch))), shut2 = (a.office?.files ?? []).filter((f) => /^(ZIP|RAR|7-Zip|gzip|Microsoft cabinet)/.test(f.sniffed) && !/\.(do[ct][xm]|xl[st][xm]|xlsb|xlam|p[po][ts][xm]|ppam|vsd[xm]|od[a-z]|epub)$/i.test(f.name));
  if (wrong.length) bad.push([`Inside the archive: ${wrong.slice(0, 3).map((f) => `${clean4(f.name, 60)} (${clean4(f.mismatch || f.sniffed, 120)})`).join("; ")}`, wrong.some((f) => f.mismatch) ? "Disguised file inside" : "Risky file inside"]);
  if (shut2.length) odd.push([`Has an archive inside that was not opened: ${clean4(shut2[0].name, 60)}`, "Archive in an archive"]);
  const inZip = a.office ? flaggedEntries(a.office) : [];
  if (inZip.length) (inZip.some((e) => /executable|script|shortcut|double extension|bidirectional/i.test(e.why.join())) ? bad : odd).push([`Inside the archive: ${inZip.slice(0, 3).map((e) => `${clean4(e.name, 60)} (${e.why.join(", ")})`).join("; ")}`, "Risky file inside"]);
  const loads = a.office?.externalTargets.find((t) => /attachedTemplate|oleObject|frame$/i.test(t.type)), links2 = a.office?.externalTargets.find((t) => !/hyperlink$/i.test(t.type));
  if (loads) bad.push([`Loads a template or object from outside when opened: ${defangAll(clean4(loads.target, 100))}`, "Loads from outside"]);
  else if (links2) odd.push([`Loads or links to something outside: ${defangAll(clean4(links2.target, 100))}`, "Office file reaches outside"]);
  if (runs.some((x) => /ImportData/i.test(x.type)) || acts.some((x) => /GoTo[RE]/.test(x.type) && /^(\\\\|\/\/|[a-z]+:\/\/)/i.test(x.target))) bad.push(["Opens or fetches a file from another computer or website", "PDF reaches outside"]);
  if ([...a.pdf?.notes ?? [], ...a.office?.notes ?? []].some((n) => /could not be (read|listed)|nothing inside it could be listed|^Stopped after/i.test(n))) odd.push(["Part of this file could not be read, so it may hold more than is shown here", "Not fully read"]);
  if (/executable/i.test(a.sniffed)) bad.push([`Its contents are a program (${a.sniffed})`, "File that can run"]);
  if (a.office && /vbaProject/i.test(JSON.stringify(a.office.entries ?? []).slice(0, 2e5))) bad.push(["Has macros", "Has macros"]);
  const v = [clean4(a.sniffed || a.contentType, 80), a.size || !/could not be decoded/i.test(a.facts.join()) ? bytes(a.size) : "size not known"].join(", "), all = [...bad, ...odd];
  return { v, k: bad.length ? "bad" : odd.length ? "warn" : void 0, y: all.length ? `${[...new Set(all.map((x) => x[0]))].join(". ")}.` : void 0, s: all[0]?.[1] };
}
function headOf2(r) {
  const id = (l) => {
    const v = r.headers.identities.find((x) => x.label === l)?.value ?? "";
    return v === "not recorded" ? "" : v;
  }, t = Date.parse(id("Date"));
  return { subject: clean4(id("Subject"), 300) || "No subject", from: clean4(id("From").replace(/<[^<>]*>\s*$/, "").replace(/^\s*"|"\s*$/g, ""), 160) || clean4(r.headers.fromAddress, 160) || "an unknown sender", when: t ? `${day(t)}, ${hm(t)} UTC` : "" };
}

// src/phishing/mail.ts
var LIMIT = 6e7;
function decode(bytes2) {
  const utf = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }), latin = new TextDecoder("windows-1252"), plain4 = new TextDecoder();
  try {
    return utf.decode(bytes2);
  } catch {
  }
  const named2 = (t) => {
    const c = t.match(/charset\s*=\s*"?([\w.:-]+)/i)?.[1];
    if (!c) return null;
    if (/^(utf-?8|us-ascii)$/i.test(c)) return plain4;
    try {
      return new TextDecoder(c);
    } catch {
      return latin;
    }
  };
  const out2 = [];
  let now3 = named2(latin.decode(bytes2.subarray(0, 2e5)).match(/charset\s*=\s*"?(?!utf-?8|us-ascii)[\w.:-]+/i)?.[0] ?? "") ?? latin;
  for (let at2 = 0; at2 < bytes2.length; ) {
    let end = bytes2.indexOf(10, at2);
    end = end < 0 ? bytes2.length : end + 1;
    const line4 = bytes2.subarray(at2, end);
    let t;
    try {
      t = utf.decode(line4);
    } catch {
      t = now3.decode(line4);
    }
    if (t.includes("=")) now3 = named2(t) ?? now3;
    out2.push(t);
    at2 = end;
  }
  return out2.join("");
}
async function openMail(name2, path, bytes2, own3, brands, parent = null) {
  if (/\.msg$/i.test(name2) || bytes2[0] === 208 && bytes2[1] === 207) throw new Error("Outlook .msg files cannot be read. Save the email from Outlook as .eml and open that.");
  if (bytes2.length > LIMIT) throw new Error("This file is larger than 60 MB, which is too much to read safely.");
  const raw2 = decode(bytes2).replace(/^\ufeff/, ""), headers = parseEml(raw2).headers;
  if (!headers.some((h) => /^(from|to|subject|date|received|message-id)$/i.test(h.name))) throw new Error("This does not look like an email. Choose an .eml file.");
  const report = await analysePhishing(raw2, own3, brands);
  return { name: name2, path, hash: await hashBytes(bytes2), raw: raw2, report, head: headOf2(report), rows: rowsOf4(report, headers, own3, brands), parent, pictures: pictures(raw2, report) };
}
var attachedMail = (a) => a.contentType === "message/rfc822" || /\.eml$/i.test(a.filename);
function lookOf(a) {
  if (a.sniffed === "PDF") return a.bytes.length ? "pdf" : "";
  if (attachedMail(a) || !a.bytes.length) return "";
  const k = previewKind(a.contentType, a.filename, a.sniffed, a.bytes);
  return k === "binary" ? "" : k;
}
function pictures(raw2, r) {
  const out2 = /* @__PURE__ */ new Map(), all = [...r.inlineImages, ...r.attachments.filter((a) => /^(JPEG|PNG|GIF) image$/.test(a.sniffed))];
  if (!all.length) return out2;
  const text5 = raw2.replace(/\r\n?/g, "\n");
  let tries = 0, read3 = 0;
  for (const m2 of text5.matchAll(/^content-id:[ \t]*(?:\n[ \t]+)?<?([^>\s]+)>?/gim)) {
    const at2 = text5.indexOf("\n\n", m2.index);
    if (at2 < 0 || out2.size > 60 || ++tries > 200) break;
    const end = text5.indexOf("\n--", at2);
    if ((read3 += (end < 0 ? text5.length : end) - at2) > 2 * text5.length) break;
    const b = text5.slice(at2 + 2, end < 0 ? void 0 : end).replace(/[^A-Za-z0-9+/]/g, ""), size3 = Math.floor(b.length * 3 / 4);
    let start3 = "";
    try {
      start3 = atob(b.slice(0, 4e3 - 4e3 % 4));
    } catch {
      continue;
    }
    const p = all.find((a) => a.size === size3 && start3.length > 0 && [...start3].every((c, i) => i >= a.bytes.length || a.bytes[i] === c.charCodeAt(0))), u = p && imageDataUrl(p.bytes, p.sniffed);
    if (u) out2.set(m2[1].toLowerCase(), u);
  }
  return out2;
}
async function peek(app, path) {
  const a = app.vault.adapter, size3 = 65536;
  let b;
  if (a instanceof import_obsidian11.FileSystemAdapter) {
    const fs = window.require("fs"), h = await fs.promises.open(a.getFullPath(path), "r");
    try {
      b = new Uint8Array(size3);
      b = b.subarray(0, (await h.read(b, 0, size3, 0)).bytesRead);
    } finally {
      await h.close();
    }
  } else b = new Uint8Array(await a.readBinary(path)).subarray(0, size3);
  const H = parseEml(decode(b).replace(/^\ufeff/, "").replace(/\r?\n\r?\n[\s\S]*$/, "\n\n")).headers, of = (n) => decodeEncodedWords(H.find((h) => h.name.toLowerCase() === n)?.value ?? "").trim(), from = of("from"), name2 = from.replace(/<[^<>]*>\s*$/, "").replace(/^\s*"|"\s*$/g, "").trim();
  return { subject: clean4(of("subject"), 200), from: clean4(name2 || from.replace(/^<|>$/g, ""), 48) };
}

// src/phishing/pdf.ts
var import_obsidian12 = require("obsidian");
var HOME = "/lib/pdfjs/";
var PIXELS = 16e6;
var Pdf = class {
  state = "opening";
  why = "";
  page = 1;
  pages = 0;
  /** 0 fits the page to the width of the pane. 1 is the size on paper. */
  zoom = 0;
  now = 1;
  /** What was drawn last, so going back to this tab does not draw it again. */
  shown = null;
  doc = null;
  task = null;
  answer = null;
  busy = null;
  closed = false;
  changed;
  constructor(bytes2, changed) {
    this.changed = changed;
    void this.open(bytes2);
  }
  async open(bytes2) {
    try {
      const lib = await (0, import_obsidian12.loadPdfJs)();
      if (this.closed) return;
      const task = this.task = lib.getDocument({ data: bytes2.slice(), isEvalSupported: false, enableXfa: false, disableFontFace: true, verbosity: 0, cMapUrl: `${HOME}cmaps/`, cMapPacked: true, standardFontDataUrl: `${HOME}standard_fonts/`, wasmUrl: `${HOME}wasm/`, iccUrl: `${HOME}iccs/` });
      task.onPassword = (answer2, why) => {
        this.answer = answer2;
        this.state = "locked";
        this.why = why === 2 ? "That password did not open it." : "";
        this.changed();
      };
      this.doc = await task.promise;
      this.pages = this.doc.numPages;
      this.state = "ready";
      this.why = "";
    } catch (e) {
      this.state = "failed";
      this.why = reason(e);
    }
    if (!this.closed) this.changed();
  }
  unlock(password) {
    const f = this.answer;
    if (!f) return;
    this.answer = null;
    this.state = "opening";
    this.changed();
    f(password);
  }
  /** Draws the current page for a pane of this width. Null when something newer was asked for in the meantime. */
  async draw(room, dpr) {
    const { doc, page: n, zoom } = this, key8 = `${n}|${zoom}|${zoom ? "" : room}|${dpr}`;
    if (!doc) return null;
    if (this.shown?.key === key8) return this.shown;
    this.busy?.cancel();
    const page2 = await doc.getPage(n), one2 = page2.getViewport({ scale: 1 }), css2 = zoom ? zoom * 96 / 72 : room / one2.width, scale = Math.min(css2 * dpr, Math.sqrt(PIXELS / (one2.width * one2.height)));
    const view = page2.getViewport({ scale }), canvas = createEl("canvas");
    canvas.width = Math.max(1, Math.floor(view.width));
    canvas.height = Math.max(1, Math.floor(view.height));
    if (this.closed || this.page !== n || this.zoom !== zoom) return null;
    const job = this.busy = page2.render({ canvasContext: canvas.getContext("2d"), canvas, viewport: view, annotationMode: 1 });
    try {
      await job.promise;
    } catch (e) {
      if (e?.name === "RenderingCancelledException") return null;
      throw e;
    } finally {
      if (this.busy === job) this.busy = null;
    }
    const links2 = (await page2.getAnnotations({ intent: "display" })).filter((a) => a.subtype === "Link" && (a.unsafeUrl || a.url) && a.rect).map((a) => {
      const [x1, y1, x2, y2] = view.convertToViewportRectangle(a.rect), pc = (v, of) => v / of * 100;
      return { url: a.unsafeUrl || a.url, left: pc(Math.min(x1, x2), view.width), top: pc(Math.min(y1, y2), view.height), width: pc(Math.abs(x2 - x1), view.width), height: pc(Math.abs(y2 - y1), view.height) };
    });
    this.now = css2 * 72 / 96;
    return this.shown = { key: key8, canvas, links: links2, width: one2.width * css2 };
  }
  /** The next step up or down from the size it has now. */
  step(by2) {
    const S2 = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3], at2 = this.zoom || this.now;
    this.zoom = (by2 > 0 ? S2.find((z) => z > at2 + 0.01) : [...S2].reverse().find((z) => z < at2 - 0.01)) ?? (by2 > 0 ? 3 : 0.25);
  }
  close() {
    this.closed = true;
    this.busy?.cancel();
    this.shown = null;
    void this.task?.destroy().catch(() => void 0);
  }
};

// src/phishing/render.ts
var TAGS = new Set("ABBR ADDRESS ARTICLE ASIDE B BIG BLOCKQUOTE BR CAPTION CENTER CITE CODE COL COLGROUP DD DEL DFN DIV DL DT EM FIGCAPTION FIGURE FONT FOOTER H1 H2 H3 H4 H5 H6 HEADER HR I INS KBD LI MAIN MARK OL P PRE Q S SAMP SECTION SMALL SPAN STRIKE STRONG SUB SUP TABLE TBODY TD TFOOT TH THEAD TR TT U UL VAR WBR".split(" "));
var GONE2 = new Set("SCRIPT NOSCRIPT TEMPLATE IFRAME FRAME FRAMESET OBJECT EMBED APPLET VIDEO AUDIO CANVAS SVG MATH LINK META BASE TITLE HEAD PORTAL DIALOG PARAM SOURCE TRACK".split(" "));
var ATTRS = new Set("align valign bgcolor color face size width height border cellpadding cellspacing colspan rowspan span dir lang title start type value class style nowrap hspace vspace noshade summary".split(" "));
var css = (t) => t.replace(/\\(?:([0-9a-f]{1,6})\s?|(.))/gi, (_, h, c) => {
  const n = h ? parseInt(h, 16) : 0;
  return h ? n > 31 && n <= 1114111 ? String.fromCodePoint(n) : "" : c ?? "";
}).replace(/\\/g, "").replace(/</g, "").replace(/@import[^;]*;?/gi, "").replace(/(?:url|image-set|image|src|expression|-moz-binding|behavior)\s*\((?:[^()"']|"[^"]*"|'[^']*'|\([^()]*\))*\)/gi, "none").replace(/position\s*:\s*(?:fixed|sticky)/gi, "position:static");
var cut5 = (t, n = 140) => t.length > n ? `${t.slice(0, n)}\u2026` : t;
var LABEL4 = "all:initial!important;display:inline-block!important;position:relative!important;z-index:2147483647!important;max-width:100%!important;background:#fde7e9!important;color:#a50e22!important;border-radius:4px!important;padding:0 6px!important;font:13px/1.5 Arial,Helvetica,sans-serif!important;overflow-wrap:anywhere!important;white-space:normal!important";
function body(source, pictures2, links2) {
  const doc = new DOMParser().parseFromString(source, "text/html");
  let n = 0;
  const goes = (url, says = "goes to") => {
    const to = clean4(cut5(defang(unwrapUrl(url.trim()).target)), 160);
    return links2 && to ? ` <span style="${LABEL4}">${says} ${esc2(to)}</span>` : "";
  };
  const attrs = (e) => [...e.attributes].filter((a) => ATTRS.has(a.name.toLowerCase())).map((a) => ` ${a.name.toLowerCase()}="${esc2(a.name.toLowerCase() === "style" ? css(a.value) : a.value)}"`).join("");
  const inside = (e) => [...e.childNodes].map(walk2).join("");
  const walk2 = (x) => {
    if (++n > 6e4) return n === 60001 ? "<p><b>The rest of this email is too long to draw.</b></p>" : "";
    if (x.nodeType === 3) return esc2(x.nodeValue ?? "");
    if (x.nodeType !== 1) return "";
    const e = x, tag = e.nodeName.toUpperCase();
    if (GONE2.has(tag)) return "";
    if (tag === "STYLE") return `<style>${css(e.textContent ?? "")}</style>`;
    if (tag === "A" || tag === "AREA") {
      const h = e.getAttribute("href") ?? "", t2 = inside(e);
      return `<a${attrs(e)}>${t2}</a>${h.trim() ? goes(h) : ""}`;
    }
    if (tag === "IMG" || tag === "INPUT" && /^image$/i.test(e.getAttribute("type") ?? "")) {
      const src = e.getAttribute("src") ?? "", cid = src.match(/^\s*cid:(.+)$/i)?.[1]?.trim(), alt = e.getAttribute("alt") ?? "";
      let to = "";
      if (cid) {
        let k = cid;
        try {
          k = decodeURIComponent(cid);
        } catch {
        }
        to = pictures2.get(k.toLowerCase()) ?? pictures2.get(cid.toLowerCase()) ?? "";
      } else if (/^data:image\/(png|jpe?g|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(src)) to = src;
      if (to) return `<img src="${esc2(to)}" alt="${esc2(alt)}"${attrs(e)}>`;
      const w = +(e.getAttribute("width") ?? 0), h = +(e.getAttribute("height") ?? 0);
      return w && w < 4 || h && h < 4 ? "" : `<socd-pic title="This picture is on the internet and was not loaded">${esc2(alt || "picture not loaded")}</socd-pic>`;
    }
    if (tag === "FORM") return `<div>${inside(e)}</div>${e.getAttribute("action") ? goes(e.getAttribute("action"), "this form sends to") : ""}`;
    if (tag === "INPUT") {
      const k = (e.getAttribute("type") ?? "text").toLowerCase();
      return k === "hidden" ? "" : /^(submit|button|reset)$/.test(k) ? `<socd-bt>${esc2(e.getAttribute("value") || "Submit")}</socd-bt>` : `<socd-in>${esc2(e.getAttribute("placeholder") || e.getAttribute("value") || (k === "password" ? "password" : " "))}</socd-in>`;
    }
    if (tag === "BUTTON") return `<socd-bt>${inside(e)}</socd-bt>`;
    if (tag === "TEXTAREA" || tag === "SELECT") return "<socd-in> </socd-in>";
    if (tag === "BODY") return `<div${attrs(e)}>${inside(e)}</div>`;
    if (!TAGS.has(tag)) return inside(e);
    const t = tag.toLowerCase();
    return /^(br|hr|col|wbr)$/.test(t) ? `<${t}${attrs(e)}>` : `<${t}${attrs(e)}>${inside(e)}</${t}>`;
  };
  return [...doc.querySelectorAll("head style")].map((s) => walk2(s)).join("") + walk2(doc.body);
}
var SHUT = /^(?:br|hr|img|input|meta|link|col|wbr|area|base|embed|source|track|param|p|li|tr|td|th|tbody|thead|tfoot|option|dt|dd)$/;
function tooDeep(source) {
  const open2 = /* @__PURE__ */ new Map();
  let n = 0;
  for (const m2 of source.matchAll(/<(\/?)([a-z][a-z0-9]*)/gi)) {
    const t = m2[2].toLowerCase(), had = open2.get(t) ?? 0;
    if (SHUT.test(t) || m2[1] && !had) continue;
    const by2 = m2[1] ? -1 : 1;
    open2.set(t, had + by2);
    if ((n += by2) > 5e3) return true;
  }
  return false;
}
function page(source, text5, pictures2, links2) {
  const deep = tooDeep(source), plain4 = deep || !source.trim(), inner2 = deep ? `<p><b>This email is built in a way that cannot be drawn safely, so only its words are shown.</b></p><pre class="plain">${esc2(text5)}</pre>` : plain4 ? `<pre class="plain">${esc2(text5 || "This email has no text.")}</pre>` : body(source, pictures2, links2);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>${LOOK3}</style></head><body>${inner2}</body></html>`;
}
var LOOK3 = "html{background:#fff;color:#222;color-scheme:light}body{margin:0;padding:24px 28px;font:15px/1.5 Arial,Helvetica,sans-serif;overflow-wrap:break-word}img{max-width:100%;height:auto}a{color:#0b57d0;text-decoration:underline;cursor:default}.plain{margin:0;white-space:pre-wrap;font:inherit}socd-pic{display:inline-block;border:1px dashed #9a9a9a;color:#5c5c5c;background:#f6f6f6;border-radius:4px;padding:3px 8px;font:12px/1.5 Arial,Helvetica,sans-serif}socd-in{display:inline-block;min-width:160px;border:1px solid #999;border-radius:3px;padding:5px 9px;color:#666;background:#fff}socd-bt{display:inline-block;border:1px solid #777;border-radius:3px;padding:5px 14px;background:#eee;color:#222}";

// src/ui/phishing.ts
var VIEWS2 = ["Rendered", "HTML", "Plain text", "Source"];
var fresh4 = () => ({
  mail: null,
  busy: "",
  error: "",
  q: "",
  more: 1,
  /** Subject and sender of the emails in the vault, read once per file. */
  heads: /* @__PURE__ */ new Map(),
  reading: false,
  pl: "Details",
  pr: "Rendered",
  links: true,
  flags: /* @__PURE__ */ new Set(),
  flash: "",
  /** Attachments that have a tab, by position, and the PDFs that were opened. */
  open: [],
  pdfs: /* @__PURE__ */ new Map()
});
var LOOK4 = { bad: ["late", "warning-circle", "Problem"], warn: ["risk", "minus-circle", "Worth checking"], good: ["ok", "check-circle", "Looks fine"] };
var VD = { Malicious: ["late", "warning-circle"], Suspicious: ["risk", "warning"], Safe: ["ok", "check-circle"] };
var stOf = (d, r) => d.mail.flags.has(r.id) ? "bad" : r.k;
var outer = (m2) => m2.parent ? outer(m2.parent) : m2;
var domainOf2 = (m2) => m2.report.headers.fromAddress.split("@").pop()?.toLowerCase() ?? "";
var verdictOf = (d, m2) => d.s.mails[m2.hash]?.verdict ? d.s.mails[m2.hash] : void 0;
function caseOf(d, m2) {
  const v = d.s.mails[m2.hash], n = numberIn(outer(m2).name);
  return (v?.case ? d.cases.get(v.case) : void 0) ?? (n ? d.cases.byNumber(n) : void 0);
}
function mails(d) {
  const dir = d.s.emails + "/", by2 = new Map(Object.values(d.s.mails).filter((v) => v.verdict).map((v) => [v.path, v]));
  return d.app.vault.getFiles().filter((f) => f.path.startsWith(dir) && /^(eml|msg)$/i.test(f.extension)).map((f) => {
    const id = numberIn(f.name), c = id ? d.cases.byNumber(id) : void 0;
    return { path: f.path, name: f.basename, size: f.stat.size, at: Date.parse(c?.created || "") || f.stat.ctime, id, c, v: by2.get(f.path) };
  }).sort((a, b) => b.at - a.at);
}
function start(d) {
  const st2 = d.mail, all = mails(d), q = st2.q.trim().toLowerCase(), of = (x) => st2.heads.get(x.path), hit2 = all.filter((x) => !q || `${x.name} ${of(x)?.subject ?? ""} ${of(x)?.from ?? ""} ${x.c?.title ?? ""} ${x.v?.verdict ?? x.c?.verdict ?? ""}`.toLowerCase().includes(q)), cap = st2.more * 12;
  return html`<div class="start scroll" data-s="mailstart"><div class="drop ${st2.busy ? "busy" : ""}" aria-busy="${tf(st2.busy)}">${icon("envelope-open")}<h2>${st2.busy ? "Reading the email" : "Open a reported email"}</h2><p>${st2.busy || "Drop an .eml file here. It is read on this computer and nothing is sent."}</p>${btn("Choose a file", "mailfile", { c: "main", off: !!st2.busy })}</div>
${st2.error ? html`<div class="fail" role="alert">${icon("warning")}<p>${st2.error}</p></div>` : ""}
${all.length ? html`<div class="mails"><div class="lqh"><h2>${many(all.length, "email")} in your vault</h2>${all.length > 8 ? html`<div class="find">${icon("magnifying-glass")}<input type="search" data-find data-k="mq" placeholder="Find an email" aria-label="Find an email" value="${st2.q}"><kbd>/</kbd></div>` : ""}</div><div class="rows">${hit2.slice(0, cap).map((x) => html`<button type="button" data-do="mailopen" data-a="${x.path}" data-k="mo-${x.path}">${icon("envelope-simple")}<span class="g"><b>${of(x)?.subject || x.c?.title || x.name.replace(/^RQ-?\d+\s*[-_:]*\s*/i, "") || x.name}</b><span class="dim sm">${[x.id, of(x)?.from && `from ${of(x).from}`, day(x.at), bytes(x.size)].filter(Boolean).join(", ")}</span></span>${x.v ? html`<span class="sm vdt ${VD[x.v.verdict]?.[0]}">${icon(VD[x.v.verdict]?.[1] ?? "flag")}${x.v.verdict}</span>` : x.c?.verdict ? html`<span class="sm dim">${said(x.c.verdict)}</span>` : ""}${icon("caret-right")}</button>`)}${hit2.length ? "" : raw('<p class="empty">No emails match.</p>')}</div>${hit2.length > cap ? btn(`Show more of ${hit2.length - cap}`, "mailmore", { c: "small" }) : ""}</div>` : missing(d, "emails") ? html`<p class="dim sm">The folder for reported emails, ${d.s.emails}, is not in this vault.</p>${warn(d, "emails")}` : html`<p class="dim sm">Emails saved in ${d.s.emails} are listed here.</p>`}</div>`;
}
async function subjects(d) {
  const st2 = d.mail, L2 = mails(d).filter((x) => !st2.heads.has(x.path));
  if (st2.reading || !L2.length) return;
  st2.reading = true;
  for (const x of L2) try {
    st2.heads.set(x.path, await peek(d.app, x.path));
  } catch {
    st2.heads.set(x.path, { subject: "", from: "" });
  }
  st2.reading = false;
  if (d.tab === "Phishing" && !st2.mail) d.draw();
}
var look2 = (d) => {
  const m2 = d.mail.mail, v = verdictOf(d, m2);
  return `band ${v ? VD[v.verdict]?.[0] ?? "" : "idle"}`;
};
function band(d) {
  const m2 = d.mail.mail, v = verdictOf(d, m2), c = caseOf(d, m2), inner2 = m2.report.attachments.map((a, i) => ({ a, i })).filter((x) => attachedMail(x.a)), of = (k) => m2.rows.filter((r) => stOf(d, r) === k && (r.s || d.mail.flags.has(r.id))), bad = of("bad"), warn2 = of("warn");
  const chips = (k, L2, t) => {
    if (!L2.length) return "";
    const by2 = /* @__PURE__ */ new Map();
    for (const r of L2) {
      const n = r.s || `${r.n} flagged`;
      by2.set(n, [...by2.get(n) ?? [], r]);
    }
    return html`<div class="${LOOK4[k][0]}" role="group" aria-label="${t}"><b>${t}</b>${[...by2].map(([n, R]) => html`<button type="button" data-do="find" data-a="${R[0].id}" data-k="fd-${R[0].id}">${icon(LOOK4[k][1])}${n}${R.length > 1 ? ` (${R.length})` : ""}</button>`)}</div>`;
  };
  return html`<div class="pband"><div><h2>${m2.head.subject}</h2><p class="dim">From ${m2.head.from}${m2.head.when ? `, ${m2.head.when}` : ""}</p>${m2.parent ? html`<p class="dim">Attached to "${m2.parent.head.subject}". <button type="button" class="lk" data-do="mailback" data-k="mailback">Back to that email</button></p>` : inner2.length ? html`<p class="dim">${inner2.length > 1 ? `${inner2.length} emails are` : "The reported email is"} attached to this one. ${inner2.slice(0, 3).map((x) => html`<button type="button" class="lk" data-do="mailin" data-a="${x.i}" data-k="in-${x.i}">Open ${inner2.length > 1 ? clean4(x.a.filename, 40) : "it"}</button> `)}</p>` : ""}</div>
<div class="rz">${v ? html`<p class="vd ${VD[v.verdict]?.[0]}">${icon(VD[v.verdict]?.[1] ?? "flag")}Resolved as ${v.verdict.toLowerCase()}</p>${c ? btn("Open ticket", "open", { a: c.path, c: "main", k: "mailcase" }) : ""}${btn("Reopen", "reopen", { i: "arrow-counter-clockwise" })}` : html`<span class="dim">Resolve as</span>${VERDICT.map((t) => btn(t, "resolve", { a: t, c: VD[t][0], i: VD[t][1] }))}${c ? btn("Open ticket", "open", { a: c.path, k: "mailcase", x: html`title="${c.id} ${c.title}"` }) : ""}`}${btn("Open another", "mailclose", { i: "envelope-open" })}</div></div>
<div class="finds">${chips("bad", bad, many(bad.length, "problem"))}${chips("warn", warn2, `${warn2.length} worth checking`)}${bad.length + warn2.length ? "" : raw('<p class="dim">No problems found.</p>')}</div>`;
}
function left(d) {
  const st2 = d.mail, m2 = st2.mail, worst = (t) => ["bad", "warn"].find((k) => m2.rows.some((r) => r.tab === t && stOf(d, r) === k)), R = m2.rows.filter((r) => r.tab === st2.pl);
  return html`<div class="tabs" role="tablist" aria-label="Email checks">${TABS.map((t) => {
    const w = worst(t);
    return html`<button type="button" role="tab" aria-selected="${tf(t === st2.pl)}" tabindex="${t === st2.pl ? 0 : -1}" data-do="pl" data-a="${t}" data-k="pl-${t}">${w ? html`<span class="${LOOK4[w][0]} pm">${icon(LOOK4[w][1])}</span>` : ""}${t}${w ? html`<span class="vh">, ${LOOK4[w][2].toLowerCase()}</span>` : ""}</button>`;
  })}</div>
<div class="scroll" role="tabpanel" aria-label="${st2.pl}" data-s="pl-${st2.pl}"><div class="rowsw">${R.map((r) => {
    const k = stOf(d, r), none = /^(None|Not recorded)$/.test(r.v), a = r.tab === "Attachments" && r.file != null ? m2.report.attachments[r.file] : void 0, see = a ? lookOf(a) : "";
    return html`<div class="pr ${k ? LOOK4[k][0] : ""} ${st2.flash === r.id ? "flash" : ""}" data-row="${r.id}">${k ? icon(LOOK4[k][1]) : raw("<span></span>")}<b>${k ? html`<span class="vh">${LOOK4[k][2]}: </span>` : ""}${r.n}</b><div class="v"><span class="${none && !k ? "dim" : ""} ${r.mono ? "mono sm" : ""}">${r.v}</span>${r.y ? html`<p class="y">${r.y}</p>` : ""}${st2.flags.has(r.id) ? raw('<p class="y">Flagged by you.</p>') : ""}${a && attachedMail(a) ? html`<div class="go">${btn("Open this email", "mailin", { a: r.file, c: "small", i: "envelope-open", k: `inr-${r.file}` })}</div>` : see ? html`<div class="go">${btn({ pdf: "Show PDF", image: "Show picture", text: "Show as text" }[see], "pr", { a: `file:${r.file}`, c: "small", k: `see-${r.file}` })}</div>` : ""}</div>${none ? raw("<span></span>") : html`<button type="button" class="ib hasmenu" data-do="mailmenu" data-a="${r.id}" data-k="mm-${r.id}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${r.n}">${icon("dots-three-vertical")}</button>`}</div>`;
  })}${R.length ? "" : html`<p class="empty">${{ URLs: "There are no links in this email.", Attachments: "Nothing is attached.", "X-headers": "There are no extra headers.", Transmission: "The headers do not show how it travelled." }[st2.pl] ?? "Nothing to show."}</p>`}</div></div>`;
}
var fileAt = (st2) => st2.pr.startsWith("file:") ? +st2.pr.slice(5) : -1;
function tabs(d) {
  const st2 = d.mail, m2 = st2.mail, one2 = (k, label, title = "") => html`<button type="button" role="tab" aria-selected="${tf(k === st2.pr)}" tabindex="${k === st2.pr ? 0 : -1}" data-do="pr" data-a="${k}" data-k="pr-${k}"${title ? html` title="${title}"` : ""}>${label}</button>`;
  return html`${VIEWS2.map((v) => one2(v, v))}${st2.open.map((i) => {
    const n = clean4(m2.report.attachments[i].filename, 120);
    return one2(`file:${i}`, html`${icon("paperclip")}<span class="fn">${n}</span>`, n);
  })}`;
}
var LIMIT2 = 2e5;
function text4(t, k, none) {
  const cut6 = t.length > LIMIT2;
  return t.trim() ? html`${cut6 ? html`<div class="pbar"><span class="dim sm">Only the first ${bytes(LIMIT2)} of ${bytes(t.length)} are shown.</span></div>` : ""}<pre class="srcv scroll" data-s="tx-${k}" tabindex="0">${defangAll(cut6 ? t.slice(0, LIMIT2) : t)}</pre>` : html`<p class="empty">${none}</p>`;
}
function right(d) {
  const st2 = d.mail, m2 = st2.mail, r = m2.report, i = fileAt(st2), a = r.attachments[i], links2 = html`<button type="button" class="btn small" data-do="links" data-k="links" aria-pressed="${tf(st2.links)}">${icon(st2.links ? "check" : "link-simple")}Show where links go</button>`;
  if (st2.pr === "HTML") return text4(r.htmlSource, "html", "This email has no HTML part.");
  if (st2.pr === "Plain text") return text4(r.text || r.htmlText, "plain", "This email has no text.");
  if (st2.pr === "Source") return text4(m2.raw, "src", "The file is empty.");
  if (!a) return html`<div class="pbar"><span class="dim sm sp">Links are off and remote pictures are blocked.</span>${links2}</div><div class="pstage fr"><iframe title="The email as the user saw it" sandbox="" referrerpolicy="no-referrer" srcdoc="${page(r.htmlSource, r.text || r.htmlText, m2.pictures, st2.links)}"></iframe></div>`;
  const see = lookOf(a), facts2 = m2.rows.filter((x) => x.file === i && x.y && (x.k === "bad" || x.k === "warn")), found4 = facts2.length ? html`<ul class="pfind">${facts2.slice(0, 6).map((x) => html`<li><span class="${LOOK4[x.k][0]} pm">${icon(LOOK4[x.k][1])}</span><span>${x.tab === "URLs" ? `Links to ${x.v}. ` : ""}${x.y}</span></li>`)}</ul>` : "";
  if (see === "text") {
    const t = previewText(a.bytes, LIMIT2, a.charset);
    return html`<div class="pbar"><span class="dim sm">Shown as text. Nothing in it is run.${t.truncated ? ` Only the first ${bytes(LIMIT2)} are shown.` : ""}</span></div>${text4(t.text, st2.pr, "This file is empty.")}${found4}`;
  }
  if (see === "image") {
    const u = imageDataUrl(a.bytes, a.sniffed);
    return html`<div class="pstage" data-s="img" tabindex="0" role="region" aria-label="Picture">${u ? html`<img class="shot" src="${u}" alt="${clean4(a.filename, 120)}">` : raw('<p class="empty">This picture is larger than 8 MB, so it is not drawn.</p>')}</div>${found4}`;
  }
  if (!see) return raw('<p class="empty">This kind of file is not shown here.</p>');
  const p = st2.pdfs.get(i), name2 = clean4(a.filename, 80);
  if (!p || p.state === "opening") return raw('<p class="empty" role="status">Opening the PDF.</p>');
  if (p.state === "failed") return html`<div class="pstage"><div class="fail">${icon("warning")}<p><b>This PDF could not be drawn.</b> ${clean4(p.why, 200)}</p></div></div>${found4}`;
  if (p.state === "locked") return html`<div class="pstage"><div class="lockd">${icon("key")}<h3>This PDF is locked with a password</h3><p class="dim">Senders often write the password in the email itself.</p><div class="lockr"><input class="box" data-pw data-k="pdfpw" aria-label="Password for the PDF" autocomplete="off" spellcheck="false">${btn("Open", "pdfgo", { c: "main" })}</div>${p.why ? html`<p class="warn" role="alert">${p.why}</p>` : ""}</div></div>${found4}`;
  return html`<div class="pbar">${btn(icon("caret-left"), "pg", { a: -1, c: "small", off: p.page <= 1, x: raw('aria-label="Previous page"') })}<span class="num">${p.page} of ${p.pages}</span>${btn(icon("caret-right"), "pg", { a: 1, c: "small", off: p.page >= p.pages, x: raw('aria-label="Next page"') })}<i class="sp"></i>${links2}${btn(icon("minus"), "zoom", { a: -1, c: "small", off: p.zoom === 0.25, x: raw('aria-label="Zoom out"') })}<button type="button" class="num zl" data-do="fit" data-k="fit" title="Fit to the width">${p.zoom ? `${Math.round(p.zoom * 100)}%` : "Fit"}</button>${btn(icon("plus"), "zoom", { a: 1, c: "small", off: p.zoom === 3, x: raw('aria-label="Zoom in"') })}</div>
<div class="pstage pdfs" data-s="pdf-${i}" tabindex="0" role="region" aria-label="${name2}, page ${p.page} of ${p.pages}"><div class="pdf ${st2.links ? "showl" : ""}"></div></div>${found4}`;
}
function rightKey(d) {
  const st2 = d.mail, i = fileAt(st2), p = st2.pdfs.get(i);
  return [st2.pr, st2.pr === "Rendered" || p ? st2.links : "", p ? [p.state, p.why, p.page, p.zoom].join() : ""].join("|");
}
function draw5(d) {
  const m2 = d.mail.mail;
  if (!m2) return start(d);
  need(d);
  return html`<div class="${look2(d)}" role="group" aria-label="This email">${band(d)}</div><div class="split ph" data-mail="${m2.hash}"><section class="pane">${left(d)}</section><section class="pane"><div class="tabs" role="tablist" aria-label="Email content">${tabs(d)}</div><div class="ppr" role="tabpanel" aria-label="Email content" data-key="${rightKey(d)}">${right(d)}</div></section></div>`;
}
function update(d) {
  const m2 = d.mail.mail, w = d.view.querySelector(".ph"), top2 = d.view.querySelector(":scope>.band");
  if (!m2 || !w || !top2 || w.dataset.mail !== m2.hash) return false;
  need(d);
  const [l, r] = w.querySelectorAll(":scope>.pane"), body2 = r.querySelector(".ppr"), k = rightKey(d), other2 = body2.dataset.key !== k, put3 = fill;
  d.keep(d.view, () => {
    top2.className = look2(d);
    put3(top2, band(d));
    put3(l, left(d));
    put3(r.querySelector(".tabs"), tabs(d));
    if (other2) {
      body2.dataset.key = k;
      put3(body2, right(d));
    }
  });
  after5(d, other2);
  return true;
}
function after5(d, right2 = true) {
  const st2 = d.mail;
  if (!st2.mail) {
    void subjects(d);
    return;
  }
  if (st2.flash) {
    d.root.querySelector(`[data-row="${CSS.escape(st2.flash)}"]`)?.scrollIntoView({ block: "nearest" });
    st2.flash = "";
  }
  if (right2) void paint3(d);
}
function need(d) {
  const st2 = d.mail, i = fileAt(st2), a = st2.mail?.report.attachments[i];
  if (a && lookOf(a) === "pdf" && !st2.pdfs.has(i)) st2.pdfs.set(i, new Pdf(a.bytes, () => d.draw()));
}
async function paint3(d) {
  const p = d.mail.pdfs.get(fileAt(d.mail)), stage = d.root.querySelector(".pstage.pdfs");
  if (!p || p.state !== "ready" || !stage) return;
  if (p.shown) place2(d, p.shown);
  try {
    const x = await p.draw(Math.round(Math.max(240, Math.min(stage.clientWidth - 40, 900))), d.root.win.devicePixelRatio || 1);
    if (x && p === d.mail.pdfs.get(fileAt(d.mail))) place2(d, x);
  } catch (e) {
    p.state = "failed";
    p.why = reason(e);
    d.draw();
  }
}
function place2(d, x) {
  const box2 = d.root.querySelector(".pstage.pdfs .pdf");
  if (!box2) return;
  box2.style.width = `${x.width}px`;
  fill(box2, html`${x.links.map((l) => {
    const to = clean4(defang(l.url), 200);
    return html`<span class="plink ${l.left > 50 ? "r" : ""}" style="left:${l.left}%;top:${l.top}%;width:${l.width}%;height:${l.height}%" title="Goes to ${to}"><i>Goes to ${to}</i></span>`;
  })}`);
  box2.prepend(x.canvas);
}
function leave3(d) {
  for (const p of d.mail.pdfs.values()) p.close();
  d.mail.pdfs.clear();
}
function show2(d, m2) {
  leave3(d);
  Object.assign(d.mail, { mail: m2, pl: "Details", pr: "Rendered", flags: /* @__PURE__ */ new Set(), flash: "", open: m2 ? m2.report.attachments.map((a, i) => lookOf(a) === "pdf" ? i : -1).filter((i) => i >= 0).slice(0, 4) : [] });
}
async function read2(d, name2, path, get, parent = null) {
  const st2 = d.mail;
  if (st2.busy) return;
  st2.busy = name2;
  st2.error = "";
  d.draw();
  await new Promise((r) => d.root.win.setTimeout(r, 30));
  try {
    show2(d, await openMail(name2, path, new Uint8Array(await get()), d.s.own, d.s.brands, parent));
    d.fallback = "pl-Details";
  } catch (e) {
    st2.error = reason(e);
    if (st2.mail) d.fail(e);
  } finally {
    st2.busy = "";
  }
  d.draw();
  if (st2.mail) d.focusKey("pl-Details");
}
var readFile = (d, f) => read2(d, f.name, "", () => f.arrayBuffer());
function drop(d, el) {
  const mine = (e) => d.tab === "Phishing" && !!e.dataTransfer?.types.includes("Files"), light2 = (on) => {
    d.view?.classList.toggle("dropping", on);
  };
  el.addEventListener("dragover", (e) => {
    if (!mine(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    light2(true);
  });
  el.addEventListener("dragleave", (e) => {
    if (!el.contains(e.relatedTarget)) light2(false);
  });
  el.addEventListener("drop", (e) => {
    if (!mine(e)) return;
    e.preventDefault();
    e.stopPropagation();
    light2(false);
    const L2 = [...e.dataTransfer.files], f = L2.find((x) => /\.(eml|msg)$/i.test(x.name)) ?? L2[0];
    if (f) void readFile(d, f);
  });
}
var Resolve = class extends Win {
  m;
  ver;
  type;
  note = "";
  off;
  constructor(d, m2, ver) {
    super(d);
    this.m = m2;
    this.ver = ver;
    const guess2 = guessType(m2.rows, m2.head.subject);
    this.type = TYPES2.includes(guess2) ? guess2 : TYPES2.includes("Other") ? "Other" : TYPES2[0];
    this.off = new Set(this.rows().filter((r) => stOf(d, r) !== "bad").map((r) => r.id));
    Object.assign(this.does, { rver: (a) => {
      this.ver = a;
      this.draw();
    }, only: () => this.save(false), both: () => this.save(true) });
  }
  label() {
    return "Resolve this email";
  }
  rows() {
    const { d, m: m2 } = this, of = (k) => m2.rows.filter((r) => stOf(d, r) === k && (r.s || d.mail.flags.has(r.id)));
    return [...of("bad"), ...of("warn")];
  }
  html() {
    const c = caseOf(this.d, this.m), R = this.rows();
    return html`${head("Resolve this email", "flag")}<div class="dlg" data-s="dlg"><div class="f"><p>Verdict</p><div class="seg" role="group" aria-label="Verdict">${VERDICT.map((v) => html`<button type="button" class="${VD[v][0]}" data-do="rver" data-a="${v}" data-k="rv-${v}" aria-pressed="${tf(v === this.ver)}">${icon(VD[v][1])}${v}</button>`)}</div></div>
${this.ver === "Safe" ? "" : html`<label class="f">Type${pick("type", TYPES2, this.type, "Type", { c: "edged" })}</label><div class="f"><p>Findings to put in the case</p>${R.length ? html`<div class="rows">${R.map((r) => html`<label><input type="checkbox" class="ck" data-rf="${r.id}" data-k="rf-${r.id}"${this.off.has(r.id) ? "" : raw(" checked")}><span class="g fd"><b>${r.n}</b> ${r.mono ? `${r.v.slice(0, 16)}\u2026` : r.v.length > 160 ? `${r.v.slice(0, 160)}\u2026` : r.v}</span></label>`)}</div>` : raw('<p class="dim">Nothing was found or flagged. You can still write a note.</p>')}</div>`}
<label class="f">Note<textarea class="box" rows="2" data-f="note" data-k="r-note" placeholder="Anything the next analyst should know">${this.note}</textarea></label><footer>${btn("Resolve only", "only")}${btn(c ? `Resolve and add to ${c.id || "the case"}` : "Resolve and create case", "both", { c: "main" })}</footer></div>`;
  }
  input(_, e) {
    const t = e.target;
    if (t.dataset.f === "note") this.note = t.value;
  }
  change(_, e) {
    const t = e.target;
    if (t.dataset.f === "type") this.type = t.value;
    else if (t.dataset.rf) {
      if (t.checked) this.off.delete(t.dataset.rf);
      else this.off.add(t.dataset.rf);
    }
  }
  async save(put3) {
    const { d, m: m2, ver } = this, { s } = d, c = caseOf(d, m2), rows2 = ver === "Safe" ? [] : this.rows().filter((r) => !this.off.has(r.id)), words5 = summary(ver, ver === "Safe" ? "" : this.type, rows2, domainOf2(m2), this.note), was = s.mails, verdict = { Malicious: "true-positive", Suspicious: "", Safe: "false-positive" }[ver];
    let path = c?.path ?? "";
    this.back = `pl-${d.mail.pl}`;
    this.close();
    await d.act(async () => {
      const back2 = [];
      if (put3 && c) {
        const t = await d.cases.texts(c.path);
        back2.push(await d.cases.saveText(c.path, "Summary", [t.desc, words5].filter(Boolean).join("\n\n")));
        if (verdict !== c.verdict && (!c.verdict || was[m2.hash]?.case === c.path)) back2.push(await d.cases.save(c.path, { verdict }));
      } else if (put3) {
        const id = numberIn(outer(m2).name), subject = m2.head.subject.replace(/\[\[|\]\]/g, (x) => x[0]), title = `Reported email: ${subject}`, col = Math.max(0, s.statuses.findIndex((x, i) => i > 0 && !x.done)), now3 = iso(Date.now());
        const r = await d.cases.create(newCase(s, { id, title, full: [id, title].filter(Boolean).join(" - "), kind: "Phishing", sev: { Malicious: "High", Suspicious: "Medium", Safe: "Informational" }[ver], status: s.statuses[col].id, col, step: 2, responded: now3, verdict }), { desc: words5, next: nextSteps(ver, rows2) });
        path = r.path;
        back2.push(r.undo);
        d.board.moved = r.path;
      }
      s.mails = { ...s.mails, [m2.hash]: { verdict: ver, type: ver === "Safe" ? "" : this.type, note: inert(this.note), at: iso(Date.now()), path: outer(m2).path, case: path } };
      d.plugin.save();
      return async () => {
        s.mails = was;
        d.plugin.save();
        for (const u of back2.reverse()) await u();
      };
    }, !put3 ? `Resolved as ${ver.toLowerCase()}` : c ? `Resolved, and added to ${c.id || c.title}` : "Resolved, and a case was created", put3 ? ["Open", () => openTicket(d, path)] : void 0);
  }
};
function input5(d, e) {
  const t = e.target;
  if (t.dataset.k === "mq") {
    d.mail.q = t.value;
    d.mail.more = 1;
    d.draw();
  }
}
function key5(d, e) {
  const t = e.target;
  if (e.key === "Enter" && t.matches("[data-pw]")) {
    unlock(d);
    return true;
  }
  if (e.key === "Escape" && t.dataset.k === "mq" && d.mail.q) {
    d.mail.q = "";
    d.draw();
    return true;
  }
  return false;
}
function unlock(d) {
  const t = d.root.querySelector("[data-pw]");
  if (t?.value) d.mail.pdfs.get(fileAt(d.mail))?.unlock(t.value);
}
var pdf = (d, f) => {
  const p = d.mail.pdfs.get(fileAt(d.mail));
  if (!p) return;
  f(p);
  d.fallback = `pr-${d.mail.pr}`;
  d.draw();
};
var does8 = {
  mailfile: (d) => {
    const f = d.root.doc.createElement("input");
    f.type = "file";
    f.accept = ".eml,.msg,message/rfc822";
    f.addEventListener("change", () => {
      if (f.files?.[0]) void readFile(d, f.files[0]);
    });
    f.click();
  },
  mailopen: (d, a) => {
    const f = d.cases.file(a);
    return read2(d, f.name, f.path, () => d.app.vault.readBinary(f));
  },
  mailmore: (d) => {
    d.mail.more++;
    d.draw();
  },
  mailin: (d, a) => {
    const m2 = d.mail.mail, x = m2?.report.attachments[+a];
    return m2 && x && read2(d, x.filename, m2.path, async () => x.bytes, m2);
  },
  mailback: (d) => {
    const p = d.mail.mail?.parent;
    if (p) {
      show2(d, p);
      d.fallback = "pl-Details";
      d.draw();
    }
  },
  mailclose: (d) => {
    const m2 = d.mail.mail;
    show2(d, null);
    d.fallback = m2?.path ? `mo-${m2.path}` : "mailfile";
    d.draw();
  },
  pl: (d, a) => {
    d.mail.pl = a;
    d.draw();
  },
  links: (d) => {
    d.mail.links = !d.mail.links;
    d.draw();
  },
  pr: (d, a) => {
    const st2 = d.mail;
    st2.pr = a;
    const i = fileAt(st2);
    if (i >= 0 && !st2.open.includes(i)) st2.open = [...st2.open, i].sort((x, y) => x - y);
    d.draw();
  },
  pg: (d, a) => pdf(d, (p) => {
    p.page = Math.min(p.pages, Math.max(1, p.page + +a));
  }),
  zoom: (d, a) => pdf(d, (p) => p.step(+a)),
  fit: (d) => pdf(d, (p) => {
    p.zoom = 0;
  }),
  pdfgo: (d) => unlock(d),
  find: (d, a) => {
    const r = d.mail.mail?.rows.find((x) => x.id === a);
    if (r) {
      d.mail.pl = r.tab;
      d.mail.flash = r.id;
      d.draw();
    }
  },
  mailmenu: (d, a, el) => {
    const st2 = d.mail, r = st2.mail?.rows.find((x) => x.id === a);
    if (!r) return;
    const on = st2.flags.has(r.id), t = r.q ? typeOf(r.q) : "";
    d.menu(el, [{ t: on ? "Remove your flag" : "Flag as malicious", i: "flag", go: () => {
      if (on) st2.flags.delete(r.id);
      else st2.flags.add(r.id);
      d.draw();
    } }, t && { t: `Look up this ${phrase(t)}`, i: "magnifying-glass", go: () => toLookup(d, [r.q], true) }, { t: "Copy", i: "copy", go: () => d.copy(defangAll(r.v), "Copied") }], `Actions for ${r.n}`);
  },
  resolve: (d, a) => {
    if (d.mail.mail) new Resolve(d, d.mail.mail, a).show(`rv-${a}`);
  },
  reopen: (d) => {
    const m2 = d.mail.mail;
    if (!m2) return;
    const was = d.s.mails, put3 = (x) => {
      d.s.mails = x;
      d.plugin.save();
    };
    d.fallback = "resolveMalicious";
    return d.act(() => {
      put3({ ...was, ...was[m2.hash] ? { [m2.hash]: { ...was[m2.hash], verdict: "" } } : {} });
      return () => put3(was);
    }, "Reopened");
  }
};

// src/ui/tasks.ts
var tasks_exports = {};
__export(tasks_exports, {
  after: () => after6,
  badge: () => badge3,
  does: () => does9,
  drag: () => drag3,
  draw: () => draw6,
  fresh: () => fresh5,
  input: () => input6,
  key: () => key6,
  openTask: () => openTask,
  start: () => start2
});
var fresh5 = () => ({ q: "", kind: "", fil: "", area: "", more: {}, col: -1, moved: "" });
var left2 = (t) => daysLeft(t) ?? 1e9;
var FILTERS3 = { late: ["Overdue", (t) => left2(t) < 0, "--crit"], soon: ["Due this week", (t) => left2(t) >= 0 && left2(t) < 7, "--med"], high: ["High", (t) => t.prio === "Critical" || t.prio === "High", ""] };
var HINTS2 = ["Nothing planned. Press New to add something.", "Nothing in progress. Drag something here when you start on it.", "You are not waiting on anyone.", "Nothing finished this week.", "The archive is empty."];
var done = (d, t) => isDone(t, d.s);
var dueLook = (t) => {
  const n = left2(t);
  return n < 0 ? "late" : n < 2 ? "risk" : "idle";
};
var bar = (n) => html`<span class="tbar" aria-hidden="true"><i style="width:${n}%"></i></span>`;
function far(d, t) {
  const P = d.tasks.parts(t), k = P.filter((p) => done(d, p)).length;
  return P.length ? { n: k / P.length * 100, text: `${k} of ${P.length}` } : t.progress ? { n: t.progress, text: `${t.progress}%` } : null;
}
function card2(d, t, areas) {
  const end = done(d, t), f = end ? null : far(d, t), about = [areas?.(t).title, t.from ? `from ${t.from}` : "", ownTags(t.tags).slice(0, 3).map((x) => `#${x}`).join(" ")].filter(Boolean).join(", ") || (ms(t.created) ? `Created ${day(ms(t.created))}` : "No created date");
  return html`<article class="case task ${end ? "done" : ""} ${d.work.moved === t.path ? "moved" : ""}" draggable="true" data-n="${t.path}" data-sev="${t.prio}">${tile(t.kind)}<span class="id">${t.id || t.kind}</span>${t.prio ? html`<span class="tag">${t.prio}</span>` : ""}${avatars(t.who)}
<h3><button type="button" class="open" data-do="topen" data-a="${t.path}" data-k="open-${t.path}">${t.title || "Untitled"}</button></h3>
<p class="c2">${about}</p><button type="button" class="ib more hasmenu" data-do="tmore" data-a="${t.path}" data-k="more-${t.path}" aria-haspopup="menu" aria-expanded="false" aria-label="More for ${t.title}">${icon("dots-three-vertical")}</button>
<div class="c3"><span class="due ${end ? "idle" : dueLook(t)}">${icon(end ? "check-circle" : "calendar-blank")}${end ? t.closed ? `Finished ${day(ms(t.closed))}` : "Finished" : dueText(t)}</span>${f ? html`<span class="prog"><span class="vh">Finished: </span>${bar(f.n)}${f.text}</span>` : ""}</div></article>`;
}
function draw6(d) {
  if (!d.tasks.ready) return empty("list-checks", "Reading your tasks", "This takes a moment when Obsidian starts.");
  if (reshelve(d.s, d.tasks.all())) d.plugin.save();
  const { s, work: b } = d, B = d.tasks.boards(), at2 = openBoard(d, B), of = d.tasks.boardOf(B), names2 = at2 || B.length < 2 ? null : of, q = b.q.trim().toLowerCase(), top2 = d.tasks.top(), here2 = top2.filter((t) => !at2 || of(t) === at2), open2 = here2.filter((t) => !done(d, t) && !t.archived), narrow = !!q || !!b.fil || !!b.kind;
  const ofKind = (t) => !b.kind || t.kind === b.kind, words5 = (t) => [t.id, t.title, t.full, t.kind, t.prio, t.from, of(t).title, ...t.tags, ...t.who].join(" ").toLowerCase();
  const shown6 = here2.filter((t) => ofKind(t) && (!b.fil || !done(d, t) && FILTERS3[b.fil][1](t)) && (!q || words5(t).includes(q) || d.tasks.parts(t).some((p) => words5(p).includes(q)))), lists = columns(s).map((x) => shown6.filter((t) => placeOf(s, "Tasks", t) === x.at).sort(byDue(x.done))), cols2 = columns(s), folds = cols2.map((c) => foldOf(s, "Tasks", c, !!q && lists[c.at].length > 0));
  b.col = pickCol(cols2, b.col, (i) => open2.some((t) => t.col === i));
  return html`<div class="bar tbars">${switcher(at2)}<div class="find">${icon("magnifying-glass")}<input type="search" data-find data-k="tq" placeholder="Find a task" aria-label="Find a task" value="${b.q}"><kbd>/</kbd></div>
<div class="seg" role="group" aria-label="What to show">${["", ...Object.keys(WORK)].map((k) => html`<button type="button" data-do="tkind" data-a="${k}" data-k="tkind-${k}" aria-pressed="${tf(k === b.kind)}">${k ? icon(WORK[k].icon) : ""}${k ? WORK[k].many : "All"} <b class="num">${open2.filter((t) => !k || t.kind === k).length}</b></button>`)}</div>
<div class="fil" role="group" aria-label="Filter tasks" data-s="tfil">${Object.keys(FILTERS3).map((k) => {
    const [t, f, c] = FILTERS3[k], n = open2.filter((x) => ofKind(x) && f(x)).length;
    return html`<button type="button" data-do="tfil" data-a="${k}" data-k="tfil-${k}" aria-pressed="${tf(k === b.fil)}">${t}<b ${n && c ? html`style="--hx:var(${c})"` : ""}>${n}</b></button>`;
  })}${narrow ? raw('<button type="button" data-do="tclear" data-k="tclear">Clear</button>') : ""}</div>
${warn(d, "tasks")}${d.tasks.broken.size ? html`<button type="button" class="nover" data-do="tunread" data-k="tunread">${icon("warning")}${many(d.tasks.broken.size, "note")} cannot be read</button>` : ""}${btn(b.kind ? `New ${b.kind.toLowerCase()}` : "New", "tnew", { c: "main", i: "plus" })}</div>
<div class="colsw" role="group" aria-label="Column">${cols2.map(({ at: i, ...x }) => html`<button type="button" data-do="tcol" data-a="${i}" data-k="tcol-${i}" data-tone="${tone(i, s)}" aria-pressed="${tf(i === b.col)}">${GLYPH[tone(i, s)]}${x.label.replace(" Response", "")} ${lists[i].length}</button>`)}</div>
<div class="cols" data-s="tcols" style="--cols:${widths(folds)}">${cols2.map((col) => {
    const { at: i, ...x } = col, L2 = lists[i], cap = (b.more[i] || 1) * 50;
    const list4 = (L3, k) => html`${L3.slice(0, cap).map((t) => card2(d, t, names2))}${L3.length > cap ? html`<button type="button" class="btn" data-do="tmore50" data-a="${i}" data-k="tm50-${i}${k}">Show ${Math.min(50, L3.length - cap)} more of ${L3.length - cap}</button>` : ""}`;
    return html`<section class="col ${folds[i] === "min" ? "min" : ""} ${i === b.col ? "sel" : ""}" data-col="${i}" data-tone="${tone(i, s)}" aria-label="${x.label}">${folds[i] === "min" ? strip(col, L2.length, GLYPH[tone(i, s)]) : ""}<header>${GLYPH[tone(i, s)]}<h2>${x.label}</h2><span class="n">${L2.length}</span>${folds[i] === "open" ? foldButton(col) : ""}</header><div class="list" data-s="tlist-${i}">${list4(L2, "a")}${L2.length ? "" : html`<p class="empty">${narrow ? "No matches here." : HINTS2[tone(i, s)]}</p>`}</div></section>`;
  })}</div>`;
}
function after6(d) {
  d.work.moved = "";
}
function badge3(d) {
  const hot = d.tasks.top().filter((t) => !done(d, t) && !t.archived && left2(t) < 1), late = hot.some((t) => left2(t) < 0);
  return hot.length ? html`<span class="badge ${late ? "hot" : ""}" title="${hot.length} due today or overdue"><span class="vh">, </span>${hot.length}<span class="vh"> due today or overdue</span></span>` : "";
}
async function moveTo3(d, t, to) {
  const { s } = d, again_ = wasShelved(s, t);
  if (shelve(d, "Tasks", d.tasks, t, to) || !s.statuses[to]) return;
  if (t.col === to) {
    if (t.archived) d.toast("Its note is in an Archive folder, so it stays in the archive");
    return;
  }
  const again = done(d, t) && !s.statuses[to].done;
  await d.act(async () => {
    const u = await d.tasks.save(t.path, moveFields(t, to, s.statuses));
    d.work.moved = t.path;
    d.work.col = to;
    return async () => {
      await u();
      if (again_()) d.plugin.save();
    };
  }, `${s.statuses[to].done ? `${nameOf(t)} finished` : again ? `${nameOf(t)} opened again` : `${nameOf(t)} moved to ${s.statuses[to].label}${t.archived ? ". Its note is in an Archive folder, so it stays in the archive" : ""}`}${t.archived ? "" : tucked(s, "Tasks", to)}`);
}
function more3(d, path, from) {
  const t = d.tasks.get(path);
  if (!t) return;
  d.menu(from, [
    { t: "Open", i: "sidebar-simple", go: () => openTask(d, path) },
    { t: "Open note", i: "note-pencil", go: () => d.plugin.openNote(path) },
    "-",
    ...partItems(d, d.tasks, t, (f) => openTask(d, path, f)),
    "-",
    ...Object.keys(WORK).map((k) => ({ t: k, html: tile(k), on: t.kind === k, go: () => d.act(() => d.tasks.save(path, { tags: tagsForWork(t.tags, k) }), `${nameOf(t)} is a ${k.toLowerCase()} now`) })),
    "-",
    ...placeItems(from, d.s, placeOf(d.s, "Tasks", t), (i) => moveTo3(d, d.tasks.get(path) ?? t, i)),
    moveItem(d, t, from),
    deleteItem(d, d.tasks, t, "task", from)
  ], `Actions for ${nameOf(t)}`);
}
async function openTask(d, path, focus = "") {
  const t = d.tasks.get(path);
  if (!t) throw new Error("That task is no longer on the board.");
  new TaskWin(d, t, await d.tasks.texts(path)).show(focus || "opennote");
}
var TaskWin = class _TaskWin extends Ticket {
  hints = { desc: ["Description", "What it is about, and what it should lead to."], next: ["Next steps", "What is left to do. The Timeline button makes steps you can tick off."] };
  constructor(d, t, x) {
    super(d, t, x);
    if (!t.path) this.back = "tnew";
    Object.assign(this.does, {
      opennote: async () => {
        const p = this.path;
        await this.flush();
        this.close();
        await d.plugin.openNote(p);
      },
      kindis: (a) => this.kind(a),
      far: (a) => this.set({ progress: +a }),
      duein: (a) => this.set({ due: a })
    });
  }
  async other(path, focus = "") {
    await this.flush();
    this.close();
    await openTask(this.d, path, focus);
  }
  get k() {
    return this.c;
  }
  get store() {
    return this.d.tasks;
  }
  label() {
    return `${this.k.kind} ${nameOf(this.c)}`;
  }
  /** What happened to a case, such as its response, did not happen to a task. */
  times() {
    return [];
  }
  tick() {
  }
  html() {
    const { k, d } = this, { s } = d, isNew = !this.file, P = d.tasks.parts(k), f = far(d, k), areas = d.tasks.boards(), mine = d.tasks.boardOf(areas)(k), n = f?.n ?? 0, word3 = k.kind.toLowerCase();
    const date4 = (f2, label) => html`<input type="date" class="fld num ${k[f2] ? "" : "unset"}" data-f="${f2}" data-k="w-${f2}" value="${k[f2]}" aria-label="${label}" min="2000-01-01" max="2099-12-31">`;
    return html`<div class="wh">${tile(k.kind, "big")}<h2 class="sp">${k.id || k.kind}</h2><span class="saved" role="status"><span class="hint">${isNew ? "Not added yet" : "Click any field to edit"}</span></span><button type="button" class="ib" data-do="close" data-k="close" aria-label="Close window">${icon("x")}</button></div>
<div class="wb" data-s="wb"><div class="wm"><textarea class="ed title" rows="1" data-f="title" data-k="w-title" aria-label="Title" placeholder="${k.kind === "Goal" ? "What do you want to reach?" : k.kind === "Request" ? "What was asked for?" : "What needs to be done?"}">${k.title}</textarea>
<section class="kinds" role="radiogroup" aria-label="What it is">${Object.keys(WORK).map((w) => html`<button type="button" role="radio" aria-checked="${tf(w === k.kind)}" data-do="kindis" data-a="${w}" data-k="kind-${w}">${tile(w)}<span><b>${w}</b><span class="dim sm">${WORK[w].hint}</span></span></button>`)}</section>
<section><h3 class="th">Progress<span class="dim num">${f ? `${Math.round(f.n)}%` : "Not started"}</span></h3><div class="meter ok"><i style="width:${this.done ? 100 : n}%"></i></div>${P.length ? "" : html`<div class="seg wideseg" role="group" aria-label="Progress">${[0, 25, 50, 75, 100].map((x) => html`<button type="button" data-do="far" data-a="${x}" data-k="far-${x}" aria-pressed="${tf(k.progress === x)}">${x}%</button>`)}</div>`}</section>
${isNew ? "" : this.partsBox()}${this.texts(["desc", "next"])}${this.filesBox()}</div>
<aside class="wside">${isNew ? html`${btn(`Add ${word3}`, "add", { c: "main", i: "plus", k: "addnew", off: !k.title })}${btn("Cancel", "drop")}` : btn("Open note", "opennote", { c: "main", i: "note-pencil" })}
<dl class="fields"><dt>Status</dt><dd>${pick("col", s.statuses.map((x, i) => [String(i), x.label]), String(k.col), "Status")}</dd>
<dt>Priority</dt><dd data-sev="${k.prio}">${pick("prio", withOwn(PRIORITIES.map((p) => p[1]), k.prio), k.prio, "Priority", { c: "sv" })}</dd>
<dt>Due</dt><dd>${date4("due", "Due date")}</dd>${k.due && !this.done && left2(k) < 2 ? html`<dd class="warn">${dueText(k)}.</dd>` : ""}
<dt>Start</dt><dd>${date4("start", "Start date")}</dd>
<dt>Asked by</dt><dd><input class="fld" data-f="from" data-k="w-from" value="${k.from}" placeholder="No one" aria-label="Asked by" autocomplete="off" spellcheck="false"></dd>
<dt>Assignee</dt><dd><span class="pick"><button type="button" class="fld hasmenu" data-do="who" data-k="w-who" aria-haspopup="menu" aria-expanded="false" title="${k.who.join(", ")}"><span class="vh">Assignee: </span>${avatars(k.who, true)}<span class="cut">${k.who.join(", ") || "No one"}</span></button>${icon("caret-down")}</span></dd>
${this.tagBox()}
${areas.length > 1 ? html`<dt>Board</dt><dd>${d.tasks.parentOf(k) ? html`<span class="still">${mine.title}</span>` : pick("project", areas.map((a) => [a.id, a.title]), mine.id, "Board")}</dd>` : ""}
${isNew ? "" : html`${this.partOf()}<dt>Created</dt><dd><span class="still num">${date(k.created) || "Not known"}</span></dd>`}${this.done && k.closed ? html`<dt>Finished</dt><dd><span class="still num">${date(k.closed) || k.closed}</span></dd>` : ""}</dl></aside></div>`;
  }
  ownTags() {
    return ownTags(this.c.tags);
  }
  /** Typing goal or request makes it one, the same as the buttons do. */
  keepKind(tags, added = []) {
    const w = added.map(workOfTag).findLast(Boolean);
    return w ? tagsForWork(tags, w) : tags;
  }
  async kind(w) {
    if (this.file) await this.tagged((T) => tagsForWork(T, w));
    else {
      this.c.kind = w;
      this.draw();
    }
  }
  draft(p) {
    super.draft(p);
    const { k } = this;
    if ("tags" in p) {
      k.kind = k.tags.map(workOfTag).find(Boolean) ?? k.kind;
      k.tags = ownTags(k.tags);
    }
    if ("progress" in p) k.progress = Number(p.progress);
    if ("due" in p) k.due = String(p.due);
    if ("start" in p) k.start = String(p.start);
    if ("requestedBy" in p) k.from = String(p.requestedBy);
    if ("priority" in p) k.prio = PRIORITIES.find((x) => x[0] === p.priority)?.[1] ?? "";
  }
  change(d, e) {
    const t = e.target, f = t.dataset.f, v = t.value, { k } = this;
    if (!f) return;
    if (f === "newpart" || f === "tag") return super.change(d, e);
    if (f === "title") return this.name("title", v.replace(/\s+/g, " ").trim());
    if (f === "due" || f === "start") {
      if (v === k[f] || !v && t.validity.badInput) return;
      if (v && v < "2000") return;
      void this.quiet({ [f]: v });
      return;
    }
    if (f === "col") {
      if (+v !== k.col) void this.set(moveFields(k, +v, d.s.statuses));
      return;
    }
    if (f === "project") {
      if (this.file) void this.board(v);
      else k.project = v;
      return;
    }
    void this.set(f === "prio" ? { priority: idOf(PRIORITIES, v) } : { requestedBy: v.trim() });
  }
  async board(id) {
    const { d } = this, to = d.tasks.boards().find((b) => b.id === id);
    await this.flush();
    let u = null;
    await this.queue(async () => {
      u = await d.tasks.move(this.path, id);
      this.fresh();
      this.back = `open-${this.path}`;
    });
    if (u) await d.act(() => u, `Moved to ${to?.title}`);
    this.fresh();
    this.draw();
  }
  /** Saves without drawing: a date is typed part by part, and a new field would start at the first part again. */
  async quiet(p) {
    if (!this.file) {
      this.draft(p);
      return;
    }
    await this.queue(async () => {
      await this.store.save(this.path, p);
      this.fresh();
    });
  }
  name(f, v) {
    const { c, d } = this;
    if (f === "id") return;
    if (!this.file) {
      c.title = v;
      return void d.later(() => this.draw());
    }
    const full = joinTitle(d.tasks.get(this.path) ?? c, { title: v });
    if (!v) {
      d.toast("It needs a title");
      return void d.later(() => this.draw());
    }
    if (full === c.full) return void d.later(() => this.draw());
    void this.queue(async () => {
      await this.store.retitle(this.path, full);
      this.fresh();
      this.back = `open-${this.path}`;
    }).then(() => this.draw());
  }
  quitting() {
    const title = this.k.title.trim();
    return title ? async () => this.withFiles(await this.d.tasks.create({ ...this.k, full: title }, this.t)) : null;
  }
  closed() {
    if (this.file) return super.closed();
    this.addTyped();
    this.ends();
    const { k, d, t } = this, title = k.title.trim();
    if (!title && !t.desc.trim() && !t.next.trim() && !k.tags.length && !t.held.length) return;
    if (this.dropped || !title) {
      d.toast(title ? `New ${k.kind.toLowerCase()} was not added` : "It was not added, because it has no title", null, ["Bring it back", () => new _TaskWin(d, k, t).show("w-title")]);
      return;
    }
    const B = d.tasks.boards(), at2 = openBoard(d, B), my = d.tasks.boardOf(B)(k), on = at2 !== my && B.length > 1 ? my.title : "";
    void d.act(async () => {
      const r = await d.tasks.create({ ...k, full: title }, t);
      d.work.moved = r.path;
      d.work.col = k.col;
      this.back = `open-${r.path}`;
      return this.withFiles(r);
    }, `${title.length > 60 ? k.kind : title} added to ${d.s.statuses[k.col].label}${on ? ` on ${on}` : ""}`).then((ok) => {
      if (ok) d.focusKey(this.back);
      else d.toast("It was not added", null, ["Bring it back", () => new _TaskWin(d, k, t).show("w-title")]);
    });
  }
};
function start2(d, kind3 = "", title = "", desc = "") {
  const B = d.tasks.boards();
  new TaskWin(d, { ...newTask(d.s, kind3 || d.work.kind || "Task", (openBoard(d, B) ?? B[0]).id), title }, { desc, next: "" }).show("w-title");
}
var does9 = {
  topen: (d, a) => openTask(d, a),
  tmore: more3,
  tnew: (d) => start2(d),
  tunread: (d) => {
    new Unread(d, d.tasks).show("done");
  },
  tkind: (d, a) => {
    d.work.kind = d.work.kind === a ? "" : a;
    d.work.more = {};
    d.draw();
  },
  tfil: (d, a) => {
    d.work.fil = d.work.fil === a ? "" : a;
    d.work.more = {};
    d.draw();
  },
  tclear: (d) => {
    Object.assign(d.work, { q: "", kind: "", fil: "", more: {} });
    d.fallback = "tq";
    d.draw();
  },
  tcol: (d, a) => {
    d.work.col = +a;
    d.draw();
  },
  tmore50: (d, a) => {
    const list4 = () => [...d.root.querySelectorAll(`.col[data-col="${+a}"] .case .open`)], n = list4().length;
    d.work.more[+a] = (d.work.more[+a] || 1) + 1;
    d.draw();
    if (d.root.doc.activeElement === d.root.doc.body) list4()[n]?.focus();
  }
  // after the last one the button is gone
};
function input6(d, e) {
  const t = e.target;
  if (t.dataset.k === "tq") {
    d.work.q = t.value;
    d.work.more = {};
    d.draw();
  }
}
function key6(d, e) {
  if (e.key === "Escape" && e.target.dataset.k === "tq" && d.work.q) {
    d.work.q = "";
    d.draw();
    return true;
  }
  return walkCards(d, e, (p) => d.tasks.get(p), (t, to) => moveTo3(d, t, to));
}
var drag3 = (d, el) => dragCards(d, el, "Tasks", (p) => d.tasks.get(p), (t, to) => moveTo3(d, t, to), more3);

// src/ui/desk.ts
var VIEW = "soc-desk";
var TABS2 = { Board: "kanban", Tasks: "list-checks", Handover: "clipboard-text", Lookup: "magnifying-glass", Intel: "newspaper", Phishing: "fish-simple" };
var SCREENS = { Board: board_exports, Tasks: tasks_exports, Handover: handover_exports, Lookup: lookup_exports, Intel: intel_exports, Phishing: phishing_exports };
var DOES = {
  tab: (d, a) => d.go(a),
  back: (d) => d.step(-1),
  fwd: (d) => d.step(1),
  undo: (d) => d.undo(),
  extra: (d) => d.extra(),
  url: (d, a) => d.openUrl(a),
  ...does2,
  ...does5,
  ...does3
};
for (const s of Object.values(SCREENS)) Object.assign(DOES, s.does);
var Desk = class _Desk extends import_obsidian13.ItemView {
  plugin;
  tab = "Board";
  board = fresh2();
  work = fresh5();
  ho = fresh();
  intel = fresh3();
  mail = fresh4();
  /** Focus goes here when the thing that had it is gone after a redraw. */
  fallback = "";
  root;
  view;
  wins = [];
  pop;
  note;
  dirty = false;
  items = [];
  shown = [];
  from = "";
  was = "";
  undoTo = null;
  follow = null;
  timer = 0;
  up = false;
  minute = 0;
  drawnRows = null;
  held = false;
  jobs = [];
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.navigation = false;
    this.work.area = plugin.s.board;
    this.scope = new import_obsidian13.Scope(this.app.scope);
    const typing = (e) => {
      const t = e.target;
      return !!t?.matches?.("input,textarea,select") || !!t?.isContentEditable;
    };
    this.scope.register([], "/", (e) => {
      const f = typing(e) ? null : this.root.querySelector("[data-find]");
      if (!f) return;
      f.focus();
      f.select();
      return false;
    });
    this.scope.register(["Mod"], "z", (e) => {
      if (typing(e) || !this.undoTo) return;
      void this.undo();
      return false;
    });
    this.scope.register(["Mod"], "k", () => {
      if (this.tab !== "Handover") return;
      addLink(this);
      return false;
    });
    for (const k of ["b", "i"]) this.scope.register(["Mod"], k, (e) => e.target?.closest?.(k === "b" ? ".cm-content,.tt .tx" : ".cm-content") ? void 0 : false);
    this.scope.register([], "Escape", (e) => {
      if (!e.isComposing && !this.closeMenu()) this.escape(e);
      return false;
    });
  }
  escape(e) {
    this.screen.key?.(this, e);
  }
  getViewType() {
    return VIEW;
  }
  getDisplayText() {
    return "SOC Desk";
  }
  getIcon() {
    return "shield-check";
  }
  get s() {
    return this.plugin.s;
  }
  get cases() {
    return this.plugin.cases;
  }
  get tasks() {
    return this.plugin.tasks;
  }
  get win() {
    return this.wins[this.wins.length - 1];
  }
  get screen() {
    return SCREENS[this.tab];
  }
  /** What gets the keys and changes that do not happen in a window. */
  get under() {
    return this.screen;
  }
  getState() {
    return { ...super.getState(), tab: this.tab };
  }
  async setState(state, r) {
    const t = state?.tab;
    if (t && t in TABS2 && t !== this.tab) {
      this.tab = t;
      this.draw();
    }
    await super.setState(state, r);
  }
  async onOpen() {
    this.frame("socd-app", '<header class="top"><h1 class="vh"></h1><div class="hist" role="group" aria-label="History"><button type="button" class="ib" data-do="back" data-k="back" aria-label="Back" title="Back" disabled></button><button type="button" class="ib" data-do="fwd" data-k="fwd" aria-label="Forward" title="Forward" disabled></button></div><nav aria-label="Screens"></nav><time class="dim sm num" title="Current time. Every time in SOC Desk is in UTC."></time></header>');
    this.movable(this.root.querySelector(".top nav"));
    for (const [k, i] of [["back", "arrow-left"], ["fwd", "arrow-right"]]) fill(this.root.querySelector(`[data-do=${k}]`), icon(i));
    drag2(this, this.root);
    drag3(this, this.root);
    watch2(this, this.root);
    watch(this, this.root);
    drop(this, this.root);
    this.registerDomEvent(this.root.doc, "paste", (e) => {
      if (this.tab === "Handover" && !this.win && !this.root.contains(e.target) && this.app.workspace.getActiveViewOfType(_Desk) === this) paste(this, e);
    });
    if (this.s.hiddenTabs.includes(this.tab)) this.tab = this.shownTabs().find((t) => !this.s.hiddenTabs.includes(t)) ?? this.tab;
    this.draw();
    this.tick();
  }
  /** What every view of the plugin has: a place to draw in, with the menu and the message that lie over it, and a clock. */
  frame(name2, top2 = "") {
    const r = this.root = this.contentEl;
    r.empty();
    r.addClass("socd", name2);
    this.bind(r);
    fill(r, raw(`${top2}<div class="view"></div><div class="pop" popover="auto" role="menu"></div><div class="toast" popover="manual" role="status"></div>`));
    this.view = r.querySelector(".view");
    this.pop = r.querySelector(".pop");
    this.note = r.querySelector(".toast");
    this.registerInterval(window.setInterval(() => this.tick(), 1e3));
    this.pop.addEventListener("toggle", (e) => {
      if (e.newState !== "closed") return;
      const a = this.root.doc.activeElement;
      this.host().querySelector(`[data-k="${CSS.escape(this.from)}"]`)?.setAttribute("aria-expanded", "false");
      if (!a || a === this.root.doc.body || this.pop.contains(a)) this.focusKey(this.from);
    });
  }
  async onClose() {
    leave3(this);
    this.closeMenu();
    for (const w of [...this.wins]) w.close();
    await this.plugin.ho.flush();
  }
  onResize() {
    if (this.dirty) this.refresh();
  }
  /* ── drawing. Focus, the caret and every scroll position survive a redraw ── */
  /** The screens that were left, for the two arrows: before is behind Back, after is behind Forward. */
  before = [];
  after = [];
  go(t) {
    if (t !== this.tab) {
      this.before = [...this.before, this.tab].slice(-30);
      this.after = [];
    }
    this.show(t);
  }
  step(way) {
    const [from, to] = way < 0 ? [this.before, this.after] : [this.after, this.before], t = from.pop();
    if (!t) return;
    to.push(this.tab);
    this.show(t);
  }
  show(t) {
    this.tab = t;
    this.draw();
    this.app.workspace.requestSaveLayout();
  }
  draw() {
    if (!this.root?.isConnected || this.waiting(() => this.draw())) return;
    if (!this.root.isShown()) {
      this.dirty = true;
      return;
    }
    this.dirty = false;
    paint(this.root.doc.body, this.s.sevColours);
    if (this.root.dataset.tab === this.tab && this.screen.update?.(this)) return this.drawNav();
    this.keep(this.root, () => {
      this.drawNav();
      fill(this.view, this.screen.draw(this));
    });
    this.drawnRows = this.plugin.ho.rows;
    this.root.dataset.tab = this.tab;
    this.screen.after?.(this);
  }
  order() {
    return ordered(Object.keys(TABS2), this.s.tabs);
  }
  /** The tabs that are drawn: the ones not switched off in the settings, and the one that is open. */
  shownTabs() {
    return this.order().filter((t) => t === this.tab || !this.s.hiddenTabs.includes(t));
  }
  /** Puts a tab in another place, in every window, and remembers it. */
  moveTab(t, to) {
    const L2 = this.order().filter((x) => x !== t);
    L2.splice(Math.max(0, Math.min(L2.length, to)), 0, t);
    if (L2.join() === this.order().join()) return;
    this.s.tabs = L2.join() === Object.keys(TABS2).join() ? [] : L2;
    this.plugin.save();
    this.drawNav();
    this.plugin.refresh();
  }
  /** Tabs can be dragged, moved with Shift and an arrow, or from the menu of a right click. */
  movable(nav) {
    let on = "";
    const at2 = (e) => e.target.closest("[data-do=tab]"), clear = () => {
      for (const b of nav.querySelectorAll(".drag,.pre,.post")) b.classList.remove("drag", "pre", "post");
    };
    const spot = (e) => {
      const L2 = [...nav.querySelectorAll("[data-do=tab]")], b = L2.find((b2) => e.clientX < b2.getBoundingClientRect().right) ?? L2[L2.length - 1];
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { b, past: e.clientX > r.left + r.width / 2 };
    };
    nav.addEventListener("dragstart", (e) => {
      const b = at2(e);
      if (!b || !e.dataTransfer) return;
      on = b.dataset.a;
      e.stopPropagation();
      e.dataTransfer.setData("application/x-socd-tab", on);
      e.dataTransfer.effectAllowed = "move";
      this.root.win.setTimeout(() => b.addClass("drag"));
    });
    const bar2 = nav.parentElement;
    bar2.addEventListener("dragover", (e) => {
      if (!on) return;
      e.preventDefault();
      e.stopPropagation();
      const s = spot(e);
      for (const b of nav.querySelectorAll(".pre,.post")) b.classList.remove("pre", "post");
      if (s && s.b.dataset.a !== on) s.b.classList.add(s.past ? "post" : "pre");
    });
    bar2.addEventListener("drop", (e) => {
      const t = on, s = spot(e);
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      on = "";
      clear();
      if (s && s.b.dataset.a !== t) this.moveTab(t, this.order().filter((x) => x !== t).indexOf(s.b.dataset.a) + (s.past ? 1 : 0));
    });
    nav.addEventListener("dragend", () => {
      on = "";
      clear();
    });
    nav.addEventListener("keydown", (e) => {
      const b = at2(e), step2 = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!b || !step2 || !e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      const L2 = this.shownTabs(), next = L2[L2.indexOf(b.dataset.a) + step2];
      if (next) this.moveTab(b.dataset.a, this.order().indexOf(next));
    });
    nav.addEventListener("contextmenu", (e) => {
      const b = at2(e);
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const t = b.dataset.a, L2 = this.shownTabs(), i = L2.indexOf(t), pos = (x) => this.order().indexOf(x);
      this.menu(b, [i > 0 && { t: "Move left", i: "caret-left", go: () => this.moveTab(t, pos(L2[i - 1])) }, i < L2.length - 1 && { t: "Move right", i: "caret-right", go: () => this.moveTab(t, pos(L2[i + 1])) }, this.s.tabs.length > 0 && { t: "Usual order", i: "arrow-counter-clockwise", go: () => {
        this.s.tabs = [];
        this.plugin.save();
        this.plugin.refresh();
        this.drawNav();
      } }, { p: "You can also drag a tab." }], `Move ${t}`);
    });
  }
  drawNav() {
    const nav = this.root.querySelector(".top nav");
    this.keep(nav, () => fill(nav, html`${this.shownTabs().map((t) => html`<button type="button" draggable="true" data-do="tab" data-a="${t}" data-k="tab-${t}"${t === this.tab ? raw(' aria-current="page"') : ""} title="${t}">${icon(TABS2[t])}<span class="t">${t}</span>${SCREENS[t].badge?.(this)}</button>`)}`));
    this.root.querySelector("h1").textContent = this.tab;
    for (const [k, l] of [["back", this.before], ["fwd", this.after]]) this.root.querySelector(`[data-do=${k}]`).disabled = !l.length;
  }
  /** Something changed outside this tab: a note was edited, a lookup finished. A cell that is being typed in is left alone. */
  refresh() {
    if (!this.root?.isShown()) {
      this.dirty = true;
      return;
    }
    const cell3 = this.tab === "Handover" ? cellOf(this.root.doc.activeElement) : null;
    if (cell3 && this.drawnRows !== this.plugin.ho.rows) cell3.blur();
    if (cell3 && this.drawnRows === this.plugin.ho.rows) {
      this.drawNav();
      side(this);
      this.dirty = true;
    } else this.draw();
  }
  keep(root, fn) {
    const all = (q) => [...root.querySelectorAll(q)], a = root.doc.activeElement, k = a && root.contains(a) && a.dataset.k || "";
    const caret2 = k && a.matches("input:not([type=checkbox],[type=number]),textarea") ? [a.selectionStart, a.selectionEnd] : null;
    const pos = all("[data-s]").map((e) => [e.dataset.s, e.scrollTop, e.scrollLeft]), open2 = all("details[open]>[data-k]").map((e) => e.dataset.k), spare = this.fallback;
    this.fallback = "";
    fn();
    for (const o of open2) root.querySelector(`summary[data-k="${CSS.escape(o)}"]`)?.parentElement?.setAttribute("open", "");
    for (const [s, top2, left3] of pos) {
      const e = root.querySelector(`[data-s="${CSS.escape(s)}"]`);
      if (e) {
        e.scrollTop = top2;
        e.scrollLeft = left3;
      }
    }
    if (k && !root.contains(root.doc.activeElement) && !this.focusKey(k, caret2) && spare) this.focusKey(spare);
  }
  focusKey(k, caret2) {
    if (this.win?.grab?.(k)) return true;
    const e = k ? (this.win?.box ?? this.root).querySelector(`[data-k="${CSS.escape(k)}"]`) : null;
    if (!e) return false;
    if (!e.checkVisibility()) {
      const s = e.closest(".col")?.querySelector(".strip");
      s?.focus({ preventScroll: true });
      return !!s;
    }
    e.focus({ preventScroll: !caret2 });
    if (caret2) try {
      e.setSelectionRange(...caret2);
    } catch {
    }
    return true;
  }
  /** A text box reports its change just as the next click lands. A redraw in that moment would swallow the click, so it waits until the button is up. */
  waiting(job) {
    if (this.held) this.jobs.push(job);
    return this.held;
  }
  later(job) {
    if (!this.waiting(job)) this.root.win.setTimeout(job);
  }
  release() {
    this.held = false;
    for (const f of this.jobs.splice(0)) f();
  }
  /* ── doing things ── */
  run(name2, a, el) {
    try {
      const r = this.win?.does[name2] ? this.win.does[name2](a, el) : DOES[name2]?.(this, a, el);
      if (r instanceof Promise) r.catch((e) => this.fail(e));
    } catch (e) {
      this.fail(e);
    }
  }
  /** Does something, shows it, and offers Undo when fn returned a way back. */
  async act(fn, msg, more4) {
    let undo;
    try {
      undo = await fn();
    } catch (e) {
      this.fail(e);
      this.draw();
      return false;
    }
    this.draw();
    this.win?.draw();
    this.plugin.refresh();
    this.toast(msg, undo ?? null, more4);
    return true;
  }
  async undo() {
    const u = this.undoTo;
    this.undoTo = null;
    this.hideToast();
    if (!u) return;
    try {
      await u();
    } catch (e) {
      this.fail(e);
    }
    this.draw();
    this.win?.draw();
    this.plugin.refresh();
  }
  /** Goes on with what was done in another view of the plugin, so Undo works here too. */
  take(from) {
    this.undoTo = from.undoTo;
    from.undoTo = null;
  }
  extra() {
    const f = this.follow;
    this.follow = null;
    this.hideToast();
    return f?.();
  }
  fail(e) {
    console.error("SOC Desk", e);
    new import_obsidian13.Notice(`SOC Desk: ${reason(e)}`, 9e3);
  }
  openUrl(u) {
    const to = cleanUrl(u);
    if (to) this.root.win.open(to);
    else this.toast("That is not a web address");
  }
  async copy(text5, msg) {
    try {
      await this.root.win.navigator.clipboard.writeText(text5);
      this.toast(msg);
    } catch {
      this.toast("Copying was blocked. Click in the window and try again");
    }
  }
  /** Copies a table for Teams, Outlook or Excel, and plain text for everything else. */
  async copyTable(page2, text5, msg) {
    const w = this.root.win, part2 = (type2, t) => ({ [type2]: new Blob([t], { type: type2 }) });
    try {
      await w.navigator.clipboard.write([new w.ClipboardItem({ ...part2("text/html", page2), ...part2("text/plain", text5) })]);
      this.toast(msg);
    } catch {
      this.toast("Copying was blocked. Click in the window and try again");
    }
  }
  /* ── messages and menus. Both live in whatever is on top, because Obsidian keeps the focus inside an open window ── */
  host() {
    return this.win?.contentEl ?? this.root;
  }
  home() {
    if (this.pop.parentElement !== this.host()) {
      this.host().append(this.pop, this.note);
      if (this.up) this.place();
    }
  }
  toast(msg, undo = null, more4) {
    this.home();
    if (!this.note.isConnected) return;
    this.undoTo = undo;
    this.follow = more4?.[1] ?? null;
    this.up = true;
    this.place();
    fill(this.note, html`<span>${msg}</span>${more4 ? html`<button type="button" data-do="extra">${more4[0]}</button>` : ""}${undo ? raw('<button type="button" data-do="undo">Undo</button>') : ""}`);
    const w = this.root.win, hide = () => {
      w.clearTimeout(this.timer);
      this.timer = w.setTimeout(() => this.note.matches(":hover,:focus-within") ? hide() : this.hideToast(), undo || more4 ? 6500 : 2800);
    };
    hide();
  }
  place() {
    const t = this.note, r = (this.win?.modalEl.isConnected ? this.win.modalEl : this.root).getBoundingClientRect();
    t.style.maxWidth = `${Math.min(760, r.width - 16)}px`;
    if (t.matches(":popover-open")) t.hidePopover();
    t.showPopover();
    t.style.left = `${r.left + r.width / 2}px`;
    t.style.bottom = `${this.root.win.innerHeight - r.bottom + 22}px`;
  }
  hideToast() {
    this.up = false;
    if (this.note.matches(":popover-open")) this.note.hidePopover();
  }
  menu(from, items2, label) {
    if (this.waiting(() => this.menu(from, items2, label))) return;
    this.home();
    const m2 = this.pop, w = this.root.win;
    this.from = from.dataset.k ?? "";
    this.items = items2;
    m2.setAttribute("aria-label", label);
    this.fillMenu();
    if (!m2.matches(":popover-open")) m2.showPopover();
    const r = from.getBoundingClientRect(), W = m2.offsetWidth, H = m2.offsetHeight, left3 = r.right - W < this.root.getBoundingClientRect().left ? r.left : r.right - W;
    m2.style.left = `${Math.max(8, Math.min(w.innerWidth - W - 8, left3))}px`;
    m2.style.top = `${r.bottom + H + 8 < w.innerHeight || r.top < H ? Math.min(r.bottom + 4, w.innerHeight - H - 8) : r.top - H - 4}px`;
    (m2.querySelector("[aria-checked=true]") ?? m2.querySelector("[role^=menuitem]"))?.focus();
    from.setAttribute("aria-expanded", "true");
  }
  fillMenu() {
    this.shown = (typeof this.items === "function" ? this.items() : this.items).filter((x) => !!x);
    fill(this.pop, html`${this.shown.map((t, i) => t === "-" ? raw("<hr>") : "p" in t ? html`<p>${t.p}</p>` : html`<button type="button" role="${t.on == null ? "menuitem" : t.stay ? "menuitemcheckbox" : "menuitemradio"}"${t.on == null ? "" : html` aria-checked="${tf(t.on)}"`} tabindex="-1" data-mi="${i}">${t.html ?? (t.i ? icon(t.i) : "")}<span>${t.t}</span>${t.on ? icon("check", "t") : ""}</button>`)}`);
  }
  get menuOpen() {
    return !!this.pop?.matches(":popover-open");
  }
  closeMenu() {
    if (closePick()) return true;
    const open2 = this.pop.matches(":popover-open");
    if (open2) this.pop.hidePopover();
    return open2;
  }
  async choose(i) {
    const t = this.shown[i];
    if (!t || t === "-" || "p" in t) return;
    if (!t.stay) this.closeMenu();
    try {
      await t.go();
    } catch (e) {
      this.fail(e);
    }
    if (t.stay && this.pop.matches(":popover-open")) {
      this.fillMenu();
      (this.pop.querySelector(`[data-mi="${i}"]`) ?? [...this.pop.querySelectorAll("[data-mi]")].pop())?.focus();
    }
  }
  /* ── every click, key and change of the plugin comes through here ── */
  bind(el, w) {
    const own3 = () => w ?? this.under, near2 = (e, q) => e.target?.closest?.(q) ?? null;
    const safe3 = (f) => {
      try {
        f();
      } catch (e) {
        this.fail(e);
      }
    };
    el.addEventListener("pointerdown", () => {
      this.held = true;
      this.was = this.pop.matches(":popover-open") ? this.from : "";
    }, true);
    for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => this.root.win.setTimeout(() => this.release()), true);
    el.addEventListener("pointerleave", () => {
      if (this.held) this.root.win.setTimeout(() => this.release(), 400);
    });
    el.addEventListener("mousedown", (e) => {
      if (near2(e, "[data-keep]")) e.preventDefault();
    });
    el.addEventListener("click", (e) => {
      this.held = false;
      const mi = near2(e, "[data-mi]");
      if (mi) return void this.choose(+mi.dataset.mi);
      const a = near2(e, "a");
      if (a) {
        e.preventDefault();
        if (a.closest(".tt:not(.eg)")) linkMenu(this, a);
        return;
      }
      const b = near2(e, "[data-do]");
      if (!b || b.disabled) return;
      if (e.detail && b.classList.contains("hasmenu") && this.was && this.was === b.dataset.k) {
        this.was = "";
        return;
      }
      this.run(b.dataset.do, b.dataset.a ?? "", b);
    });
    el.addEventListener("auxclick", (e) => {
      if (near2(e, "a")) e.preventDefault();
    });
    el.addEventListener("input", (e) => safe3(() => own3().input?.(this, e)));
    el.addEventListener("change", (e) => safe3(() => own3().change?.(this, e)));
    el.addEventListener("keydown", (e) => safe3(() => {
      if (e.isComposing) return;
      const t = e.target;
      if (own3().key?.(this, e)) return e.preventDefault();
      const list4 = t.closest?.(".pop,[role=tablist]"), step2 = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!list4 || !(step2 || e.key === "Home" || e.key === "End")) return;
      e.preventDefault();
      const L2 = [...list4.querySelectorAll("[role^=menuitem],[role=tab]")], n = L2[e.key === "Home" ? 0 : e.key === "End" ? L2.length - 1 : (L2.indexOf(t) + step2 + L2.length) % L2.length];
      n?.focus();
      if (n?.matches("[role=tab]")) n.click();
    }));
  }
  /* ── clocks: only text that changed is touched, and nothing runs while the tab is hidden ── */
  tick() {
    if (this.root.doc.hidden || !this.root.isShown()) return;
    const t = this.root.querySelector("time"), now3 = `${hm(Date.now())} UTC`;
    if (t.textContent !== now3) t.textContent = now3;
    if (this.dirty && !(this.tab === "Handover" && cellOf(this.root.doc.activeElement))) this.draw();
    const m2 = Math.floor(Date.now() / 6e4);
    if (m2 !== this.minute && !this.win && !this.root.querySelector(".case.drag") && !this.pop.matches(":popover-open")) {
      this.minute = m2;
      if (this.tab === "Board" || this.tab === "Tasks") this.draw();
      else this.drawNav();
    }
    if (this.tab === "Board") tick2(this);
    for (const w of this.wins) w.tick?.();
  }
};

// src/ui/notes.ts
var import_state14 = require("@codemirror/state");
var import_language = require("@codemirror/language");
var import_view4 = require("@codemirror/view");
var import_obsidian14 = require("obsidian");
var say3 = (m2) => {
  new import_obsidian14.Notice(m2);
};
var viewOf = (e) => e.cm ?? null;
var inCell = (e) => e.inTableCell === true;
var unchanged = (view) => {
  const was = view.state.doc;
  return () => view.dom.isConnected && view.state.doc.eq(was) || (say3(CHANGED), false);
};
function put2(view, off, text5, e, inside, still2 = false) {
  if (!e) return;
  const d = read(text5), x = inside ? clean3(d, e) : e, next = after2(d, x), more4 = next.rows.length > d.rows.length, changes = [];
  x.changes.iterChanges((from, to, _a, _b, t) => {
    changes.push({ from: off + from, to: off + to, insert: t.toString() });
  });
  const move3 = !inside || more4 || !still2 && view.state.selection.main.head >= off && view.state.selection.main.head <= off + text5.length;
  view.dispatch({ changes, userEvent: "input", ...move3 ? { selection: { anchor: off + x.head }, scrollIntoView: true } : {} });
}
function here(d, pos, e) {
  if (pos < 0 || pos > d.text.length) return e;
  const same3 = (x) => !!x && JSON.stringify(x.changes) === JSON.stringify(e.changes);
  for (const f of [sort, writeKinds, plainList]) {
    const x = f(d, pos);
    if (same3(x)) return x;
  }
  return e;
}
function hostAt(p, view, at2, still2 = false) {
  const { doc, off, end, block: block3 } = around(view.state.doc.toString(), at2), same3 = unchanged(view), mine = (n) => n >= off && n <= end;
  return { block: block3, pos: at2 - off, host: {
    doc,
    get folds() {
      return view.state.field(kept2, false)?.filter(mine).map((n) => n - off) ?? [];
    },
    win: view.dom.ownerDocument.defaultView,
    focus: () => view.focus(),
    say: say3,
    ...view.state.field(live2, false) && { shut: (L2) => {
      if (same3()) view.dispatch(fold2(view.state, [...view.state.field(kept2).filter((n) => !mine(n)), ...L2.map((n) => n + off)]));
    } },
    put: (e) => {
      if (!same3() || !e) return;
      view.focus();
      put2(view, off, view.state.sliceDoc(off, end), block3 && !still2 ? here(doc, view.state.selection.main.head - off, e) : e, block3, still2);
    },
    note: () => view.state.doc.toString(),
    times: () => p ? timesIn(p, view.state) : []
  } };
}
var timesIn = (p, s) => {
  const f = s.field(import_obsidian14.editorInfoField, false)?.file, c = f && p.cases.all().find((c2) => c2.path === f.path);
  return c ? timesOf(c) : [];
};
var know = (text5, was = []) => blocks(text5).map((b) => {
  const t = text5.slice(b.from, b.to), old = was.find((w) => w.doc.text === t);
  return { ...b, doc: old ? old.doc : read(t) };
});
var found2 = import_state14.StateField.define({ create: (s) => know(s.doc.toString()), update: (B, tr) => tr.docChanged ? know(tr.newDoc.toString(), B) : B });
var live2 = import_state14.StateField.define({ create: (s) => !!s.field(import_obsidian14.editorLivePreviewField, false), update: (_, tr) => !!tr.state.field(import_obsidian14.editorLivePreviewField, false) });
var blockAt = (s, pos) => s.field(live2) ? s.field(found2).find((b) => pos > b.mark && pos <= b.to) : void 0;
var rowIn = (b, pos) => b.doc.rows[rowOf(b.doc, pos - b.from)];
function moved(L2, tr) {
  const old = tr.startState.doc.toString(), text5 = tr.newDoc.toString(), B = tr.state.field(found2), O = tr.startState.field(found2), to = (p) => tr.changes.mapPos(p, 1), kept3 = (F) => F.flatMap((p) => tr.changes.mapPos(p, 1, import_state14.MapMode.TrackAfter) ?? []);
  return kept3(L2.filter((p) => !O.some((a) => p >= a.from && p <= a.to))).concat(O.flatMap((a) => {
    const F = L2.filter((p) => p >= a.from && p <= a.to);
    if (!F.length) return [];
    const at2 = to(a.from), b = B.find((b2) => b2.from <= at2 && at2 <= b2.to);
    return b ? refold(old.slice(a.from, a.to), text5.slice(b.from, b.to), F.map((p) => p - a.from), (p) => to(p + a.from) - b.from, (p) => tr.changes.mapPos(p + a.from, 1, import_state14.MapMode.TrackAfter) === null, (p) => !tr.changes.touchesRange(p + a.from)).map((p) => p + b.from) : kept3(F);
  }));
}
var keep = import_state14.StateEffect.define();
var kept2 = import_state14.StateField.define({
  create: () => [],
  update(L2, tr) {
    if (tr.docChanged && L2.length) L2 = moved(L2, tr);
    for (const e of tr.effects) if (e.is(keep)) L2 = e.value;
    if (!L2.length || !(tr.selection || tr.docChanged)) return L2;
    const { head: head2 } = tr.state.selection.main, b = tr.state.field(found2).find((b2) => head2 > b2.mark && head2 <= b2.to);
    if (!b) return L2;
    const r = rowIn(b, head2), now3 = L2.filter((p) => p < b.from || p > b.to || !hiddenBy(b.doc, [p - b.from]).has(r));
    return now3.length === L2.length ? L2 : now3;
  }
});
function fold2(s, L2) {
  const b = blockAt(s, s.selection.main.head), effects = keep.of(L2);
  if (!b) return { effects };
  const gone = hiddenBy(b.doc, L2.filter((p) => p >= b.from && p <= b.to).map((p) => p - b.from));
  let i = rowOf(b.doc, s.selection.main.head - b.from);
  if (!gone.has(b.doc.rows[i])) return { effects };
  while (gone.has(b.doc.rows[i])) i--;
  return { effects, selection: { anchor: b.from + b.doc.rows[i].to } };
}
var away = import_state14.StateField.define({ create: (s) => (0, import_language.foldedRanges)(s), update: (_, tr) => (0, import_language.foldedRanges)(tr.state) });
var PREFIX = import_view4.Decoration.replace({});
function fence(d, at2, look3) {
  const i = d.rows.findLastIndex((r2) => r2.from <= at2), below = d.rows[i]?.kind === "code", r = below ? d.rows[i] : d.rows[i + 1];
  if (r?.kind !== "code") return { class: "socd tl-row tl-note tl-mid tl-fence", style: "" };
  const { cls, css: css2 } = look3(r);
  return { class: `${below ? cls : cls.replace(" tl-end", " tl-mid")} tl-note tl-fence`, style: css2 };
}
function drawn(s, act2, more4) {
  if (!s.field(live2)) return [];
  const shut2 = (b) => {
    let is = false;
    s.field(away).between(b.from, b.to, (x, y) => {
      is ||= x <= b.from && y >= b.to;
    });
    return is;
  };
  const lit = s.field(looked), K2 = s.field(kept2);
  return s.field(found2).flatMap((b) => {
    const { doc: d } = b, folds = K2.filter((p) => p >= b.from && p <= b.to).map((p) => p - b.from), gone = hiddenBy(d, folds), off = dimmed(d, lit), head2 = d.rows.find((r) => r.tl?.head)?.tl?.head, out2 = rowsOf2(d, { act: act2, folds, lit, more: (k) => more4(s, k) }).filter((r) => !r.value.spec.block || !shut2(b)).map((r) => {
      const at2 = r.from + b.from;
      return r.value.spec.block && at2 < s.doc.length ? import_view4.Decoration.widget({ ...r.value.spec, side: -5 }).range(at2 + 1) : r.value.range(at2, r.to + b.from);
    }), lines3 = /* @__PURE__ */ new Set();
    for (const r of d.rows) {
      if (!r.tl || r.tl.head) continue;
      const { cls, css: css2 } = lineOf(r, d, gone.has(r), folds.includes(r.from), off.has(r)), last3 = r.kind === "code" && r.edge.includes("last");
      lines3.add(b.from + r.from);
      out2.push(import_view4.Decoration.line({ attributes: { class: `${last3 ? cls.replace(" tl-end", " tl-mid") : cls} tl-note${r.kind === "code" ? " tl-in" : ""}`, style: css2 } }).range(b.from + r.from));
      if (r.at > r.from && r.kind !== "code") out2.push(PREFIX.range(b.from + r.from, b.from + r.at));
    }
    for (let n = s.doc.lineAt(b.mark).number + 1; n <= s.doc.lineAt(b.to).number; n++) {
      const { from, text: text5 } = s.doc.line(n);
      if (!lines3.has(from)) out2.push(import_view4.Decoration.line(text5.trim() ? { attributes: fence(d, from - b.from, (r) => lineOf(r, d, gone.has(r), false, off.has(r))) } : { class: "socd tl-row tl-note tl-air" }).range(from));
    }
    if (head2) out2.push(import_view4.Decoration.replace({ widget: new Title(head2, act2, lit) }).range(b.from, b.mark), import_view4.Decoration.line({ class: "tl-line" }).range(b.from));
    return out2;
  });
}
function above(b, w, tops = 0) {
  const L2 = b.doc.rows.filter((x) => x.tl && !x.tl.head && x.kind !== "gap"), i = L2.indexOf(w);
  return i > 0 ? b.from + L2[i - 1].to : b.from > tops ? b.from - 1 : b.from + w.at;
}
var stay = import_state14.EditorState.transactionFilter.of((tr) => {
  const s = tr.startState, typed = tr.isUserEvent("input.type");
  if (!s.field(live2, false) || !(tr.selection || tr.docChanged) || tr.docChanged && typed) return tr;
  const B = tr.docChanged ? know(tr.newDoc.toString(), s.field(found2)) : s.field(found2), old = s.selection.ranges, sel = tr.newSelection, start3 = (p) => tr.newDoc.lineAt(p).from === p;
  let any = false, tops = 0;
  {
    const t = tr.newDoc.sliceString(0, 2e4).match(PROPS);
    if (t) tops = t[0].length;
  }
  const go = (p, was) => {
    const h = B.find((b) => p >= b.from && p <= b.to);
    if (!h) return p;
    const row = p > h.mark ? rowIn(h, p) : null, L2 = h.doc.rows.filter((x) => x.tl && !x.tl.head && x.kind !== "gap");
    if (!row || row.kind === "gap") {
      const at3 = p - h.from, down = was <= p, next = down ? L2.find((x) => x.from > at3) : L2.filter((x) => x.to < at3).pop();
      return next ? h.from + (down ? next.at : next.to) : !down && h.from > tops ? h.from - 1 : h.from + L2[down ? L2.length - 1 : 0].at;
    }
    const at2 = h.from + row.at;
    return row.kind === "code" || p >= at2 || p < h.from + row.from ? p : was === at2 ? above(h, row, tops) : at2;
  };
  const R = sel.ranges.map((r, i) => {
    const o = tr.docChanged ? null : old.length === sel.ranges.length ? old[i] : s.selection.main;
    if (r.empty) {
      const gone = tr.isUserEvent("delete"), l = tr.newDoc.lineAt(r.head);
      if (gone && r.head > l.from && !l.text.trim()) return r;
      const p = go(r.head, o ? o.head : gone && B.some((b) => r.head > b.mark && r.head <= b.to) ? Infinity : -1);
      if (p === r.head) return r;
      any = true;
      return import_state14.EditorSelection.cursor(p);
    }
    if (B.some((b) => b.from === r.from && b.to <= r.to)) return r;
    const whole3 = go(r.from, -1) !== r.from && start3(r.from) && start3(r.to) && (go(r.to, -1) !== r.to || B.some((b) => b.to + 1 === r.to)), lo = r.from === r.head && o ? go(r.from, o.head) : go(r.from, -1), hi = whole3 ? r.to - 1 : r.to === r.head && o ? go(r.to, o.head) : go(r.to, -1);
    if (lo === r.from && hi === r.to) return r;
    any = true;
    return r.anchor <= r.head ? import_state14.EditorSelection.range(lo, Math.max(lo, hi)) : import_state14.EditorSelection.range(Math.max(lo, hi), lo);
  });
  return any ? [tr, { selection: import_state14.EditorSelection.create(R, sel.mainIndex), sequential: true }] : tr;
});
var over = (tr) => {
  let is = false;
  tr.changes.iterChanges((a, z, _a, _b, t) => {
    is ||= a < z && tr.startState.selection.ranges.some((r) => r.from === a && r.to === z) && !blocks(`${t.toString()}
- x`).length;
  }, true);
  return is && !tr.isUserEvent("move");
};
var guard = import_state14.EditorState.transactionFilter.of((tr) => {
  const s = tr.startState;
  if (!tr.docChanged || !s.field(live2, false) || !(tr.isUserEvent("delete") || tr.isUserEvent("input.type") || over(tr)) || tr.isUserEvent("input.type.compose") || tr.isUserEvent("delete.dedent")) return tr;
  const out2 = [], start3 = (p) => s.doc.lineAt(p).from === p;
  let any = false;
  tr.changes.iterChanges((a, z, _a, _b, insert2) => {
    if (a === z && insert2.line(insert2.lines).length && s.field(found2).some((b2) => b2.from === a)) {
      any = true;
      out2.push({ from: a, insert: `${insert2.toString()}
` });
      return;
    }
    const b = a < z ? s.field(found2).find((b2) => z >= b2.from && z < b2.to && !(a === b2.from && z > b2.mark)) : void 0;
    if (!b || !insert2.length && start3(a) && (start3(z) || z <= s.doc.lineAt(a).to && !s.sliceDoc(a, z).trim() && /^\s*[-*+]/.test(s.sliceDoc(z, z + 200)))) {
      out2.push({ from: a, to: z, insert: insert2 });
      return;
    }
    if (a < b.from) {
      any = true;
      const first = b.from + b.doc.rows.find((r2) => r2.tl && !r2.tl.head).at;
      out2.push({ from: a, to: b.from - 1, insert: insert2 });
      if (z > first) out2.push({ from: first, to: z });
      return;
    }
    const r = z > b.mark ? rowIn(b, z) : null, at2 = r ? b.from + r.at : 0;
    if (r?.kind === "li" && z >= b.from + r.from && z < at2) {
      any = true;
      out2.push({ from: a, to: at2, insert: insert2 });
    } else if (r?.kind === "li" && z === at2 && a === b.from + r.from && !insert2.length) {
      any = true;
      const up2 = above(b, r);
      if (up2 > b.mark) out2.push({ from: up2, to: at2 });
    } else out2.push({ from: a, to: z, insert: insert2 });
  });
  return any ? { changes: out2, ...s.selection.ranges.length === 1 && (!s.selection.main.empty || tr.isUserEvent("input.type")) && { selection: tr.newSelection }, userEvent: tr.annotation(import_state14.Transaction.userEvent), scrollIntoView: tr.scrollIntoView } : tr;
});
var clicked = import_view4.EditorView.mouseSelectionStyle.of((v, e) => {
  const on = (x) => !!x.target?.closest?.(".tl-tm,.tl-lb.own,.tl-nm,.tl-day");
  if (!v.state.field(live2, false) || e.button || e.detail !== 1 || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey || !on(e)) return null;
  const place3 = (x) => {
    const r = on(x) ? v.dom.ownerDocument.caretRangeFromPoint(x.clientX, x.clientY) : null;
    return r && v.contentDOM.contains(r.startContainer) ? v.posAtDOM(r.startContainer, r.startOffset) : v.posAtCoords({ x: x.clientX, y: x.clientY }, false);
  };
  let start3 = place3(e);
  return { get: (x) => import_state14.EditorSelection.single(start3, x === e ? start3 : place3(x)), update: (u) => {
    if (u.docChanged) start3 = u.changes.mapPos(start3);
  } };
});
function leave4(v, b, r) {
  if (r.kind !== "li" || r.at !== r.to || r.depth || r.tl?.under || !r.tl?.top) return false;
  const L2 = b.doc.rows.filter((x) => x.tl && !x.tl.head && x.kind !== "gap"), from = b.from + r.from, to = b.from + r.to;
  const alone = L2.length < 2;
  const first = L2[0] === r;
  v.dispatch({ changes: alone ? { from: b.from, to } : first ? [{ from: b.from, insert: "\n" }, { from, to: to + 1 }] : { from, to, insert: "\n" }, selection: { anchor: first ? b.from : from + 1 }, userEvent: "input", scrollIntoView: true });
  return true;
}
function keyed(v, what) {
  const { main, ranges } = v.state.selection, b = ranges.length === 1 && main.empty ? blockAt(v.state, main.head) : void 0;
  if (!b) return false;
  const { doc: d } = b, pos = main.head - b.from, i = rowOf(d, pos), r = d.rows[i];
  if (r.kind !== "li" && !r.under) return false;
  const go = (e) => {
    if (!e) return false;
    put2(v, b.from, d.text, e, true);
    return true;
  };
  if (what === "home") return pos === r.at;
  if (what === "enter") return leave4(v, b, r) || go(r.kind === "li" && r.at === r.to && r.depth && !r.tl?.under ? shift(d, pos, pos, -1, pos) : enterItem(d, pos, v.state.field(kept2).includes(b.from + r.from)));
  if (what === "del") return pos === r.to && i < d.rows.length - 1 && go(erase(d, pos, 1));
  if (what === "line" && pos > r.at && r.kind !== "code") {
    const from = Math.max(b.from + r.at, Math.min(v.moveToLineBoundary(main, false).head, main.head - 1));
    v.dispatch({ changes: { from, to: main.head }, selection: { anchor: from }, userEvent: "delete.backward", scrollIntoView: true });
    return true;
  }
  if (pos !== r.at) return false;
  if (r.kind === "li" && r.at === r.to) {
    const alone = d.rows.every((x) => x === r || x.kind === "gap"), first = !alone && b.from + r.from - 1 === b.mark, from = alone ? b.from : b.from + r.from - (first ? 0 : 1);
    v.dispatch({ changes: { from, to: b.from + r.to + (first ? 1 : 0) }, selection: { anchor: from }, userEvent: "delete.backward", scrollIntoView: true });
    return true;
  }
  return go(r.kind === "li" && r.depth ? shift(d, pos, pos, -1, pos) : erase(d, pos, -1)) || true;
}
function intake(e, v) {
  const t = (e.clipboardData?.getData("text/plain") ?? "").replace(/\r\n?/g, "\n").trim(), { from, to } = v.state.selection.main, b = v.state.selection.ranges.length === 1 && t && !e.clipboardData?.files.length ? blockAt(v.state, from) : void 0;
  if (!b || to > b.to || rowIn(b, from).kind === "code") return false;
  const { style } = b.doc.rows.find((r2) => r2.tl?.head).tl, x = pasted(style, t);
  const { doc: d } = b, r = rowIn(b, from), box2 = x.match(/^[-*+]\s+(\[[ xX]\]\s)?/);
  if (box2 && from === to && r.kind === "li" && from === b.from + r.at && r.to > r.at) {
    e.preventDefault();
    const own3 = d.text.slice(r.from, r.at).match(/^(\s*(?:[-*+]|\d+[.)])\s+)(\[[ xX]\]\s+)?/), sign2 = own3[1] + (box2[1] ?? (own3[2] ? "[ ] " : "")), line4 = { changes: import_state14.ChangeSet.of([{ from: r.from, insert: `${sign2}
` }], d.text.length), head: r.from + sign2.length }, f = paste2(after2(d, line4), line4.head, line4.head, x), changes = line4.changes.compose(f.changes);
    put2(v, b.from, d.text, { changes, head: changes.mapPos(r.at, 1) }, true);
    return true;
  }
  if (x === t && !t.includes("\n")) return false;
  e.preventDefault();
  put2(v, b.from, b.doc.text, paste2(b.doc, from - b.from, to - b.from, x), true);
  return true;
}
var key7 = (key8, what) => ({ key: key8, run: (v) => keyed(v, what) });
function noteEditor(p) {
  let last3 = { n: {} };
  const more4 = (s, k) => {
    if (s.doc.length > 2e5) return 0;
    if (last3.doc !== s.doc) last3 = { doc: s.doc, n: {} };
    return last3.n[k] ??= found(k, s.doc.toString(), timesIn(p, s)).length;
  };
  const run = (what, at2, e, v, text5) => {
    if (what === "who") v.dispatch({ effects: look.of(v.state.field(looked) === text5 ? "" : text5) });
    else if (what === "fold") {
      const { from } = v.state.doc.lineAt(at2), L2 = v.state.field(kept2);
      v.dispatch(fold2(v.state, L2.includes(from) ? L2.filter((p2) => p2 !== from) : [...L2, from]));
    } else {
      const { host, pos } = hostAt(p, v, at2, what === "sign" || what === "kind" || what === "grip" || what === "drag");
      if (what === "drag") drag(host, v, pos, at2 - pos, e);
      else act(host, what, pos, e);
    }
  };
  return [
    found2,
    live2,
    kept2,
    looked,
    away,
    stay,
    guard,
    import_state14.Prec.high(clicked),
    import_state14.Prec.high(import_view4.EditorView.decorations.compute([found2, live2, kept2, looked, away], (s) => import_view4.Decoration.set(drawn(s, run, more4), true))),
    import_state14.Prec.lowest(import_view4.EditorView.decorations.compute([found2, live2], (s) => import_view4.Decoration.set(s.field(live2) ? s.field(found2).flatMap((b) => around2(b.doc).map((r) => r.value.range(r.from + b.from, r.to + b.from))) : [], true))),
    import_view4.EditorView.atomicRanges.of((v) => v.state.field(live2) ? import_state14.RangeSet.of(v.state.field(found2).flatMap((b) => b.doc.rows.filter((r) => r.tl && !r.tl.head && r.kind !== "code" && r.at > r.from).map((r) => PREFIX.range(b.from + r.from, b.from + r.at)))) : import_state14.RangeSet.empty),
    import_view4.ViewPlugin.define((v) => {
      const right2 = () => void Promise.resolve().then(() => {
        if (v.dom.isConnected && v.state.field(live2)) v.dispatch({ selection: v.state.selection });
      });
      right2();
      v.requestMeasure({ read: () => null, write: () => fit(v) });
      return { update: (u) => {
        if (u.state.field(live2) && !u.startState.field(live2)) right2();
        if (u.geometryChanged) u.view.requestMeasure({ key: "socd-fit", read: () => null, write: () => fit(u.view) });
      } };
    }),
    import_state14.Prec.highest(import_view4.EditorView.domEventHandlers({ paste: intake })),
    import_state14.Prec.highest(import_view4.keymap.of([key7("Enter", "enter"), key7("Backspace", "back"), key7("Delete", "del"), key7("Home", "home"), { mac: "Cmd-ArrowLeft", run: (v) => keyed(v, "home") }, { mac: "Ctrl-a", run: (v) => keyed(v, "home") }, key7("Shift-Backspace", "back"), key7("Alt-Backspace", "back"), { mac: "Cmd-Backspace", run: (v) => keyed(v, "line") }, key7("Ctrl-Backspace", "back")]))
  ];
}
var known2 = /* @__PURE__ */ new Map();
var marks2 = (text5) => blocks(text5).map((b) => text5.slice(b.from, b.mark + text5.slice(b.mark).search(/\S/))).join("\n");
function redrawn(p) {
  const look3 = (f, text5) => {
    const now3 = marks2(text5);
    if ((known2.get(f.path) ?? "") === now3) return;
    known2.set(f.path, now3);
    for (const l of p.app.workspace.getLeavesOfType("markdown")) {
      const v = l.view;
      if (v.file === f) v.previewMode?.rerender(true);
    }
  };
  p.registerEvent(p.app.workspace.on("quick-preview", look3));
  p.registerEvent(p.app.metadataCache.on("changed", look3));
}
var box = (doc) => {
  const out2 = doc.createElement("div"), prose3 = out2.createDiv("prose");
  out2.className = "socd socd-read";
  out2.contentEditable = "false";
  return { out: out2, prose: prose3 };
};
function reading(p, el, ctx) {
  const at2 = ctx.getSectionInfo(el);
  if (!at2?.text.includes("%% timeline")) return;
  if (!known2.has(ctx.sourcePath)) known2.set(ctx.sourcePath, marks2(at2.text));
  const L2 = at2.text.split("\n"), starts2 = [];
  let n = 0;
  for (const l of L2) {
    starts2.push(n);
    n += l.length + 1;
  }
  const list4 = [...el.children].find((c) => c.matches("ul,ol")), b = list4 && blocks(at2.text).find((b2) => {
    const from = starts2.findLastIndex((s) => s <= b2.from), to = starts2.findLastIndex((s) => s <= b2.to);
    return from <= at2.lineEnd && to >= at2.lineStart && from >= at2.lineStart - 3;
  });
  if (!list4 || !b) return;
  const a = starts2.findLastIndex((s) => s <= b.from), z = starts2.findLastIndex((s) => s <= b.to);
  if (L2.some((l, i) => i !== a && l.trim() && (i >= a && i <= z) !== (i >= at2.lineStart && i <= at2.lineEnd))) return;
  const { out: out2, prose: prose3 } = box(el.doc), child2 = new import_obsidian14.MarkdownRenderChild(out2);
  list4.replaceWith(out2);
  const still2 = new Still(prose3, at2.text.slice(b.from, b.to), { open: (name2, tab) => void p.app.workspace.openLinkText(name2, ctx.sourcePath, tab), menu: (e) => copyMenu(e) }), copyMenu = (e) => {
    const m2 = new import_obsidian14.Menu();
    copyItem({ doc: still2.doc, folds: [], win: el.win, put: () => void 0, focus: () => void 0, say: say3 }, m2, still2.doc.rows[1]?.at ?? 0);
    m2.showAtMouseEvent(e);
  };
  child2.register(() => still2.destroy());
  ctx.addChild(child2);
}
function part(view, from, to) {
  const { doc } = view.state, top2 = from < to ? doc.toString().match(PROPS)?.[0].length ?? 0 : 0;
  if (from < top2 && to > top2) from = top2;
  const a = doc.lineAt(from).from, w = wordAt(doc.sliceString(a, doc.lineAt(to).to), from - a, to - a);
  return w ? [a + w[0], a + w[1]] : [from, from];
}
function words4(view, from, to, cell3 = false) {
  const [x, y] = part(view, from, to), same3 = unchanged(view);
  return { t: view.state.sliceDoc(x, y), win: view.dom.ownerDocument.defaultView, say: say3, replace: (t) => {
    if (!same3()) return;
    view.focus();
    view.dispatch({ changes: { from: x, to: y, insert: t }, userEvent: "input", ...from === to ? {} : { selection: { anchor: x, head: x + t.length } } });
  }, ...!cell3 && { below: (t) => {
    if (!same3()) return;
    view.focus();
    const all = view.state.doc.toString(), at2 = belowAt(all, y);
    view.dispatch({ changes: { from: at2, insert: `

${t}${at2 < all.length ? "" : "\n"}` }, userEvent: "input" });
  } } };
}
function noteMenu(p, m2, e) {
  const view = viewOf(e);
  if (!view) return;
  const { ranges, main: { from, to, head: head2 } } = view.state.selection, t = view.state.sliceDoc(from, to).trim();
  if (ranges.length > 1) several(m2, view, e);
  else safeMenu(m2, words4(view, from, to, inCell(e)));
  if (t) m2.addItem((i) => i.setTitle("Add as a task").setIcon("list-plus").setSection("selection").onClick(() => void addTask(p, t)));
  if (inCell(e)) return;
  const { host, pos } = hostAt(p, view, head2);
  m2.addSeparator();
  lineMenu(host, m2, pos);
}
function several(m2, view, e) {
  const item = (t, i, go2) => {
    if (go2) m2.addItem((x) => x.setTitle(t).setIcon(i).setSection("title").onClick(() => void go2()));
  }, safe3 = view.state.selection.ranges.map((r) => defangIn(view.state.sliceDoc(...part(view, r.from, r.to)))).join("\n"), go = swap2(e, defangIn);
  item("Defang", "shield", go);
  item("Copy defanged", "copy", go && (async () => {
    try {
      await view.dom.ownerDocument.defaultView.navigator.clipboard.writeText(safe3);
      say3(copied(safe3));
    } catch {
      say3("Copying was blocked. Click in the text and try again");
    }
  }));
  item("Refang", "shield-off", swap2(e, refangIn));
}
async function addTask(p, t) {
  const L2 = t.split("\n"), tidy3 = (l) => l.replace(/^\s*(?:`{3}[^`]*|~{3}.*)$/, "").replace(/^\s*(?:[-*+>]|\d+[.)]|#{1,6})(?:\s+|$)(?:\[[ xX]\]\s+)?/, "").replace(/\*\*|==|`/g, "").replace(/!?\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").trim(), i = L2.findIndex(tidy3), title = tidy3(L2[Math.max(0, i)]), long = title.length > 120;
  start2(await p.show("Tasks"), "Task", long ? `${title.slice(0, 117).replace(/\s+\S*$/, "")}...` : title, long || i ? t : L2.slice(1).join("\n").trim());
}
function insert(e, style) {
  const v = viewOf(e);
  if (!v || inCell(e)) return null;
  const { host, pos } = hostAt(null, v, v.state.selection.main.head);
  return timeline(host.doc, pos, style) ? () => {
    host.put(timeline(host.doc, pos, style));
    v.focus();
  } : null;
}
function swap2(e, f) {
  const v = viewOf(e);
  if (!v) return null;
  const { ranges, mainIndex } = v.state.selection, P = ranges.map((r) => part(v, r.from, r.to)), L2 = [];
  let end = -1;
  for (const [from, to] of P) {
    const t = v.state.sliceDoc(from, to), insert2 = f(t);
    if (insert2 !== t && from >= end) {
      L2.push({ from, to, insert: insert2 });
      end = to;
    }
  }
  if (!L2.length) return null;
  const c = v.state.changes(L2), same3 = unchanged(v);
  return () => {
    if (!same3()) return;
    v.focus();
    v.dispatch({ changes: c, selection: import_state14.EditorSelection.create(ranges.map((r, i) => r.empty ? r.map(c) : import_state14.EditorSelection.range(c.mapPos(P[i][0], -1), c.mapPos(P[i][1], 1))), mainIndex), userEvent: "input" });
  };
}

// src/ui/options.ts
var import_obsidian15 = require("obsidian");

// src/ui/icons.json
var icons_default2 = {
  "app-window": '<path fill-rule="evenodd" d="M40 40h176a16 16 0 0 1 16 16v144a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Zm28 26a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm36 0a11 11 0 1 0 0 22 11 11 0 0 0 0-22ZM46 108v80a6 6 0 0 0 6 6h152a6 6 0 0 0 6-6v-80Z"/>',
  "arrow-counter-clockwise": '<path d="M228,128a100,100,0,0,1-98.66,100H128a99.39,99.39,0,0,1-68.62-27.29,12,12,0,0,1,16.48-17.45,76,76,0,1,0-1.57-109c-.13.13-.25.25-.39.37L54.89,92H72a12,12,0,0,1,0,24H24a12,12,0,0,1-12-12V56a12,12,0,0,1,24,0V76.72L57.48,57.06A100,100,0,0,1,228,128Z"/>',
  "arrow-down": '<path d="M208.49,152.49l-72,72a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L116,187V40a12,12,0,0,1,24,0V187l51.51-51.52a12,12,0,0,1,17,17Z"/>',
  "arrow-left": '<path d="M228,128a12,12,0,0,1-12,12H69l51.52,51.51a12,12,0,0,1-17,17l-72-72a12,12,0,0,1,0-17l72-72a12,12,0,0,1,17,17L69,116H216A12,12,0,0,1,228,128Z"/>',
  "arrow-right": '<path d="M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z"/>',
  "arrow-square-out": '<path d="M192,136v72a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V80A16,16,0,0,1,48,64h72a8,8,0,0,1,0,16H48V208H176V136a8,8,0,0,1,16,0Zm32-96a8,8,0,0,0-8-8H152a8,8,0,0,0-5.66,13.66L172.69,72l-42.35,42.34a8,8,0,0,0,11.32,11.32L184,83.31l26.34,26.35A8,8,0,0,0,224,104Z"/>',
  "arrow-up": '<path d="M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z"/>',
  "arrows-clockwise": '<path d="M228,48V96a12,12,0,0,1-12,12H168a12,12,0,0,1,0-24h19l-7.8-7.8a75.55,75.55,0,0,0-53.32-22.26h-.43A75.49,75.49,0,0,0,72.39,75.57,12,12,0,1,1,55.61,58.41a99.38,99.38,0,0,1,69.87-28.47H126A99.42,99.42,0,0,1,196.2,59.23L204,67V48a12,12,0,0,1,24,0ZM183.61,180.43a75.49,75.49,0,0,1-53.09,21.63h-.43A75.55,75.55,0,0,1,76.77,179.8L69,172H88a12,12,0,0,0,0-24H40a12,12,0,0,0-12,12v48a12,12,0,0,0,24,0V189l7.8,7.8A99.42,99.42,0,0,0,130,226.06h.56a99.38,99.38,0,0,0,69.87-28.47,12,12,0,0,0-16.78-17.16Z"/>',
  "arrows-in-line-horizontal": '<path d="M140,40V216a12,12,0,0,1-24,0V40a12,12,0,0,1,24,0ZM64.49,87.51a12,12,0,0,0-17,17L59,116H16a12,12,0,0,0,0,24H59L47.51,151.51a12,12,0,0,0,17,17l32-32a12,12,0,0,0,0-17ZM240,116H197l11.52-11.51a12,12,0,0,0-17-17l-32,32a12,12,0,0,0,0,17l32,32a12,12,0,0,0,17-17L197,140h43a12,12,0,0,0,0-24Z"/>',
  binoculars: '<path d="M237.22,151.9l0-.1a1.42,1.42,0,0,0-.07-.22,48.46,48.46,0,0,0-2.31-5.3L193.27,51.8a8,8,0,0,0-1.67-2.44,32,32,0,0,0-45.26,0A8,8,0,0,0,144,55V80H112V55a8,8,0,0,0-2.34-5.66,32,32,0,0,0-45.26,0,8,8,0,0,0-1.67,2.44L21.2,146.28a48.46,48.46,0,0,0-2.31,5.3,1.72,1.72,0,0,0-.07.21s0,.08,0,.11a48,48,0,0,0,90.32,32.51,47.49,47.49,0,0,0,2.9-16.59V96h32v71.83a47.49,47.49,0,0,0,2.9,16.59,48,48,0,0,0,90.32-32.51Zm-143.15,27a32,32,0,0,1-60.2-21.71l1.81-4.13A32,32,0,0,1,96,167.88V168h0A32,32,0,0,1,94.07,178.94ZM203,198.07A32,32,0,0,1,160,168h0v-.11a32,32,0,0,1,60.32-14.78l1.81,4.13A32,32,0,0,1,203,198.07Z"/>',
  braces: '<path fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="M96 44c-26 0-36 12-36 34v22c0 18-8 28-26 28 18 0 26 10 26 28v22c0 22 10 34 36 34M160 44c26 0 36 12 36 34v22c0 18 8 28 26 28-18 0-26 10-26 28v22c0 22-10 34-36 34"/>',
  bug: '<path d="M168,92a12,12,0,1,1-12-12A12,12,0,0,1,168,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216Zm-80,0a8,8,0,0,0-16,0v64a8,8,0,0,0,16,0Zm64-32a72,72,0,0,0-144,0v8H200Z"/>',
  buildings: '<path d="M239.73,208H224V96a16,16,0,0,0-16-16H164a4,4,0,0,0-4,4V208H144V32.41a16.43,16.43,0,0,0-6.16-13,16,16,0,0,0-18.72-.69L39.12,72A16,16,0,0,0,32,85.34V208H16.27A8.18,8.18,0,0,0,8,215.47,8,8,0,0,0,16,224H240a8,8,0,0,0,8-8.53A8.18,8.18,0,0,0,239.73,208ZM76,184a8,8,0,0,1-8.53,8A8.18,8.18,0,0,1,60,183.72V168.27A8.19,8.19,0,0,1,67.47,160,8,8,0,0,1,76,168Zm0-56a8,8,0,0,1-8.53,8A8.19,8.19,0,0,1,60,127.72V112.27A8.19,8.19,0,0,1,67.47,104,8,8,0,0,1,76,112Zm40,56a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.26V168.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Zm0-56a8,8,0,0,1-8.53,8,8.19,8.19,0,0,1-7.47-8.26V112.27a8.19,8.19,0,0,1,7.47-8.26,8,8,0,0,1,8.53,8Z"/>',
  "calendar-blank": '<path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z"/>',
  "caret-down": '<path d="M216.49,104.49l-80,80a12,12,0,0,1-17,0l-80-80a12,12,0,0,1,17-17L128,159l71.51-71.52a12,12,0,0,1,17,17Z"/>',
  "caret-left": '<path d="M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z"/>',
  "caret-right": '<path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/>',
  "check-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/>',
  check: '<path d="M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"/>',
  "circle-dashed": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm54.59,45a8,8,0,0,1,11.29.7,88,88,0,0,1,17.6,30.47,8,8,0,0,1-15.18,5.08,71.87,71.87,0,0,0-14.4-25A8,8,0,0,1,182.59,69ZM73.41,187.05a8,8,0,0,1-11.29-.7,88,88,0,0,1-17.6-30.47A8,8,0,1,1,59.7,150.8a71.87,71.87,0,0,0,14.4,24.95A8,8,0,0,1,73.41,187.05Zm.69-106.8a71.87,71.87,0,0,0-14.4,25,8,8,0,1,1-15.18-5.08,88,88,0,0,1,17.6-30.47,8,8,0,1,1,12,10.6Zm71.49,134a87.8,87.8,0,0,1-35.18,0,8,8,0,0,1,3.18-15.68,72.08,72.08,0,0,0,28.82,0,8,8,0,0,1,3.18,15.68Zm6.25-163A8,8,0,0,1,144,57.61a7.89,7.89,0,0,1-1.6-.16,72.08,72.08,0,0,0-28.82,0,8,8,0,1,1-3.18-15.68,87.92,87.92,0,0,1,35.18,0A8,8,0,0,1,151.84,51.2Zm59.64,104.68a88,88,0,0,1-17.6,30.47,8,8,0,1,1-12-10.6,71.87,71.87,0,0,0,14.4-24.95,8,8,0,0,1,15.18,5.08Z"/>',
  circle: '<path d="M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Z"/>',
  "clipboard-text": '<path d="M200,32H163.74a47.92,47.92,0,0,0-71.48,0H56A16,16,0,0,0,40,48V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm-72,0a32,32,0,0,1,32,32H96A32,32,0,0,1,128,32Zm32,128H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Z"/>',
  "clock-countdown": '<path d="M208,96a12,12,0,1,1,12,12A12,12,0,0,1,208,96ZM196,72a12,12,0,1,0-12-12A12,12,0,0,0,196,72Zm28.66,56a8,8,0,0,0-8.63,7.31A88.12,88.12,0,1,1,120.66,40,8,8,0,0,0,119.34,24,104.12,104.12,0,1,0,232,136.66,8,8,0,0,0,224.66,128ZM128,56a72,72,0,1,1-72,72A72.08,72.08,0,0,1,128,56Zm-8,72a8,8,0,0,0,8,8h48a8,8,0,0,0,0-16H136V80a8,8,0,0,0-16,0Zm40-80a12,12,0,1,0-12-12A12,12,0,0,0,160,48Z"/>',
  cloud: '<path d="M160.06,40A88.1,88.1,0,0,0,81.29,88.67h0A87.48,87.48,0,0,0,72,127.73,8.18,8.18,0,0,1,64.57,136,8,8,0,0,1,56,128a103.66,103.66,0,0,1,5.34-32.92,4,4,0,0,0-4.75-5.18A64.09,64.09,0,0,0,8,152c0,35.19,29.75,64,65,64H160a88.09,88.09,0,0,0,87.93-91.48C246.11,77.54,207.07,40,160.06,40Z"/>',
  code: '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM92.8,145.6a8,8,0,1,1-9.6,12.8l-32-24a8,8,0,0,1,0-12.8l32-24a8,8,0,0,1,9.6,12.8L69.33,128Zm58.89-71.4-32,112a8,8,0,1,1-15.38-4.4l32-112a8,8,0,0,1,15.38,4.4Zm53.11,60.2-32,24a8,8,0,0,1-9.6-12.8L186.67,128,163.2,110.4a8,8,0,1,1,9.6-12.8l32,24a8,8,0,0,1,0,12.8Z"/>',
  copy: '<path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32Zm-8,128H176V88a8,8,0,0,0-8-8H96V48H208Z"/>',
  crosshair: '<path d="M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16Zm-32,16h7.6A80.15,80.15,0,0,1,136,207.6V200a8,8,0,0,0-16,0v7.6A80.15,80.15,0,0,1,48.4,136H56a8,8,0,0,0,0-16H48.4A80.15,80.15,0,0,1,120,48.4V56a8,8,0,0,0,16,0V48.4A80.15,80.15,0,0,1,207.6,120H200a8,8,0,0,0,0,16Zm-32-8a40,40,0,1,1-40-40A40,40,0,0,1,168,128Z"/>',
  "dots-six-vertical": '<circle cx="92" cy="60" r="14"/><circle cx="164" cy="60" r="14"/><circle cx="92" cy="128" r="14"/><circle cx="164" cy="128" r="14"/><circle cx="92" cy="196" r="14"/><circle cx="164" cy="196" r="14"/>',
  "dots-three-vertical": '<path d="M112,60a16,16,0,1,1,16,16A16,16,0,0,1,112,60Zm16,52a16,16,0,1,0,16,16A16,16,0,0,0,128,112Zm0,68a16,16,0,1,0,16,16A16,16,0,0,0,128,180Z"/>',
  "envelope-open": '<path d="M228.44,89.34l-96-64a8,8,0,0,0-8.88,0l-96,64A8,8,0,0,0,24,96V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V96A8,8,0,0,0,228.44,89.34ZM96.72,152,40,192V111.53Zm16.37,8h29.82l56.63,40H56.46Zm46.19-8L216,111.53V192Z"/>',
  "envelope-simple": '<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"/>',
  "file-x": '<path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34Zm-56,88a8,8,0,0,1-11.32,11.32L128,163.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L116.69,152,98.34,133.66a8,8,0,0,1,11.32-11.32L128,140.69l18.34-18.35a8,8,0,0,1,11.32,11.32L139.31,152ZM152,88V44l44,44Z"/>',
  file: '<path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM152,88V44l44,44Z"/>',
  "fingerprint-simple": '<path d="M126.41,24C70.72,24.85,25.21,70.07,24,125.75a103.48,103.48,0,0,0,13.51,53.5,4,4,0,0,0,7.1-.29A119.29,119.29,0,0,0,56,128,71.93,71.93,0,0,1,73.74,80.67a8.22,8.22,0,0,1,10.8-1.59A8,8,0,0,1,86,91a55.92,55.92,0,0,0-14,37,135.12,135.12,0,0,1-18.44,68.31,4,4,0,0,0,.61,4.85A104.33,104.33,0,0,0,67,212.21,4,4,0,0,0,72.82,211,159.58,159.58,0,0,0,84,189a8,8,0,1,1,14.8,6.1,176.9,176.9,0,0,1-11.85,23.54,4,4,0,0,0,1.89,5.74,103.46,103.46,0,0,0,25,6.7,4,4,0,0,0,4.07-2,206.86,206.86,0,0,0,25.57-85.61,8,8,0,1,1,15.95,1.16,222.83,222.83,0,0,1-21.58,80.75,4,4,0,0,0,4.08,5.74,103.72,103.72,0,0,0,20.6-4.95,4,4,0,0,0,2.35-2.23A247.29,247.29,0,0,0,184,129.76c.22-30.64-23.4-56.67-54-57.73a56.72,56.72,0,0,0-16,1.73,8,8,0,0,1-9.84-6.21,8.23,8.23,0,0,1,6.29-9.39A72.05,72.05,0,0,1,200,128a264.82,264.82,0,0,1-10.66,74.63,4,4,0,0,0,6.47,4.15A104,104,0,0,0,126.41,24ZM128,96a32.05,32.05,0,0,1,23.85,10.67,8,8,0,0,1-1.24,11.79,8.26,8.26,0,0,1-10.88-1.34,16,16,0,0,0-16.78-4.3,16.39,16.39,0,0,0-11,15.67,176.89,176.89,0,0,1-3.19,33A8,8,0,0,1,101,168a7.69,7.69,0,0,1-1.5-.14,8.3,8.3,0,0,1-6.31-9.66A161.12,161.12,0,0,0,96,128,32,32,0,0,1,128,96Z"/>',
  "fish-simple": '<path d="M168,76a12,12,0,1,1-12-12A12,12,0,0,1,168,76Zm42,79.08c-15.08,20.84-37.53,34.88-66.7,41.74-20.08,4.72-43.54,6-70.12,3.93q2.4,17.82,6.72,37.54a8,8,0,0,1-6.1,9.52,7.81,7.81,0,0,1-1.72.19,8,8,0,0,1-7.81-6.29q-4.89-22.36-7.41-42.62-20.22-2.51-42.58-7.41a8,8,0,0,1,3.43-15.63q19.7,4.32,37.5,6.73c-2.09-26.56-.78-50,3.93-70.06C66,83.55,80.05,61.1,100.88,46,115,35.76,140.14,23.64,179.27,24c21.19.21,40.83,4.33,43.81,6.08a8,8,0,0,1,2.83,2.83c1.75,3,5.87,22.59,6.08,43.78C232.21,98.31,228.57,129.44,210,155.08Zm2.43-111.52a175.75,175.75,0,0,0-39.22-3.51c-24.34.64-44.71,6.49-60.76,17.39a96,96,0,0,0,86.09,86.1c10.91-16,16.76-36.42,17.4-60.76A175.82,175.82,0,0,0,212.44,43.56Z"/>',
  flag: '<path d="M232,56V176a8,8,0,0,1-2.76,6c-15.28,13.23-29.89,18-43.82,18-18.91,0-36.57-8.74-53-16.85C105.87,170,82.79,158.61,56,179.77V224a8,8,0,0,1-16,0V56a8,8,0,0,1,2.77-6h0c36-31.18,68.31-15.21,96.79-1.12C167,62.46,190.79,74.2,218.76,50A8,8,0,0,1,232,56Z"/>',
  "gear-six": '<path d="M237.94,107.21a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/>',
  "globe-hemisphere-west": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.62,87.62,0,0,1-6.4,32.94l-44.7-27.49a15.92,15.92,0,0,0-6.24-2.23l-22.82-3.08a16.11,16.11,0,0,0-16,7.86h-8.72l-3.8-7.86a15.91,15.91,0,0,0-11-8.67l-8-1.73L96.14,104h16.71a16.06,16.06,0,0,0,7.73-2l12.25-6.76a16.62,16.62,0,0,0,3-2.14l26.91-24.34A15.93,15.93,0,0,0,166,49.1l-.36-.65A88.11,88.11,0,0,1,216,128ZM40,128a87.53,87.53,0,0,1,8.54-37.8l11.34,30.27a16,16,0,0,0,11.62,10l21.43,4.61L96.74,143a16.09,16.09,0,0,0,14.4,9h1.48l-7.23,16.23a16,16,0,0,0,2.86,17.37l.14.14L128,205.94l-1.94,10A88.11,88.11,0,0,1,40,128Z"/>',
  hash: '<path d="M116.25,112h31.5l-8,32h-31.5ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Zm-16,56a8,8,0,0,0-8-8H168.25l7.51-30.06a8,8,0,0,0-15.52-3.88L151.75,96h-31.5l7.51-30.06a8,8,0,0,0-15.52-3.88L103.75,96H64a8,8,0,0,0,0,16H99.75l-8,32H56a8,8,0,0,0,0,16H87.75l-7.51,30.06a8,8,0,0,0,5.82,9.7,8.13,8.13,0,0,0,2,.24,8,8,0,0,0,7.75-6.06L104.25,160h31.5l-7.51,30.06a8,8,0,0,0,5.82,9.7A8.13,8.13,0,0,0,136,200a8,8,0,0,0,7.75-6.06L152.25,160H192a8,8,0,0,0,0-16H156.25l8-32H200A8,8,0,0,0,208,104Z"/>',
  "hourglass-medium": '<path d="M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.59A16.09,16.09,0,0,0,200,75.64ZM184,180.36V216H72V180l48-36v24a8,8,0,0,0,16,0V144.08Zm0-104.72L178.23,80H77.33L72,76V40H184Z"/>',
  info: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z"/>',
  kanban: '<path d="M160,56v96a8,8,0,0,1-8,8H112a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h40A8,8,0,0,1,160,56Zm64-8H184a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4h48a4,4,0,0,0,4-4V56A8,8,0,0,0,224,48Zm4,80H180a4,4,0,0,0-4,4v44a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V132A4,4,0,0,0,228,128ZM80,48H40a8,8,0,0,0-8,8v52a4,4,0,0,0,4,4H84a4,4,0,0,0,4-4V56A8,8,0,0,0,80,48Zm4,80H36a4,4,0,0,0-4,4v76a16,16,0,0,0,16,16H72a16,16,0,0,0,16-16V132A4,4,0,0,0,84,128Z"/>',
  key: '<path d="M216.57,39.43A80,80,0,0,0,83.91,120.78L28.69,176A15.86,15.86,0,0,0,24,187.31V216a16,16,0,0,0,16,16H72a8,8,0,0,0,8-8V208H96a8,8,0,0,0,8-8V184h16a8,8,0,0,0,5.66-2.34l9.56-9.57A79.73,79.73,0,0,0,160,176h.1A80,80,0,0,0,216.57,39.43ZM180,92a16,16,0,1,1,16-16A16,16,0,0,1,180,92Z"/>',
  "link-simple": '<path d="M87.5,151.52l64-64a12,12,0,0,1,17,17l-64,64a12,12,0,0,1-17-17Zm131-114a60.08,60.08,0,0,0-84.87,0L103.51,67.61a12,12,0,0,0,17,17l30.07-30.06a36,36,0,0,1,50.93,50.92L171.4,135.52a12,12,0,1,0,17,17l30.08-30.06A60.09,60.09,0,0,0,218.45,37.55ZM135.52,171.4l-30.07,30.08a36,36,0,0,1-50.92-50.93l30.06-30.07a12,12,0,0,0-17-17L37.55,133.58a60,60,0,0,0,84.88,84.87l30.06-30.07a12,12,0,0,0-17-17Z"/>',
  "list-checks": '<path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM117.66,149.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L80,164.69l26.34-26.35a8,8,0,0,1,11.32,11.32Zm0-64-32,32a8,8,0,0,1-11.32,0l-16-16A8,8,0,0,1,69.66,90.34L80,100.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM192,168H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm0-64H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Z"/>',
  "magnifying-glass": '<path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"/>',
  "minus-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm40,112H88a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z"/>',
  minus: '<path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128Z"/>',
  monitor: '<path d="M232,64V176a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V64A24,24,0,0,1,48,40H208A24,24,0,0,1,232,64ZM160,216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Z"/>',
  newspaper: '<path d="M216,48H56A16,16,0,0,0,40,64V184a8,8,0,0,1-16,0V88A8,8,0,0,0,8,88v96.11A24,24,0,0,0,32,208H208a24,24,0,0,0,24-24V64A16,16,0,0,0,216,48ZM176,152H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h80a8,8,0,0,1,0,16Z"/>',
  "note-pencil": '<path d="M224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Zm5.66-58.34-96,96A8,8,0,0,1,128,168H96a8,8,0,0,1-8-8V128a8,8,0,0,1,2.34-5.66l96-96a8,8,0,0,1,11.32,0l32,32A8,8,0,0,1,229.66,69.66Zm-17-5.66L192,43.31,179.31,56,200,76.69Z"/>',
  paperclip: '<path d="M212.48,136.49l-82.06,82a60,60,0,0,1-84.85-84.88l98.16-97.89a40,40,0,0,1,56.56,56.59l-.17.16-95.8,92.22a12,12,0,1,1-16.64-17.3l95.71-92.12a16,16,0,0,0-22.7-22.56L62.53,150.57a36,36,0,0,0,50.93,50.91l82.06-82a12,12,0,0,1,17,17Z"/>',
  plus: '<path d="M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z"/>',
  "process-tree": '<path d="M36 28h72a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H80v28h56v-8a12 12 0 0 1 12-12h72a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-72a12 12 0 0 1-12-12v-8H80v64h56v-8a12 12 0 0 1 12-12h72a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-72a12 12 0 0 1-12-12v-8H72a8 8 0 0 1-8-8V92H36a12 12 0 0 1-12-12V40a12 12 0 0 1 12-12Z"/>',
  prohibit: '<path d="M200,128a71.69,71.69,0,0,1-15.78,44.91L83.09,71.78A71.95,71.95,0,0,1,200,128ZM56,128a71.95,71.95,0,0,0,116.91,56.22L71.78,83.09A71.69,71.69,0,0,0,56,128Zm180,0A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-20,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
  pulse: '<path d="M244,128a12,12,0,0,1-12,12H207.42l-36.69,73.37A12,12,0,0,1,160,220h-.6a12,12,0,0,1-10.61-7.72L95,71.15,66.92,133A12,12,0,0,1,56,140H24a12,12,0,0,1,0-24H48.27L85.08,35a12,12,0,0,1,22.13.7l54.28,142.46,27.78-55.56A12,12,0,0,1,200,116h32A12,12,0,0,1,244,128Z"/>',
  question: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,168a12,12,0,1,1,12-12A12,12,0,0,1,128,192Zm8-48.72V144a8,8,0,0,1-16,0v-8a8,8,0,0,1,8-8c13.23,0,24-9,24-20s-10.77-20-24-20-24,9-24,20v4a8,8,0,0,1-16,0v-4c0-19.85,17.94-36,40-36s40,16.15,40,36C168,125.38,154.24,139.93,136,143.28Z"/>',
  robot: '<path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48ZM172,96a12,12,0,1,1-12,12A12,12,0,0,1,172,96ZM96,184H80a16,16,0,0,1,0-32H96ZM84,120a12,12,0,1,1,12-12A12,12,0,0,1,84,120Zm60,64H112V152h32Zm32,0H160V152h16a16,16,0,0,1,0,32Z"/>',
  "share-network": '<path d="M212,200a36,36,0,1,1-69.85-12.25l-53-34.05a36,36,0,1,1,0-51.4l53-34a36.09,36.09,0,1,1,8.67,13.45l-53,34.05a36,36,0,0,1,0,24.5l53,34.05A36,36,0,0,1,212,200Z"/>',
  "shield-check": '<path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-34.32,69.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/>',
  "sidebar-simple": '<path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H88V56H216V200Z"/>',
  table: '<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM40,112H80v32H40Zm56,0H216v32H96ZM40,160H80v32H40Zm176,32H96V160H216v32Z"/>',
  target: '<path d="M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32L167.6,99.71h0l-37.71,37.71-23.95,23.95a40,40,0,0,0,62-35.67,8,8,0,1,1,16-.9,56,56,0,0,1-95.5,42.79h0a56,56,0,0,1,73.13-84.43L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z"/>',
  terminal: '<path fill-rule="evenodd" d="M40 40h176a16 16 0 0 1 16 16v144a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Zm36.3 50.3a9 9 0 0 1 12.7-.9l36 32a9 9 0 0 1 0 13.2l-36 32a9 9 0 0 1-12-13.2L105.5 128 77 103a9 9 0 0 1-.7-12.7ZM136 151h40a9 9 0 0 1 0 18h-40a9 9 0 0 1 0-18Z"/>',
  timeline: '<path d="M64 24a8 8 0 0 1 8 8v17a32 32 0 0 1 0 62v34a32 32 0 0 1 0 62v17a8 8 0 0 1-16 0v-17a32 32 0 0 1 0-62v-34a32 32 0 0 1 0-62V32a8 8 0 0 1 8-8Zm56 44h104a12 12 0 0 1 0 24H120a12 12 0 0 1 0-24Zm0 96h72a12 12 0 0 1 0 24h-72a12 12 0 0 1 0-24Z"/>',
  trash: '<path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM112,168a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm0-120H96V40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8Z"/>',
  tray: '<path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V168H76.69L96,187.32A15.89,15.89,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z"/>',
  "user-circle": '<path d="M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z"/>',
  user: '<path d="M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z"/>',
  "warning-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z"/>',
  warning: '<path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/>',
  "x-circle": '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm37.66,130.34a8,8,0,0,1-11.32,11.32L128,139.31l-26.34,26.35a8,8,0,0,1-11.32-11.32L116.69,128,90.34,101.66a8,8,0,0,1,11.32-11.32L128,116.69l26.34-26.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>',
  x: '<path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/>'
};

// src/ui/options.ts
var FOLDERS = [["cases", "Case notes", "Every case note in this folder and below it is on the board."], ["newCases", "New cases", "Where a case you add on the board is saved."], ["tasks", "Tasks and goals", "Every task, request and goal in this folder and below it is on the Tasks screen."], ["handovers", "Handovers", "Each handover is saved here as its own note."], ["hunts", "Daily hunts", "Your daily threat intel notes. Only the status of a hunt is ever changed in them."], ["tracker", "Hunts tracker", "The note with one table row for every hunt. It gives the Intel table its columns."], ["emails", "Reported emails", "Emails saved here are listed on the Phishing screen."]];
var idFor = (name2, taken) => {
  const base = name2.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "item";
  let id = base;
  for (let i = 2; taken.includes(id); i++) id = `${base}-${i}`;
  return id;
};
var Options = class extends import_obsidian15.PluginSettingTab {
  icon = "shield-check";
  own;
  /** The button that gets the focus once the page is drawn again, when it is no longer in the same place. */
  goTo = "";
  constructor(app, own3) {
    super(app, own3);
    this.own = own3;
  }
  display() {
    const { containerEl: el, own: own3 } = this, { s } = own3, at2 = el.scrollTop;
    const all = () => [...el.querySelectorAll("input,select,textarea,button,.clickable-icon")], had = all().indexOf(el.doc.activeElement), { goTo } = this;
    this.goTo = "";
    el.empty();
    const again = (0, import_obsidian15.debounce)(() => void own3.reread(), 700, true), done2 = () => {
      own3.save();
      own3.refresh();
    };
    const reread = () => {
      own3.save();
      own3.custom();
      again();
    }, redo = () => {
      reread();
      this.display();
    };
    const lines3 = (t) => [...new Set(t.split(/[\n,]/).map((x) => x.trim()).filter(Boolean))], area = (x, now3, hint, set2) => {
      x.addTextArea((t) => {
        t.setPlaceholder(hint).setValue(now3.join("\n")).onChange((v) => {
          set2(lines3(v));
          done2();
        });
        t.inputEl.rows = 4;
      });
    };
    const move3 = (key8, x, list4, i, ok) => {
      const go = (to2) => {
        const next = list4.filter((_, k) => k !== i);
        if (to2 >= 0) next.splice(to2, 0, list4[i]);
        if (!ok(next)) return;
        list4.splice(0, list4.length, ...next);
        if (to2 >= 0) this.goTo = `${key8}-${to2 < i ? "up" : "down"}-${to2}`;
        redo();
      };
      x.addExtraButton((b) => {
        b.setIcon("arrow-up").setTooltip("Move up").setDisabled(!i).onClick(() => go(i - 1));
        b.extraSettingsEl.dataset.socd = `${key8}-up-${i}`;
      });
      x.addExtraButton((b) => {
        b.setIcon("arrow-down").setTooltip("Move down").setDisabled(i === list4.length - 1).onClick(() => go(i + 1));
        b.extraSettingsEl.dataset.socd = `${key8}-down-${i}`;
      });
      x.addExtraButton((b) => b.setIcon("trash").setTooltip("Remove").onClick(() => go(-1)));
    };
    const same3 = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
    const adder = (g, hint, button, taken, add2) => {
      g.addSetting((x) => {
        let name2 = "";
        x.addText((t) => t.setPlaceholder(hint).onChange((v) => {
          name2 = v.trim();
        })).addButton((b) => {
          b.buttonEl.dataset.socd = button;
          b.setButtonText(button).onClick(() => {
            if (!name2) {
              new import_obsidian15.Notice("Type a name first");
              return;
            }
            if (taken(name2)) {
              new import_obsidian15.Notice(`"${name2}" is already there`);
              return;
            }
            add2(name2);
            this.goTo = button;
            redo();
          });
        });
      });
    };
    const reset = (g, name2, run) => {
      g.addSetting((x) => x.setName(name2).addButton((b) => {
        b.buttonEl.dataset.socd = name2;
        b.setButtonText("Reset").onClick(() => {
          run();
          this.goTo = name2;
          redo();
        });
      }));
    };
    const you = new import_obsidian15.SettingGroup(el).setHeading("You and your team");
    you.addSetting((x) => x.setName("Your name").setDesc("New cases are assigned to this name.").addText((t) => t.setPlaceholder("Your name").setValue(s.me).onChange((v) => {
      s.me = v.trim();
      done2();
    })));
    you.addSetting((x) => {
      x.setName("Team").setDesc("The names you can assign a case to, one per line.");
      area(x, s.team, "One name per line", (v) => {
        s.team = v;
      });
    });
    you.addSetting((x) => {
      x.settingEl.hide();
      x.setName("Settings from Responder").setDesc("Copies the team, the board columns and the SLA times from Responder. It replaces what you set here.").addButton((b) => b.setButtonText("Copy again").onClick(async () => {
        const ok = await readResponder(this.app, s);
        done2();
        await own3.reread();
        new import_obsidian15.Notice(ok ? "Copied from Responder" : "Responder has no settings to copy");
        this.display();
      }));
      void this.app.vault.adapter.exists(`${this.app.vault.configDir}/plugins/casefile/data.json`).then((y) => {
        if (y) x.settingEl.show();
      });
    });
    const cols2 = new import_obsidian15.SettingGroup(el).setHeading("Board columns");
    cols2.addSetting((x) => x.setDesc('Used by the Board and Tasks screens. "Finished" marks the columns where work counts as done. A note in a removed column shows in the first one.'));
    const fits2 = (L3) => {
      const both = L3.some((y) => y.done) && L3.some((y) => !y.done), ok = both && !L3[0].done;
      if (!ok) new import_obsidian15.Notice(both ? "The first column has to be an open one" : "Keep at least one open and one finished column");
      return ok;
    };
    s.statuses.forEach((c, i) => cols2.addSetting((x) => {
      x.setName(`Column ${i + 1}`).setDesc(c.done ? "Finished: work here counts as done." : "Open: the switch marks it finished.").addText((t) => t.setValue(c.label).onChange((v) => {
        const bad = !v.trim() || s.statuses.some((y) => y !== c && same3(y.label, v));
        t.inputEl.toggleClass("mod-warning", bad);
        if (bad) return;
        c.label = v.trim();
        reread();
      })).addToggle((t) => t.setTooltip("Finished").setValue(c.done).onChange((v) => {
        if (!fits2(s.statuses.map((y, k) => k === i ? { ...y, done: v } : y))) {
          this.display();
          return;
        }
        c.done = v;
        redo();
      }));
      move3("column", x, s.statuses, i, fits2);
    }));
    adder(cols2, "Name of a new column", "Add column", (n) => s.statuses.some((y) => same3(y.label, n)), (n) => {
      s.statuses.push({ id: idFor(n, s.statuses.map((y) => y.id)), label: n, done: false });
    });
    const steps = new import_obsidian15.SettingGroup(el).setHeading("Progress steps");
    s.steps.forEach((n, i) => steps.addSetting((x) => x.setName(`Step ${i + 1}`).addText((t) => t.setValue(n).onChange((v) => {
      if (!v.trim()) return;
      s.steps[i] = v.trim();
      reread();
    }))));
    const verdicts = new import_obsidian15.SettingGroup(el).setHeading("Verdicts");
    s.verdicts.forEach((v, i) => verdicts.addSetting((x) => {
      x.addText((t) => t.setValue(v[1]).onChange((n) => {
        const bad = !n.trim() || s.verdicts.some((y) => y !== v && same3(y[1], n));
        t.inputEl.toggleClass("mod-warning", bad);
        if (bad) return;
        v[1] = n.trim();
        reread();
      }));
      move3("verdict", x, s.verdicts, i, (L3) => L3.length > 0);
    }));
    adder(verdicts, "Name of a new verdict", "Add verdict", (n) => s.verdicts.some((y) => same3(y[1], n)), (n) => {
      s.verdicts.push([idFor(n, s.verdicts.map((y) => y[0])), n]);
    });
    reset(verdicts, "Usual verdicts", () => {
      s.verdicts = customDefaults().verdicts;
    });
    const types = new import_obsidian15.SettingGroup(el).setHeading("Alert types");
    types.addSetting((x) => x.setDesc("Your own types are tried first. A case gets a type from its tag, or else from a word in its title."));
    s.kinds.forEach((k, i) => {
      types.addSetting((x) => {
        x.setName(`Your type ${i + 1}`).setDesc("Name, tag and title words.").addText((t) => t.setPlaceholder("Name").setValue(k.name).onChange((v) => {
          const n = v.trim();
          const bad = !n || s.kinds.some((o) => o !== k && same3(o.name, n)) || [...BUILT_KINDS, ...Object.keys(WORK)].some((o) => same3(o, n));
          t.inputEl.toggleClass("mod-warning", bad);
          if (bad) return;
          k.name = n;
          reread();
        })).addText((t) => t.setPlaceholder("Tag").setValue(k.tag).onChange((v) => {
          k.tag = v.trim().replace(/^#/, "");
          reread();
        })).addText((t) => t.setPlaceholder("Title words, with commas").setValue(k.words).onChange((v) => {
          k.words = v;
          reread();
        }));
      });
      types.addSetting((x) => {
        x.setDesc("Its icon and colour.").addDropdown((d) => {
          for (const n of Object.keys(icons_default2)) d.addOption(n, n.replace(/-/g, " "));
          d.setValue(k.icon).onChange((v) => {
            k.icon = v;
            reread();
          });
        }).addColorPicker((p) => p.setValue(k.bg).onChange((v) => {
          k.bg = v;
          reread();
        })).addExtraButton((b) => b.setIcon("trash").setTooltip("Remove").onClick(() => {
          s.kinds.splice(i, 1);
          redo();
        }));
      });
    });
    types.addSetting((x) => x.addButton((b) => b.setButtonText("Add alert type").onClick(() => {
      let n = "New type";
      for (let i = 2; n in KINDS; i++) n = `New type ${i}`;
      s.kinds.push({ name: n, tag: "", words: "", bg: "#66717c", icon: "question" });
      redo();
    })));
    types.addSetting((x) => x.setName("Colours of the built-in types").setHeading());
    for (const name2 of BUILT_KINDS) types.addSetting((x) => x.setName(name2).addColorPicker((p) => p.setValue(KINDS[name2].bg).onChange((v) => {
      s.kindColours[name2] = v;
      reread();
    })));
    reset(types, "Usual colours", () => {
      s.kindColours = {};
    });
    const sevs = new import_obsidian15.SettingGroup(el).setHeading("Severity colours");
    for (const [sev, usual] of Object.entries(SEV_COLOURS)) sevs.addSetting((x) => x.setName(sev).addColorPicker((p) => p.setValue(s.sevColours[sev] ?? usual).onChange((v) => {
      s.sevColours[sev] = v;
      reread();
    })));
    reset(sevs, "Usual colours", () => {
      s.sevColours = {};
    });
    const tabs2 = new import_obsidian15.SettingGroup(el).setHeading("Screens");
    for (const t of Object.keys(TABS2)) tabs2.addSetting((x) => x.setName(t).addToggle((g) => g.setValue(!s.hiddenTabs.includes(t)).onChange((v) => {
      s.hiddenTabs = v ? s.hiddenTabs.filter((y) => y !== t) : [...s.hiddenTabs, t];
      if (Object.keys(TABS2).every((y) => s.hiddenTabs.includes(y))) {
        s.hiddenTabs = s.hiddenTabs.filter((y) => y !== t);
        new import_obsidian15.Notice("Keep at least one screen");
        this.display();
        return;
      }
      done2();
    })));
    const dirs = new import_obsidian15.SettingGroup(el).setHeading("Folders and notes");
    for (const [k, name2, desc] of FOLDERS) dirs.addSetting((x) => {
      const say4 = () => {
        x.setDesc(desc);
        if (!(this.app.vault.getAbstractFileByPath(s[k]) instanceof (k === "tracker" ? import_obsidian15.TFile : import_obsidian15.TFolder))) x.descEl.createDiv({ cls: "mod-warning", text: k === "tracker" ? "There is no note with this name in the vault." : k === "handovers" || k === "newCases" ? "This folder does not exist yet. It is made when it is needed." : "There is no folder with this name in the vault." });
      };
      say4();
      x.setName(name2).addText((t) => {
        t.setValue(s[k]).onChange((v) => {
          s[k] = v.trim().replace(/^\/+|\/+$/g, "");
          say4();
          own3.save();
          again();
        });
        t.inputEl.size = 38;
      });
    });
    const sla = new import_obsidian15.SettingGroup(el).setHeading("SLA times, in minutes");
    for (const sev of Object.keys(s.sla)) sla.addSetting((x) => {
      const say4 = () => {
        x.setDesc(`Respond within ${span(s.sla[sev][0])}, resolve within ${span(s.sla[sev][1])}.`);
      };
      x.setName(sev);
      say4();
      for (const i of [0, 1]) x.addText((t) => {
        t.setValue(String(s.sla[sev][i])).onChange((v) => {
          const n = Math.round(+v);
          if (!(n > 0)) return;
          s.sla[sev][i] = n;
          say4();
          done2();
        });
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.inputEl.setAttr("aria-label", `${sev}: ${i ? "resolve" : "respond"} within, in minutes`);
        t.inputEl.addClass("socd-mins");
      });
    });
    reset(sla, "Usual SLA times", () => {
      s.sla = defaults().sla;
    });
    const look3 = new import_obsidian15.SettingGroup(el).setHeading("Lookups and emails");
    look3.addSetting((x) => x.setName("Sources and keys").setDesc("Your keys for VirusTotal, AbuseIPDB and the others, and how many points each one gives.").addButton((b) => b.setButtonText("Open").onClick(async () => {
      this.app.setting?.close();
      const d = await own3.show("Lookup");
      d.run("sources", "", d.root);
    })));
    look3.addSetting((x) => {
      x.setName("Our own addresses");
      const say4 = () => {
        const L3 = badRules(s.own);
        x.setDesc("Domains, IPs and ranges that are never sent to a lookup service, one per line.");
        if (L3.length) x.descEl.createDiv({ cls: "mod-warning", text: `These lines cannot be read, so they protect nothing: ${L3.join(", ")}` });
      };
      area(x, s.own, "example.com", (v) => {
        s.own = v;
        say4();
      });
      say4();
    });
    look3.addSetting((x) => {
      x.setName("Names worth copying").setDesc("Emails from a domain that looks like one of these are pointed out, one per line.");
      area(x, s.brands, "example.com", (v) => {
        s.brands = v;
      });
    });
    look3.addSetting((x) => {
      x.setName("Email types").setDesc("The choices when you resolve a reported email, one per line.");
      area(x, s.emailTypes, "Spam", (v) => {
        if (v.length) {
          s.emailTypes = v;
          own3.custom();
        }
      });
    });
    el.scrollTop = at2;
    if (had < 0) return;
    const L2 = all(), to = goTo ? L2.find((x) => x.dataset.socd === goTo) : L2[Math.min(had, L2.length - 1)];
    (to?.hasClass("is-disabled") ? to.parentElement?.querySelector(".clickable-icon:not(.is-disabled)") : to)?.focus({ preventScroll: true });
  }
};

// src/ui/panel.ts
var import_obsidian16 = require("obsidian");
var PANEL = "soc-desk-ticket";
var KEY = "soc-desk-side";
var Panel = class extends Desk {
  /** The note whose ticket belongs here. While nobody can see the panel, it is ahead of the ticket that is in it. */
  path = "";
  coming = "";
  ticket = null;
  getViewType() {
    return PANEL;
  }
  getDisplayText() {
    return "Ticket";
  }
  get under() {
    return this.ticket ?? {};
  }
  getState() {
    return { path: this.path };
  }
  async setState(state, r) {
    const p = state?.path;
    await this.want(typeof p === "string" ? p : this.path);
    await import_obsidian16.ItemView.prototype.setState.call(this, state, r);
    this.plugin.side.follow();
  }
  async onOpen() {
    this.frame("socd-side");
    this.register(this.contentEl.onWindowMigrated(() => {
      this.put(null);
      void this.bring();
    }));
    this.put(null);
    this.registerEvent(this.app.vault.on("rename", (f, old) => {
      if (old === this.path) {
        this.path = f.path;
        this.app.workspace.requestSaveLayout();
      }
    }));
  }
  async onClose() {
    this.closeMenu();
    this.put(null);
  }
  /** Shows the ticket of this note, or remembers it until the panel can be seen. */
  async want(path) {
    if (path !== this.path) {
      this.path = path;
      this.app.workspace.requestSaveLayout();
    }
    await this.bring();
  }
  async bring() {
    if (!this.root?.isConnected) return;
    if (!this.root.isShown()) {
      this.dirty = true;
      return;
    }
    this.dirty = false;
    const { path, cases } = this;
    if (!cases.get(path)) {
      this.coming = "";
      this.put(null);
      return;
    }
    if (this.ticket?.path === path || this.coming === path) return;
    this.coming = path;
    const t = await cases.ticket(path).catch(() => null);
    if (this.coming !== path) return;
    this.coming = "";
    const c = cases.get(path);
    if (t && c && path === this.path) this.put(new Ticket(this, c, t, true));
  }
  /** Puts this ticket in place of the one that is here. What was still being typed in that one is saved. */
  put(t) {
    const old = this.ticket;
    this.ticket = t;
    if (old) this.wins.remove(old);
    if (t) {
      this.wins.push(t);
      this.root.append(t.contentEl);
    }
    this.home();
    if (old) {
      old.closed();
      old.contentEl.remove();
    }
    this.view.toggle(!t);
    if (t) t.draw();
    else this.blank();
  }
  blank() {
    if (this.waiting(() => this.blank())) return;
    const { cases } = this, why = cases.broken.get(this.path);
    this.keep(this.view, () => fill(this.view, !cases.ready ? empty("kanban", "Reading your case notes", "This takes a moment when Obsidian starts.") : why ? empty("warning", "This note cannot be read", why) : empty("note-pencil", "No ticket to show", "Open a case note, and its ticket is here next to it.", btn("Open the board", "tab", { a: "Board", k: "board" }))));
  }
  /* ── what a ticket asks of the view it is in ── */
  draw() {
    this.plugin.refresh();
  }
  refresh() {
    void this.bring();
    if (this.root?.isShown()) this.ticket?.renew();
  }
  go(t) {
    void this.plugin.show(t).then((d) => {
      if (t === "Handover") {
        d.take(this);
        Object.assign(d.ho, { mode: "write", hot: this.ho.hot });
        d.draw();
      }
    }, (e) => this.fail(e));
  }
  escape() {
    const w = this.app.workspace;
    if (!this.ticket?.escape()) w.setActiveLeaf(w.getMostRecentLeaf(), { focus: true });
  }
  tick() {
    if (this.root.doc.hidden || !this.root.isShown()) return;
    if (this.dirty) this.refresh();
    this.ticket?.tick();
  }
};
var seen2 = (l) => l.view.containerEl.isShown();
var noteIn2 = (l) => {
  const v = l?.getViewState();
  return v?.type === "markdown" ? str(v.state?.file) : "";
};
var Side = class {
  plugin;
  w;
  constructor(plugin) {
    this.plugin = plugin;
    this.w = plugin.app.workspace;
  }
  get leaf() {
    return this.w.getLeavesOfType(PANEL)[0];
  }
  /** Set while the sidebar is only open for this panel: it was folded before. Then it makes room for the board, and comes back with the note. It ends as soon as the sidebar is opened or folded by hand. */
  get ours() {
    const is = this.w.rightSplit.collapsed ? "folded" : "open";
    return this.plugin.app.loadLocalStorage(KEY) === is ? is : null;
  }
  set ours(v) {
    this.plugin.app.saveLocalStorage(KEY, v);
  }
  async open(path) {
    const { w } = this, folded2 = w.rightSplit.collapsed, leaf = await w.ensureSideLeaf(PANEL, "right", { active: false, reveal: true, state: { path } });
    if (folded2 && !w.rightSplit.collapsed) this.ours = "open";
    if (leaf.view instanceof Panel) leaf.view.refresh();
  }
  /** Another tab or another note is in front now. */
  follow() {
    const { w, leaf } = this, { rightSplit } = w;
    if (!w.layoutReady) return;
    if (!leaf) {
      this.ours = null;
      return;
    }
    const { ours } = this, at2 = w.getMostRecentLeaf(), path = noteIn2(at2);
    if (this.plugin.cases.get(path) || this.plugin.cases.broken.has(path)) {
      if (ours === "folded") {
        rightSplit.expand();
        this.ours = "open";
      }
      if (leaf.view instanceof Panel) void leaf.view.want(path);
      return;
    }
    if (at2?.getViewState().type !== VIEW || ours !== "open" || leaf.getRoot() !== rightSplit || !seen2(leaf)) return;
    let beside2 = false;
    w.iterateAllLeaves((l) => {
      if (seen2(l) && this.plugin.cases.get(noteIn2(l))) beside2 = true;
    });
    if (!beside2) {
      rightSplit.collapse();
      this.ours = "folded";
    }
  }
  /** The sidebar may just have been opened or folded by hand. */
  look() {
    if (!this.ours) this.ours = null;
  }
};

// src/main.ts
var COMMANDS = [["open-board", "Open the board", "Board", "layout-dashboard"], ["open-tasks", "Open the tasks", "Tasks", "list-checks"], ["open-handover", "Open the handover", "Handover", "clipboard-list"], ["open-lookup", "Look up an indicator", "Lookup", "search"], ["open-intel", "Open threat intel", "Intel", "newspaper"], ["open-phishing", "Check a reported email", "Phishing", "mail-search"]];
var SocDesk = class extends import_obsidian17.Plugin {
  s;
  options;
  cases;
  tasks;
  ho;
  hunts;
  lk;
  side;
  /** The settings as the file last had them, to tell what was changed here since. */
  known;
  turn = 0;
  /** The settings file is damaged and could not be kept under another name, so it is not written over. */
  locked = false;
  get file() {
    return `${this.manifest.dir}/data.json`;
  }
  /** Obsidian does not say when it cannot write the file, so it is read back. */
  write = (0, import_obsidian17.debounce)(async () => {
    if (this.locked) return;
    const n = ++this.turn, text5 = JSON.stringify(this.s, void 0, 2), was = this.known, now3 = this.known = JSON.parse(text5);
    try {
      await this.saveData(now3);
      if (n === this.turn && await this.app.vault.adapter.read(this.file) !== text5 && n === this.turn) throw new Error("The settings could not be saved. Check the free space on the disk.");
    } catch (e) {
      if (n === this.turn) this.known = was;
      this.fail(e);
    }
  }, 400, true);
  /** What is in the settings file. Obsidian gives nothing for a damaged one, the same as for none, so a damaged one is kept before it is written over. */
  async stored() {
    const d = await this.loadData(), { adapter } = this.app.vault;
    if (d || !await adapter.exists(this.file)) return d;
    const copy3 = this.file.replace(/\.json$/, `.damaged-${Date.now()}.json`);
    try {
      await adapter.copy(this.file, copy3).catch(async () => {
        await adapter.remove(copy3).catch(() => void 0);
        await adapter.rename(this.file, copy3);
      });
      new import_obsidian17.Notice(`SOC Desk: its settings file is damaged, so it starts with the usual settings. Check "Our own addresses" before you look anything up. The damaged file was kept as ${copy3}.`, 0);
    } catch (e) {
      this.locked = true;
      console.error("SOC Desk", e);
      new import_obsidian17.Notice(`SOC Desk: its settings file ${this.file} is damaged and could not be copied (${reason(e)}), so it is left as it is. SOC Desk starts with the usual settings, and changed settings, read marks and email verdicts are not saved. Repair or remove that file, then restart Obsidian. Check "Our own addresses" before you look anything up.`, 0);
    }
    return null;
  }
  /** Many changes in a row, such as a sync, cause one redraw. */
  refresh = (0, import_obsidian17.debounce)(() => {
    for (const d of this.desks()) d.refresh();
  }, 40);
  async onload() {
    this.s = merge2(await this.stored());
    this.known = structuredClone(this.s);
    apply(this.s);
    this.register(() => {
      for (const b of this.bodies()) paint(b, {});
    });
    const cfg = () => this.s, redraw = () => {
      this.refresh();
    };
    this.cases = new CaseStore(this.app, cfg, (path, textOnly) => {
      if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path);
      if (!textOnly) redraw();
      if (path && path === this.app.workspace.getActiveFile()?.path) this.side.follow();
    });
    this.tasks = new TaskStore(this.app, cfg, (path, textOnly) => {
      if (path) for (const d of this.desks()) for (const w of d.wins) w.outside?.(path);
      if (!textOnly) redraw();
    });
    this.hunts = new HuntStore(this.app, cfg, redraw, () => this.save());
    this.ho = new HandoverStore(this.app, cfg, () => {
      this.refresh();
      this.refresh.run();
    }, (e) => this.fail(e));
    this.lk = new Lookups(this.app, cfg, redraw);
    this.side = new Side(this);
    this.registerView(VIEW, (leaf) => new Desk(leaf, this));
    this.registerView(PANEL, (leaf) => new Panel(leaf, this));
    this.addSettingTab(this.options = new Options(this.app, this));
    this.addRibbonIcon("shield-check", "SOC Desk", () => void this.show());
    for (const [id, name2, tab, icon2] of COMMANDS) this.addCommand({ id, name: name2, icon: icon2, callback: () => void this.show(tab) });
    this.addCommand({ id: "new-case", name: "Add a new case", icon: "plus", callback: async () => {
      const d = await this.show("Board");
      d.run("new", "", d.root);
    } });
    this.addCommand({ id: "new-task", name: "Add a new task, request or goal", icon: "list-plus", callback: async () => {
      const d = await this.show("Tasks");
      d.run("tnew", "", d.root);
    } });
    this.addCommand({ id: "new-board", name: "Add a new board", icon: "kanban", callback: async () => {
      const d = await this.show("Tasks");
      d.run("newboard", "", d.root);
    } });
    this.addCommand({ id: "look-up-selection", name: "Look up the selected text", icon: "text-search", editorCheckCallback: (asking, editor) => {
      const L2 = found3(editor.getSelection());
      if (!L2.length) return false;
      if (!asking) void this.lookUp(L2);
      return true;
    } });
    this.addCommand({ id: "show-ticket", name: "Show the ticket of this note", icon: "panel-right", checkCallback: (asking) => {
      const p = this.app.workspace.getActiveFile()?.path ?? "";
      if (!this.cases.get(p)) return false;
      if (!asking) void this.side.open(p).catch((e) => this.fail(e));
      return true;
    } });
    for (const on of ["active-leaf-change", "file-open"]) this.registerEvent(this.app.workspace.on(on, () => this.side.follow()));
    this.registerEvent(this.app.workspace.on("resize", () => this.side.look()));
    this.registerEvent(this.app.workspace.on("quit", (tasks) => {
      const last3 = this.write.run();
      if (last3) tasks.addPromise(last3);
      for (const w of this.desks().flatMap((d) => d.wins)) if (w.box.contains(w.box.doc.activeElement)) w.box.doc.activeElement.blur();
      for (const save of [this.ho.unsaved(), ...this.desks().flatMap((d) => d.wins).map((w) => w.unsaved?.())]) if (save) tasks.add(save);
    }));
    this.registerEvent(this.app.workspace.on("editor-menu", (menu2, editor) => {
      const L2 = found3(editor.getSelection());
      if (L2.length) menu2.addItem((i) => i.setTitle("Look up in SOC Desk").setIcon("shield-check").setSection("selection").onClick(() => void this.lookUp(L2)));
      noteMenu(this, menu2, editor);
    }));
    this.registerEditorExtension(noteEditor(this));
    this.registerMarkdownPostProcessor((el, ctx) => reading(this, el, ctx));
    redrawn(this);
    for (const [id, name2, icon2, run] of [["defang", "Defang the selected text", "shield", (e) => swap2(e, defangIn)], ["refang", "Refang the selected text", "shield-off", (e) => swap2(e, refangIn)], ["insert-timeline", "Insert a timeline", "git-commit-vertical", (e) => insert(e, "events")], ["insert-steps", "Insert steps to tick off", "list-checks", (e) => insert(e, "steps")], ["insert-process-tree", "Insert a process tree", "git-fork", (e) => insert(e, "chain")]]) this.addCommand({ id, name: name2, icon: icon2, editorCheckCallback: (asking, editor) => {
      const go = run(editor);
      if (go && !asking) go();
      return !!go;
    } });
    this.registerEvent(this.app.vault.on("rename", (f, old) => {
      let moved2 = followRename(this.s, old, f.path);
      if (moved2 && this.s.ready) this.again();
      for (const v of Object.values(this.s.mails)) for (const k of ["path", "case"]) if (v[k] === old) {
        v[k] = f.path;
        moved2 = true;
      }
      const i = this.s.huntsRead.indexOf(old);
      if (i >= 0) {
        this.s.huntsRead[i] = f.path;
        moved2 = true;
      }
      if (moved2) this.save();
    }));
    this.register(() => {
      this.lk.list = [];
      void this.write.run();
      this.refresh.cancel();
      this.again.cancel();
    });
    this.app.workspace.onLayoutReady(() => void this.begin().catch((e) => this.fail(e)));
  }
  /** Runs once the vault is loaded, so the notes that are already there do not arrive as if they were new. */
  async begin() {
    if (!this.s.ready) {
      await readResponder(this.app, this.s);
      this.s.ready = true;
      this.save();
    }
    this.custom();
    this.cases.start(this);
    this.tasks.start(this);
    this.hunts.start(this);
    this.ho.start(this);
    this.refresh();
    this.side.follow();
    await Promise.all([this.hunts.load(), this.ho.load()]);
  }
  /** Another device or a sync changed the settings. What was changed here and is not in the file yet is kept. */
  async onExternalSettingsChange() {
    const d = await this.loadData();
    if (!d) return;
    this.locked = false;
    const s = merge2(d), was = this.known, mine = this.s, other2 = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
    this.turn++;
    this.known = structuredClone(s);
    let kept3 = false;
    for (const k of Object.keys(mine)) if (other2(mine[k], was[k])) {
      kept3 = true;
      if (k !== "mails") {
        Object.assign(s, { [k]: mine[k] });
        continue;
      }
      for (const id of /* @__PURE__ */ new Set([...Object.keys(mine.mails), ...Object.keys(was.mails)])) if (other2(mine.mails[id], was.mails[id])) {
        if (mine.mails[id]) s.mails[id] = mine.mails[id];
        else delete s.mails[id];
      }
    }
    this.s = s;
    if (kept3) this.save();
    this.custom();
    if (this.options.containerEl.isShown()) this.options.display();
    await this.reread();
  }
  /** Puts the person's own lists and colours in place. */
  custom() {
    apply(this.s);
    for (const b of this.bodies()) paint(b, this.s.sevColours);
  }
  /** The main window, and every window that has a part of the plugin in it. */
  bodies() {
    return /* @__PURE__ */ new Set([this.app.workspace.containerEl.doc.body, ...this.desks().map((d) => d.root.doc.body)]);
  }
  /** The notes are read again. The handover that is open stays open, unless its folder is another one now. */
  async reread() {
    this.cases.scan();
    this.tasks.scan();
    await Promise.all([this.hunts.load(), this.ho.flush().then(() => this.ho.path.startsWith(`${this.s.handovers}/`) && this.app.vault.getAbstractFileByPath(this.ho.path) ? void 0 : this.ho.load())]);
    this.refresh();
  }
  /** The notes are read again once every note in a renamed folder has its new path. */
  again = (0, import_obsidian17.debounce)(() => {
    void this.reread().catch((e) => this.fail(e));
    if (this.options.containerEl.isShown()) this.options.display();
  }, 300, true);
  /** This plugin's own page in Obsidian's settings. */
  openSettings() {
    const x = this.app.setting;
    x?.open();
    x?.openTabById(this.manifest.id);
  }
  save() {
    this.write();
  }
  fail(e) {
    console.error("SOC Desk", e);
    new import_obsidian17.Notice(`SOC Desk: ${reason(e)}`, 9e3);
  }
  /** The tabs of the plugin, and the panel. */
  desks() {
    return [VIEW, PANEL].flatMap((t) => this.app.workspace.getLeavesOfType(t)).map((l) => l.view).filter((v) => v instanceof Desk);
  }
  /** Brings the plugin's tab to the front, or opens it. */
  async show(tab) {
    const { workspace: w } = this.app, recent = w.getMostRecentLeaf(), leaf = w.getLeavesOfType(VIEW)[0] ?? (recent?.view.getViewType() === "empty" ? recent : w.getLeaf("tab"));
    if (leaf.getViewState().type !== VIEW) await leaf.setViewState({ type: VIEW, active: true, state: tab ? { tab } : {} });
    await w.revealLeaf(leaf);
    w.setActiveLeaf(leaf, { focus: true });
    const d = leaf.view;
    if (tab && d.tab !== tab) d.go(tab);
    return d;
  }
  /** go: also starts it. */
  async lookUp(values, go = false) {
    toLookup(await this.show("Lookup"), values, go);
  }
  /** Goes to the tab that already shows this note, or opens it in a new one. ticket: with its ticket next to it. */
  async openNote(path, ticket = false) {
    const { workspace: w } = this.app, file = this.cases.file(path), open2 = [];
    w.iterateAllLeaves((l) => {
      const v = l.getViewState();
      if (v.type === "markdown" && v.state?.file === path) open2.push(l);
    });
    const leaf = open2[0] ?? w.getLeaf("tab");
    if (!open2.length) await leaf.openFile(file);
    await w.revealLeaf(leaf);
    w.setActiveLeaf(leaf, { focus: true });
    if (ticket) {
      await this.side.open(path);
      w.setActiveLeaf(leaf, { focus: true });
    }
  }
};
var found3 = (text5) => text5.length > 2e4 ? [] : split(text5).filter((v) => typeOf(v)).slice(0, 50);
