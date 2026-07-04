# Fix JSX Syntax Error: Expected '</', got 'true'

Masalahnya ada pada JSX:

```jsx
<input required />
```

Di JSX, boolean attribute harus ditulis:

```jsx
<input required />
```

atau:

```jsx
<input required={true} />
```

Semua `required` sudah diganti menjadi `required`.

Setelah diganti:
```bash
Ctrl + C
npm run dev
```
