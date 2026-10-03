const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Manuel d'Architecture & Guide Technique API - AXIUMarket</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

    @page {
      size: A4;
      margin: 16mm 14mm 16mm 14mm;
      @bottom-right {
        content: counter(page);
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 9pt;
        color: #64748b;
      }
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 10pt;
      line-height: 1.6;
      color: #1e293b;
      background: #ffffff;
    }

    .page-break {
      page-break-before: always;
    }

    .avoid-break {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    /* Couverture */
    .cover-page {
      min-height: 92vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 2px solid #0f172a;
      border-radius: 16px;
      padding: 48px;
      background: radial-gradient(circle at top right, #f8fafc 0%, #f1f5f9 100%);
      box-shadow: inset 0 0 100px rgba(15, 23, 42, 0.03);
    }

    .cover-badge {
      display: inline-block;
      background: #0f172a;
      color: #38bdf8;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 8.5pt;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      margin-bottom: 24px;
    }

    .cover-title {
      font-size: 32pt;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.15;
      letter-spacing: -1px;
      margin-bottom: 16px;
    }

    .cover-subtitle {
      font-size: 14pt;
      font-weight: 500;
      color: #475569;
      line-height: 1.5;
      max-width: 90%;
    }

    .cover-meta {
      border-top: 1.5px solid #cbd5e1;
      padding-top: 24px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .meta-item {
      font-size: 8.5pt;
    }

    .meta-label {
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    }

    .meta-value {
      color: #0f172a;
      font-weight: 700;
      font-size: 9.5pt;
    }

    /* Typographie */
    h1, h2, h3, h4 {
      color: #0f172a;
      font-weight: 700;
      line-height: 1.25;
    }

    h1 {
      font-size: 20pt;
      margin-top: 24px;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 2px solid #e2e8f0;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    h2 {
      font-size: 14pt;
      margin-top: 18px;
      margin-bottom: 10px;
      color: #1e293b;
    }

    h3 {
      font-size: 11pt;
      margin-top: 14px;
      margin-bottom: 6px;
      color: #334155;
    }

    p {
      margin-bottom: 10px;
      text-align: justify;
    }

    ul, ol {
      margin-left: 20px;
      margin-bottom: 12px;
    }

    li {
      margin-bottom: 4px;
    }

    /* Badges & Pills */
    .badge {
      display: inline-block;
      padding: 2px 7px;
      font-size: 7.5pt;
      font-weight: 700;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .badge-get { background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
    .badge-post { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
    .badge-patch { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
    .badge-put { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
    .badge-delete { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }

    /* Callouts / Boîtes d'alerte */
    .callout {
      border-radius: 10px;
      padding: 14px 18px;
      margin: 14px 0;
      font-size: 9pt;
      line-height: 1.5;
    }

    .callout-critical {
      background: #fef2f2;
      border-left: 4px solid #ef4444;
      color: #991b1b;
    }

    .callout-critical strong {
      color: #7f1d1d;
      display: block;
      font-size: 9.5pt;
      margin-bottom: 4px;
    }

    .callout-warning {
      background: #fffbeb;
      border-left: 4px solid #f59e0b;
      color: #92400e;
    }

    .callout-warning strong {
      color: #78350f;
      display: block;
      font-size: 9.5pt;
      margin-bottom: 4px;
    }

    .callout-info {
      background: #f0f9ff;
      border-left: 4px solid #0284c7;
      color: #075985;
    }

    .callout-info strong {
      color: #0c4a6e;
      display: block;
      font-size: 9.5pt;
      margin-bottom: 4px;
    }

    .callout-success {
      background: #f0fdf4;
      border-left: 4px solid #16a34a;
      color: #166534;
    }

    .callout-success strong {
      color: #14532d;
      display: block;
      font-size: 9.5pt;
      margin-bottom: 4px;
    }

    /* Tableaux */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      font-size: 8.5pt;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }

    th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 7.5pt;
      letter-spacing: 0.5px;
    }

    tr:nth-child(even) {
      background: #f8fafc;
    }

    /* Blocs de code */
    code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8pt;
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
      color: #0f172a;
      border: 1px solid #e2e8f0;
    }

    pre {
      font-family: 'JetBrains Mono', monospace;
      font-size: 8pt;
      background: #0f172a;
      color: #e2e8f0;
      padding: 14px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 12px 0;
      line-height: 1.45;
      border: 1px solid #1e293b;
    }

    pre code {
      background: transparent;
      padding: 0;
      border: none;
      color: inherit;
    }

    .diagram {
      background: #f8fafc;
      border: 1.5px dashed #cbd5e1;
      border-radius: 10px;
      padding: 16px;
      margin: 16px 0;
      text-align: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 8pt;
      color: #334155;
      line-height: 1.7;
    }

    .toc {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 24px;
      margin: 20px 0;
    }

    .toc-item {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px dotted #cbd5e1;
      padding: 6px 0;
      font-size: 9.5pt;
      font-weight: 600;
      color: #1e293b;
    }

    .toc-subitem {
      padding-left: 20px;
      font-size: 8.5pt;
      font-weight: 400;
      color: #475569;
    }
  </style>
</head>
<body>

  <!-- COUVERTURE -->
  <div class="cover-page">
    <div>
      <div class="cover-badge">Manuel Technique Officiel & Guide de Référence</div>
      <h1 class="cover-title">AXIUMARKET</h1>
      <div style="font-size: 18pt; font-weight: 700; color: #0284c7; margin-bottom: 16px;">
        Manuel de Recours & Architecture Complète du Flux de Données API
      </div>
      <p class="cover-subtitle">
        Guide exhaustif à l'usage des développeurs frontend et backend : Cartographie du pipeline, spécifications d'authentification, analyse des limites bloquantes du backend FastAPI et protocoles d'intervention pour la conception.
      </p>
    </div>

    <div>
      <div class="callout callout-info" style="margin-bottom: 24px;">
        <strong>Document de Référence pour Développeurs & Architectes</strong>
        Ce manuel centralise toutes les connaissances structurelles du projet, les contournements implémentés côté frontend, les anomalies d'API répertoriées ainsi que la feuille de route des correctifs pour garantir la scalabilité et la résilience du système.
      </div>

      <div class="cover-meta">
        <div class="meta-item">
          <div class="meta-label">Version & Date</div>
          <div class="meta-value">v1.2.0 • Septembre 2026</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Environnement</div>
          <div class="meta-value">Next.js 16 (App Router) + FastAPI (Render)</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Auteur & Portée</div>
          <div class="meta-value">Équipe Ingénierie AXIUMarket</div>
        </div>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- TABLE DES MATIÈRES -->
  <h1>Sommaire Général</h1>
  <div class="toc">
    <div class="toc-item"><span>1. Architecture Globale du Flux de Données</span><span>Page 3</span></div>
    <div class="toc-subitem">1.1 Cartographie du pipeline en 6 couches</div>
    <div class="toc-subitem">1.2 Rôle vital du reverse proxy local (/api-proxy)</div>
    <div class="toc-subitem">1.3 Le client HTTP universel (apiClient & tokenStorage)</div>

    <div class="toc-item"><span>2. Spécification d'Authentification & Gestion des Tokens</span><span>Page 5</span></div>
    <div class="toc-subitem">2.1 Protocole OAuth2 Password Bearer (/user/login)</div>
    <div class="toc-subitem">2.2 Cycle de vie du Bearer Token dans le stockage local</div>
    <div class="toc-subitem">2.3 Fallback d'urgence JWT pour contrer le crash 500 sur /user/me</div>

    <div class="toc-item"><span>3. Référentiel des Services & Catalogue des Endpoints</span><span>Page 7</span></div>
    <div class="toc-subitem">3.1 Tag Produit (produitService)</div>
    <div class="toc-subitem">3.2 Tag Boutique (boutiqueService)</div>
    <div class="toc-subitem">3.3 Tag Marchand (marchandService)</div>
    <div class="toc-subitem">3.4 Tag User (userService) & Tag Admin (adminService)</div>

    <div class="toc-item"><span>4. Analyse Critique : Les 8 Vrais Problèmes & Limites de l'API</span><span>Page 10</span></div>
    <div class="toc-subitem">4.1 Absence de retour d'identifiant sur les requêtes POST /create ({})</div>
    <div class="toc-subitem">4.2 Absence totale de schémas de réponse dans OpenAPI (Swagger vide)</div>
    <div class="toc-subitem">4.3 Incohérences de nommage et structures instables (article vs name)</div>
    <div class="toc-subitem">4.4 Crashs serveur 500 sur valeurs NULL</div>
    <div class="toc-subitem">4.5 Goulot d'étranglement de la recherche (absence de filtres SQL)</div>
    <div class="toc-subitem">4.6 Pagination brute sans métadonnées</div>
    <div class="toc-subitem">4.7 Cascade obligatoire de requêtes (sur-sollicitation réseau)</div>
    <div class="toc-subitem">4.8 Mutations et CRUD incomplets</div>

    <div class="toc-item"><span>5. Guide Opérationnel : Comment Intervenir dans le Code</span><span>Page 14</span></div>
    <div class="toc-subitem">5.1 Modèle standard d'affichage (Consommation de données)</div>
    <div class="toc-subitem">5.2 Modèle standard de mutation & téléversement d'images</div>
    <div class="toc-subitem">5.3 Procédure d'ajout d'un nouvel endpoint</div>

    <div class="toc-item"><span>6. Cahier des Charges & Recommandations pour l'Équipe Backend</span><span>Page 16</span></div>
  </div>

  <div class="page-break"></div>

  <!-- SECTION 1 -->
  <h1>1. Architecture Globale du Flux de Données</h1>

  <h2>1.1 Cartographie du pipeline en 6 couches</h2>
  <p>
    L'application <strong>AXIUMarket</strong> est conçue selon une architecture frontend découplée ultra-moderne basée sur <strong>Next.js 16 (App Router)</strong>, <strong>React 19</strong> et <strong>TypeScript</strong>, communiquant avec une API backend <strong>FastAPI (Python)</strong> hébergée sur la plateforme Cloud Render.
  </p>

  <div class="diagram">
    [ Page / Composant Client (React 19) ]<br>
    ↓ (Appel de fonction typée)<br>
    [ Services Métiers Spécialisés (produitService, boutiqueService...) ]<br>
    ↓ (Formatage requête, injection Token Bearer)<br>
    [ Client HTTP Core : services/api.ts (apiClient) ]<br>
    ↓ (Appel HTTP Fetch navigateur vers /api-proxy/...)<br>
    [ Next.js Route Handler Proxy : app/api-proxy/[...path]/route.ts ]<br>
    ↓ (Relais HTTP sécurisé Server-to-Server sans restriction CORS)<br>
    [ Serveur Backend FastAPI (https://axium-market-api.onrender.com) ]<br>
    ↓<br>
    [ Base de données PostgreSQL / SQLite & Stockage Média ImageKit ]
  </div>

  <h2>1.2 Rôle vital du reverse proxy local (<code>/api-proxy</code>)</h2>
  <p>
    Dans une architecture web moderne, le navigateur bloque strictement toute requête AJAX/Fetch vers un domaine tiers différent de l'hôte d'origine lorsque les en-têtes CORS (<em>Cross-Origin Resource Sharing</em>) ne sont pas parfaitement paramétrés ou lorsque le serveur distant subit un redémarrage (comportement fréquent sur les instances gratuites ou conteneurs Render).
  </p>
  <p>
    Le projet résout définitivement ce problème grâce à un <strong>Proxy Inverse Natif</strong> implémenté dans <code>app/api-proxy/[...path]/route.ts</code> :
  </p>
  <ul>
    <li><strong>Routage transparent :</strong> Tout appel client dirigé vers <code>/api-proxy/produit/list</code> est capturé par le serveur Next.js.</li>
    <li><strong>Nettoyage des en-têtes :</strong> Les en-têtes d'hôte stricts (<code>host</code>, <code>connection</code>, <code>content-length</code>) sont filtrés pour éliminer les rejets HTTP.</li>
    <li><strong>Streaming binaire :</strong> Les corps de requêtes (JSON ou formulaires multipart d'images) sont transmis sous forme de tampons bruts (<code>arrayBuffer()</code>), garantissant une intégrité parfaite des uploads.</li>
    <li><strong>Injection des en-têtes CORS universels :</strong> La réponse renvoyée au navigateur injecte explicitement <code>Access-Control-Allow-Origin: *</code>.</li>
  </ul>

  <div class="callout callout-info avoid-break">
    <strong>Règle d'or de conception :</strong>
    Dans <code>services/api.ts</code>, l'URL de base est dynamiquement déterminée : si le code tourne dans le navigateur, il cible automatiquement <code>/api-proxy</code>. S'il est exécuté en Server-Side Rendering (SSR), il cible directement l'URL Render déclarée dans <code>process.env.NEXT_PUBLIC_API_URL</code>.
  </div>

  <h2>1.3 Le client HTTP universel (<code>apiClient</code>)</h2>
  <p>
    Le fichier <code>services/api.ts</code> encapsule l'intégralité des échanges réseau et expose l'objet <code>apiClient</code>. Aucune page ni aucun composant ne doit utiliser la fonction native <code>fetch()</code> directement.
  </p>
  <table>
    <thead>
      <tr>
        <th>Méthode</th>
        <th>En-tête Auth</th>
        <th>Format Body</th>
        <th>Cas d'usage principal</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>apiClient.get&lt;T&gt;(path)</code></td>
        <td>Non</td>
        <td>Aucun</td>
        <td>Consultation publique (listes, détails de produits/boutiques)</td>
      </tr>
      <tr>
        <td><code>apiClient.getAuth&lt;T&gt;(path)</code></td>
        <td>Oui (Bearer)</td>
        <td>Aucun</td>
        <td>Routes protégées et panneau d'administration</td>
      </tr>
      <tr>
        <td><code>apiClient.post&lt;T&gt;(path, body)</code></td>
        <td>Non</td>
        <td>JSON</td>
        <td>Création de compte utilisateur (<code>/user/register</code>)</td>
      </tr>
      <tr>
        <td><code>apiClient.postAuth&lt;T&gt;(path, body)</code></td>
        <td>Oui (Bearer)</td>
        <td>JSON</td>
        <td>Création de produits, boutiques, profil marchand</td>
      </tr>
      <tr>
        <td><code>apiClient.postForm&lt;T&gt;(path, data)</code></td>
        <td>Non</td>
        <td>URL-Encoded</td>
        <td>Connexion OAuth2 (<code>/user/login</code>)</td>
      </tr>
      <tr>
        <td><code>apiClient.putMultipartAuth&lt;T&gt;(path, data)</code></td>
        <td>Oui (Bearer)</td>
        <td>Multipart</td>
        <td>Upload photos produits, boutiques, profil</td>
      </tr>
      <tr>
        <td><code>apiClient.patchAuth&lt;T&gt;(path, body)</code></td>
        <td>Oui (Bearer)</td>
        <td>JSON</td>
        <td>Mises à jour partielles d'entités existantes</td>
      </tr>
      <tr>
        <td><code>apiClient.deleteAuth&lt;T&gt;(path)</code></td>
        <td>Oui (Bearer)</td>
        <td>Aucun</td>
        <td>Suppression de produits et masquage de boutiques</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- SECTION 2 -->
  <h1>2. Authentification & Cycle de Vie des Tokens</h1>

  <h2>2.1 Protocole OAuth2 Password Bearer</h2>
  <p>
    L'API AXIUMarket utilise le standard <strong>OAuth2 Password Bearer</strong>. Cependant, son implémentation présente une particularité stricte : la route <code>POST /user/login</code> refuse le format JSON standard et <strong>exige impérativement</strong> un encodage de type <code>application/x-www-form-urlencoded</code>.
  </p>
  <pre><code>// Implémentation dans services/user.service.ts
async login(credentials: Pick&lt;LoginRequest, "username" | "password"&gt;): Promise&lt;LoginResponse&gt; {
  const response = await apiClient.postForm&lt;LoginResponse&gt;("/user/login", {
    username: credentials.username,
    password: credentials.password,
  });

  if (response?.access_token) {
    tokenStorage.set(response.access_token);
  }
  return response;
}</code></pre>

  <h2>2.2 Stockage et transmission du jeton de sécurité</h2>
  <p>
    L'utilitaire <code>tokenStorage</code> assure la persistance côté client :
  </p>
  <ul>
    <li><strong>Emplacement :</strong> <code>localStorage.getItem("axium_access_token")</code>.</li>
    <li><strong>Injection automatique :</strong> Dès qu'une méthode <code>*Auth</code> de l'<code>apiClient</code> est sollicitée, le jeton est extrait et injecté dans l'en-tête HTTP :
      <br><code>Authorization: Bearer &lt;access_token&gt;</code>.
    </li>
    <li><strong>Révocation / Déconnexion :</strong> La méthode <code>userService.logout()</code> purge le jeton local et remet à zéro l'état global React.</li>
  </ul>

  <h2>2.3 Le mécanisme de résilience : Fallback JWT sur <code>/user/me</code></h2>
  <div class="callout callout-critical avoid-break">
    <strong>Anomalie Détectée en Production (Bug Backend FastAPI) :</strong>
    L'endpoint officiel <code>POST /user/me</code> est censé renvoyer le profil de l'utilisateur connecté. Cependant, si l'utilisateur n'a pas téléversé de photo de profil, la base de données contient <code>NULL</code> pour le champ <code>profile_pic</code>. En raison d'un typage Pydantic trop rigide côté Python, le backend plante alors avec une <strong>Erreur 500 (Internal Server Error)</strong> au lieu de renvoyer <code>null</code>.
  </div>

  <p>
    Pour éviter que ce crash backend n'empêche l'utilisateur d'accéder à son compte, le frontend a développé un <strong>décodeur de jeton JWT d'urgence</strong> dans <code>services/user.service.ts</code> :
  </p>

  <pre><code>function decodeToken(token: string): { id?: string; username?: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length &lt; 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64).split("").map((c) =&gt; "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
    );
    const payload = JSON.parse(jsonPayload);
    return { id: payload.id, username: payload.sub };
  } catch {
    return null;
  }
}</code></pre>

  <p>
    Si <code>POST /user/me</code> déclenche une exception réseau ou HTTP 500, la méthode <code>getProfile()</code> extrait automatiquement l'identifiant et le pseudonyme directement depuis le payload du token JWT local, garantissant une session utilisateur ininterrompue.
  </p>

  <div class="page-break"></div>

  <!-- SECTION 3 -->
  <h1>3. Référentiel des Services & Catalogue des Endpoints</h1>

  <h2>3.1 Tag Produit (<code>produitService</code>)</h2>
  <table>
    <thead>
      <tr>
        <th>Action</th>
        <th>Endpoint</th>
        <th>Auth</th>
        <th>Paramètres / Body</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Lister</td>
        <td><span class="badge badge-get">GET</span> <code>/produit/list</code></td>
        <td>Non</td>
        <td><code>page</code> (min: 1), <code>size</code> (min: 1, max: 20, def: 5)</td>
      </tr>
      <tr>
        <td>Détail</td>
        <td><span class="badge badge-get">GET</span> <code>/produit/view/{id}</code></td>
        <td>Non</td>
        <td><code>id</code> (Identifiant du produit)</td>
      </tr>
      <tr>
        <td>Créer</td>
        <td><span class="badge badge-post">POST</span> <code>/produit/create</code></td>
        <td>Oui</td>
        <td><code>shop_id</code>, <code>article</code>, <code>categorie</code>, <code>prix</code>, <code>description</code></td>
      </tr>
      <tr>
        <td>Modifier</td>
        <td><span class="badge badge-patch">PATCH</span> <code>/produit/{id}</code></td>
        <td>Oui</td>
        <td><code>article</code>, <code>categorie</code>, <code>prix</code>, <code>description</code> (tous optionnels)</td>
      </tr>
      <tr>
        <td>Supprimer</td>
        <td><span class="badge badge-delete">DELETE</span> <code>/produit/{id}</code></td>
        <td>Oui</td>
        <td><code>id</code> (Suppression de l'article)</td>
      </tr>
      <tr>
        <td>Upload Photo</td>
        <td><span class="badge badge-put">PUT</span> <code>/produit/upload/photo/{role}</code></td>
        <td>Oui</td>
        <td>Query: <code>id</code>, <code>indexs</code> • Body: <code>images</code> (Multipart FormData)</td>
      </tr>
    </tbody>
  </table>

  <h2>3.2 Tag Boutique (<code>boutiqueService</code>)</h2>
  <table>
    <thead>
      <tr>
        <th>Action</th>
        <th>Endpoint</th>
        <th>Auth</th>
        <th>Paramètres / Body</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Lister</td>
        <td><span class="badge badge-get">GET</span> <code>/boutique/list</code></td>
        <td>Non</td>
        <td><code>page</code>, <code>size</code> (paginé)</td>
      </tr>
      <tr>
        <td>Détail</td>
        <td><span class="badge badge-get">GET</span> <code>/boutique/view/{id}</code></td>
        <td>Non</td>
        <td><code>id</code> (Identifiant de la boutique)</td>
      </tr>
      <tr>
        <td>Créer</td>
        <td><span class="badge badge-post">POST</span> <code>/boutique/create</code></td>
        <td>Oui</td>
        <td><code>name</code>, <code>adresse</code>, <code>description</code>, <code>X</code>, <code>Y</code></td>
      </tr>
      <tr>
        <td>Modifier</td>
        <td><span class="badge badge-patch">PATCH</span> <code>/boutique/{id}</code></td>
        <td>Oui</td>
        <td><code>name</code>, <code>description</code>, <code>X</code>, <code>Y</code> (⚠️ adresse non modifiable)</td>
      </tr>
      <tr>
        <td>Masquer/Suppr</td>
        <td><span class="badge badge-delete">DELETE</span> <code>/boutique/{id}</code></td>
        <td>Oui</td>
        <td><code>id</code></td>
      </tr>
      <tr>
        <td>Restaurer</td>
        <td><span class="badge badge-post">POST</span> <code>/boutique/recover/{id}</code></td>
        <td>Oui</td>
        <td><code>id</code> (Réactive une boutique masquée)</td>
      </tr>
      <tr>
        <td>Upload Photo</td>
        <td><span class="badge badge-put">PUT</span> <code>/boutique/upload/photo/{role}</code></td>
        <td>Oui</td>
        <td>Query: <code>id</code>, <code>indexs</code> • Body: <code>images</code> (Multipart FormData)</td>
      </tr>
    </tbody>
  </table>

  <h2>3.3 Tag Marchand (<code>marchandService</code>)</h2>
  <table>
    <thead>
      <tr>
        <th>Action</th>
        <th>Endpoint</th>
        <th>Auth</th>
        <th>Paramètres / Body</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Lister</td>
        <td><span class="badge badge-get">GET</span> <code>/marchand/list</code></td>
        <td>Non</td>
        <td><code>page</code>, <code>size</code></td>
      </tr>
      <tr>
        <td>Détail</td>
        <td><span class="badge badge-get">GET</span> <code>/marchand/view/{id}</code></td>
        <td>Non</td>
        <td><code>id</code> (Identifiant marchand)</td>
      </tr>
      <tr>
        <td>Enregistrer</td>
        <td><span class="badge badge-post">POST</span> <code>/marchand/register</code></td>
        <td>Oui</td>
        <td><code>contact</code> (obligatoire), <code>bio</code> (optionnel)</td>
      </tr>
      <tr>
        <td>Modifier</td>
        <td><span class="badge badge-patch">PATCH</span> <code>/marchand/modify</code></td>
        <td>Oui</td>
        <td><code>contact</code>, <code>bio</code> (modifie le marchand de l'utilisateur connecté)</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>

  <!-- SECTION 4 -->
  <h1>4. Analyse Critique : Les 8 Vrais Problèmes & Limites Bloquantes de l'API</h1>

  <div class="callout callout-critical">
    <strong>Avertissement Architectural Majeur :</strong>
    Cette section recense les faiblesses techniques fondamentales de l'API backend actuelle. Tout développeur intervenant sur le projet doit impérativement composer avec ces limitations sous peine d'introduire des régressions ou des comportements erratiques dans l'interface utilisateur.
  </div>

  <h2>4.1 Absence de retour d'identifiant lors des créations (<code>POST /create -> {}</code>)</h2>
  <p>
    <strong>Le problème :</strong> Lorsqu'on exécute <code>POST /produit/create</code> ou <code>POST /boutique/create</code>, le serveur FastAPI valide l'enregistrement mais retourne un corps vide (<code>{}</code>) ou un simple message textuel de succès. Il <strong>n'inclut pas</strong> l'identifiant unique généré (<code>id</code>) dans la réponse.
  </p>
  <p>
    <strong>Impact dévastateur sur l'expérience utilisateur :</strong>
  </p>
  <ul>
    <li>L'upload de photos de produit ou de boutique exige de renseigner l'identifiant en paramètre (<code>PUT /produit/upload/photo?id=UUID</code>). Ne disposant pas de l'ID à la création, le frontend est incapable de lier les photos choisies dans le même formulaire !</li>
    <li>Sur la page de création de boutique (<code>app/dashboard/boutique/creer/page.tsx</code>), le code est contraint à une acrobatie bancale : il recharge le profil utilisateur, recharge le profil marchand et suppose que la dernière boutique apparue dans la liste est celle qui vient d'être créée.</li>
    <li>Sur la page de création de produit (<code>app/dashboard/produit/creer/page.tsx</code>), les photos sélectionnées par le commerçant sont purement et simplement abandonnées lors de la soumission.</li>
  </ul>

  <h2>4.2 Absence totale de schémas de réponse dans OpenAPI (Swagger "aveugle")</h2>
  <p>
    <strong>Le problème :</strong> Dans la documentation Swagger officielle (<code>openapi.json</code>), l'intégralité des endpoints sous code 200 indique <code>schema: {}</code>. L'équipe backend n'a configuré aucun <code>response_model</code> dans les décorateurs de routes FastAPI.
  </p>
  <p>
    <strong>Impact technique :</strong> L'équipe frontend ne peut s'appuyer sur aucun contrat d'interface formel. Tout le typage de <code>types/api.types.ts</code> a dû être reconstitué par rétro-ingénierie empirique en observant les payloads JSON réels renvoyés sur le réseau.
  </p>

  <h2>4.3 Incohérences de nommage et structures instables</h2>
  <table>
    <thead>
      <tr>
        <th>Entité</th>
        <th>Propriété en Entrée (POST)</th>
        <th>Propriété en Sortie (GET)</th>
        <th>Anomalie observée</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Produit</td>
        <td><code>article: string</code></td>
        <td><code>name: string</code></td>
        <td>Le nom de l'article change de clé entre l'envoi et la lecture.</td>
      </tr>
      <tr>
        <td>Boutiques du Marchand</td>
        <td>—</td>
        <td><code>[id, name]</code> ou <code>{ id, name }</code></td>
        <td>Structure polymorphe non déterministe (parfois un tuple, parfois un objet).</td>
      </tr>
      <tr>
        <td>Coordonnées Boutique</td>
        <td><code>X: number, Y: number</code></td>
        <td><code>coords: { Lat, Long }</code></td>
        <td>La création demande X et Y sans documenter les axes ; le retour renvoie un objet Lat/Long.</td>
      </tr>
      <tr>
        <td>Images Produit</td>
        <td><code>images: File[]</code></td>
        <td><code>thumbnail: [{ key, role... }]</code></td>
        <td>Le format de sortie est un tableau d'objets ImageKit propriétaire au lieu d'URLs simples.</td>
      </tr>
    </tbody>
  </table>

  <h2>4.4 Crashs serveur 500 sur valeurs NULL</h2>
  <p>
    <strong>Le problème :</strong> Si une colonne en base de données est nulle (exemple : <code>profile_pic</code> d'un nouvel utilisateur n'ayant pas encore d'avatar), la route <code>POST /user/me</code> plante avec une <strong>erreur 500</strong> au lieu d'émettre un objet JSON valide avec <code>profile_pic: null</code>.
  </p>
  <p>
    <strong>Impact :</strong> Sans le mécanisme de contournement (décodeur JWT manuel) mis au point dans <code>userService.getProfile()</code>, aucun nouvel utilisateur ne pourrait naviguer connecté sur la plateforme.
  </p>

  <div class="page-break"></div>

  <h2>4.5 Goulot d'étranglement de la recherche (Aucun filtrage serveur)</h2>
  <p>
    <strong>Le problème :</strong> L'endpoint <code>GET /produit/list</code> n'accepte <strong>aucun paramètre de filtrage</strong>. Les paramètres suivants sont purement et simplement ignorés par le backend :
  </p>
  <ul>
    <li>Pas de recherche textuelle par mot-clé (<code>?q=</code> ou <code>?search=</code>).</li>
    <li>Pas de filtrage par catégorie (<code>?categorie=</code>).</li>
    <li>Pas de filtrage par boutique parente (<code>?shop_id=</code>).</li>
    <li>Pas de filtre de fourchette de prix (<code>?min_price=</code>, <code>?max_price=</code>).</li>
    <li>Pas de géolocalisation pour les boutiques (recherche par ville ou rayon kilométrique).</li>
  </ul>
  <div class="callout callout-warning avoid-break">
    <strong>Conséquence Dramatique pour la Recherche :</strong>
    La page de recherche (<code>app/recherche/page.tsx</code>) est obligée d'appeler <code>list({ page: 1, size: 20 })</code> et d'exécuter un filtre JavaScript local sur ce micro-échantillon. <strong>Dès que le catalogue dépassera 20 produits, tous les articles situés au-delà de la première page deviendront totalement invisibles pour les acheteurs !</strong>
  </div>

  <h2>4.6 Pagination brute sans métadonnées</h2>
  <p>
    Les endpoints de collection (produits, boutiques, marchands) retournent directement un tableau brut d'objets (<code>Produit[]</code>).
  </p>
  <ul>
    <li>Il n'y a pas d'objet conteneur de pagination (<code>{ items: [...], total: 140, total_pages: 7 }</code>).</li>
    <li>Le frontend est incapable de calculer le nombre total de pages, d'afficher une barre de pagination chiffrée, ou d'anticiper la fin de liste sans attendre une page vide.</li>
    <li>Le paramètre <code>size</code> est arbitrairement plafonné à <strong>20 éléments maximum</strong>.</li>
  </ul>

  <h2>4.7 Cascade obligatoire de requêtes (Sur-sollicitation réseau)</h2>
  <p>
    Pour afficher la fiche complète d'un produit (<code>app/produits/[id]/page.tsx</code>) avec le bouton d'action directe WhatsApp vers le vendeur, le frontend est contraint d'exécuter <strong>trois requêtes HTTP séquentielles</strong> :
  </p>
  <div class="diagram">
    1. GET /produit/view/{id}  ───► Récupère le produit et son "shop_id"<br>
    2. GET /boutique/view/{shop_id} ───► Récupère la boutique et son "merch_id"<br>
    3. GET /marchand/view/{merch_id} ───► Récupère enfin le numéro WhatsApp ("contact")
  </div>
  <p>
    Ce modèle en cascade multiplie la latence par 3, augmente la consommation de données mobile des acheteurs et crée des états de chargement fragmentés si l'un des maillons de la chaîne échoue.
  </p>

  <h2>4.8 Mutations et CRUD incomplets</h2>
  <ul>
    <li><strong>Adresse de boutique figée :</strong> Le schéma <code>QueryShopUpdate</code> de FastAPI ne contient pas le champ <code>adresse</code>. Si une boutique physique déménage, il est impossible de mettre à jour son adresse textuelle via <code>PATCH /boutique/{id}</code>.</li>
    <li><strong>Produit non transférable :</strong> Le champ <code>shop_id</code> est absent du <code>PATCH /produit/{id}</code>. Impossible de réaffecter un article d'une boutique à une autre.</li>
    <li><strong>Absence de typage fort des catégories :</strong> Le champ <code>categorie</code> est une chaîne textuelle arbitraire. L'absence d'énumération engendre une pollution du catalogue ("Chaussure", "chaussures", "CHAUSSURES").</li>
    <li><strong>Monnaie non explicite :</strong> Le prix est un entier brut sans devise associée. Le frontend doit présumer par convention qu'il s'agit de "FCFA".</li>
  </ul>

  <div class="page-break"></div>

  <!-- SECTION 5 -->
  <h1>5. Guide Opérationnel : Comment Intervenir dans le Code</h1>

  <h2>5.1 Modèle standard d'affichage (Consommation de données)</h2>
  <p>
    Pour concevoir un nouveau composant ou une nouvelle page consultant l'API, respectez scrupuleusement la gestion des <strong>4 états fondamentaux de l'interface</strong> (<em>Loading, Error, Empty, Success</em>) :
  </p>
  <pre><code>"use client";

import { useEffect, useState } from "react";
import { produitService } from "@/services/produit.service";
import type { Produit } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { LoadingSpinner, ErrorState, EmptyState } from "@/components/ui";

export function MonComposantCatalogue() {
  const [produits, setProduits] = useState&lt;Produit[]&gt;([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState&lt;string | null&gt;(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await produitService.list({ page: 1, size: 10 });
      setProduits(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || "Erreur lors du chargement des articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  if (loading) return &lt;LoadingSpinner label="Chargement du catalogue..." /&gt;;
  if (error) return &lt;ErrorState message={error} onRetry={loadData} /&gt;;
  if (produits.length === 0) return &lt;EmptyState title="Aucun produit disponible" /&gt;;

  return (
    &lt;div className="grid grid-cols-2 md:grid-cols-4 gap-4"&gt;
      {produits.map((p) => &lt;ProductCard key={p.id} produit={p} /&gt;)}
    &lt;/div&gt;
  );
}</code></pre>

  <h2>5.2 Modèle standard de mutation & téléversement</h2>
  <p>
    Pour créer ou modifier une entité, passez toujours par le service dédié et capturez les erreurs de validation FastAPI (code HTTP 422) via <code>ApiRequestError</code> :
  </p>
  <pre><code>import { boutiqueService } from "@/services/boutique.service";
import { ApiRequestError } from "@/services/api";

async function handleCreateShop(formData: any) {
  try {
    await boutiqueService.create({
      name: formData.name,
      adresse: formData.adresse,
      description: formData.description,
      X: Number(formData.longitude),
      Y: Number(formData.latitude),
    });
    // Notification de succès & redirection
  } catch (err) {
    if (err instanceof ApiRequestError &amp;&amp; err.isValidationError()) {
      console.error("Erreur de validation des champs :", err.body);
    } else {
      console.error("Erreur serveur :", err);
    }
  }
}</code></pre>

  <h2>5.3 Procédure d'ajout d'un nouvel endpoint</h2>
  <ol>
    <li><strong>Déclarer les types :</strong> Ajouter les interfaces de requête et de réponse dans <code>types/api.types.ts</code>.</li>
    <li><strong>Créer la méthode dans le service adéquat :</strong> Dans <code>services/*.service.ts</code>, utiliser la méthode appropriée (<code>apiClient.getAuth</code>, <code>postAuth</code>, etc.).</li>
    <li><strong>Tester via le proxy :</strong> Aucune configuration réseau supplémentaire n'est requise ; les routes sont automatiquement relayées par <code>/api-proxy</code>.</li>
  </ol>

  <div class="page-break"></div>

  <!-- SECTION 6 -->
  <h1>6. Cahier des Charges & Recommandations pour l'Équipe Backend</h1>

  <p>
    Pour hisser la plateforme <strong>AXIUMarket</strong> au niveau des standards industriels, voici la liste des chantiers prioritaires à soumettre à l'équipe backend FastAPI :
  </p>

  <table>
    <thead>
      <tr>
        <th>Priorité</th>
        <th>Domaine</th>
        <th>Modification Technique Requise (FastAPI / Pydantic)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>P0 (Critique)</strong></td>
        <td>Création Produit & Boutique</td>
        <td>
          Modifier les routes <code>POST /produit/create</code> et <code>POST /boutique/create</code> pour qu'elles retournent l'objet nouvellement créé incluant son <code>id</code> généré (ex: <code>return db_product</code> avec <code>response_model=ProduitOut</code>).
        </td>
      </tr>
      <tr>
        <td><strong>P0 (Critique)</strong></td>
        <td>Documentation OpenAPI</td>
        <td>
          Ajouter systématiquement <code>response_model=...</code> sur tous les décorateurs de routes dans FastAPI afin de générer un <code>openapi.json</code> complet et typé.
        </td>
      </tr>
      <tr>
        <td><strong>P0 (Critique)</strong></td>
        <td>Bug <code>/user/me</code></td>
        <td>
          Dans le schéma Pydantic de réponse utilisateur, autoriser explicitement les valeurs nulles pour l'avatar :<br>
          <code>profile_pic: Optional[str] = None</code>.
        </td>
      </tr>
      <tr>
        <td><strong>P1 (Haute)</strong></td>
        <td>Moteur de Recherche SQL</td>
        <td>
          Ajouter des paramètres de requête à <code>GET /produit/list</code> :<br>
          • <code>q: Optional[str] = Query(None)</code> (recherche ILIKE sur nom et description)<br>
          • <code>category: Optional[str] = Query(None)</code><br>
          • <code>shop_id: Optional[str] = Query(None)</code><br>
          • <code>min_price / max_price: Optional[int] = Query(None)</code>.
        </td>
      </tr>
      <tr>
        <td><strong>P1 (Haute)</strong></td>
        <td>Enrichissement des réponses</td>
        <td>
          Embarquer les données indispensables de la boutique et du marchand directement dans <code>GET /produit/view/{id}</code> (nom de la boutique, numéro WhatsApp) pour supprimer la cascade de 3 requêtes HTTP.
        </td>
      </tr>
      <tr>
        <td><strong>P2 (Moyenne)</strong></td>
        <td>Normalisation des Noms</td>
        <td>
          Harmoniser le champ <code>article</code> en <code>name</code> dans le body de <code>POST /produit/create</code>.
        </td>
      </tr>
      <tr>
        <td><strong>P2 (Moyenne)</strong></td>
        <td>Métadonnées Pagination</td>
        <td>
          Encapsuler les listes dans un objet paginé standard :<br>
          <code>{ items: [...], total: int, page: int, size: int, total_pages: int }</code>.
        </td>
      </tr>
      <tr>
        <td><strong>P2 (Moyenne)</strong></td>
        <td>Complétude du CRUD</td>
        <td>
          Ajouter le champ <code>adresse: Optional[str]</code> dans le schéma <code>QueryShopUpdate</code> de modification de boutique.
        </td>
      </tr>
    </tbody>
  </table>

  <div class="callout callout-success avoid-break" style="margin-top: 30px;">
    <strong>Conclusion pour la Conception :</strong>
    En appliquant rigoureusement les couches d'isolation du frontend (services, proxy et hooks de résilience) décrites dans ce manuel, vous disposez d'une base stable, tolérante aux pannes de l'API actuelle et prête à évoluer immédiatement dès que les correctifs backend seront déployés.
  </div>

</body>
</html>`;

const docsDir = path.join(__dirname);
const htmlPath = path.join(docsDir, "MANUEL_ARCHITECTURE_ET_API_AXIUMARKET.html");
const pdfPath = path.join(docsDir, "MANUEL_ARCHITECTURE_ET_API_AXIUMARKET.pdf");
const mdPath = path.join(docsDir, "MANUEL_ARCHITECTURE_ET_API_AXIUMARKET.md");

fs.writeFileSync(htmlPath, htmlContent, "utf-8");
console.log("Fichier HTML généré avec succès :", htmlPath);

// Générer le PDF avec Chrome Headless
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (fs.existsSync(chromePath)) {
  console.log("Génération du PDF via Google Chrome...");
  const cmd = \`powershell -Command "Start-Process -FilePath '${chromePath}' -ArgumentList '--headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf=\\\\"${pdfPath}\\\\" \\\\"${htmlPath}\\\\"' -Wait"\`;
  execSync(cmd, { stdio: "inherit" });
  if (fs.existsSync(pdfPath)) {
    const stats = fs.statSync(pdfPath);
    console.log(\`PDF créé avec succès : \${pdfPath} (\${stats.size} octets)\`);
  } else {
    console.error("Erreur lors de la création du PDF.");
  }
} else {
  console.warn("Chrome non trouvé au chemin spécifié, création du PDF ignorée.");
}
