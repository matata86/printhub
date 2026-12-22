# Doplněk: tisk z telefonu

Doplněk PrintHub tiskne modely z MakerWorldu na tiskárně Bambu Lab z telefonu. Stáhne model, naslicuje ho v Home Assistantu, ukáže čas tisku, spotřebu filamentu a přiřazení ke slotům AMS a tisk spustí přes ha-bambulab až po tvém potvrzení. Běží jen přes ingress (panel „PrintHub“ v postranní liště) a neotevírá žádný port. Panel používá jazyk tvého uživatele v Home Assistantu (angličtina, čeština, němčina; ostatní jazyky se vrátí k angličtině).

Vyžaduje Home Assistant OS nebo Supervised. Doplněk je volitelný: [integrace](installation.md) funguje i bez něj.

## Instalace

1. **Nastavení, Doplňky, Obchod s doplňky, nabídka se třemi tečkami, Repozitáře**, přidej `https://github.com/matata86/printhub`.
2. Nainstaluj **PrintHub**, spusť ho a otevři panel z postranní lišty.
3. Nainstaluj slicer (viz Požadavky) a zkontroluj `slicer_url`.

## Jak to funguje

1. Přihlas se ke svému účtu Bambu / MakerWorld e-mailovým kódem (token se ukládá jen do `/data/auth.json`, heslo se neukládá nikdy).
2. Vyber model (hledání, populární, srdíčka, kolekce) nebo vlož odkaz. Model můžeš také sdílet z aplikace MakerWorld do Home Assistantu nebo nahrát vlastní 3MF či STL.
3. Doplněk model stáhne, naslicuje a ukáže čas tisku, filament a přiřazení ke slotům AMS.
4. Tisk začne až po potvrzení v panelu nebo tlačítkem v oznámení.

Záložka Úlohy také ukazuje tiskové soubory, které už jsou v tiskárně (sekce „V tiskárně“). Klepnutím na soubor ho připravíš k tisku bez nového slicování.

Během tisku doplněk posílá živé oznámení (průběh, zbývající čas, obálka modelu), je-li nastaveno `notify_service`, a překresluje stavovou kartu v `/media/p2s/karta.png` (v Home Assistantu ji zobraz kamerou `local_file`, například ve widgetu Obrázek).

## Krabičky Gridfinity

Záložka **Krabičky** navrhne krabičky Gridfinity (mřížka 42 mm, výška po 7 mm, nejvýš 6 × 6 polí a výška 33, tedy 235 mm i s lemem; editor nabízí výšky po třech jednotkách) bez modelování:

1. Nastav šířku, hloubku a výšku. Kliknutím na čáry mřížky v půdorysu přidáš nebo odebereš přepážky, případně zadej jejich počet v části **Řady a přihrádky**. Méně používaná nastavení jsou sbalená, v záhlaví vidíš, co je uvnitř nastavené. Klik na přepážku mezi řadami odebere jen kliknutou část, klik do mezery ji vrátí. Změny vrátíš tlačítkem Zpět nebo Ctrl+Z, znovu provedeš tlačítkem Vpřed nebo Ctrl+Y.
2. Pro baterie zvol **Baterie**, vyber typ a klikni do přihrádky. AA, AAA, 18650, 21700 a 9V stojí nastojato v rovnoměrně rozmístěných otvorech v uzavřeném bloku s řídkou výplní, takže mezi ně nepadá nepořádek, knoflíkové (CR2032, vejde se i CR1632, a LR44) stojí na hraně ve štěrbinách v jedné souvislé řadě. Když je pro ně krabička nízká nebo přihrádka mělká, editor řadu prohloubí na úkor sousední. Stránka ukazuje celkovou výšku i s bateriemi: porovnej ji se svým šuplíkem a počítej s tím, že na takovou krabičku se nedá nic postavit.
3. Pro nářadí a drobnosti zvol **Plná výplň s otvory**, klikni do přihrádky a přidej kruhy, elipsy, obdélníky, ovály nebo šestihrany. Přetáhni je v půdorysu, nastav rozměry, hloubku a natočení, nebo nech kopie rozmístit rovnoměrně. Rozměry jsou rozměry otvoru, přidej tedy vůli. Vyplnit jde jen obdélníková přihrádka.
4. Vyber filament krabičky a lemu: slot AMS, nebo **Jiný** pro cívku, která v AMS není (ze skladu integrace PrintHub, nebo vlastní materiál a barva). Před spuštěním tisku ji vlož do AMS. Oba filamenty musí být ze stejného materiálu.
5. **Naslicovat tuto krabičku**, nebo přes **Přidat k tisku** nasbírej víc krabiček a naslicuj je jako jednu úlohu. Když jedna deska nestačí, vznikne jich víc.
6. Na počítači můžeš místo slicování v Home Assistantu zvolit **Otevřít v Bambu Studiu**. Prohlížeč se zeptá, zda Studio spustit, a Studio upozorní na soubor z neznámého zdroje; potvrď obojí. Studio musí mít nainstalovaný síťový plugin a dosáhnout na adresu, na které máš Home Assistant otevřený. Odkaz na soubor platí 15 minut.

**Voština** dělá do stěn a přepážek šestihranné díry: vyber nástroj a klikni na stěnu nebo přepážku, případně zapni **Voština všude**. Stěny vyplněných přihrádek zůstávají plné a napojovaná strana stěnu nemá.

