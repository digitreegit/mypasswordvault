/** Dutch legal copy. */
export default {
  metaTitlePrivacy: "Privacybeleid – My Password Vault",
  metaDescriptionPrivacy:
    "Privacybeleid voor My Password Vault van Skyface, LLC – local-first-versleuteling, synchronisatie alleen met ciphertext en wat we nooit opslaan.",
  metaTitleTerms: "Gebruiksvoorwaarden – My Password Vault",
  metaDescriptionTerms:
    "Gebruiksvoorwaarden voor My Password Vault van Skyface, LLC – accounts, aankopen, toegestaan gebruik en aansprakelijkheid.",
  legalPrivacyEyebrow: "Privacybeleid",
  legalPrivacyTitle: "Privacybeleid van My Password Vault",
  legalPrivacyIntro_html:
    'Van toepassing op <strong>My Password Vault</strong> (het “Product”), inclusief de webapplicatie en bijbehorende clients die worden gedistribueerd door <strong>Skyface, LLC</strong> (“wij,” “ons,” “onze”).',
  legalPrivacyBody_html: `<h2>Samenvatting</h2>
        <p>
          My Password Vault is gebouwd als <strong>een local‑first-kluis</strong>: je items worden op je apparaat versleuteld voordat
          ze ooit je controle verlaten. Optionele cloudsynchronisatie slaat <strong>alleen ciphertext</strong> op, gekoppeld aan je aanmelding–we
          ontwerpen het systeem bewust zo dat <strong>wij je ontsleutelde wachtwoorden niet kunnen lezen</strong>.
        </p>
        <p>
          Dit beleid legt uit welke categorieën informatie bestaan, waar ze leven, waarvoor we op partners steunen, en de grenzen
          van onze verantwoordelijkheid, zodat je weet waar wij voor instaan–en wat bij jou blijft, door ontwerp of door de wet.
        </p>

        <h2>1. Gegevens die we aanraken (en het doel)</h2>
        <ul>
          <li>
            <strong>Account &amp; aanmelding:</strong> Wanneer je een account aanmaakt (e-mail en wachtwoord en/of aanmelding met Google of Apple), verwerken we identificatoren zoals je gebruikers-ID, e-mailadres en metadata over de aanmeldmethode die nodig zijn om
            je te authenticeren en je account te beheren.
          </li>
          <li>
            <strong>Versleutelde kluispayloads:</strong> Wanneer je cloudsynchronisatie gebruikt, slaan we versleutelde kluisblobs en grove metadata
            op die nodig zijn om versies af te stemmen (bijvoorbeeld tijdstempels en itemaantallen)–geen platte-tekstwachtwoorden of TOTP-geheimen.
          </li>
          <li>
            <strong>Licentie- en aankoopgegevens:</strong> Als je de permanente PRO-upgrade koopt, slaan onze systemen licentiestatus, aankoopdatum, platform (web, iOS of Android), een aankoopreferentie (Stripe Checkout-sessie, App Store-transactie of Google Play-bestelling) en, indien beschikbaar, het aankoopbedrag op, gekoppeld aan je account-e-mail. <strong>Stripe</strong> verwerkt kaartbetalingen op het web, en <strong>Apple</strong> en <strong>Google</strong> verwerken aankopen in de mobiele apps; wij ontvangen of bewaren geen volledige betaalkaartnummers.
          </li>
          <li>
            <strong>Land &amp; platform:</strong> Bij de eerste aanmelding slaan we het gebruikte platform op (web, iOS of Android) en een landcode die wordt geschat op basis van de taalinstellingen van je apparaat of browser, niet via gps. Bij aankopen op het web en via Google Play slaan we ook de landcode op die de betaalprovider doorgeeft. We gebruiken dit voor algemene statistieken.
          </li>
          <li>
            <strong>Transactionele e-mail:</strong> Als je e-mailaanmelding of wachtwoordreset gebruikt, levert onze e-mailprovider berichten
            af op het adres dat je opgeeft (bijvoorbeeld verificatie- of resetlinks).
          </li>
          <li>
            <strong>Operationeel &amp; support:</strong> Als je ons mailt op
            <a href="mailto:contact@skyface.com">contact@skyface.com</a>, verwerken we de inhoud van berichten om te antwoorden en het Product te verbeteren.
          </li>
          <li>
            <strong>Technische logs:</strong> Onze eigen server en onze aanbieders van hosting, contentlevering en betalingen kunnen standaardlogs bewaren (IP’s, tijdstempels, foutlogs) die typisch zijn voor webapplicaties.
          </li>
        </ul>

        <h2>2. Wat op je apparaat blijft &amp; wat we bewust niet hebben</h2>
        <p>
          Het Product leidt versleutelingssleutels lokaal af uit je hoofdwachtwoord. <strong>We verzamelen, bewaren of ontvangen je
          hoofdwachtwoord niet in platte tekst.</strong> We ontvangen ook geen ontsleutelingssleutels waarmee kluisitems op het apparaat te lezen zijn.
        </p>
        <p>
          Beschermde velden–inclusief itemwachtwoorden en TOTP-geheimen–worden op je hardware versleuteld met protocollen zoals
          <strong>AES‑GCM‑256</strong> met PBKDF2‑SHA‑256-gebaseerde afleiding op de client. Wanneer je synchronisatie gebruikt,
          <strong>spiegelt de server ciphertext</strong>; zonder jouw geheimen kan hij je kluis niet zinvol ontsleutelen.
        </p>

        <h2>3. Diensten van derden</h2>
        <ul>
          <li>
            <strong>Aanmelding, synchronisatie &amp; database (onze server bij InMotion Hosting):</strong> Accountaanmelding, versleutelde kluisrecords en licentiemetadata worden verwerkt op een server die we zelf beheren en huren bij InMotion Hosting. Daarop draait de opensourcesoftware Supabase, die we zelf hosten in plaats van de clouddienst van Supabase te gebruiken.
          </li>
          <li>
            <strong>Google:</strong> Als je kiest voor Google-aanmelding of via Google Play koopt, gelden de privacyvoorwaarden van Google. Bij Google-aanmelding ontvangen we je e-mailadres en basisprofielgegevens zoals je naam.
          </li>
          <li>
            <strong>Apple:</strong> Als je Inloggen met Apple gebruikt in de iOS-app of via de App Store koopt, gelden de privacyvoorwaarden van Apple. Bij Inloggen met Apple ontvangen we je e-mailadres, of een privérelayadres als je Verberg mijn e-mailadres kiest, en je naam als je die deelt.
          </li>
          <li>
            <strong>Betalingen op het web (Stripe):</strong> Checkout en betalingsverwerking voor de eenmalige PRO-aankoop op het web; het privacybeleid en de voorwaarden van Stripe gelden voor de betalingsgegevens die zij verwerken.
          </li>
          <li>
            <strong>E-mail (Resend):</strong> Aflevering van transactionele berichten zoals aanmeld- en wachtwoordresetmail.
          </li>
          <li>
            <strong>Levering van website &amp; webapp (Cloudflare):</strong> Cloudflare host en levert de bestanden van onze website en webapp en verzorgt de DNS.
          </li>
          <li>
            <strong>Databaseback-ups (Cloudflare R2):</strong> We maken dagelijks een back-up van de database. Elke back-up wordt vóór het uploaden op onze server versleuteld met een sleutel die Cloudflare niet heeft, en na ongeveer 30 dagen automatisch verwijderd.
          </li>
        </ul>
        <p>Deze leveranciers verwerken beperkte gegevens als verwerkers of subverwerkers om het Product te laten werken; hun voorwaarden gelden ook.</p>

        <h2>4. Analytics, advertenties, gegevens verkopen</h2>
        <p>
          We <strong>verkopen geen persoonsgegevens</strong> en we draaien <strong>geen</strong> advertenties van derden in de kluiservaring.
          We kopen of verkopen bewust geen lijsten met inloggegevens–je wachtwoorden zijn van jou.
        </p>
        <p>
          We gebruiken <strong>Cloudflare Web Analytics</strong> op onze website en in de webapp om paginaweergaven, verwijzende sites, landen en laadprestaties te zien. Het gebruikt geen cookies en ontvangt de inhoud van je kluis niet.
        </p>

        <h2>5. Back-ups &amp; exports</h2>
        <p>
          Optionele back-ups die je lokaal maakt (offline JSON-exports) worden door jou beheerd. Als je ze aan mail of clouds koppelt,
          kies je dat risicoprofiel; wij kunnen kopieën die je vrijwillig elders zet niet beveiligen.
        </p>

        <h2>6. Bewaring &amp; accountverwijdering</h2>
        <p>
          We bewaren account-, ciphertext- en licentierecords zolang je account actief blijft, tenzij we beperkte records moeten bewaren
          waar de wet dat vereist (bijvoorbeeld fraudepreventie). Betalingspartners kunnen factureringsrecords bewaren volgens hun eigen beleid.
        </p>
        <p>
          Je kunt je account permanent verwijderen via <strong>Instellingen → Account → Account verwijderen</strong> in het Product. Dat
          verwijdert je versleutelde cloudback-up, het licentierecord op onze systemen en je aanmeldaccount. Lokale kluisgegevens op je
          apparaat worden in die flow gewist op het apparaat waarop je de verwijdering bevestigt. Als je verwijdering in de app niet kunt afronden,
          neem contact op via <a href="mailto:contact@skyface.com">contact@skyface.com</a> en we helpen waar redelijkerwijs mogelijk.
        </p>
        <p>
          Na verwijdering kan een kopie van je accountgegevens en versleutelde kluis in onze versleutelde databaseback-ups blijven staan tot die back-ups na ongeveer 30 dagen verlopen.
        </p>

        <h2>7. Je privacyrechten</h2>
        <p>
          Afhankelijk van waar je woont, kun je rechten hebben om bepaalde verwerking van persoons-
          gegevens in te zien, te corrigeren, te verwijderen of te beperken. Omdat we je kluis niet kunnen ontsleutelen, kunnen we alleen helpen met accountgegevens die we daadwerkelijk hebben (bijvoorbeeld
          e-mail, licentiestatus, versleutelde blobs). Dien verzoeken in via
          <a href="mailto:contact@skyface.com">contact@skyface.com</a>; we moeten je identiteit mogelijk verifiëren.
        </p>

        <h2>8. Privacy van kinderen</h2>
        <p>Het Product is <strong>niet gericht op kinderen jonger dan 13</strong> (of minderjarigen onder lokaal geldende drempels). We verzamelen bewust geen persoonsgegevens van kinderen.</p>

        <h2>9. Beveiliging &amp; jouw verantwoordelijkheden</h2>
        <p>
          Beveiliging is gelaagd: cryptografie in de browser, TLS tijdens transport (wanneer je HTTPS gebruikt) en toegangscontroles die door databases worden afgedwongen.
          <strong>Geen enkel systeem is perfect.</strong>
        </p>
        <p>
          Jouw verantwoordelijkheden omvatten het kiezen van een sterk hoofdwachtwoord, het bewaken van apparaten, het beschermen van exports, het controleren van authenticator-apps na verlies, en phishingbewustzijn.
          <strong>Misconfiguratie, malware, phishing, hergebruikte wachtwoorden, het verliezen van je authenticator of herstelcode,</strong>
          of <strong>het gebruiken van HTTP-sites</strong> kunnen goede ontwerpen ondermijnen–die risico’s liggen buiten onze controle zodra gegevens de bescherming verlaten die we standaard bieden.
        </p>

        <h2>10. Wat Skyface garandeert &amp; wat we uitsluiten (korte vorm)</h2>
        <p><strong>We beloven eerlijkheid en gangbare waarborgen</strong>, inclusief het ontwerpen van het Product rond client-side-versleuteling en minimale serverkennis.</p>
        <ul>
          <li>
            We <strong>garanderen niet</strong> ononderbroken of foutloze beschikbaarheid, of immuniteit voor niet-bekendgemaakte kwetsbaarheden in browsers, besturingssystemen, cryptografiebibliotheken, aanbieders of je eigen misbruik.
          </li>
          <li>
            <strong>Voor zover de wet het toelaat,</strong> sluiten we aansprakelijkheid uit voor indirecte, incidentele, bijzondere, gevolg- of punitieve schade, en voor verliezen die uitsluitend voortkomen uit ongeautoriseerde toegang nadat je inloggegevens/exportbestanden op je apparaten zijn gecompromitteerd.
          </li>
          <li>
            <strong>Jurisdictionele uitzonderingen:</strong> Sommige regio’s staan bepaalde uitsluitingen niet toe; waar dat verboden is, gelden limieten alleen voor zover toegestaan.
          </li>
        </ul>
        <p>Zie onze <a href="./terms.html">Gebruiksvoorwaarden</a> voor aanvullende garantie- en aansprakelijkheidslimieten.</p>

        <h2>11. Internationale gebruikers</h2>
        <p>
          Servers en verwerkers kunnen zich in de Verenigde Staten of andere jurisdicties bevinden. Door cloudfuncties te gebruiken erken je grensoverschrijdende doorgifte waar dat nodig is om het Product te laten werken onder standaard contractuele waarborgen die verwerkers bieden.
        </p>

        <h2>12. Wijzigingen</h2>
        <p>
          We kunnen dit Privacybeleid inhoudelijk bijwerken; we plaatsen updates hier met een herziene datum “Laatst bijgewerkt”.
          Als je het Product na wijzigingen blijft gebruiken, betekent dat aanvaarding van het herziene beleid waar de wet dat toelaat.
        </p>

        <h2>13. Contact</h2>
        <p>
          Vragen over privacy of het uitoefenen van rechten:<br />
          E-mail <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
          Website <a href="https://skyface.com/">https://skyface.com/</a>
        </p>`,
  legalPrivacyUpdated: "<em>Laatst bijgewerkt: 24 december 2026</em>",
  legalTermsEyebrow: "Juridisch",
  legalTermsTitle: "Gebruiksvoorwaarden",
  legalTermsIntro_html:
    'Deze Gebruiksvoorwaarden (“Voorwaarden”) regelen je toegang tot <strong>My Password Vault</strong> (het “Product”), inclusief deze website, de webapplicatie, cloudsynchronisatie en aankopen, en je relatie met <strong>Skyface, LLC</strong> (“wij,” “ons,” “onze”). App stores of andere distributiekanalen kunnen waar van toepassing aanvullende voorwaarden opleggen.',
  legalTermsBody_html: `<h2>1. Overeenkomst &amp; privacy</h2>
          <p>
            Door een account aan te maken, in te loggen of het Product te gebruiken, ga je akkoord met deze Voorwaarden en ons
            <a href="./privacy.html">Privacybeleid</a>, dat beschrijft hoe we met informatie omgaan. Als je niet akkoord gaat, gebruik het Product dan niet.
          </p>
          <h2>2. Geen professioneel advies</h2>
          <p>
            Materiaal over het Product beschrijft beveiligingsconcepten in algemene termen. Het is <strong>geen juridisch, financieel of
            compliance-advies</strong>. <strong>Jij</strong> bent verantwoordelijk voor hoe je het Product gebruikt–inclusief het veilig houden van je
            hoofdwachtwoord, passkey en herstelmateriaal–en voor het beoordelen of het Product voldoet aan je persoonlijke of
            organisatorische behoeften en eventuele regelgevende verplichtingen die op jou van toepassing zijn. <strong>Wij</strong> (Skyface, LLC) selecteren,
            sluiten contracten met en blijven verantwoordelijk voor de infrastructuur van derden die we gebruiken om het Product te laten werken (inclusief
            authenticatie, cloudsynchronisatie, betalingen en hosting), onder voorbehoud van de beperkingen in deze Voorwaarden.
          </p>
          <h2>3. Geschiktheid &amp; accounts</h2>
          <p>
            Je moet minstens <strong>13 jaar oud</strong> zijn (of de minimumleeftijd die geldt waar je woont) om het Product te gebruiken.
            Je bent verantwoordelijk voor activiteit onder je account, het vertrouwelijk houden van je aanmeldgegevens en het onderhouden van een
            sterk hoofdwachtwoord. Meld het ons direct via
            <a href="mailto:contact@skyface.com">contact@skyface.com</a> als je ongeautoriseerde toegang vermoedt.
          </p>
          <h2>4. Pakketten, betalingen &amp; terugbetalingen</h2>
          <p>
            Het gratis pakket omvat een beperkt aantal wachtwoorditems. Een <strong>eenmalige</strong> betaalde upgrade ontgrendelt
            onbeperkte items op je account; de prijs staat in het Product (momenteel <strong>$19.99 USD</strong> tenzij we
            die op de prijspagina wijzigen). Betalingen op het web worden verwerkt door <strong>Stripe</strong>. Aankopen in de mobiele apps worden verwerkt door <strong>Apple</strong> (App Store) of <strong>Google</strong> (Google Play) onder hun eigen voorwaarden, en de prijs in de store geldt. We slaan geen volledige kaartnummers op.
            Aankopen zijn in het algemeen <strong>geen abonnement</strong> en definitief, behalve waar de wet dat vereist of waar we naar eigen inzicht een
            terugbetaling goedkeuren. Verzoeken om terugbetaling van aankopen op het web en via Google Play kun je sturen naar <a href="mailto:contact@skyface.com">contact@skyface.com</a>. Terugbetalingen voor de App Store worden afgehandeld door Apple en moet je aanvragen via <a href="https://reportaproblem.apple.com/">reportaproblem.apple.com</a>.
          </p>
          <h2>5. Toegestaan gebruik</h2>
          <p>
            Je gaat ermee akkoord het Product alleen te gebruiken voor wettig persoonlijk of intern zakelijk wachtwoordbeheer. Je mag het
            Product of de infrastructuur niet misbruiken–inclusief pogingen tot ongeautoriseerde toegang, hinder voor andere gebruikers, scrapen, reverse
            engineering van de dienst om beveiliging te omzeilen, of het Product gebruiken om toepasselijke wetgeving te schenden. We kunnen toegang opschorten of beëindigen
            waar dat redelijkerwijs nodig is om gebruikers of systemen te beschermen.
          </p>
          <h2>6. Jouw gegevens &amp; beveiligingsverantwoordelijkheden</h2>
          <p>
            Het Product is ontworpen als een <strong>local‑first versleutelde kluis</strong>. We kunnen je hoofdwachtwoord niet herstellen of
            je items zonder dat of je herstelcode ontsleutelen. Jij bent verantwoordelijk voor apparaatbeveiliging, back-ups die je maakt en exports die je
            buiten het Product bewaart. Zie het <a href="./privacy.html">Privacybeleid</a> voor details over versleuteling en cloudsynchronisatie.
          </p>
          <h2>7. Accountverwijdering</h2>
          <p>
            Je kunt je account permanent verwijderen via <strong>Instellingen → Account → Account verwijderen</strong>, waarmee je
            cloudback-up, licentierecord en aanmeldaccount worden verwijderd zoals beschreven in het Privacybeleid. Lokale gegevens op je apparaat worden
            in die flow gewist op het apparaat waarop je de verwijdering bevestigt.
          </p>
          <h2>8. Beschikbaarheid van de dienst &amp; wijzigingen</h2>
          <p>
            We kunnen delen van het Product of deze website op elk moment wijzigen, opschorten of stopzetten. We garanderen geen
            ononderbroken beschikbaarheid of foutloze werking. Functies, itemlimieten en prijzen kunnen wijzigen; we plaatsen wezenlijke
            prijswijzigingen waar praktisch op de prijspagina.
          </p>
          <h2>9. Intellectueel eigendom</h2>
          <p>
            Branding, tekst en visuele assets voor het Product en deze site zijn eigendom van Skyface, LLC of haar licentiegevers, tenzij
            anders vermeld. Je mag ze niet kopiëren of herdistribueren voor commerciële doeleinden zonder toestemming. De inhoud van je kluis
            blijft van jou.
          </p>
          <h2>10. Uitsluiting van garanties</h2>
          <p>
            De site en het Product worden geleverd <strong>“as is”</strong> voor zover de wet dat toelaat. We sluiten impliciete
            garanties van verkoopbaarheid, geschiktheid voor een bepaald doel en niet-inbreuk uit waar dat is toegestaan.
          </p>
          <h2>11. Beperking van aansprakelijkheid</h2>
          <p>
            Voor zover de wet het toelaat, is Skyface, LLC niet aansprakelijk voor indirecte, incidentele, bijzondere,
            gevolg- of punitieve schade, of voor verlies van winst, gegevens of goodwill dat voortkomt uit jouw gebruik van de site of
            het Product, inclusief verlies van toegang tot je kluis als je je hoofdwachtwoord of apparaatback-ups kwijtraakt.
          </p>
          <h2>12. Wijzigingen van deze Voorwaarden</h2>
          <p>
            We kunnen deze Voorwaarden van tijd tot tijd bijwerken. De datum “Laatst bijgewerkt” onderaan deze pagina verandert wanneer we
            dat doen. Voortgezet gebruik van het Product na wijzigingen geldt als aanvaarding van de herziene Voorwaarden waar de wet dat toelaat.
          </p>
          <h2>13. Contact</h2>
          <p>
            Vragen over deze Voorwaarden:<br />
            E-mail <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
            Website <a href="https://skyface.com/">https://skyface.com/</a>
          </p>`,
  legalTermsUpdated: "<em>Laatst bijgewerkt: 24 december 2026</em>",
};
