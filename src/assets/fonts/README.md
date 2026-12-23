# Fonts

| Family              | Used for           | Weights          | License                       |
| ------------------- | ------------------ | ---------------- | ----------------------------- |
| Noto Serif Georgian | Headings, wordmark | 400–600 variable | `OFL-noto-serif-georgian.txt` |
| Google Sans         | Everything else    | 400–700 variable | `OFL-google-sans.txt`         |

Source: the `@fontsource-variable/noto-serif-georgian` 5.3.2 and
`@fontsource-variable/google-sans` 5.3.5 npm packages. Each file was subset with
FontTools (`pyftsubset --layout-features='*' --flavor=woff2`):

- `*-georgian` / `noto-serif-georgian`: Mkhedruli, U+10D0–10FF
- `*-latin`: ASCII plus common punctuation (see `unicode-range` in `tokens.css`)
- `google-sans-lari`: the lari sign, U+20BE

Characters outside these ranges use the system font. Vite bundles the files; the
application makes no external font requests.
