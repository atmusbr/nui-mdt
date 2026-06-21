const apply = (template, data, numeric = false) => {
  const result = template.replace(/{{(.*?)}}/g, (_, key) => {
    const value = data[key.trim()];
    return value != null ? String(value) : "";
  });
  const isNumeric = /^\d+$/.test(result);
  const parsed = isNumeric ? parseInt(result, 10) : result;
  return numeric && isNumeric ? parsed : result;
};

export default function formatString(input, valueTemplate, labelTemplate) {
  if (Array.isArray(input)) {
    const options = [];
    for (const item of input)
      options.push({
        Value: apply(valueTemplate, item, true),
        Label: apply(labelTemplate, item),
      });
    return options;
  }
  return {
    Value: apply(valueTemplate, input, true),
    Label: apply(labelTemplate, input),
  };
}
