# KokoTeam · New Year 2027: iestatīšana soli pa solim

Šī instrukcija ir tev, administratorei. Viss jāizdara tikai **vienreiz**, un tas aizņem apmēram 15 minūtes.

---

## 1. Supabase projekts

Projekts "KokoTeam Jaunais gads" jau ir izveidots. Ja vajadzētu jaunu:

1. Atver <https://supabase.com/dashboard> un ieej.
2. Spied **New project**, organizācija **KokoTeam**, nosaukums **KokoTeam Jaunais gads**.
3. Izdomā datubāzes paroli (saglabā to drošā vietā), reģions **Central EU (Frankfurt)** vai **North EU (Stockholm)**.
4. Spied **Create new project** un pagaidi 1–2 minūtes.

## 2. Kur atrast atslēgas

1. Supabase projektā kreisajā malā spied **⚙️ Project Settings → API** (vai **Data API / API Keys**).
2. Tur ir:
   - **Project URL**, piemēram, `https://abcdefgh.supabase.co`
   - **anon public** atslēga: gara rinda, kas sākas ar `eyJ…` (vai jaunā formāta `sb_publishable_…`).
3. Šīs divas vērtības iedod Claude vai ieliec GitHub (sk. 6. soli).

> Anon atslēga drīkst būt publiska: drošību nodrošina datubāzes noteikumi (RLS).
> **Nekad nevienam nedod `service_role` / `secret` atslēgu!**

## 3. Izslēdz e-pasta apstiprināšanu (SVARĪGI)

Lietotāji reģistrējas ar rūķa vārdu, nevis ar īstu e-pastu, tāpēc apstiprinājuma vēstules nav kur sūtīt.

1. Kreisajā malā **Authentication → Sign In / Providers** (vecākā izskatā: **Authentication → Providers → Email**).
2. Pie **Email** izslēdz **Confirm email**.
3. Pārliecinies, ka **Allow new users to sign up** ir ieslēgts.
4. Spied **Save**.

Ieteicams arī: **Authentication → Rate Limits** palielināt "sign-ups and sign-ins" limitu (piem., uz 100 stundā), lai ģimene, reģistrējoties visi reizē, neatdurtos limitā.

## 4. Palaid datubāzes SQL

1. Kreisajā malā **SQL Editor → + New query**.
2. Atver failu [`supabase/schema.sql`](supabase/schema.sql), iezīmē **visu** tekstu un iekopē SQL logā.
3. Spied **Run** (vai Ctrl+Enter). Jāparādās "Success. No rows returned".
4. Ja Supabase brīdina par "destructive operations", spied **Run this query**. Failu drīkst palaist arī atkārtoti.

Tas izveido visas tabulas, drošības noteikumus, bilžu krātuvi (`images`) un funkcijas.

## 5. Padari sevi par administratoru

1. Atver lapu un **reģistrējies** kā parasts lietotājs (ar savu rūķa vārdu).
2. Supabase → **SQL Editor → + New query**, iekopē (aizstāj `Mans Rūķa Vārds` ar savu rūķa vārdu):

```sql
update public.profiles set is_admin = true
where id = (select user_id from public.elves
            where public.normalize_elf_name(elf_name) = public.normalize_elf_name('Mans Rūķa Vārds'));
```

3. Spied **Run**. Jāparādās "1 row affected".
4. Lapā pārlādē **Mans profils**. Tur parādīsies cilne **Administrators**.

## 6. GitHub Pages (lapas publicēšana)

1. GitHub repozitorijā `kokoteam-jaunais-gads` atver **Settings → Pages**.
2. Pie **Build and deployment → Source** izvēlies **GitHub Actions**.
3. Supabase URL un publiskā atslēga jau ir ierakstītas failā `.env.production` (tās drīkst būt publiskas). Ja kādreiz maini Supabase projektu, nomaini tās tur.
4. Katrs `push` uz `main` zaru automātiski uzbūvē un publicē lapu (cilnē **Actions** var redzēt progresu, ~1–2 min).
5. Lapa: <https://leonardskokorevics.github.io/kokoteam-jaunais-gads/>

## 7. Ikdienas administrēšana

- **Aizmirsta parole:** Mans profils → Administrators → pie lietotāja **Atiestatīt paroli**. Pasaki jauno paroli lietotājam.
- **Dzēst lietotāju, dāvanu vai vēlējumu:** turpat, cilnē Administrators.
- Administrators arī **neredz** rūķus pie savām dāvanām (tā ir ieprogrammēts datubāzē).
- **Ģimenes saraksts:** Mans profils → Administrators → „Ģimenes saraksts”. Var pievienot jaunu ģimenes locekli, pārdēvēt, atsaistīt kontu un piesaistīt nepiesaistītus kontus.
- **Gada balvas:** balsošana slēdzas un rezultāti atklājas automātiski 2026. gada 31. decembrī plkst. 22:00 (Rīgas laiks). Balsis ir anonīmas — arī administrators tās neredz.
- **Pēc lapas atjauninājumiem**, kas maina datubāzi, vēlreiz palaid visu `supabase/schema.sql` (4. solis). Fails ir droši palaižams atkārtoti un neizdzēš esošos datus.

## Biežākās problēmas

| Problēma | Risinājums |
|---|---|
| Reģistrējoties: "Supabase prasa e-pasta apstiprināšanu" | Izdari 3. soli. |
| "Email address … is invalid" | Supabase noraidījis sintētisko e-pastu. Pasaki Claude: jānomaina `EMAIL_DOMAIN` failā `src/lib/supabase.ts`. |
| "Pārāk daudz mēģinājumu" | Pagaidi vai palielini Rate Limits (3. solis). |
| Lapā sarkana josla "Supabase vēl nav pieslēgts" | Trūkst atslēgu failā `.env.production`. |
| Bildes neaugšupielādējas | Pārliecinies, ka SQL (4. solis) palaists bez kļūdām; Storage sadaļā jābūt bucket `images`. |
