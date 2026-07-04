# Fix Module not found: Can't resolve '@/components/...'

Masalah ini karena alias `@/` belum dikenali Next.js.

File `jsconfig.json` sudah ditambahkan di root project:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

Setelah file ini ada, restart server:

```bash
Ctrl + C
npm run dev
```