**Desky do police**: přepni na ně nahoře na stránce, zadej šířku a hloubku police, vyber, na kterou stranu půjde zbytek (nebo napůl na obě strany, mřížka pak sedí uprostřed) a jestli to bude pevný okraj nebo úzká řada (od 15 mm), a uchycení: jen položené nebo na pásce, zápustné vruty Ø3 (hlava do 6 mm), nebo magnety 6 × 2 pro kovovou polici. Doplněk polici rozdělí na desky, které se vejdou na podložku, a přidá spojky dlouhé 30 mm, které je drží zespodu na každé hranici polí. Desky a spojky tiskni ze stejné verze. Vruty a magnety jsou ve čtyřech rozích mřížky každé desky; deska široká jedno pole je nemá. Krabičky do úzkých řad nakreslíš přepínači **Úzký pravý sloupec** a **Úzká zadní řada**; karta police k tomu nabídne tlačítko s přesným rozměrem. Zbytek police vlevo nebo vpředu krabičky neobrátí (úzký sloupec je vždy vpravo, řada vzadu).

Náhled zvětšíš tlačítkem v jeho rohu; ve velkém náhledu krabičku otáčej tažením a přibližuj kolečkem nebo dvěma prsty.

| Baterie | Celková výška s bateriemi | Nejnižší krabička |
|---|---|---|
| AA | 56,3 mm | 3 jednotky |
| AAA | 49,7 mm | 3 jednotky |
| 9V | 49,5 mm | 3 jednotky |
| 18650 | 76,8 mm | 3 jednotky |
| 21700 | 80,8 mm | 3 jednotky |
| CR2032, CR1632 | 25,8 mm | 3 jednotky |
| LR44 | 17,4 mm | 3 jednotky |

Krabička delší než 6 polí se skládá ze dvou a více kusů: v části **Napojit další krabičku** otevři strany, které k sobě patří. Sponky do dna a dva klíny (jeden do každého rohu, dlouhé na celou výšku) se k tisku přidají samy. **Úzký pravý sloupec** a **Úzká zadní řada** zúží poslední sloupec nebo zadní řadu na 15 až 41,9 mm (výchozí 39,5 mm) pro šuplík nebo polici, jejichž rozměr není násobkem 42 mm.

**Cedulky**: v části **Cedulky** napiš text (nejvýš 24 znaků) k prázdné přihrádce široké aspoň 39 mm, u krabičky vysoké aspoň 3. Kartička 36 × 12 mm sedí vzadu v přihrádce, takže je vidět i ve druhé řadě. **Naležato** se zasune zepředu na poličku a čte se shora (šuplík), **nastojato** se zasune shora do kapsy a čte se zepředu (police). Za přihrádkou musí být stěna; je-li v ní výřez, cedulka se posune pod něj. Kartičky se tisknou zvlášť na své podložce ve dvou barvách (text má barvu lemu).

**Výřez pro ruku**: vyber nástroj **Výřez**, nastav hloubku (¼ až ke dnu) a šířku a klikni na přední okraj nebo na přepážku mezi řadami. Druhý klik se stejným nastavením stěnu vrátí. Stěna musí být široká aspoň 28 mm.

## Požadavky

- Integrace ha-bambulab (3.0.0-beta2 nebo novější) s tiskárnou v režimu LAN Only + Developer Mode.
- Doplněk Bambu Studio API jako slicer, z repozitáře třetí strany [giorgioparri/homeassistant-addons](https://github.com/giorgioparri/homeassistant-addons), dosažitelný na `slicer_url`. Není součástí PrintHubu.
- Úložiště vložené v tiskárně (jinak nahrání selže s chybou 553).
- Volitelně integrace PrintHub; její senzory slotů doplní do slotů AMS zbývající gramy.

## Volby

| Volba | Význam |
|---|---|
| `printer_serial` | Sériové číslo tiskárny, jak ho zná ha-bambulab. Prázdné = první nalezená tiskárna ha-bambulab. Entity tiskárny se hledají přes registr entit, takže na jejich ID ani jazyku nezáleží. |
| `printer_host`, `printer_access_code` | IP adresa tiskárny a její přístupový kód pro LAN (zobrazí se na displeji tiskárny). Jsou-li zadané oba, seznam „V tiskárně“ ukazuje skutečný obsah úložiště tiskárny (kořen a `/cache`, čtení přes FTPS v místní síti) a soubor, který už na kartě je, se tiskne bez nahrávání. Prázdné = seznam se vrátí k historii tisků z ha-bambulab. |
| `notify_service` | Služba notify tvého telefonu (bez `notify.`). Prázdné = žádná oznámení. |
| `allowed_user_id` | ID uživatele Home Assistantu, jehož akce z oznámení (Tisknout, Zrušit) a sdílení z MakerWorldu se přijmou. Prázdné = událost musí přijít od správce Home Assistantu (událost může vyvolat jakékoli zařízení `mobile_app`, proto se kontroluje odesílatel). |
| `slicer_url` | Adresa API slicera. |
| `default_timelapse`, `default_bed_leveling` | Výchozí volby tisku. |

## MakerWorld

!!! warning "Neoficiální klient"
    MakerWorld nemá oficiální API. Doplněk je nezávislý, neoficiální klient, který používá **tvůj vlastní** účet a může kdykoli přestat fungovat, když MakerWorld změní web. Respektuje limity webu a neobchází je: při captcha (HTTP 418) přestane na 6 hodin s MakerWorldem komunikovat a po dosažení denního limitu stahování zobrazí zprávu. Před tiskem nebo sdílením zkontroluj licenci každého modelu. Projekt nemá žádné spojení s MakerWorldem ani s Bambu Lab.

## Poznámky

- Slicování používá profily Bambu Lab P2S s tryskou 0,4. Jiné modely tiskáren lze sledovat, ale slicování pro ně zatím není podporováno.
- Upravené soubory 3MF zůstávají na tvém serveru (`/data/jobs`, `/media/ha-bambulab`) a nikam se nenahrávají.
- Senzor stavu pro hodinky poskytuje integrace, ne doplněk, viz [Aplikace pro hodinky](watch.md).
