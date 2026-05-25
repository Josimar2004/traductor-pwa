export async function translateText(text, sourceLang, targetLang) {
  const response = await fetch(
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' +
      sourceLang +
      '&tl=' +
      targetLang +
      '&dt=t&q=' +
      encodeURIComponent(text)
  );

  const data = await response.json();

  return data[0]
    .map((item) => item[0])
    .join('');
}