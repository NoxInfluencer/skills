import { isDevelopmentEndpoint } from "./submission-rules.mjs";

const object = v => !!v && typeof v === "object" && !Array.isArray(v);
const nonblank = v => typeof v === "string" && v.trim().length > 0;
const safeText = v => nonblank(v) && !/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(v.replace(/\r?\n/g, ""));

function publicLink(value) {
  try {
    if (!nonblank(value) || /\s/.test(value)) return false;
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !isDevelopmentEndpoint(url.hostname);
  } catch { return false; }
}

// Missing evidence can be completed later. Malformed supplied data must never be serialized.
export function inspectReview({ review = {}, publication = {} }, tools) {
  const errors = [], missing = [];
  if (!object(review) || !object(publication)) return { errors: ["review 和 publication 必须为对象"], missing };
  const text = (value, field, max = Infinity) => {
    if (!safeText(value) || [...value].length > max) errors.push(field + " 需要有效的非空文本");
  };
  const link = (value, field) => {
    if (!publicLink(value)) errors.push(field + " 需要公开的 HTTPS 链接");
  };
  if (review.prompts !== undefined) {
    if (!Array.isArray(review.prompts) || review.prompts.length > 20) errors.push("review.prompts 最多 20 条");
    else review.prompts.forEach((p, i) => text(p, "review.prompts[" + i + "]", 4000));
  }
  if (review.commerce !== undefined && typeof review.commerce !== "boolean") errors.push("review.commerce 需要布尔值");
  if (review.commerce_description !== undefined) text(review.commerce_description, "review.commerce_description");
  if (publication.countries !== undefined && (!Array.isArray(publication.countries)
      || publication.countries.some(v => typeof v !== "string" || !/^[A-Z]{2}$/.test(v)))) {
    errors.push("publication.countries 需要大写两位国家代码数组");
  }
  if (review.demo_recording_url === undefined) missing.push("review.demo_recording_url 缺少审核可访问的演示录像");
  else link(review.demo_recording_url, "review.demo_recording_url");
  if (publication.release_notes === undefined) missing.push("publication.release_notes 缺少发布说明");
  else text(publication.release_notes, "publication.release_notes");

  const cases = review.test_cases;
  if (cases !== undefined && !object(cases)) errors.push("review.test_cases 必须为对象");
  const prompts = new Set();
  for (const [kind, count] of [["positive", 5], ["negative", 3]]) {
    const rows = cases?.[kind];
    const field = "review.test_cases." + kind;
    if (rows === undefined || (Array.isArray(rows) && rows.length < count)) missing.push(field + " 需要 " + count + " 条");
    if (rows === undefined) continue;
    if (!Array.isArray(rows) || rows.length > count) {
      errors.push(field + " 需要最多 " + count + " 条用例的数组");
      continue;
    }
    rows.forEach((row, index) => {
      const key = field + "[" + index + "]";
      if (!object(row)) return errors.push(key + " 必须为对象");
      text(row.description, key + ".description", 4000);
      text(row.prompt, key + ".prompt");
      if (nonblank(row.prompt)) {
        const prompt = row.prompt.normalize("NFKC").trim().replace(/\s+/g, " ");
        if (prompts.has(prompt)) errors.push(key + ".prompt 重复");
        prompts.add(prompt);
      }
      if (kind === "positive") {
        text(row.tools_triggered, key + ".tools_triggered");
        text(row.expected_behavior, key + ".expected_behavior");
        if (tools && nonblank(row.tools_triggered)) {
          const names = row.tools_triggered.split(/[,\s]+/).filter(Boolean);
          if (!names.length || names.some(name => !tools.has(name))) errors.push(key + ".tools_triggered 存在未收录工具");
        }
      }
      if (row.expected_output_url !== undefined) link(row.expected_output_url, key + ".expected_output_url");
      if (row.file_attachment_urls !== undefined) {
        if (!Array.isArray(row.file_attachment_urls)) errors.push(key + ".file_attachment_urls 必须为数组");
        else row.file_attachment_urls.forEach(url => link(url, key + ".file_attachment_urls"));
      }
    });
  }
  return { errors, missing };
}
