(function () {
  "use strict";

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function byteSize(value) {
    var text = String(value || "");
    if (window.TextEncoder) {
      return new TextEncoder().encode(text).length;
    }
    return unescape(encodeURIComponent(text)).length;
  }

  function formatBytes(value) {
    var bytes = byteSize(value);
    if (bytes < 1024) {
      return bytes + " bytes";
    }
    return (bytes / 1024).toFixed(1) + " KB";
  }

  function lineCount(value) {
    var text = String(value || "");
    if (!text) {
      return 0;
    }
    return text.split(/\r\n|\r|\n/).length;
  }

  function setStatus(element, type, message) {
    if (!element) {
      return;
    }
    element.classList.remove("status-ok", "status-error");
    if (type === "ok") {
      element.classList.add("status-ok");
    }
    if (type === "error") {
      element.classList.add("status-error");
    }
    element.textContent = message;
  }

  function renderMetrics(element, items) {
    if (!element) {
      return;
    }
    element.innerHTML = items
      .map(function (item) {
        return (
          '<div class="metric"><b>' +
          escapeHtml(item.value) +
          "</b><span>" +
          escapeHtml(item.label) +
          "</span></div>"
        );
      })
      .join("");
  }

  function downloadText(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function copyText(content) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(content);
    }

    var textarea = document.createElement("textarea");
    textarea.value = content;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    return Promise.resolve();
  }

  function debounce(fn, delay) {
    var timer = null;
    return function () {
      var args = arguments;
      var context = this;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        fn.apply(context, args);
      }, delay);
    };
  }

  var sidebarGroups = [
    {
      title: "Workspace",
      mode: "data",
      description: "Format, lint and clean the payload or code sample you are actively debugging.",
      links: [
        { label: "All-in-One Workspace", href: "workspace.html", icon: "{+}", description: "Keep JSON inspection, transforms and instant developer utilities in one local-first workstation.", keywords: "developer workspace json formatter tree regex epoch url sha256" },
        { label: "JSON Formatter", href: "index.html", icon: "{ }", description: "Format, minify, validate and inspect JSON tree output.", keywords: "json formatter json validator json beautifier json lint" },
        { label: "XML Formatter", href: "xml-formatter.html", icon: "</>", description: "Beautify XML and catch malformed structure before integration tests.", keywords: "xml formatter xml beautifier xml validator" },
        { label: "XML Linter", href: "xml-linter.html", icon: "XML", description: "Lint XML structure, parser errors and common document mistakes.", keywords: "xml lint xml linter xmllint xml validator" },
        { label: "YAML Formatter", href: "yaml-formatter.html", icon: "Y", description: "Clean indentation for CI, Docker, Kubernetes and config files.", keywords: "yaml formatter yaml lint yaml linter yaml indent" },
        { label: "YAML Indentation", href: "yaml-indentation.html", icon: "YML", description: "Review YAML spacing rules and indentation pitfalls.", keywords: "yaml indentation yaml indent yaml lint yaml linter" },
        { label: "SQL Formatter", href: "sql-formatter.html", icon: "SQL", description: "Make long queries readable before review or debugging.", keywords: "sql formatter sql beautifier sql format" },
        { label: "SQL Cleanup", href: "sql-cleanup.html", icon: "SQL", description: "Clean noisy SQL before sharing, comparing or reviewing it.", keywords: "sql cleanup clean sql sql clean query cleanup" },
        { label: "Python Formatter", href: "python-formatter.html", icon: "PY", description: "Normalize indentation and whitespace in Python snippets.", keywords: "python formatter python format python beautifier" },
        { label: "Python Indent Fixer", href: "python-indentation-fixer.html", icon: "TAB", description: "Fix mixed tabs and spaces before Python raises indentation errors.", keywords: "python indentation fixer python indent fixer python indentation" },
        { label: "XML Schema XSD", href: "xml-schema-xsd-guide.html", icon: "XSD", description: "Validate XML structure, elements, attributes, namespaces and integration contracts.", keywords: "xml schema xsd validation xml linter validate xml schema" },
        { label: "XML to JSON Guide", href: "xml-to-json-conversion-guide.html", icon: "X2J", description: "Handle attributes, arrays, namespaces, text nodes and safe API migration notes.", keywords: "xml to json conversion guide convert xml json attributes arrays namespaces" },
        { label: "YAML Lint Checklist", href: "yaml-lint-checklist.html", icon: "YML", description: "Review indentation, tabs, anchors, quoted strings, booleans and CI configuration.", keywords: "yaml lint checklist yaml indentation yaml parser github actions docker compose" },
        { label: "YAML Docker Compose", href: "yaml-docker-compose-guide.html", icon: "YML", description: "Review Docker Compose YAML indentation, environment variables, ports, volumes and service blocks.", keywords: "yaml docker compose guide indentation environment ports volumes" },
        { label: "XML Namespace Debugging", href: "xml-namespace-debugging-guide.html", icon: "NS", description: "Debug XML namespace prefixes, default namespaces and XPath surprises in integration payloads.", keywords: "xml namespace debugging default namespace prefix xpath integration" },
        { label: "CSV Cleanup", href: "csv-cleanup-guide.html", icon: "CSV", description: "Clean CSV headers, delimiters, quotes, blank rows and encoding issues before conversion to JSON.", keywords: "csv cleanup guide headers delimiter quotes encoding convert json" },
        { label: "JSON Array Filtering", href: "json-array-filtering-guide.html", icon: "ARR", description: "Inspect JSON arrays, missing fields, duplicates and filter assumptions before transforming data.", keywords: "json array filtering duplicate fields api response" },
        { label: "JSON Merge Patch", href: "json-merge-patch-guide.html", icon: "PATCH", description: "Understand partial JSON updates, null semantics and safer API PATCH request review.", keywords: "json merge patch api patch partial update null semantics" },
        { label: "JSON Path Query", href: "json-path-query-guide.html", icon: "PATH", description: "Use JSON path thinking to inspect nested payloads, arrays and optional fields before transforming data.", keywords: "json path query nested arrays" },
        { label: "JSON null vs undefined", href: "json-null-vs-undefined-guide.html", icon: "NULL", description: "Separate JSON null, missing fields and JavaScript undefined before debugging PATCH and schema behavior.", keywords: "json null vs undefined missing fields" },
        { label: "XML XPath Debugging", href: "xml-xpath-debugging-guide.html", icon: "XP", description: "Debug XPath selectors, namespaces, attributes and text nodes in XML integrations.", keywords: "xml xpath debugging namespace attribute" },
        { label: "YAML Anchors and Aliases", href: "yaml-anchors-aliases-guide.html", icon: "Y&A", description: "Use YAML anchors, aliases and merge keys carefully in CI, Docker and infrastructure configuration.", keywords: "yaml anchors aliases merge keys" },
        { label: "CSV UTF-8 Encoding", href: "csv-utf8-encoding-guide.html", icon: "UTF8", description: "Debug CSV encoding, delimiters, byte order marks and broken characters before imports.", keywords: "csv utf8 encoding bom delimiter" }
      ]
    },
    {
      title: "Regex Lab",
      mode: "regex",
      description: "Test patterns, capture groups and validation expressions with focused examples.",
      links: [
        { label: "Regex Matcher", href: "regex-tester.html", icon: ".*", description: "Run JavaScript regex patterns against sample text.", keywords: "regex matcher regex parser regex validator regular expression matcher validate regular expression" },
        { label: "Regex Guide", href: "regex-matcher.html", icon: "RX", description: "Learn matcher behavior, flags and parser tradeoffs.", keywords: "regex guide regex tutorial regex parser regular expression guide" },
        { label: "Regex Examples", href: "regex-examples.html", icon: "EX", description: "Review practical validation and extraction patterns.", keywords: "regex examples pattern checker regex pattern checker" },
        { label: "Email Regex", href: "regex-email-validator.html", icon: "@", description: "Compare realistic email validation cases.", keywords: "email regex email regex javascript email validation regex regex for email validation" },
        { label: "URL Regex", href: "regex-url-validator.html", icon: "URL", description: "Check link-shaped strings before parser-level validation.", keywords: "url regex url validator regex link regex" },
        { label: "UUID Regex", href: "regex-uuid-validator.html", icon: "ID", description: "Validate UUID v4 version and variant characters.", keywords: "uuid regex uuid validator uuid v4 regex" },
        { label: "Date Regex", href: "regex-date-validator.html", icon: "DATE", description: "Understand date pattern limits before calendar parsing.", keywords: "date regex date validator regex date pattern" },
        { label: "Log Parser", href: "regex-log-parser.html", icon: "LOG", description: "Extract timestamps, levels and messages from logs.", keywords: "regex log parser log parser regex log pattern" },
        { label: "Email Regex JavaScript", href: "email-regex-javascript-guide.html", icon: "@JS", description: "Review realistic JavaScript email validation rules, examples and edge cases.", keywords: "email regex javascript email validation regex regex for email validation js" },
        { label: "JavaScript Regex Cheatsheet", href: "javascript-regex-cheatsheet.html", icon: "JSRX", description: "Use flags, anchors, groups, classes, quantifiers, replacement and validation patterns.", keywords: "javascript regex cheatsheet js regex flags groups anchors replace match" },
        { label: "Lookahead Lookbehind", href: "regex-lookahead-lookbehind-guide.html", icon: "?=", description: "Use positive and negative assertions when nearby text should not be consumed.", keywords: "regex lookahead lookbehind positive negative assertion javascript regex" },
        { label: "Regex Replace", href: "regex-replace-guide.html", icon: "REP", description: "Clean strings with capture groups, whitespace normalization and safe replacements.", keywords: "regex replace javascript string replace capture groups cleanup" },
        { label: "Regex Performance", href: "regex-performance-guide.html", icon: "PERF", description: "Debug slow patterns, backtracking risk, large logs, input limits and parser choices.", keywords: "regex performance catastrophic backtracking slow regex javascript regex debug" },
        { label: "JavaScript Regex match vs test", href: "javascript-regex-match-vs-test.html", icon: "JS", description: "Choose the right JavaScript regex method before trusting a result.", keywords: "javascript regex match vs test regexp test string match matchall exec regex guide" },
        { label: "HEX Color Regex Validator", href: "regex-hex-color-validator.html", icon: "HEX", description: "Check color strings before converting them into RGB or HSL.", keywords: "hex color regex validator css color regex hex rgb hsl" },
        { label: "Slug Regex Validator", href: "regex-slug-validator.html", icon: "SLUG", description: "Keep public URLs clean, readable and predictable.", keywords: "slug regex url slug validator javascript seo friendly urls" },
        { label: "IP Address Regex Validator", href: "regex-ip-address-validator.html", icon: "IP", description: "Check IPv4 string shape before using network tools or address parsers.", keywords: "ip address regex ipv4 regex validator network debugging regular expression" },
        { label: "Password Regex Validation", href: "regex-password-validation-guide.html", icon: "PASS", description: "Design password checks that help users without creating fragile security theater.", keywords: "password regex validation javascript password policy regular expression security checklist" },
        { label: "Phone Number Regex Validation", href: "regex-phone-number-guide.html", icon: "TEL", description: "Validate phone-shaped input without pretending regex can prove a reachable number.", keywords: "phone regex phone number regex validation javascript international phone form validation" },
        { label: "Regex Capture Groups", href: "regex-capture-groups-guide.html", icon: "CAP", description: "Use numbered groups, named groups and non-capturing groups without making extraction code fragile.", keywords: "regex capture groups named groups non capturing javascript" },
        { label: "Regex Whitespace Normalization", href: "regex-whitespace-normalization.html", icon: "WS", description: "Normalize spaces, tabs, blank lines and pasted text safely before validation or import.", keywords: "regex whitespace normalization spaces tabs blank lines trim" },
        { label: "Regex Remove Duplicate Lines", href: "regex-remove-duplicate-lines.html", icon: "DUP", description: "Clean repeated lines in logs, lists and copied text with regex-aware review notes.", keywords: "regex remove duplicate lines duplicated text log cleanup" },
        { label: "Regex Extract Numbers", href: "regex-extract-numbers-guide.html", icon: "123", description: "Extract integers, decimals, negative values and IDs from text while keeping parsing limits clear.", keywords: "regex extract numbers integers decimals negative javascript" },
        { label: "Email Regex Python", href: "email-regex-python-guide.html", icon: "PY@", description: "Validate email-shaped strings in Python while keeping deliverability and account rules outside regex.", keywords: "email regex python re fullmatch validation" },
        { label: "Email Regex PHP", href: "email-regex-php-guide.html", icon: "PHP@", description: "Use PHP email validation, regex checks and filter_var without turning format checks into business truth.", keywords: "email regex php filter_var validation" },
        { label: "Regex Word Boundary", href: "regex-word-boundary-guide.html", icon: "\b", description: "Use word boundaries for tokens, IDs and search terms without surprising Unicode or punctuation behavior.", keywords: "regex word boundary javascript tokens" },
        { label: "Regex Multiline Anchors", href: "regex-multiline-anchors-guide.html", icon: "^$", description: "Understand anchors, multiline flags and line-by-line matching before parsing copied logs.", keywords: "regex multiline anchors flag javascript" },
        { label: "Regex URL Extraction", href: "regex-url-extraction-guide.html", icon: "URL", description: "Extract URLs from logs, Markdown and pasted text while knowing when a real URL parser is safer.", keywords: "regex url extraction link parser" }
      ]
    },
    {
      title: "Inspect & Convert",
      mode: "data",
      description: "Compare, decode, encode and generate values without leaving the browser.",
      links: [
        { label: "JSON Diff", href: "json-diff.html", icon: "DIFF", description: "Compare two JSON payloads field by field." },
        { label: "JSON Schema", href: "json-schema-generator.html", icon: "SCH", description: "Infer a starting schema from sample JSON." },
        { label: "CSV to JSON", href: "csv-to-json.html", icon: "CSV", description: "Convert tabular text into JSON arrays." },
        { label: "Base64", href: "base64-encoder-decoder.html", icon: "64", description: "Encode and decode UTF-8 Base64 strings." },
        { label: "URL Encode", href: "url-encoder-decoder.html", icon: "URL", description: "Escape query values and decode percent-encoded text." },
        { label: "Hash Generator", href: "hash-generator.html", icon: "#", description: "Create SHA digests for browser-side text samples." },
        { label: "UUID Generator", href: "uuid-generator.html", icon: "ID", description: "Generate UUID v4 identifiers quickly." },
        { label: "Color Converter", href: "color-converter.html", icon: "RGB", description: "Convert HEX, RGB and HSL values." }
      ]
    },
    {
      title: "API Debugging",
      mode: "api",
      description: "Use when a request fails and you need status, headers, tokens, retries, GraphQL evidence, cookies and incident notes.",
      links: [
        { label: "API Checklist", href: "api-debugging-checklist.html", icon: "FIX", description: "Track request identity, auth, payload, logs and fix notes." },
        { label: "curl API Cheatsheet", href: "curl-api-debugging-cheatsheet.html", icon: "curl", description: "Copy curl commands for headers, JSON payloads, auth, timing, TLS and preflight checks.", keywords: "curl api debugging cheatsheet curl headers json post bearer token timing tls cors preflight" },
        { label: "OAuth JWT Debugging", href: "oauth-jwt-debugging-checklist.html", icon: "AUTH", description: "Separate 401, 403, scopes, issuer, audience, expiration and refresh-token failures.", keywords: "oauth jwt debugging checklist 401 403 bearer token scopes issuer audience exp refresh token" },
        { label: "OpenAPI Contract Checklist", href: "openapi-contract-checklist.html", icon: "OAS", description: "Review paths, operations, parameters, schemas, responses, examples and auth contracts.", keywords: "openapi checklist swagger api contract paths operations parameters schemas responses examples security" },
        { label: "Webhook Debugging", href: "webhook-debugging-guide.html", icon: "HOOK", description: "Debug deliveries, signatures, retries, idempotency, raw body handling and queue handoff.", keywords: "webhook debugging guide webhook signature delivery retry idempotency raw body queue hmac" },
        { label: "API Pagination", href: "api-pagination-debugging.html", icon: "PAGE", description: "Debug Link headers, page size, cursors, offsets, missing results and duplicate rows.", keywords: "api pagination debugging link header cursor offset page per_page missing results duplicates" },
        { label: "Idempotency Retry Guide", href: "api-idempotency-retry-guide.html", icon: "RETRY", description: "Design safe retries, idempotency keys, duplicate POST handling and timeout recovery.", keywords: "api idempotency retry guide idempotency key duplicate post timeout backoff safe retry" },
        { label: "GraphQL API Debugging", href: "graphql-api-debugging-guide.html", icon: "GQL", description: "Debug GraphQL queries, variables, operation names, errors, partial data and HTTP behavior.", keywords: "graphql api debugging guide query variables errors partial data operation name graphql over http" },
        { label: "Cookie SameSite Debugging", href: "cookie-samesite-debugging.html", icon: "COOKIE", description: "Debug Secure, HttpOnly, SameSite, CORS credentials and session cookie failures.", keywords: "cookie samesite debugging secure httponly samesite none lax strict cors credentials session" },
        { label: "CORS Debugging", href: "cors-debugging-guide.html", icon: "CORS", description: "Debug Access-Control-Allow-Origin, OPTIONS preflight, credentials and Vary Origin behavior.", keywords: "cors debugging guide access-control-allow-origin preflight options credentials vary origin" },
        { label: "429 Rate Limit Debugging", href: "api-rate-limit-debugging.html", icon: "429", description: "Inspect Retry-After, RateLimit headers, quotas, backoff and throttled clients.", keywords: "429 too many requests rate limit debugging retry-after ratelimit headers quota backoff api throttling" },
        { label: "Cache-Control Guide", href: "http-cache-control-guide.html", icon: "CACHE", description: "Review browser cache, CDN cache, no-cache, no-store, max-age and immutable rules.", keywords: "cache-control guide http cache headers max-age no-cache no-store immutable cdn browser cache" },
        { label: "Security Headers", href: "http-security-headers-checklist.html", icon: "SEC", description: "Check CSP, HSTS, nosniff, frame protection, referrer policy and permissions policy.", keywords: "http security headers checklist csp hsts x-content-type-options nosniff referrer-policy permissions-policy" },
        { label: "HTTP Status", href: "http-status-codes.html", icon: "HTTP", description: "Search status codes and debugging meaning." },
        { label: "HTTP Headers", href: "http-headers-reference.html", icon: "HDR", description: "Review cache, CORS, auth and security headers." },
        { label: "JWT Decoder", href: "jwt-decoder.html", icon: "JWT", description: "Decode token headers, claims and expiration values." },
        { label: "Timestamp", href: "timestamp-converter.html", icon: "TIME", description: "Convert Unix and ISO timestamps while debugging logs." },
        { label: "Cron Parser", href: "cron-expression-parser.html", icon: "CRON", description: "Explain schedules and preview upcoming runs." },
        { label: "JWT Expiration Debugging", href: "jwt-expiration-debugging.html", icon: "EXP", description: "Understand token time claims without exposing real credentials.", keywords: "jwt expiration debugging exp iat nbf clock skew refresh token bearer token" },
        { label: "API Timeout Debugging", href: "api-timeout-debugging-guide.html", icon: "TIME", description: "Turn vague timeout reports into ordered evidence.", keywords: "api timeout debugging gateway timeout client timeout curl timing dns tls upstream database" },
        { label: "API 401 vs 403 Debugging", href: "api-401-403-debugging-guide.html", icon: "401", description: "Separate missing authentication from denied authorization.", keywords: "401 403 api debugging unauthorized forbidden jwt oauth bearer token scope role" },
        { label: "OAuth Refresh Token Debugging", href: "oauth-refresh-token-debugging.html", icon: "RT", description: "Debug refresh-token rotation, expired sessions, revoked grants and frontend retry loops.", keywords: "oauth refresh token debugging rotation revoked grant session" },
        { label: "Webhook Signature Verification", href: "webhook-signature-verification-guide.html", icon: "HMAC", description: "Verify webhook signatures with raw bodies, timestamps, HMAC secrets and replay protection.", keywords: "webhook signature verification hmac raw body timestamp replay" },
        { label: "API Versioning Strategy", href: "api-versioning-strategy-guide.html", icon: "VER", description: "Plan URL, header and media-type API versioning so client integrations do not break quietly.", keywords: "api versioning strategy url header media type backward compatibility" },
        { label: "REST API Error Response", href: "rest-api-error-response-guide.html", icon: "ERR", description: "Design and debug consistent REST API error responses with status, code, message, details and correlation IDs.", keywords: "rest api error response format status code correlation id problem details" },
        { label: "HTTP Request Methods", href: "http-request-methods-guide.html", icon: "HTTP", description: "Understand GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS before debugging API behavior.", keywords: "http request methods get post put patch delete options api" },
        { label: "curl POST JSON Request", href: "curl-post-json-guide.html", icon: "POST", description: "Build repeatable curl POST requests for JSON APIs without losing headers, body shape or auth context.", keywords: "curl post json request api debugging content-type bearer token" },
        { label: "curl Headers Debugging", href: "curl-headers-debugging-guide.html", icon: "HDR", description: "Inspect request and response headers with curl before changing API clients, proxies or CORS settings.", keywords: "curl headers debugging response request" },
        { label: "curl Bearer Token", href: "curl-bearer-token-guide.html", icon: "AUTH", description: "Test bearer-token APIs with curl while redacting secrets and separating auth from payload errors.", keywords: "curl bearer token authorization header api" },
        { label: "Postman to curl Debugging", href: "postman-to-curl-debugging-guide.html", icon: "PM", description: "Turn a Postman request into a repeatable curl command for tickets, terminals and CI evidence.", keywords: "postman to curl debugging api" },
        { label: "API Request Body Validation", href: "api-request-body-validation-guide.html", icon: "BODY", description: "Debug JSON request-body validation, content types, required fields and schema mismatch errors.", keywords: "api request body validation json schema" },
        { label: "API Correlation ID Logging", href: "api-correlation-id-logging-guide.html", icon: "CID", description: "Use correlation IDs to connect frontend errors, gateway logs, service logs and database evidence.", keywords: "api correlation id logging request id" },
        { label: "JWT Signature Verification", href: "jwt-signature-verification-guide.html", icon: "JWS", description: "Verify JWT algorithms, keys and signatures without exposing real tokens or trusting decoded claims blindly.", keywords: "jwt signature verification jwks algorithm" }
      ]
    },
    {
      title: "Shell & DBA Ops",
      mode: "ops",
      description: "Move between Windows shells, Git Bash and Linux server consoles with repeatable DBA checks.",
      links: [
        { label: "DBA Admin Roadmap", href: "dba-admin-roadmap.html", icon: "DBA", description: "Follow a practical database administrator operating path from access to incidents.", keywords: "dba admin roadmap database administrator checklist backup restore monitoring maintenance incident" },
        { label: "Terminal Workflows", href: "terminal-workflows-for-developers.html", icon: ">_", description: "Choose CMD, PowerShell, Git Bash or Linux shell for daily engineering tasks.", keywords: "cmd powershell git bash linux terminal command line developer dba workflow" },
        { label: "Cockpit Server Guide", href: "linux-cockpit-server-guide.html", icon: "9090", description: "Install Cockpit and expose a safe browser console for Linux server administration.", keywords: "cockpit linux server setup dba web console install ubuntu debian rhel centos fedora cockpit 9090" },
        { label: "Docker Compose Debugging", href: "docker-compose-debugging-guide.html", icon: "DC", description: "Inspect services, logs, ports, volumes, healthchecks and rebuilds without guesswork.", keywords: "docker compose debugging docker compose logs up down ps exec healthcheck volumes ports" },
        { label: "Nginx Reverse Proxy Checklist", href: "nginx-reverse-proxy-checklist.html", icon: "NGX", description: "Debug proxy config, upstreams, headers, TLS, redirects and service logs.", keywords: "nginx reverse proxy checklist nginx config test proxy_pass upstream headers tls redirect logs" },
        { label: "Docker Env Files", href: "docker-env-file-guide.html", icon: ".ENV", description: "Debug Compose variables, quoting, secrets boundaries, defaults and deployments.", keywords: "docker env file docker compose environment variables .env guide" },
        { label: "Kubernetes Pod Debugging", href: "kubernetes-pod-debugging-guide.html", icon: "K8S", description: "Investigate Pending, CrashLoopBackOff, ImagePullBackOff, logs and events.", keywords: "kubernetes pod debugging crashloopbackoff imagepullbackoff kubectl describe logs" },
        { label: "DNS Debugging", href: "dns-debugging-guide.html", icon: "DNS", description: "Check A, CNAME, TXT, MX, nameservers, propagation, TTL and domain launch issues.", keywords: "dns debugging guide a cname txt mx nameserver ttl propagation" },
        { label: "TLS Certificate Debugging", href: "tls-certificate-debugging-guide.html", icon: "TLS", description: "Debug HTTPS failures, redirects, certificate names, expiry, chains and mixed content.", keywords: "tls certificate debugging https ssl certificate chain expiry mixed content" },
        { label: "Nginx 502 504", href: "nginx-502-504-debugging-guide.html", icon: "502", description: "Debug upstream health, proxy timeouts, logs, DNS, TLS and gateway ownership.", keywords: "nginx 502 504 debugging bad gateway gateway timeout proxy upstream" },
        { label: "PowerShell Network Debugging", href: "powershell-network-debugging-guide.html", icon: "PS", description: "Use ping, TCP port tests, DNS, routes, services and Windows API connectivity checks.", keywords: "powershell network debugging test-netconnection port dns route windows" },
        { label: "Git Merge Conflicts", href: "git-merge-conflict-guide.html", icon: "GIT", description: "Read conflict markers, choose changes, test the result and finish merges safely.", keywords: "git merge conflict guide resolve conflict markers git status" },
        { label: "Git Rebase Workflow", href: "git-rebase-workflow-guide.html", icon: "BASE", description: "Update branches, resolve conflicts, continue safely and avoid history surprises.", keywords: "git rebase workflow resolve conflicts rebase continue abort" },
        { label: "PowerShell curl vs Invoke-WebRequest", href: "powershell-curl-invoke-webrequest-guide.html", icon: "PS", description: "Avoid Windows shell surprises while testing APIs.", keywords: "powershell curl invoke-webrequest invoke-restmethod api debugging windows" },
        { label: "Linux journalctl for Developers and DBAs", href: "linux-journalctl-guide.html", icon: "JNL", description: "Turn Linux service logs into ordered incident evidence.", keywords: "journalctl guide linux service logs systemd dba incident debugging" },
        { label: "Docker Container Logs", href: "docker-container-logs-guide.html", icon: "LOGS", description: "Read container logs without losing service context.", keywords: "docker logs container logs docker compose logs tail timestamps debugging guide" },
        { label: "Git Branch Cleanup", href: "git-branch-cleanup-guide.html", icon: "BR", description: "Clean local and remote Git branches safely after merges, releases and abandoned experiments.", keywords: "git branch cleanup delete local remote merged branches" },
        { label: "Linux systemctl Debugging", href: "linux-systemctl-debugging-guide.html", icon: "SYS", description: "Use systemctl status, restart history, unit files and journal evidence during service incidents.", keywords: "linux systemctl debugging service status unit file journalctl" },
        { label: "Kubernetes CrashLoopBackOff", href: "kubernetes-crashloopbackoff-guide.html", icon: "K8S", description: "Investigate CrashLoopBackOff with logs, events, probes, env vars and container exit codes.", keywords: "kubernetes crashloopbackoff guide pod logs events probes exit code" },
        { label: "Docker Volume Debugging", href: "docker-volume-debugging-guide.html", icon: "VOL", description: "Debug Docker volumes, bind mounts, permissions, persistence and missing files.", keywords: "docker volume debugging bind mount permissions persistence" },
        { label: "Linux Disk Space Debugging", href: "linux-disk-space-debugging-guide.html", icon: "DISK", description: "Find which filesystem, directory, container or log stream is consuming Linux disk space.", keywords: "linux disk space debugging df du journal" },
        { label: "Nginx Access Log Analysis", href: "nginx-access-log-analysis-guide.html", icon: "LOG", description: "Use access logs to inspect status codes, latency, upstream behavior and suspicious traffic.", keywords: "nginx access log analysis status latency" }
      ]
    },
    {
      title: "Database Operations",
      mode: "db",
      description: "Start from connection, health, sessions, storage and backup evidence before tuning SQL.",
      links: [
        { label: "PostgreSQL DBA Checklist", href: "postgresql-dba-checklist.html", icon: "PG", description: "Use psql, system checks and safe SQL to inspect PostgreSQL hosts.", keywords: "postgresql dba checklist psql postgres commands backup restore vacuum connections locks database admin" },
        { label: "MySQL DBA Checklist", href: "mysql-dba-checklist.html", icon: "MY", description: "Inspect MySQL identity, processlist, InnoDB, slow logs, backups and service state.", keywords: "mysql dba checklist mysql commands processlist innodb slow query mysqldump mysqladmin database admin" },
        { label: "Redis Debugging Checklist", href: "redis-debugging-checklist.html", icon: "RED", description: "Use redis-cli, INFO, memory, clients, slowlog and keyspace checks safely.", keywords: "redis debugging checklist redis-cli info memory clients slowlog keyspace latency cache" },
        { label: "DBA Admin Roadmap", href: "dba-admin-roadmap.html", icon: "DBA", description: "Follow access, backup, restore, monitoring and incident routines.", keywords: "dba admin roadmap database administrator checklist backup restore monitoring maintenance incident" },
        { label: "SQL Cleanup", href: "sql-cleanup.html", icon: "SQL", description: "Clean noisy SQL before sharing, comparing or reviewing it.", keywords: "sql cleanup clean sql sql clean query cleanup" },
        { label: "SQL Formatter", href: "sql-formatter.html", icon: "SQL", description: "Make long queries readable before review or debugging.", keywords: "sql formatter sql beautifier sql format" },
        { label: "PostgreSQL Locks", href: "postgresql-lock-debugging-guide.html", icon: "LOCK", description: "Debug blocked sessions, pg_stat_activity, pg_locks, transactions and incidents.", keywords: "postgresql lock debugging pg_locks pg_stat_activity blocked sessions" },
        { label: "PostgreSQL Indexes", href: "postgresql-index-debugging-guide.html", icon: "IDX", description: "Review EXPLAIN, missing indexes, unused indexes, row estimates and query evidence.", keywords: "postgresql index debugging explain analyze missing unused indexes" },
        { label: "MySQL Slow Queries", href: "mysql-slow-query-debugging-guide.html", icon: "SLOW", description: "Use slow query log, EXPLAIN, indexes, lock time and rows examined evidence.", keywords: "mysql slow query debugging slow query log explain rows examined indexes" },
        { label: "Redis Memory Debugging", href: "redis-memory-debugging-guide.html", icon: "RAM", description: "Find Redis memory pressure before deleting keys in a hurry.", keywords: "redis memory debugging info memory maxmemory policy big keys cache incident" },
        { label: "MySQL Index Debugging", href: "mysql-index-debugging-guide.html", icon: "MYI", description: "Use evidence before adding another index.", keywords: "mysql index debugging explain composite index rows examined slow query guide" },
        { label: "PostgreSQL VACUUM and ANALYZE", href: "postgresql-vacuum-analyze-guide.html", icon: "VAC", description: "Read PostgreSQL maintenance symptoms before tuning blindly.", keywords: "postgresql vacuum analyze guide table bloat autovacuum planner statistics dba" },
        { label: "SQL WHERE Clause Debugging", href: "sql-where-clause-debugging.html", icon: "WHERE", description: "Stop tiny WHERE mistakes from becoming wrong reports.", keywords: "sql where clause debugging and or precedence null date range query filter" },
        { label: "SQL JOIN Debugging", href: "sql-join-debugging-guide.html", icon: "JOIN", description: "Find why a JOIN returns too many, too few or duplicated rows.", keywords: "sql join debugging inner join left join duplicate rows missing rows query guide" },
        { label: "Redis SLOWLOG Debugging", href: "redis-slowlog-debugging-guide.html", icon: "SLOW", description: "Use Redis SLOWLOG to inspect expensive commands, latency symptoms and cache misuse.", keywords: "redis slowlog debugging latency expensive commands cache" },
        { label: "MySQL Processlist Debugging", href: "mysql-processlist-debugging-guide.html", icon: "PROC", description: "Use MySQL processlist evidence to inspect active queries, locks, sleep sessions and incidents.", keywords: "mysql processlist debugging show full processlist active queries locks" },
        { label: "PostgreSQL EXPLAIN ANALYZE", href: "postgresql-explain-analyze-guide.html", icon: "PLAN", description: "Read PostgreSQL query plans, row estimates, loops, timing and index usage safely.", keywords: "postgresql explain analyze guide query plan index scan seq scan" },
        { label: "SQL Date Range Debugging", href: "sql-date-range-debugging.html", icon: "DATE", description: "Review SQL date ranges, inclusive boundaries, timezones and index-friendly filters.", keywords: "sql date range debugging timezone inclusive boundary timestamp" },
        { label: "SQL GROUP BY Debugging", href: "sql-group-by-debugging-guide.html", icon: "GRP", description: "Debug grouped SQL reports, aggregates, HAVING filters and missing dimensions.", keywords: "sql group by debugging aggregate having count sum report" },
        { label: "PostgreSQL Connection Limit", href: "postgresql-connection-limit-guide.html", icon: "CONN", description: "Inspect active PostgreSQL sessions, pool pressure and connection limits before restarting services.", keywords: "postgresql connection limit pg_stat_activity" },
        { label: "MySQL Deadlock Debugging", href: "mysql-deadlock-debugging-guide.html", icon: "DEAD", description: "Read InnoDB deadlock evidence and transaction patterns before changing indexes or retry logic.", keywords: "mysql deadlock debugging innodb status" },
        { label: "Redis Key Naming", href: "redis-key-naming-guide.html", icon: "KEY", description: "Design Redis key names that are searchable, safe to expire and easier to debug during incidents.", keywords: "redis key naming convention cache" }
      ]
    },
    {
      title: "Operating Systems",
      mode: "os",
      description: "Choose Windows or Linux first, then use the commands that match the host you are administering.",
      links: [
        { label: "Windows Admin Commands", href: "windows-admin-command-guide.html", icon: "WIN", description: "Use CMD and PowerShell checks for services, ports, disks, logs and database hosts.", keywords: "windows admin commands powershell cmd dba services ports event logs disk sql server" },
        { label: "Linux Admin Commands", href: "linux-admin-command-guide.html", icon: "LIN", description: "Use Linux shell checks for services, logs, ports, storage, packages and users.", keywords: "linux admin commands bash dba systemctl journalctl ss df firewall server" }
      ]
    },
    {
      title: "Software Runtime",
      mode: "code",
      description: "Inspect language runtimes before blaming application code or deployment scripts.",
      links: [
        { label: "PHP Runtime Guide", href: "php-runtime-guide.html", icon: "PHP", description: "Check PHP CLI, FPM, Composer, extensions, php.ini and web server integration.", keywords: "php runtime guide php install composer php-fpm php ini extensions apache nginx" },
        { label: "Java Runtime Guide", href: "java-runtime-guide.html", icon: "JAVA", description: "Check JDK, JAVA_HOME, Maven, Gradle, memory flags and service runtime behavior.", keywords: "java runtime guide jdk install java_home maven gradle openjdk jar service" },
        { label: "Python Runtime Guide", href: "python-runtime-guide.html", icon: "PY", description: "Check Python, pip, virtual environments, services and package paths.", keywords: "python runtime guide python install pip venv virtualenv django flask fastapi service" },
        { label: "Node.js Runtime Guide", href: "nodejs-runtime-guide.html", icon: "NODE", description: "Check Node, npm, npx, package managers, build scripts, ports and process managers.", keywords: "nodejs runtime guide node npm npx pnpm yarn pm2 vite next express install debug" },
        { label: "npm Dependency Debugging", href: "nodejs-npm-dependency-debugging.html", icon: "NPM", description: "Debug package-lock, npm install, npm ci, scripts, engines and module resolution.", keywords: "nodejs npm dependency debugging package lock npm install npm ci module not found" },
        { label: "PHP Composer Autoload", href: "php-composer-autoload-guide.html", icon: "CMP", description: "Debug vendor files, namespaces, class maps, optimized autoload and deployments.", keywords: "php composer autoload debugging class not found vendor dump autoload" },
        { label: "Java Memory Debugging", href: "java-memory-debugging-guide.html", icon: "HEAP", description: "Check heap settings, OutOfMemoryError, container limits, GC logs and JVM evidence.", keywords: "java memory debugging heap outofmemoryerror xmx gc logs container" },
        { label: "Node.js Environment Variable Debugging", href: "nodejs-env-debugging-guide.html", icon: "ENV", description: "Find where an environment variable disappears.", keywords: "nodejs env debugging environment variables npm scripts docker pm2 vite next" },
        { label: "Python Virtualenv Debugging", href: "python-virtualenv-debugging-guide.html", icon: "VENV", description: "Find why Python works in one shell but fails in the service.", keywords: "python virtualenv debugging venv pip import module not found service deployment" },
        { label: "Java Thread Dump Debugging", href: "java-thread-dump-guide.html", icon: "THD", description: "Capture JVM evidence before restarting the service.", keywords: "java thread dump debugging jstack deadlock blocked threads high cpu jvm" },
        { label: "PHP-FPM and Nginx Debugging", href: "php-fpm-nginx-debugging-guide.html", icon: "FPM", description: "Find whether the failure belongs to Nginx, PHP-FPM or application code.", keywords: "php-fpm nginx debugging 502 socket pool permissions php runtime guide" },
        { label: "Java Maven Dependency Debugging", href: "java-maven-dependency-debugging.html", icon: "MVN", description: "Debug Maven dependency trees, version conflicts, exclusions and build-classpath surprises.", keywords: "java maven dependency debugging tree conflict exclusion" },
        { label: "PHP Composer Dependency Conflict", href: "php-composer-dependency-conflict-guide.html", icon: "CMP", description: "Debug Composer version conflicts, platform requirements, lock files and package constraints.", keywords: "php composer dependency conflict lock file platform requirements" },
        { label: "Python pip Requirements", href: "python-pip-requirements-guide.html", icon: "PIP", description: "Debug requirements.txt, pip installs, package versions and virtual environment mismatches.", keywords: "python pip requirements debugging" },
        { label: "PHP ini Configuration", href: "php-ini-configuration-guide.html", icon: "INI", description: "Find which php.ini file is active for CLI, FPM and web requests before changing settings.", keywords: "php ini configuration cli fpm" },
        { label: "Java Classpath Debugging", href: "java-classpath-debugging-guide.html", icon: "CP", description: "Debug classpath, missing classes, duplicate jars and service runtime differences in Java apps.", keywords: "java classpath debugging classnotfound" },
        { label: "Node.js package.json Scripts", href: "nodejs-package-json-scripts-guide.html", icon: "NPM", description: "Read npm scripts, environment variables and build commands before debugging Node.js deployments.", keywords: "nodejs package json scripts npm" }
      ]
    },
    // Formalint community groups start
    {
      title: "Community Forum",
      mode: "community",
      description: "Draft safe debugging questions, local Softest posts and reusable community templates.",
      links: [
        { label: "Formalint Developer Forum", href: "forum.html", icon: "CHAT", description: "A local-first developer forum workspace for drafting debugging questions, collecting safe examples and sharing Formalint notes without account tracking.", keywords: "forum softest developer questions community debugging" },
        { label: "Developer Forum Question", href: "developer-forum-question-guide.html", icon: "Q", description: "Write developer forum questions with context, expected behavior, actual behavior, safe samples and a clear next step.", keywords: "developer forum question guide programming help debugging question" },
        { label: "Minimal Reproduction", href: "minimal-reproduction-guide.html", icon: "MIN", description: "Reduce a bug report to the smallest safe example that still proves the behavior another developer needs to inspect.", keywords: "minimal reproduction guide debugging example bug report" },
        { label: "Bug Report", href: "bug-report-template-guide.html", icon: "BUG", description: "Use a concise bug report structure for browser, API, database, formatter and deployment problems without leaking sensitive data.", keywords: "bug report template guide developer debugging report" },
        { label: "Code Review Question", href: "code-review-question-guide.html", icon: "CR", description: "Ask code review questions that focus on behavior, risk, tests, edge cases and maintainability instead of personal preference.", keywords: "code review question guide developer review checklist" },
        { label: "API Debugging Forum", href: "api-debugging-forum-template.html", icon: "API", description: "Share API debugging questions with method, endpoint, status, headers, safe payload shape and correlation evidence.", keywords: "api debugging forum template curl status headers correlation id" },
        { label: "Database Incident Forum", href: "database-incident-forum-template.html", icon: "DB", description: "Ask database incident questions with read-only evidence for sessions, locks, slow queries, storage, cache and timestamps.", keywords: "database incident forum template dba slow query locks sessions" },
        { label: "Community Moderation Policy", href: "community-moderation-policy.html", icon: "MOD", description: "Define Formalint forum rules for safe samples, respectful technical discussion, no secrets, no spam and practical developer help.", keywords: "community moderation policy developer forum rules safe samples" }
      ]
    },
    {
      title: "Email Validation",
      mode: "regex",
      description: "Review email regex patterns, validation test cases and language-specific implementation notes.",
      links: [
        { label: "Email Regex Cheatsheet", href: "email-regex-cheatsheet.html", icon: "@", description: "Compare practical email regex patterns, test cases and validation limits before using a pattern in forms, APIs or imports.", keywords: "email regex cheatsheet email validation regex examples" },
        { label: "Email Regex Test Cases", href: "email-regex-test-cases.html", icon: "TST", description: "Use a focused list of valid and invalid email samples to review regex behavior before shipping a form or API validator.", keywords: "email regex test cases valid invalid email examples" },
        { label: "Email Validation in JavaScript", href: "email-validation-javascript-guide.html", icon: "JS", description: "Validate email input in JavaScript with clear client-side hints, safe trimming and server-side verification boundaries.", keywords: "email validation javascript regex guide form validation" },
        { label: "Email Validation in TypeScript", href: "email-validation-typescript-guide.html", icon: "TS", description: "Model email validation in TypeScript with typed results, reusable helpers and safe error messages for frontend and API code.", keywords: "email validation typescript regex typed validator" },
        { label: "Email Validation in PHP", href: "email-regex-php-validation-guide.html", icon: "PHP", description: "Validate email addresses in PHP with filter_var, regex fallback rules and safe handling for forms, imports and logs.", keywords: "email validation php regex filter_var guide" },
        { label: "Email Validation in Python", href: "email-validation-python-guide.html", icon: "PY", description: "Validate email input in Python services with simple syntax checks, normalization notes and batch import safeguards.", keywords: "email validation python regex guide data import" },
        { label: "Email Domain DNS Validation Guide", href: "email-domain-dns-validation-guide.html", icon: "DNS", description: "Check email domains with DNS-aware validation boundaries, MX expectations and safe fallback behavior for signup flows.", keywords: "email domain dns validation mx records guide" },
        { label: "Disposable Email Detection Guide", href: "disposable-email-detection-guide.html", icon: "MAIL", description: "Plan disposable email checks as a product policy layer instead of confusing them with basic email regex validation.", keywords: "disposable email detection guide validation security" }
      ]
    },
    {
      title: "Lint and Cleanup",
      mode: "formatter",
      description: "Fix XML, YAML, SQL and JSON lint errors with reviewable cleanup workflows.",
      links: [
        { label: "XML Lint Error Guide", href: "xml-lint-error-guide.html", icon: "XML", description: "Decode common XML lint errors, line-column messages, malformed tags, escaping mistakes and namespace problems before fixing production payloads.", keywords: "xml lint error guide xmllint xml linter malformed xml" },
        { label: "XML Well-Formed vs Valid Guide", href: "xml-well-formed-vs-valid-guide.html", icon: "XSD", description: "Understand the difference between well-formed XML syntax and schema-valid XML before debugging integrations, feeds or SOAP messages.", keywords: "xml well formed vs valid xsd validation guide" },
        { label: "YAML Lint Error Guide", href: "yaml-lint-error-guide.html", icon: "YML", description: "Fix YAML lint errors caused by indentation, list nesting, tabs, duplicate keys and confusing scalar values in config files.", keywords: "yaml lint error guide yaml linter indentation duplicate keys" },
        { label: "YAML CI Linting Guide", href: "yaml-ci-linting-guide.html", icon: "CI", description: "Add YAML lint checks to CI without blocking teams on noisy style rules or leaking environment configuration.", keywords: "yaml ci linting guide github actions yamllint pipeline" },
        { label: "SQL Cleanup Checklist", href: "sql-cleanup-checklist.html", icon: "SQL", description: "Clean messy SQL before review by separating formatting, joins, filters, aliases, parameters and performance-sensitive changes.", keywords: "sql cleanup checklist clean sql formatter query review" },
        { label: "SQL Query Formatting Review Guide", href: "sql-query-formatting-review-guide.html", icon: "QRY", description: "Review formatted SQL by checking readability, data scope, execution risk and safe examples instead of only whitespace style.", keywords: "sql query formatting review guide sql formatter lint" },
        { label: "JSON Lint Error Guide", href: "json-lint-error-guide.html", icon: "JSON", description: "Fix JSON lint errors around trailing commas, invalid quotes, comments, escaping, arrays and object shape before API debugging.", keywords: "json lint error guide json linter parse error trailing comma" },
        { label: "Config File Validation Guide", href: "config-file-validation-guide.html", icon: "CFG", description: "Validate JSON, YAML, XML, env and INI-style configuration files with syntax checks, schema rules and deployment-safe review steps.", keywords: "config file validation guide json yaml xml env ini lint" }
      ]
    },
    {
      title: "API Reliability",
      mode: "api",
      description: "Debug API contracts, retries, limits, signatures, webhook delivery and TLS failures.",
      links: [
        { label: "API Schema Drift Debugging Guide", href: "api-schema-drift-debugging-guide.html", icon: "DRIFT", description: "Detect API schema drift when fields, types, nullability or nested response shapes change without a coordinated client release.", keywords: "api schema drift debugging response contract json schema" },
        { label: "API Retry and Exponential Backoff Guide", href: "api-retry-exponential-backoff-guide.html", icon: "RETRY", description: "Design API retries with exponential backoff, jitter, attempt limits and idempotency boundaries instead of multiplying an outage.", keywords: "api retry exponential backoff jitter idempotency guide" },
        { label: "API Rate Limit Headers Guide", href: "api-rate-limit-headers-guide.html", icon: "429", description: "Interpret 429 responses, Retry-After and common rate-limit headers while keeping client throttling observable and predictable.", keywords: "api rate limit headers retry-after 429 x-ratelimit guide" },
        { label: "Webhook Replay Debugging Guide", href: "webhook-replay-debugging-guide.html", icon: "HOOK", description: "Replay webhooks safely with captured metadata, idempotent handlers, signature-aware fixtures and observable delivery outcomes.", keywords: "webhook replay debugging duplicate delivery idempotency" },
        { label: "API HMAC Request Signing Guide", href: "api-hmac-request-signing-guide.html", icon: "HMAC", description: "Debug HMAC request signatures by making canonical input, body bytes, timestamps and constant-time verification explicit.", keywords: "api hmac request signing signature verification canonical string" },
        { label: "cURL TLS Debugging Guide", href: "curl-tls-debugging-guide.html", icon: "TLS", description: "Use cURL verbose output to separate DNS, TCP, certificate chain, hostname, protocol and proxy failures without disabling verification.", keywords: "curl tls debugging ssl certificate verbose api" },
        { label: "OpenAPI Breaking Change Checklist", href: "openapi-breaking-change-checklist.html", icon: "OAS", description: "Review OpenAPI changes for removed operations, stricter inputs, response shape drift and generated-client impact before release.", keywords: "openapi breaking change checklist api contract diff" },
        { label: "API Error Response Design Guide", href: "api-error-response-design-guide.html", icon: "ERR", description: "Design stable API error responses with machine-readable codes, safe messages, field details, correlation IDs and retry guidance.", keywords: "api error response design problem details correlation id" }
      ]
    },
    {
      title: "Telemetry Engineering",
      mode: "observe",
      description: "Connect traces, metrics, logs, alerts and incident evidence without leaking production data.",
      links: [
        { label: "OpenTelemetry Trace Debugging Guide", href: "opentelemetry-trace-debugging-guide.html", icon: "OTEL", description: "Debug missing or incomplete OpenTelemetry traces by checking context propagation, sampling, exporters and service boundaries in order.", keywords: "opentelemetry trace debugging context propagation exporter sampling" },
        { label: "OpenTelemetry Collector Pipeline Guide", href: "opentelemetry-collector-pipeline-guide.html", icon: "COL", description: "Build and troubleshoot OpenTelemetry Collector receiver, processor and exporter pipelines without hiding dropped telemetry.", keywords: "opentelemetry collector pipeline receiver processor exporter" },
        { label: "Prometheus High Cardinality Guide", href: "prometheus-high-cardinality-guide.html", icon: "PROM", description: "Find and reduce high-cardinality Prometheus metrics caused by unbounded labels, identifiers and accidental dimensions.", keywords: "prometheus high cardinality labels metrics debugging" },
        { label: "Prometheus Alert Rule Debugging Guide", href: "prometheus-alert-rule-debugging-guide.html", icon: "ALRT", description: "Debug Prometheus alert rules by separating query results, evaluation timing, pending duration, labels and notification delivery.", keywords: "prometheus alert rule debugging promql for pending alertmanager" },
        { label: "Grafana Dashboard Debugging Guide", href: "grafana-dashboard-debugging-guide.html", icon: "GRAF", description: "Fix empty or misleading Grafana panels by checking time range, variables, data source queries, units and aggregation semantics.", keywords: "grafana dashboard debugging empty panel variables datasource" },
        { label: "Log Correlation ID Guide", href: "log-correlation-id-guide.html", icon: "CID", description: "Carry correlation and trace identifiers across APIs, queues and workers so one incident can be followed without logging sensitive payloads.", keywords: "log correlation id trace id request logging guide" },
        { label: "SLO Burn Rate Alerting Guide", href: "slo-burn-rate-alerting-guide.html", icon: "SLO", description: "Design multi-window burn-rate alerts that detect fast outages and slow error-budget exhaustion without paging on every fluctuation.", keywords: "slo burn rate alerting error budget multi window" },
        { label: "Incident Timeline Template Guide", href: "incident-timeline-template-guide.html", icon: "TIME", description: "Build an evidence-based incident timeline from alerts, deploys, logs, traces and decisions without turning it into a blame document.", keywords: "incident timeline template observability postmortem guide" }
      ]
    },
    {
      title: "Production Security",
      mode: "secure",
      description: "Troubleshoot access, network, certificate, container and deployment identity failures without weakening production controls.",
      links: [
        { label: "SSH Permission Denied Debugging Guide", href: "ssh-permission-denied-debugging-guide.html", icon: "SSH", description: "Debug SSH public-key authentication failures by checking the selected identity, server policy, file ownership and authorization logs in a safe order.", keywords: "ssh permission denied publickey debugging authorized keys" },
        { label: "Linux Firewall Debugging Guide", href: "linux-firewall-debugging-guide.html", icon: "FW", description: "Troubleshoot blocked Linux traffic across listening sockets, host firewalls, cloud rules and return paths without opening broad production access.", keywords: "linux firewall debugging nftables ufw firewalld port" },
        { label: "TLS Certificate Chain Debugging Guide", href: "tls-certificate-chain-debugging-guide.html", icon: "TLS", description: "Diagnose incomplete TLS chains, wrong virtual hosts and trust-store failures using reproducible client and server evidence.", keywords: "tls certificate chain debugging openssl intermediate certificate" },
        { label: "Docker Image Vulnerability Triage Guide", href: "docker-image-vulnerability-triage-guide.html", icon: "CVE", description: "Triage container image findings by proving package reachability, base-image ownership, available fixes and deployment exposure.", keywords: "docker image vulnerability triage container cve remediation" },
        { label: "Kubernetes Secret Debugging Guide", href: "kubernetes-secret-debugging-guide.html", icon: "K8S", description: "Debug Kubernetes Secret references, mounts and rollout behavior without printing credentials into terminals, logs or support tickets.", keywords: "kubernetes secret debugging secretKeyRef volume mount rollout" },
        { label: "GitHub Actions OIDC Deployment Guide", href: "github-actions-oidc-deployment-guide.html", icon: "OIDC", description: "Replace long-lived deployment keys with short-lived GitHub Actions OIDC credentials and tightly scoped trust conditions.", keywords: "github actions oidc deployment short lived credentials security" }
      ]
    },
    {
      title: "Runtime Diagnostics",
      mode: "runtime",
      description: "Debug Python imports and dependencies, Java TLS and tests, and PHP web and Composer failures.",
      links: [
        { label: "Python ModuleNotFoundError Debugging Guide", href: "python-module-not-found-debugging-guide.html", icon: "PY", description: "Resolve Python ModuleNotFoundError by proving the active interpreter, environment, import path, package name and project layout before reinstalling dependencies.", keywords: "python modulenotfounderror debugging import path virtual environment" },
        { label: "Python pip Dependency Conflict Guide", href: "python-pip-dependency-conflict-guide.html", icon: "PIP", description: "Debug pip dependency conflicts with isolated resolution, dependency ownership, compatible constraints and reproducible lock evidence.", keywords: "python pip dependency conflict resolver requirements debugging" },
        { label: "Java SSLHandshakeException Debugging Guide", href: "java-ssl-handshake-debugging-guide.html", icon: "TLS", description: "Diagnose Java SSLHandshakeException failures across certificate chains, hostnames, protocols, trust stores and mutual TLS without disabling verification.", keywords: "java sslhandshakeexception debugging truststore certificate chain" },
        { label: "Maven Test Failure Debugging Guide", href: "java-maven-test-failure-debugging-guide.html", icon: "MVN", description: "Debug Maven Surefire and Failsafe failures by separating test discovery, forked JVM crashes, environment drift and integration-test lifecycle issues.", keywords: "maven surefire failsafe test failure debugging forked jvm" },
        { label: "PHP 500 Error Debugging Guide", href: "php-500-error-debugging-guide.html", icon: "PHP", description: "Trace PHP HTTP 500 responses through the reverse proxy, PHP-FPM pool, application logs, runtime configuration and failing request context.", keywords: "php 500 error debugging php-fpm nginx logs" },
        { label: "Composer Memory and Process Debugging Guide", href: "php-composer-memory-debugging-guide.html", icon: "CMP", description: "Troubleshoot Composer memory exhaustion and stalled dependency operations by checking PHP limits, solver pressure, plugins and constrained build environments.", keywords: "composer memory limit debugging dependency solver php" }
      ]
    },
    {
      title: "Database Incident Guides",
      mode: "database",
      description: "Diagnose replication, connectivity, restore readiness, schema rollouts and connection capacity with operational evidence.",
      links: [
        { label: "PostgreSQL Replication Lag Debugging Guide", href: "postgresql-replication-lag-debugging-guide.html", icon: "PG", description: "Diagnose PostgreSQL replication lag by separating WAL generation, transport, replay, slot retention and standby resource pressure.", keywords: "postgresql replication lag debugging wal standby replay" },
        { label: "PostgreSQL Connection Refused Debugging Guide", href: "postgresql-connection-refused-debugging-guide.html", icon: "PG", description: "Troubleshoot PostgreSQL connection refused errors across service state, listening addresses, ports, containers, firewalls and client routing.", keywords: "postgresql connection refused debugging listen addresses port" },
        { label: "MySQL Replication Lag Debugging Guide", href: "mysql-replication-lag-debugging-guide.html", icon: "MY", description: "Debug MySQL replication lag by checking source throughput, relay log delivery, SQL applier workers, locks and replica hardware pressure.", keywords: "mysql replication lag debugging replica sql thread relay log" },
        { label: "Database Backup Restore Verification Guide", href: "database-backup-restore-verification-guide.html", icon: "BAK", description: "Prove database backups are recoverable with isolated restores, integrity checks, application smoke tests and measured recovery objectives.", keywords: "database backup restore verification checklist rpo rto" },
        { label: "Database Migration Rollback Guide", href: "database-migration-rollback-guide.html", icon: "DDL", description: "Plan database migration rollback with expand-contract changes, compatibility windows, data backfills, evidence gates and forward-fix options.", keywords: "database migration rollback guide schema expand contract" },
        { label: "Database Connection Pool Debugging Guide", href: "database-connection-pool-debugging-guide.html", icon: "POOL", description: "Diagnose database connection pool exhaustion using wait time, checkout duration, transaction boundaries, leaks and server capacity evidence.", keywords: "database connection pool exhaustion debugging timeout leak" }
      ]
    },
    {
      title: "Safe Deployments",
      mode: "deploy",
      description: "Debug rollout health and choose observable release strategies with explicit rollback gates.",
      links: [
        { label: "Docker Healthcheck Debugging Guide", href: "docker-healthcheck-debugging-guide.html", icon: "HC", description: "Debug Docker healthcheck failures by reproducing the probe inside the image and separating command, timing, dependency and application-readiness problems.", keywords: "docker healthcheck debugging unhealthy container start period" },
        { label: "Kubernetes Rollout Stuck Debugging Guide", href: "kubernetes-rollout-stuck-debugging-guide.html", icon: "K8S", description: "Diagnose stuck Kubernetes rollouts through Deployment conditions, ReplicaSets, pod scheduling, image pulls, probes and availability budgets.", keywords: "kubernetes rollout stuck debugging deployment progress deadline" },
        { label: "Blue-Green Deployment Checklist", href: "blue-green-deployment-checklist.html", icon: "BG", description: "Plan blue-green releases with environment parity, database compatibility, traffic switching, session behavior and tested rollback evidence.", keywords: "blue green deployment checklist rollback traffic switch" },
        { label: "Canary Deployment Observability Guide", href: "canary-deployment-observability-guide.html", icon: "CAN", description: "Evaluate canary releases with comparable traffic, version-labelled telemetry, guardrail metrics and explicit promotion or rollback decisions.", keywords: "canary deployment observability metrics rollback guide" },
        { label: "GitHub Environment Protection Guide", href: "github-environment-protection-guide.html", icon: "GH", description: "Protect production deployments with GitHub environments, scoped secrets, reviewers, branch rules and concurrency controls.", keywords: "github environment protection deployment reviewers secrets concurrency" },
        { label: "Zero-Downtime Deployment Guide", href: "zero-downtime-deployment-guide.html", icon: "0DT", description: "Design zero-downtime application releases with readiness gates, connection draining, backward-compatible data changes and observable rollback.", keywords: "zero downtime deployment guide readiness connection draining" }
      ]
    },
    {
      title: "Windows Operations",
      mode: "windows",
      description: "Troubleshoot PowerShell policy and modules, Windows services, event logs, network listeners and scheduled tasks.",
      links: [
        { label: "PowerShell Execution Policy Debugging Guide", href: "powershell-execution-policy-debugging-guide.html", icon: "PS", description: "Diagnose PowerShell script-blocking errors by identifying policy scope, file origin, signing state and organizational controls without disabling protection globally.", keywords: "powershell execution policy script blocked debugging unblock file" },
        { label: "Windows Service Start Failure Guide", href: "windows-service-start-failure-guide.html", icon: "SVC", description: "Troubleshoot Windows service start failures using service configuration, dependencies, identities, event logs and executable exit evidence.", keywords: "windows service start failure debugging sc query event log" },
        { label: "Windows Event Log Debugging Guide", href: "windows-event-log-debugging-guide.html", icon: "EVT", description: "Build a focused Windows Event Log investigation with time windows, provider names, event IDs, correlation fields and exportable evidence.", keywords: "windows event log debugging powershell get winevent event id" },
        { label: "PowerShell Module Not Found Debugging Guide", href: "powershell-module-not-found-guide.html", icon: "MOD", description: "Resolve PowerShell module discovery and import failures across PSModulePath, editions, versions, dependencies and execution identities.", keywords: "powershell module not found import module psmodulepath debugging" },
        { label: "Windows Port and Process Debugging Guide", href: "windows-port-process-debugging-guide.html", icon: "PORT", description: "Find which Windows process owns a TCP or UDP port and distinguish listening, firewall, binding and application-health failures.", keywords: "windows find process using port netstat get nettcpconnection" },
        { label: "Windows Scheduled Task Debugging Guide", href: "windows-scheduled-task-debugging-guide.html", icon: "TASK", description: "Debug Windows Scheduled Task failures using history, last result codes, trigger state, working directories and non-interactive identity differences.", keywords: "windows scheduled task debugging last run result task scheduler" }
      ]
    },
    {
      title: "Linux Operations",
      mode: "linux",
      description: "Investigate services, OOM kills, inode exhaustion, high load, permissions and resolver failures without weakening the host.",
      links: [
        { label: "systemd Service Failed Debugging Guide", href: "systemd-service-failed-debugging-guide.html", icon: "SYS", description: "Debug failed systemd units using status, journal evidence, unit dependencies, runtime identities and restart behavior before changing service files.", keywords: "systemd service failed debugging journalctl unit dependency" },
        { label: "Linux OOM Killer Debugging Guide", href: "linux-oom-killer-debugging-guide.html", icon: "OOM", description: "Investigate Linux out-of-memory kills with kernel evidence, cgroup limits, working-set growth, swap behavior and application allocation signals.", keywords: "linux oom killer debugging cgroup memory limit" },
        { label: "Linux Inode Exhaustion Debugging Guide", href: "linux-inode-exhaustion-guide.html", icon: "INO", description: "Diagnose no-space errors caused by inode exhaustion, locate high-file-count directories and clean safely without confusing bytes with filesystem metadata.", keywords: "linux inode exhaustion no space left debugging df inodes" },
        { label: "Linux High Load Debugging Guide", href: "linux-high-load-debugging-guide.html", icon: "LOAD", description: "Interpret Linux load average with runnable tasks, uninterruptible I/O, CPU saturation and cgroup pressure instead of treating load as CPU percentage.", keywords: "linux high load average debugging cpu io pressure" },
        { label: "Linux Permission Denied Debugging Guide", href: "linux-permission-denied-debugging-guide.html", icon: "PERM", description: "Trace Linux permission-denied failures through process identity, path traversal, mode bits, ACLs, mount flags and mandatory access controls.", keywords: "linux permission denied debugging acl selinux apparmor" },
        { label: "Linux DNS Resolution Debugging Guide", href: "linux-dns-resolution-debugging-guide.html", icon: "DNS", description: "Debug Linux name-resolution failures across application resolvers, NSS, systemd-resolved, search domains, containers and authoritative DNS evidence.", keywords: "linux dns resolution debugging resolv conf systemd resolved" }
      ]
    },
    {
      title: "Regex Debugging",
      mode: "regex",
      description: "Understand quantifiers, escaping layers, flags, named captures, backtracking risk and Unicode behavior.",
      links: [
        { label: "Regex Greedy vs Lazy Quantifiers Guide", href: "regex-greedy-vs-lazy-guide.html", icon: ".*?", description: "Understand greedy and lazy regex quantifiers with bounded examples, backtracking behavior and safer alternatives for structured text.", keywords: "regex greedy vs lazy quantifier examples debugging" },
        { label: "Regex Escaping Guide", href: "regex-escaping-guide.html", icon: "ESC", description: "Debug regex escaping across literal patterns, JavaScript strings, JSON, shell commands and language-specific constructors without adding random backslashes.", keywords: "regex escaping guide javascript json backslash debugging" },
        { label: "Regex Flags Guide", href: "regex-flags-guide.html", icon: "gim", description: "Choose regex flags deliberately and debug global state, multiline anchors, dot-all behavior, case folding and Unicode semantics.", keywords: "regex flags g i m s u y guide javascript" },
        { label: "Regex Named Capture Groups Guide", href: "regex-named-capture-groups-guide.html", icon: "?<>", description: "Use named regex capture groups for maintainable extraction while handling optional fields, duplicate names, replacements and engine compatibility.", keywords: "regex named capture groups guide replacement extraction" },
        { label: "Regex Catastrophic Backtracking Guide", href: "regex-catastrophic-backtracking-guide.html", icon: "REDOS", description: "Recognize and remove catastrophic regex backtracking caused by ambiguous nested repetition, overlapping alternatives and long near-miss inputs.", keywords: "regex catastrophic backtracking redos prevention debugging" },
        { label: "Regex Unicode Matching Guide", href: "regex-unicode-guide.html", icon: "U+", description: "Design Unicode-aware regex patterns for letters, grapheme clusters, normalization and word boundaries without assuming ASCII character classes.", keywords: "regex unicode matching property escapes grapheme normalization" }
      ]
    },
    {
      title: "JSON Debugging",
      mode: "json",
      description: "Resolve parser failures and design safe JSON handling for large, ambiguous or precision-sensitive payloads.",
      links: [
        { label: "JSON Trailing Comma Debugging Guide", href: "json-trailing-comma-debugging-guide.html", icon: "JSON", description: "Find and remove JSON trailing commas while distinguishing strict JSON from JavaScript objects, JSON5 and editor-specific configuration formats.", keywords: "json trailing comma error debugging unexpected token" },
        { label: "JSON Unexpected Token Debugging Guide", href: "json-unexpected-token-debugging-guide.html", icon: "ERR", description: "Debug JSON unexpected-token errors by inspecting response metadata, parser offsets, encoding, escaping and truncated payload evidence.", keywords: "json unexpected token debugging parse error position" },
        { label: "Large JSON File Processing Guide", href: "large-json-file-processing-guide.html", icon: "BIG", description: "Process large JSON safely with streaming, JSON Lines, bounded memory, incremental validation and explicit failure recovery.", keywords: "large json file processing streaming memory json lines" },
        { label: "JSON Duplicate Keys Guide", href: "json-duplicate-keys-guide.html", icon: "DUP", description: "Detect duplicate JSON object keys and prevent silent last-value wins across parsers, configuration files and signed payloads.", keywords: "json duplicate keys detection parser behavior security" },
        { label: "JSON Number Precision Guide", href: "json-number-precision-guide.html", icon: "NUM", description: "Prevent JSON integer and decimal precision loss across JavaScript, APIs and databases by choosing explicit string or decimal representations.", keywords: "json number precision javascript big integer decimal api" },
        { label: "JSON Depth Limit Security Guide", href: "json-depth-limit-security-guide.html", icon: "DEPTH", description: "Set JSON nesting, size and collection limits to protect parsers and application logic from stack, memory and CPU exhaustion.", keywords: "json depth limit security nested payload denial service" }
      ]
    },
    // Formalint community groups end

    // Formalint living index groups start
    {
      title: "SEO & Indexing",
      mode: "seo",
      description: "Use Search Console, sitemap, canonical, robots and ads.txt evidence to keep public pages crawlable.",
      links: [
        { label: "Google Search Console Indexing", href: "search-console-indexing-checklist.html", icon: "GSC", description: "Review indexing status, submitted sitemaps, canonical signals, crawl errors and page quality before requesting another Google review.", keywords: "search console indexing checklist google indexing sitemap canonical" },
        { label: "Sitemap Lastmod Strategy", href: "sitemap-lastmod-strategy-guide.html", icon: "MAP", description: "Use sitemap lastmod dates honestly so crawlers can separate real content updates from unchanged static pages.", keywords: "sitemap lastmod strategy xml sitemap google search console" },
        { label: "Canonical URL Debugging", href: "canonical-url-debugging-guide.html", icon: "CAN", description: "Debug canonical tags, duplicate URLs, index.html variants, trailing slash behavior and Search Console canonical mismatches.", keywords: "canonical url debugging google selected canonical duplicate urls" },
        { label: "Robots Meta Tag Debugging", href: "robots-meta-debugging-guide.html", icon: "BOT", description: "Check robots meta tags, robots.txt rules and crawl directives before assuming Google ignored a new developer page.", keywords: "robots meta debugging noindex robots txt indexing" },
        { label: "ads.txt Debugging", href: "ads-txt-debugging-guide.html", icon: "ADS", description: "Verify ads.txt placement, publisher ID, HTTPS access, redirects and cache state before an AdSense site review.", keywords: "ads txt debugging adsense publisher id github pages" },
        { label: "GitHub Pages Deployment Log", href: "github-pages-deployment-log-guide.html", icon: "GH", description: "Use GitHub Pages deployment evidence to verify what Google and users can actually reach after a static-site update.", keywords: "github pages deployment log guide static site deploy google pages" }
      ]
    },
    {
      title: "Browser Debugging",
      mode: "browser",
      description: "Capture console, network, source map, Lighthouse and JavaScript error evidence from the browser.",
      links: [
        { label: "Browser Console Debugging", href: "browser-console-debugging-guide.html", icon: "CON", description: "Use the browser console to capture JavaScript errors, CSP messages, failed resources and runtime context without guessing.", keywords: "browser console debugging javascript error devtools csp" },
        { label: "DevTools Network Tab Debugging", href: "network-tab-debugging-guide.html", icon: "NET", description: "Read request URLs, status codes, response headers, payloads and cache behavior from the browser Network tab.", keywords: "devtools network tab debugging request headers cache status code" },
        { label: "Source Map Debugging", href: "source-map-debugging-guide.html", icon: "MAP", description: "Use source maps to connect minified production JavaScript errors back to readable files, functions and release commits.", keywords: "source map debugging minified javascript production error" },
        { label: "Core Web Vitals Debugging", href: "core-web-vitals-debugging-guide.html", icon: "CWV", description: "Debug LCP, CLS, INP and page responsiveness with browser evidence instead of guessing from a single score.", keywords: "core web vitals debugging lcp cls inp lighthouse" },
        { label: "Lighthouse Audit", href: "lighthouse-audit-checklist.html", icon: "LHS", description: "Turn a Lighthouse report into practical fixes for performance, accessibility, SEO, best practices and static-site quality.", keywords: "lighthouse audit checklist performance seo accessibility devtools" },
        { label: "JavaScript Error Stack Trace", href: "javascript-error-stack-trace-guide.html", icon: "ERR", description: "Read JavaScript stack traces by message, call order, async boundary, source file and release context.", keywords: "javascript error stack trace debugging browser console" }
      ]
    },
    // Formalint living index groups end

    // Formalint expanded domain groups start
    {
      title: "Security & Compliance",
      mode: "security",
      description: "Review browser security, secrets, cookies, API keys and dependency risk before release.",
      links: [
        { label: "Content Security Policy Debugging", href: "csp-debugging-guide.html", icon: "CSP", description: "Debug CSP violations, script sources, nonce usage, reports and safe rollout steps without weakening browser security.", keywords: "csp debugging content security policy nonce script-src" },
        { label: "HSTS Preload", href: "hsts-preload-guide.html", icon: "HSTS", description: "Review HSTS headers, preload requirements, subdomain risk and HTTPS rollout checks before submitting a domain.", keywords: "hsts preload guide strict transport security" },
        { label: "CSRF Token Debugging", href: "csrf-token-debugging-guide.html", icon: "CSRF", description: "Debug CSRF token mismatches, SameSite cookies, forms, headers and cross-origin session flows.", keywords: "csrf token debugging samesite cookie header" },
        { label: "API Key Rotation", href: "api-key-rotation-guide.html", icon: "KEY", description: "Rotate API keys with inventory, staged rollout, logging, rollback and safe secret handling.", keywords: "api key rotation secrets rollback" },
        { label: "Secrets Redaction Checklist", href: "secrets-redaction-checklist.html", icon: "MASK", description: "Redact tokens, passwords, connection strings and customer identifiers before sharing logs or payloads.", keywords: "secrets redaction checklist token password log" },
        { label: "Dependency Vulnerability Triage", href: "dependency-vulnerability-triage-guide.html", icon: "CVE", description: "Triage dependency vulnerabilities by reachability, exploitability, version constraints and release risk.", keywords: "dependency vulnerability triage cve npm composer maven pip" },
        { label: "Secure Cookie Checklist", href: "secure-cookie-checklist.html", icon: "CK", description: "Review Secure, HttpOnly, SameSite, domain, path and expiration choices for web session cookies.", keywords: "secure cookie checklist httponly samesite" }
      ]
    },
    {
      title: "CI/CD & Release",
      mode: "delivery",
      description: "Debug build pipelines, release checks, failing tests, secrets and rollback paths.",
      links: [
        { label: "GitHub Actions Debugging", href: "github-actions-debugging-guide.html", icon: "GHA", description: "Debug failed GitHub Actions jobs with logs, runners, checkout state, caches, secrets and matrix values.", keywords: "github actions debugging workflow logs runner" },
        { label: "GitHub Actions Environment Secrets", href: "github-actions-env-secrets-guide.html", icon: "ENV", description: "Use GitHub Actions secrets, variables and environments without leaking values into logs or builds.", keywords: "github actions secrets environment variables" },
        { label: "Docker Build Cache Debugging", href: "docker-build-cache-debugging-guide.html", icon: "BUILD", description: "Debug Docker build cache, layers, build args, context size and stale images in CI pipelines.", keywords: "docker build cache debugging buildkit layers" },
        { label: "CI Failing Tests Debugging", href: "ci-failing-tests-debugging-guide.html", icon: "TEST", description: "Separate flaky tests, missing services, env drift, dependency changes and timeout failures in CI.", keywords: "ci failing tests debugging flaky env timeout" },
        { label: "Deployment Rollback Checklist", href: "deployment-rollback-checklist.html", icon: "ROLL", description: "Prepare rollback evidence, database compatibility, feature flags and release notes before production deploys.", keywords: "deployment rollback checklist release" },
        { label: "Release Checklist for Developers", href: "release-checklist-for-developers.html", icon: "REL", description: "Ship safer releases with version notes, migrations, monitoring, smoke tests and support handoff.", keywords: "release checklist developers deployment" }
      ]
    },
    {
      title: "Observability",
      mode: "observe",
      description: "Keep logs, health checks, uptime monitors and reliability signals actionable.",
      links: [
        { label: "Log Levels", href: "log-levels-guide.html", icon: "LOG", description: "Choose debug, info, warn and error levels so production logs stay useful during incidents.", keywords: "log levels guide debug info warn error" },
        { label: "Structured Logging", href: "structured-logging-guide.html", icon: "JSON", description: "Design JSON logs with correlation IDs, event names, user-safe fields and searchable incident context.", keywords: "structured logging json correlation id" },
        { label: "Application Health Check", href: "application-health-check-guide.html", icon: "HEALTH", description: "Design health endpoints that separate liveness, readiness, dependencies and degraded service states.", keywords: "application health check liveness readiness" },
        { label: "Uptime Monitoring Checklist", href: "uptime-monitoring-checklist.html", icon: "UP", description: "Monitor public endpoints, APIs, certificates and user-visible flows without creating noisy alerts.", keywords: "uptime monitoring checklist api certificate" },
        { label: "Error Budget and SLO", href: "error-budget-slo-guide.html", icon: "SLO", description: "Use SLOs and error budgets to explain reliability work, incidents and release risk.", keywords: "error budget slo guide reliability" }
      ]
    },
    {
      title: "Cloud Deployment",
      mode: "cloud",
      description: "Prepare DNS, HTTPS, static hosting, platform environment variables and CDN cache changes.",
      links: [
        { label: "Cloudflare DNS Deployment", href: "cloudflare-dns-deployment-guide.html", icon: "CF", description: "Prepare Cloudflare DNS, proxy mode, SSL settings, redirects and verification before launching a site.", keywords: "cloudflare dns deployment ssl proxy" },
        { label: "Vercel Environment Variables", href: "vercel-environment-variables-guide.html", icon: "VC", description: "Debug Vercel environment variables across preview, production and local development builds.", keywords: "vercel environment variables production preview" },
        { label: "Static Site Deployment Checklist", href: "static-site-deployment-checklist.html", icon: "STATIC", description: "Launch static sites with canonical URLs, sitemap, robots, HTTPS, analytics and cache checks.", keywords: "static site deployment checklist sitemap https" },
        { label: "GitHub Pages Custom Domain", href: "github-pages-custom-domain-guide.html", icon: "PAGES", description: "Connect a custom domain to GitHub Pages with A records, CNAME, HTTPS and DNS propagation checks.", keywords: "github pages custom domain cname a record https" },
        { label: "SSL Renewal Debugging", href: "ssl-renewal-debugging-guide.html", icon: "SSL", description: "Debug SSL renewal, certificate chains, DNS validation, rate limits and expired HTTPS endpoints.", keywords: "ssl renewal debugging certificate dns validation" },
        { label: "CDN Cache Purge", href: "cdn-cache-purge-guide.html", icon: "CDN", description: "Purge CDN cache safely while preserving user performance, asset versioning and rollout evidence.", keywords: "cdn cache purge guide asset versioning" },
        { label: "Robots.txt and Sitemap Launch", href: "robots-txt-sitemap-launch-guide.html", icon: "BOT", description: "Review robots.txt, sitemap URLs, canonical targets and indexing signals before a public launch.", keywords: "robots txt sitemap launch canonical indexing" }
      ]
    },
    // Formalint expanded domain groups end
    {
      title: "Hardware & Capacity",
      mode: "hardware",
      description: "Connect CPU, memory, disk and network symptoms to database and application incidents.",
      links: [
        { label: "Hardware Diagnostics", href: "hardware-diagnostics-guide.html", icon: "HW", description: "Run safe Windows and Linux checks for CPU, RAM, disks, IO and network pressure.", keywords: "hardware diagnostics cpu memory disk io network windows linux dba capacity" }
      ]
    },
    {
      title: "Reference",
      mode: "learn",
      description: "Read original guides that explain when each formatter, linter or validator is the right tool.",
      links: [
        { label: "All Tools", href: "tools.html", icon: "ALL", description: "Browse the complete Formalint tool directory." },
        { label: "Guides", href: "guides.html", icon: "DOC", description: "Start from the full reference library." },
        { label: "Forum", href: "forum.html", icon: "CHAT", description: "Open the local-first Formalint developer forum." },
        { label: "Complete Regex Guide", href: "complete-regex-guide.html", icon: "RX", description: "Learn regex fundamentals and testing discipline." },
        { label: "Data Formats Guide", href: "data-formats-guide.html", icon: "FMT", description: "Compare JSON, XML and YAML tradeoffs." },
        { label: "API Handbook", href: "api-debugging-handbook.html", icon: "API", description: "Follow a repeatable API debugging process." },
        { label: "Data Validation", href: "developer-data-validation-guide.html", icon: "VAL", description: "Separate syntax checks from business validation." },
        { label: "Formatter vs Linter", href: "formatter-linter-validator-guide.html", icon: "LINT", description: "Understand formatter, linter and validator responsibilities." },
        { label: "Safe Tools", href: "safe-online-dev-tools.html", icon: "SEC", description: "Know what not to paste into online utilities." },
        { label: "How Formalint Works", href: "how-formalint-works.html", icon: "OPS", description: "Read privacy, local-first and maintenance notes." }
      ]
    }
  ];

  var railModes = [
    {
      mode: "data",
      icon: "{ }",
      label: "Data tools",
      description: "Format, convert and inspect structured data.",
      tip: "Start here when a payload is hard to read, compare or validate.",
      href: "index.html",
      workflow: [
        "Paste only safe sample data, not secrets or customer records.",
        "Format or lint the payload before changing business logic.",
        "Compare schema, diff or conversion output when structure looks suspicious.",
        "Copy the clean result back into your local editor and review it there."
      ]
    },
    {
      mode: "regex",
      icon: ".*",
      label: "Regex lab",
      description: "Test patterns and validation examples.",
      tip: "Use this mode to check matches, groups, edge cases and realistic validation limits.",
      href: "regex-tester.html",
      workflow: [
        "Write the smallest pattern that proves the exact match you need.",
        "Test valid, invalid, empty and long examples before using it in production.",
        "Check capture groups separately from the full match.",
        "Move strict business validation into code when regex becomes too clever."
      ]
    },
    {
      mode: "api",
      icon: "API",
      label: "API debugging",
      description: "Debug curl requests, auth, webhooks, pagination, contracts, status codes, headers, CORS, cache, security, tokens and schedules.",
      tip: "Use this mode when a request fails and you need reproducible curl evidence, auth checks, webhook delivery notes, pagination proof, OpenAPI contract checks and browser headers.",
      href: "api-debugging-checklist.html",
      workflow: [
        "Record method, URL, status code, correlation id and environment first.",
        "Use curl to capture headers, response body, redirects and timing without browser noise.",
        "Check authentication, webhook delivery, pagination, OpenAPI contract drift, CORS, cache, security headers, payload shape and retry behavior separately.",
        "Decode timestamps or JWT claims only from safe non-sensitive samples.",
        "Write the final cause and fix note so the issue is searchable later."
      ]
    },
    {
      mode: "learn",
      icon: "?",
      label: "Guides",
      description: "Open original guides and safety references.",
      tip: "Use this mode when you need the why behind a formatter, linter or validator.",
      href: "guides.html",
      workflow: [
        "Choose the guide that matches the decision you are making.",
        "Confirm whether you need formatting, linting, parsing or validation.",
        "Use the safety guidance before pasting data into any web tool.",
        "Return to the matching Formalint tool once the workflow is clear."
      ]
    },
    {
      mode: "ops",
      icon: ">_",
      label: "Shell & DBA ops",
      description: "Use command-line and Linux web console references.",
      tip: "Use this mode when you need repeatable shell commands, DBA checks or a Cockpit server console setup.",
      href: "terminal-workflows-for-developers.html",
      workflow: [
        "Pick the shell that matches the host: CMD or PowerShell for Windows, Git Bash for Git habits, Bash for Linux servers.",
        "Run read-only discovery commands before changing packages, services, firewall rules or database settings.",
        "Use Cockpit for browser-based Linux visibility, then keep privileged changes deliberate and logged.",
        "Document the final commands so another DBA can repeat the setup safely."
      ]
    },
    {
      mode: "os",
      icon: "OS",
      label: "OS admin",
      description: "Choose Windows or Linux operating-system workflows.",
      tip: "Use this mode first when the host operating system decides which commands, logs and service tools are available.",
      href: "windows-admin-command-guide.html",
      workflow: [
        "Identify the host operating system and shell before copying commands.",
        "Use Windows tools for services, Event Viewer, PowerShell networking and SQL Server hosts.",
        "Use Linux tools for systemd, journal logs, sockets, packages, mounts and permissions.",
        "Keep platform-specific findings in the incident note so handoff is repeatable."
      ]
    },
    {
      mode: "db",
      icon: "DB",
      label: "Database ops",
      description: "Inspect PostgreSQL, MySQL, Redis and SQL-side operational evidence.",
      tip: "Use this mode when a slow API, failing job or blocked deployment may really be a database connection, lock, cache, storage or backup issue.",
      href: "postgresql-dba-checklist.html",
      workflow: [
        "Confirm connection identity and server version before running diagnostic SQL.",
        "Check sessions, locks, cache health, database size and recent errors with read-only commands.",
        "Separate SQL readability from database health, Redis behavior, backup and restore evidence.",
        "Save commands and timestamps so the DBA handoff is repeatable."
      ]
    },
    {
      mode: "code",
      icon: "</>",
      label: "Software",
      description: "Inspect PHP, Java, Python, Node.js and runtime-level developer systems.",
      tip: "Use this mode when the problem might be a runtime, dependency, package, web server or environment-variable issue.",
      href: "php-runtime-guide.html",
      workflow: [
        "Check runtime version and executable path before changing code.",
        "Confirm package manager state, extensions and environment variables.",
        "Separate CLI behavior from service behavior for PHP, Java, Python and Node.js jobs.",
        "Write the exact runtime evidence beside the failing request or deployment."
      ]
    },
    {
      mode: "community",
      icon: "CHAT",
      label: "Forum",
      description: "Open the Softest developer forum workspace.",
      tip: "Use this mode to draft safe questions, bug reports and minimal reproductions without account tracking.",
      href: "forum.html",
      workflow: [
        "Use a local Softest handle instead of a real username.",
        "Remove secrets, customer data, tokens and private URLs before writing.",
        "Turn the question into a minimal reproduction or template when possible.",
        "Copy the final note into your team system or future public forum backend."
      ]
    },
    {
      mode: "hardware",
      icon: "HW",
      label: "Hardware",
      description: "Inspect capacity, IO and host-level pressure.",
      tip: "Use this mode when slow queries, timeouts or service failures may be caused by CPU, memory, disk or network pressure.",
      href: "hardware-diagnostics-guide.html",
      workflow: [
        "Check CPU, memory, disk and network before tuning application code.",
        "Correlate host pressure with database slow queries and application timeouts.",
        "Keep destructive stress tests out of production unless approved.",
        "Document capacity evidence with timestamps and host names."
      ]
    }
  ];

  function currentPageName() {
    var path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function sidebarResourceList() {
    var resources = [];
    sidebarGroups.forEach(function (group) {
      group.links.forEach(function (link) {
        resources.push({
          label: link.label,
          href: link.href,
          icon: link.icon,
          description: link.description || "",
          keywords: link.keywords || "",
          group: group.title,
          mode: group.mode
        });
      });
    });
    return resources;
  }

  function readStoredJson(key, fallback) {
    try {
      var value = window.localStorage ? window.localStorage.getItem(key) : null;
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStoredJson(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      // Browser privacy modes can disable localStorage; Formalint still works without recents.
    }
  }

  function rememberResource(href) {
    if (!href) {
      return;
    }
    var existing = readStoredJson("formalintRecentTools", []);
    var updated = [href].concat(
      existing.filter(function (item) {
        return item !== href;
      })
    );
    writeStoredJson("formalintRecentTools", updated.slice(0, 6));
  }

  function recentResources(resources) {
    var hrefs = readStoredJson("formalintRecentTools", []);
    return hrefs
      .map(function (href) {
        return resources.filter(function (resource) {
          return resource.href === href;
        })[0];
      })
      .filter(Boolean);
  }

  function buildSidebarLink(link, pageName) {
    var isActive = link.href === pageName || (pageName === "" && link.href === "index.html");
    return (
      '<a class="sidebar-link' +
      (isActive ? " active" : "") +
      '" href="' +
      escapeHtml(link.href) +
      '">' +
      '<span class="sidebar-icon" aria-hidden="true">' +
      escapeHtml(link.icon) +
      "</span>" +
      '<span class="sidebar-link-copy"><span>' +
      escapeHtml(link.label) +
      "</span><small>" +
      escapeHtml(link.description || "") +
      "</small></span>" +
      "</a>"
    );
  }

  function setSidebarGroupOpen(group, isOpen) {
    if (!group) {
      return;
    }
    var button = $(".sidebar-group-toggle", group);
    var state = Boolean(isOpen);
    group.classList.toggle("open", state);
    if (button) {
      button.setAttribute("aria-expanded", state ? "true" : "false");
    }
  }

  function collapseSidebarGroups(sidebar) {
    $$(".sidebar-group", sidebar).forEach(function (group) {
      setSidebarGroupOpen(group, false);
    });
  }

  function buildSidebarGroup(group, index, pageName) {
    var groupId = "formalint-sidebar-group-" + index;
    return (
      '<section class="sidebar-group" data-sidebar-mode="' +
      escapeHtml(group.mode) +
      '">' +
      '<button class="sidebar-group-toggle" type="button" data-sidebar-group-toggle aria-expanded="false" aria-controls="' +
      groupId +
      '">' +
      '<span class="sidebar-group-heading">' +
      escapeHtml(group.title) +
      "</span>" +
      '<span class="sidebar-group-count">' +
      group.links.length +
      "</span>" +
      '<span class="sidebar-group-caret" aria-hidden="true">+</span>' +
      "</button>" +
      '<div class="sidebar-group-content" id="' +
      groupId +
      '">' +
      '<p class="sidebar-group-description">' +
      escapeHtml(group.description) +
      "</p>" +
      group.links
        .map(function (link) {
          return buildSidebarLink(link, pageName);
        })
        .join("") +
      "</div>" +
      "</section>"
    );
  }

  function detectInitialMode(pageName) {
    var matchedMode = "data";
    sidebarGroups.forEach(function (group) {
      group.links.forEach(function (link) {
        if (link.href === pageName) {
          matchedMode = group.mode;
        }
      });
    });
    return matchedMode;
  }

  function modeDetails(mode) {
    return (
      railModes.filter(function (item) {
        return item.mode === mode;
      })[0] || railModes[0]
    );
  }

  function activateRailMode(mode, sidebar, openGroups) {
    var root = sidebar || document.querySelector(".app-sidebar");
    if (!root) {
      return;
    }

    root.setAttribute("data-active-mode", mode);
    $$(".rail-mark", root).forEach(function (button) {
      var isActive = button.getAttribute("data-rail-mode") === mode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    $$(".sidebar-group", root).forEach(function (group) {
      var isActiveGroup = group.getAttribute("data-sidebar-mode") === mode;
      group.classList.toggle("mode-focused", isActiveGroup);
      if (openGroups) {
        setSidebarGroupOpen(group, isActiveGroup);
      }
    });

    var details = modeDetails(mode);
    var modeCard = $(".sidebar-mode-card", root);
    if (modeCard) {
      modeCard.innerHTML =
        '<span class="mode-kicker">Active mode</span>' +
        "<strong>" +
        escapeHtml(details.label) +
        "</strong>" +
        "<p>" +
        escapeHtml(details.tip) +
        "</p>" +
        '<div class="sidebar-mode-actions">' +
        '<a href="' +
        escapeHtml(details.href) +
        '">Open starter</a>' +
        '<button type="button" data-copy-workflow="' +
        escapeHtml(details.mode) +
        '">Copy workflow</button>' +
        "</div>";
    }

    var activeGroup = $('.sidebar-group[data-sidebar-mode="' + mode + '"]', root);
    if (openGroups && activeGroup && root.querySelector(".sidebar-panel")) {
      activeGroup.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  function workflowText(mode) {
    var details = modeDetails(mode);
    return (
      details.label +
      " workflow\n" +
      details.workflow
        .map(function (step, index) {
          return index + 1 + ". " + step;
        })
        .join("\n")
    );
  }

  var paletteWorkflows = [
    {
      title: "Clean a broken API payload",
      mode: "data",
      href: "index.html",
      steps: "Format JSON, compare with schema, convert CSV only after the structure is trusted."
    },
    {
      title: "Validate an email pattern",
      mode: "regex",
      href: "regex-email-validator.html",
      steps: "Test realistic valid, invalid and edge case addresses before shipping a regex."
    },
    {
      title: "Debug a failing request",
      mode: "api",
      href: "curl-api-debugging-cheatsheet.html",
      steps: "Capture curl headers, timing, auth context, CORS preflight and fix notes in one pass."
    },
    {
      title: "Use web tools safely",
      mode: "learn",
      href: "safe-online-dev-tools.html",
      steps: "Remove secrets, customer data and production tokens before using browser tools."
    },
    {
      title: "Prepare a Linux DBA console",
      mode: "ops",
      href: "linux-cockpit-server-guide.html",
      steps: "Install Cockpit, open port 9090 only where needed, then verify services and storage."
    },
    {
      title: "Choose the right OS path",
      mode: "os",
      href: "windows-admin-command-guide.html",
      steps: "Start with Windows or Linux, then inspect services, logs, ports and disks in the native shell."
    },
    {
      title: "Check a runtime before code",
      mode: "code",
      href: "php-runtime-guide.html",
      steps: "Verify PHP or Java versions, package managers, extensions and service environment before editing code."
    },
    {
      title: "Rule out hardware pressure",
      mode: "hardware",
      href: "hardware-diagnostics-guide.html",
      steps: "Check CPU, memory, IO, disk and network signals before blaming SQL or API logic."
    }
  ];

  function initCopyCodeButtons(root) {
    $$("[data-copy-code]", root || document).forEach(function (button) {
      if (button.getAttribute("data-copy-bound") === "true") {
        return;
      }
      button.setAttribute("data-copy-bound", "true");
      button.addEventListener("click", function () {
        var block = button.closest(".command-block");
        var code = block ? $("code", block) : null;
        if (!code) {
          return;
        }
        copyText(code.textContent).then(function () {
          var oldText = button.textContent;
          button.textContent = "Copied";
          window.setTimeout(function () {
            button.textContent = oldText;
          }, 1300);
        });
      });
    });
  }

  function createCommandPalette(sidebar) {
    if (document.querySelector(".command-palette")) {
      return;
    }

    var resources = sidebarResourceList();
    var activeIndex = 0;
    var currentResults = [];
    var lastFocused = null;
    var palette = document.createElement("div");
    palette.className = "command-palette";
    palette.hidden = true;
    palette.innerHTML =
      '<div class="command-backdrop" data-close-command-palette></div>' +
      '<section class="command-panel" role="dialog" aria-modal="true" aria-labelledby="formalintCommandTitle">' +
      '<div class="command-header">' +
      '<div><span class="command-kicker">Formalint console</span><h2 id="formalintCommandTitle">Command palette</h2></div>' +
      '<button class="command-close" type="button" data-close-command-palette aria-label="Close command palette">Esc</button>' +
      "</div>" +
      '<label class="command-input-wrap" for="formalintCommandInput"><span aria-hidden="true">/</span><input id="formalintCommandInput" type="search" aria-label="Search tools and guides" autocomplete="off" placeholder="Search a tool, guide, regex, JWT, YAML, SQL..."></label>' +
      '<div class="command-results" role="listbox" aria-label="Formalint command results"></div>' +
      '<div class="command-workflows" aria-label="Suggested developer workflows"></div>' +
      "</section>";
    document.body.appendChild(palette);

    var input = $("#formalintCommandInput", palette);
    var resultsEl = $(".command-results", palette);
    var workflowsEl = $(".command-workflows", palette);

    function scoreResource(resource, query) {
      var haystack = [resource.label, resource.description, resource.keywords, resource.group, resource.icon].join(" ").toLowerCase();
      var tokens = query.split(/\s+/).filter(Boolean);
      var score = 0;
      tokens.forEach(function (token) {
        if (resource.label.toLowerCase().indexOf(token) !== -1) {
          score += 6;
        }
        if (resource.href.toLowerCase().indexOf(token) !== -1) {
          score += 4;
        }
        if (haystack.indexOf(token) !== -1) {
          score += 2;
        }
      });
      if (resource.href === currentPageName()) {
        score += 1;
      }
      return tokens.length && tokens.every(function (token) { return haystack.indexOf(token) !== -1 || resource.href.toLowerCase().indexOf(token) !== -1; }) ? score : 0;
    }

    function renderResults(query) {
      var normalized = String(query || "").trim().toLowerCase();
      if (normalized) {
        currentResults = resources
          .map(function (resource) {
            return { resource: resource, score: scoreResource(resource, normalized) };
          })
          .filter(function (item) {
            return item.score > 0;
          })
          .sort(function (a, b) {
            return b.score - a.score || a.resource.label.localeCompare(b.resource.label);
          })
          .slice(0, 12)
          .map(function (item) {
            return item.resource;
          });
      } else {
        var recent = recentResources(resources);
        currentResults = recent.length ? recent.concat(resources.filter(function (resource) {
          return recent.every(function (recentItem) {
            return recentItem.href !== resource.href;
          });
        })).slice(0, 10) : resources.slice(0, 10);
      }

      activeIndex = Math.min(activeIndex, Math.max(currentResults.length - 1, 0));
      resultsEl.innerHTML =
        '<div class="command-section-title">' +
        escapeHtml(normalized ? currentResults.length + " matching resources" : recentResources(resources).length ? "Recent and recommended tools" : "Recommended tools") +
        "</div>" +
        (currentResults.length
          ? currentResults
              .map(function (resource, index) {
                return (
                  '<a class="command-result' +
                  (index === activeIndex ? " active" : "") +
                  (resource.href === currentPageName() ? " current" : "") +
                  '" role="option" aria-selected="' +
                  (index === activeIndex ? "true" : "false") +
                  '" href="' +
                  escapeHtml(resource.href) +
                  '" data-command-index="' +
                  index +
                  '">' +
                  '<span class="command-icon">' +
                  escapeHtml(resource.icon) +
                  "</span>" +
                  '<span class="command-copy"><strong>' +
                  escapeHtml(resource.label) +
                  "</strong><small>" +
                  escapeHtml(resource.group + " - " + resource.description) +
                  "</small></span>" +
                  '<span class="command-open">Open</span>' +
                  "</a>"
                );
              })
              .join("")
          : '<p class="command-empty">No matching tool yet. Try JSON, regex, email, JWT, XML, SQL, YAML or API.</p>');

      workflowsEl.innerHTML =
        '<div class="command-section-title">Suggested workflows</div>' +
        paletteWorkflows
          .map(function (workflow) {
            return (
              '<a class="command-workflow" href="' +
              escapeHtml(workflow.href) +
              '" data-command-workflow="' +
              escapeHtml(workflow.mode) +
              '">' +
              "<strong>" +
              escapeHtml(workflow.title) +
              "</strong><span>" +
              escapeHtml(workflow.steps) +
              "</span></a>"
            );
          })
          .join("");
    }

    function openPalette() {
      if (!palette.hidden) {
        if (input) input.focus();
        return;
      }
      lastFocused = document.activeElement;
      palette.hidden = false;
      document.body.classList.add("command-palette-open");
      renderResults(input ? input.value : "");
      window.setTimeout(function () {
        if (input && !palette.hidden) {
          input.focus();
          input.select();
        }
      }, 0);
    }

    function closePalette() {
      palette.hidden = true;
      document.body.classList.remove("command-palette-open");
      if (lastFocused && lastFocused.focus) {
        lastFocused.focus();
      }
    }

    function openActiveResult() {
      var resource = currentResults[activeIndex];
      if (!resource) {
        return;
      }
      rememberResource(resource.href);
      window.location.href = resource.href;
    }

    if (input) {
      input.addEventListener(
        "input",
        debounce(function () {
          activeIndex = 0;
          renderResults(input.value);
        }, 40)
      );
    }

    palette.addEventListener("click", function (event) {
      var closeTarget = event.target && event.target.closest ? event.target.closest("[data-close-command-palette]") : null;
      if (closeTarget) {
        closePalette();
        return;
      }
      var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (link) {
        rememberResource(link.getAttribute("href"));
      }
    });

    palette.addEventListener("mousemove", function (event) {
      var result = event.target && event.target.closest ? event.target.closest("[data-command-index]") : null;
      if (!result) {
        return;
      }
      activeIndex = Number(result.getAttribute("data-command-index")) || 0;
      renderResults(input ? input.value : "");
    });

    document.addEventListener("keydown", function (event) {
      var isCommandShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (isCommandShortcut) {
        event.preventDefault();
        openPalette();
        return;
      }
      if (palette.hidden) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closePalette();
      } else if (event.key === "Tab") {
        var controls = $$("button, input, a[href]", palette).filter(function (element) {
          return !element.disabled && element.getClientRects().length;
        });
        var first = controls[0];
        var last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.target !== input) {
        // Preserve native Enter activation on the close button and resource links.
        return;
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        activeIndex = Math.min(activeIndex + 1, Math.max(currentResults.length - 1, 0));
        renderResults(input ? input.value : "");
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeIndex = Math.max(activeIndex - 1, 0);
        renderResults(input ? input.value : "");
      } else if (event.key === "Enter") {
        event.preventDefault();
        openActiveResult();
      }
    });

    $$("[data-open-command-palette]").forEach(function (button) {
      button.setAttribute("aria-label", "Open command palette");
      button.setAttribute("title", "Open command palette (Ctrl/Cmd K)");
    });

    document.addEventListener("click", function (event) {
      var opener = event.target && event.target.closest ? event.target.closest("[data-open-command-palette]") : null;
      if (opener) {
        openPalette();
        return;
      }
      var link = event.target && event.target.closest ? event.target.closest(".sidebar-link[href]") : null;
      if (link) {
        rememberResource(link.getAttribute("href"));
      }
    });
  }

  function filterSidebarLinks(sidebar, query) {
    var normalized = String(query || "").trim().toLowerCase();
    var visibleCount = 0;
    var totalCount = sidebarResourceList().length;

    $$(".sidebar-link", sidebar).forEach(function (link) {
      var haystack = link.textContent.toLowerCase();
      var isVisible = !normalized || haystack.indexOf(normalized) !== -1;
      link.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    $$(".sidebar-group", sidebar).forEach(function (group) {
      var hasVisibleLink = $$(".sidebar-link", group).some(function (link) {
        return !link.hidden;
      });
      group.hidden = Boolean(normalized && !hasVisibleLink);
      setSidebarGroupOpen(group, Boolean(normalized && hasVisibleLink));
    });

    var empty = $(".sidebar-search-empty", sidebar);
    if (empty) {
      empty.hidden = !normalized || visibleCount > 0;
    }

    var count = $(".sidebar-search-count", sidebar);
    if (count) {
      count.textContent = normalized ? visibleCount + " matches" : "Search " + totalCount + " tools and guides";
    }

    var modeCard = $(".sidebar-mode-card", sidebar);
    if (modeCard && normalized) {
      modeCard.innerHTML =
        '<span class="mode-kicker">Search results</span>' +
        "<strong>" +
        visibleCount +
        " matching resources</strong>" +
        "<p>Search checks tool names and short explanations, so you can jump from a debugging symptom to the right Formalint page faster.</p>";
    } else if (modeCard) {
      collapseSidebarGroups(sidebar);
      activateRailMode(sidebar.getAttribute("data-active-mode") || "data", sidebar, false);
    }
  }

  function initAppSidebar() {
    if (document.querySelector(".app-sidebar")) {
      document.body.classList.add("with-app-sidebar");
      initCopyCodeButtons(document);
      return;
    }

    var pageName = currentPageName();
    var activeMode = detectInitialMode(pageName);
    var sidebar = document.createElement("aside");
    sidebar.className = "app-sidebar";
    sidebar.setAttribute("aria-label", "Formalint workspace navigation");
    sidebar.innerHTML =
      '<div class="sidebar-rail" aria-label="Workspace modes">' +
      '<button class="rail-mark rail-command" type="button" data-open-command-palette title="Open command palette - Ctrl K"><span aria-hidden="true">K</span><span class="sr-only">Open command palette</span></button>' +
      railModes
        .map(function (item) {
          return (
            '<button class="rail-mark" type="button" data-rail-mode="' +
            escapeHtml(item.mode) +
            '" aria-pressed="false" title="' +
            escapeHtml(item.label + " - " + item.description) +
            '"><span aria-hidden="true">' +
            escapeHtml(item.icon) +
            '</span><span class="sr-only">' +
            escapeHtml(item.label) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>" +
      '<nav class="sidebar-panel">' +
      '<div class="sidebar-brandline"><strong>Formalint</strong><span>Developer console</span><p>Choose a mode on the left, then open the exact tool or guide for the debugging task.</p></div>' +
      '<div class="sidebar-search"><label for="formalintSidebarSearch">Find a tool</label><input id="formalintSidebarSearch" type="search" autocomplete="off" placeholder="Search JSON, regex, JWT..."><button class="sidebar-command-button" type="button" data-open-command-palette><span>Command palette</span><kbd>Ctrl K</kbd></button><span class="sidebar-search-count">Search ' +
      sidebarResourceList().length +
      ' tools and guides</span></div>' +
      '<div class="sidebar-mode-card" aria-live="polite"></div>' +
      sidebarGroups
        .map(function (group, index) {
          return buildSidebarGroup(group, index, pageName);
        })
        .join("") +
      '<p class="sidebar-search-empty" hidden>No matching Formalint tool yet. Try JSON, regex, API, JWT, YAML or SQL.</p>' +
      '<div class="sidebar-footer"><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a></div>' +
      "</nav>";

    var header = document.querySelector(".site-header");
    document.body.insertBefore(sidebar, header ? header.nextSibling : document.body.firstChild);
    document.body.classList.add("with-app-sidebar");
    $$(".rail-mark[data-rail-mode]", sidebar).forEach(function (button) {
      button.addEventListener("click", function () {
        var search = $("#formalintSidebarSearch", sidebar);
        if (search) {
          search.value = "";
          filterSidebarLinks(sidebar, "");
        }
        activateRailMode(button.getAttribute("data-rail-mode"), sidebar, true);
      });
    });
    var searchInput = $("#formalintSidebarSearch", sidebar);
    if (searchInput) {
      searchInput.addEventListener(
        "input",
        debounce(function () {
          filterSidebarLinks(sidebar, searchInput.value);
        }, 80)
      );
    }
    sidebar.addEventListener("click", function (event) {
      var groupToggle = event.target && event.target.closest ? event.target.closest("[data-sidebar-group-toggle]") : null;
      if (groupToggle) {
        var group = groupToggle.closest(".sidebar-group");
        setSidebarGroupOpen(group, !group.classList.contains("open"));
        return;
      }

      var target = event.target && event.target.closest ? event.target.closest("[data-copy-workflow]") : null;
      if (!target) {
        return;
      }
      var mode = target.getAttribute("data-copy-workflow");
      copyText(workflowText(mode)).then(function () {
        var oldText = target.textContent;
        target.textContent = "Copied";
        window.setTimeout(function () {
          target.textContent = oldText;
        }, 1300);
      });
    });
    document.addEventListener("keydown", function (event) {
      var tagName = event.target && event.target.tagName;
      var isTyping = tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT";
      if (event.key === "/" && !isTyping && searchInput) {
        event.preventDefault();
        searchInput.focus();
      }
    });
    createCommandPalette(sidebar);
    initCopyCodeButtons(document);
    activateRailMode(activeMode, sidebar, false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAppSidebar);
  } else {
    initAppSidebar();
  }

  window.DevKit = {
    $: $,
    $$: $$,
    escapeHtml: escapeHtml,
    byteSize: byteSize,
    formatBytes: formatBytes,
    lineCount: lineCount,
    setStatus: setStatus,
    renderMetrics: renderMetrics,
    downloadText: downloadText,
    copyText: copyText,
    debounce: debounce
  };
})();

