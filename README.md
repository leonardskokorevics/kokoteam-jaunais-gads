# KokoTeam · New Year 2027 🎄

Privāta ģimenes mājaslapa: Jaungada dāvanu vēlmju saraksti ar slepeno rūķu sistēmu, atpakaļskaitīšana, laimes liešana, vēlējumu siena un žurnāla raksti.

**Lapa:** <https://leonardskokorevics.github.io/kokoteam-jaunais-gads/>
**Iestatīšana:** skatīt [SETUP.md](SETUP.md).

## Tehnoloģijas

- Vite + React + TypeScript, hash maršrutēšana (`#/…`), GitHub Pages
- Supabase: Auth (rūķa vārds → sintētisks e-pasts), Postgres ar RLS, Storage, Realtime
- Visa datubāze: [`supabase/schema.sql`](supabase/schema.sql)

## Savas bildes ilustrāciju vietā

Ieliec failu mapē **`public/img/`** ar tieši šādu nosaukumu, un tas automātiski aizstās SVG ilustrāciju (ja faila nav, rāda SVG):

| Fails | Kur parādās | Ieteicamais izmērs |
|---|---|---|
| `hero.webp` | Sākumlapas lielā nakts ainava (fons aiz virsraksta; kreisajā pusē atstāj tukšāku debesi) | 1920×1080 (16:9) |
| `elf.webp` | Slepenā rūķa aplis virs dāvanu sarakstiem un pieslēgšanās logā (rāda apaļu) | 600×600 (kvadrāts) |
| `horse.webp` | Raksts "Aizejošais gads" (2026, Ugunīgais Zirgs) | 1600×1000 |
| `goat.webp` | Raksts "Nākamais gads" (2027, Ugunīgā Kaza) | 1600×1000 |
| `koko-roots.webp` | Raksts "Par Koko" (koks ar saknēm, kuģis) | 1600×1000 |
| `tin.webp` | Laimes liešana (spainis ar ūdeni, pirms figūra izlieta) | 1200×900 |
| `wishes.webp` | Vēlējumu sienas augšā | 1600×530 (plats) |

Pēc failu pievienošanas: `git add public/img && git commit -m "Bildes" && git push`. Lapa atjaunosies pēc ~2 minūtēm.
Bilžu prompti AI rīkam ir sākotnējā uzdevuma pielikumā.

## Lokāla izstrāde

```bash
cp .env.example .env   # ieraksti Supabase URL un anon atslēgu
npm install
npm run dev
```
