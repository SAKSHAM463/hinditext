# HindiFont Converter

A Vite + React website for converting Hindi text between Unicode Devanagari and Kruti Dev 010.

## Features
- Unicode Hindi → Kruti Dev 010
- Kruti Dev 010 → Unicode Hindi
- Roman Hindi → Devanagari (basic offline phonetic transliteration)
- Paste text or upload `.txt` files
- Copy converted output
- Browser-only conversion for Unicode/Kruti Dev; text is not sent to a server

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Create a GitHub repository and upload the contents of this folder.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset: **Vite** (Vercel usually detects this automatically).
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy.

No environment variables or backend are required.

## Important limitations
- Kruti Dev conversion is for **Kruti Dev 010**. It does not include the font file. Install/select Kruti Dev 010 in the document editor to display converted legacy text correctly.
- Roman Hindi mode is a lightweight offline transliterator, not a full AI translator. Unknown words may need manual correction.
- English sentence → Hindi translation is not included in this build; it requires a translation service/API and an API key.
- Unicode/Kruti Dev conversion uses `@kovapdf/krutidev-unicode` (MIT). See https://github.com/KovaPDF/krutidev-unicode.
- Punctuation and digits are passed through by the conversion library where supported. Always proofread important official documents after conversion.
