# NanaAI Knowledge Library and MCP Integration Catalogue

Updated: 25 December 2026

## What is installed by the knowledge-pack loader

On first load after the updated application is served, knowledge-packs.js seeds 23 enabled specialist skills into the existing local Extension Studio registry. It preserves existing custom skills and does not overwrite edits or duplicates. The skills are passed into Nana's task and chat context when relevant. They provide reasoning standards, source directories, and reading lists; they do not contain complete copyrighted books or a private subscription to databases.

### 23 disciplines

1. Research, critical thinking and source verification
2. Personal finance, financial literacy and investing
3. Wealth creation, entrepreneurship and business building
4. Accounting, audit, tax and corporate finance
5. Bible, biblical studies and Christian theology
6. Artificial intelligence, machine learning and generative AI
7. Computer science, software engineering and systems
8. Cybersecurity, privacy and digital safety
9. Data analytics, statistics and business intelligence
10. Economics, public policy and global development
11. Law, governance, ethics and compliance
12. Health sciences, public health and human biology
13. Education, teaching, learning and instructional design
14. Leadership, management, communication and human resources
15. Mathematics, physics, chemistry and scientific method
16. Engineering, energy, infrastructure and applied technology
17. Agriculture, food systems and environment
18. History, geography, culture and international relations
19. Careers, professional practice and workplace excellence
20. Project management, operations and quality improvement
21. MCP, plugins, APIs and knowledge tool integration
22. Ethics, philosophy, logic and decision-making
23. Power, strategy, influence and human behaviour

Each pack includes an activation description, a compact specialist method, recommended books, and source directories. The knowledge prompt content is 16,356 characters and remains under the 24,000-character cap in the current NanaAI system-prompt builder. New user-installed skills may use the remaining space; if it is exceeded, later skills may be truncated and the prompt budget should be revisited.

## Reading and source collections

The packs recommend books such as:

- Research: The Craft of Research; How to Read a Book; Calling Bullshit.
- Finance: The Psychology of Money; The Intelligent Investor; A Random Walk Down Wall Street; The Little Book of Common Sense Investing.
- Entrepreneurship: The Lean Startup; The E-Myth Revisited; The Personal MBA; The Millionaire Next Door.
- Bible: How to Read the Bible for All Its Worth; The New Testament in Its World; Introduction to the Old Testament.
- AI: Artificial Intelligence: A Modern Approach; Deep Learning; Hands-On Machine Learning; The Alignment Problem.
- Software: The Pragmatic Programmer; Designing Data-Intensive Applications; Code; Clean Code.
- Cybersecurity: Security Engineering; Threat Modeling.
- Data: The Art of Statistics; Storytelling with Data; Python for Data Analysis.
- Economics: Poor Economics; The Undercover Economist; Economics.
- Education: Make It Stick; Understanding by Design; How Learning Works.
- Leadership: The Effective Executive; High Output Management; Crucial Conversations.
- Science: How to Solve It; University Physics; Chemistry: The Central Science.
- Engineering: The Design of Everyday Things; Materials Science and Engineering; Sustainable Energy—Without the Hot Air.
- Project management: The Goal; The Checklist Manifesto; Measure What Matters.
- Power and strategy: The 48 Laws of Power; The Laws of Human Nature; The 33 Strategies of War; Mastery; The 50th Law; The Art of Seduction; The Daily Laws; The Law of the Sublime.

Robert Greene's books are recommended reading, not included full-text content. Study them critically alongside established work on negotiation, social psychology, organisational behaviour and ethics. Treat strategic ideas as tools for understanding and self-protection, not as blanket permission to manipulate others.

These are reading recommendations, not included full-text books. Obtain books from libraries, publishers, legitimate ebook stores, or authorised institutional subscriptions. Public-domain/open educational resources are preferred for full-text ingestion.

## Open and authoritative source directories

- Ghana finance and economy: Bank of Ghana, SEC Ghana, Ghana Stock Exchange, Ghana Revenue Authority, Ghana Statistical Service, SSNIT and African Development Bank.
- Bible and theology: STEP Bible, BibleProject, Bible Gateway, Bible.com and Bible Odyssey. Translation licensing still applies.
- AI and technology: arXiv, Hugging Face documentation, official OpenAI and Google AI developer documentation, MDN, Microsoft Learn and GitHub Docs.
- Research: Crossref, OpenAlex, Semantic Scholar, DOAJ, PubMed and Cochrane Library.
- Cybersecurity: CISA, OWASP, NIST and national cyber-security agencies.
- Education: UNESCO, What Works Clearinghouse, OpenStax and Khan Academy.
- Science and climate: Nature, Science, PhET, IPCC, FAO and IEA.
- Ghana law and governance: GhanaLII, Parliament of Ghana and Judicial Service of Ghana. Always check current jurisdiction-specific law.

### OpenStax open textbook collection

OpenStax is a useful first source for a lawful, broad educational library. Its current catalogue includes titles in mathematics, science, business and social sciences. A starter collection for Nana's subject index should include:

- Finance and business: Principles of Finance; Financial Accounting; Managerial Accounting; Introduction to Business; Entrepreneurship; Business Ethics; Business Law I Essentials; Organizational Behavior.
- Mathematics and data: Introductory Statistics 2e; College Algebra 2e; Calculus (Volumes 1–3).
- Computing: Introduction to Computer Science (where available in the catalogue).
- Health and life sciences: Biology 2e; Anatomy and Physiology 2e; Chemistry 2e; Microbiology.
- Physical sciences and engineering foundations: University Physics (Volumes 1–3); College Physics 2e; Astronomy 2e.
- Social sciences: Psychology; Sociology.

Catalogue: https://openstax.org/subjects

**Important licence restriction:** OpenStax states that its textbooks are generally licensed CC BY-NC-SA 4.0. Attribution is required, adaptations must be shared under the same licence, and the NonCommercial condition means the material must not be used commercially without separate permission. Preserve the attribution and book-specific licence metadata for every ingested item. Do not bundle, resell, or use these texts in a commercial NanaAI service unless OpenStax grants the necessary permission. Check each title's own licence and attribution before ingestion; never assume every item in the catalogue has identical terms.

Licence details: https://help.openstax.org/s/article/Licensing-information-for-OpenStax-textbooks

The source URLs are a curated starting directory, not a claim that each page has been live-checked in this commit. Nana should verify freshness, authorship and the actual page before citing it.

## MCP and plugin candidates (catalogue only)

The following projects are candidates for evaluation, not connected services. Their Git repositories are not hosted MCP endpoints. Nana's current extension manager connects only to a reachable HTTPS Streamable HTTP endpoint through the authenticated NanaCore gateway. Local stdio servers require the native desktop gateway and cannot be activated by pasting a repository URL. The official MCP Registry is a metadata catalogue in preview, not a server that provides tools itself: https://registry.modelcontextprotocol.io/ .

- Microsoft Learn documentation MCP (official remote endpoint): https://learn.microsoft.com/api/mcp
- GitHub MCP server (official remote endpoint): https://api.githubcopilot.com/mcp (authentication required); source repository: https://github.com/github/github-mcp-server
- MCP reference servers (official): https://github.com/modelcontextprotocol/servers
- Microsoft Playwright MCP: https://github.com/microsoft/playwright-mcp
- Context7: https://github.com/upstash/context7
- arXiv MCP server (community project; independently review before use): https://github.com/blazickjp/arxiv-mcp-server

Before connecting any server, review publisher, source code, release activity, licence, security advisories, deployment method, authentication and data handling. For Streamable HTTP, validate Origin headers, bind local servers only to loopback, require authentication where appropriate, and never put bearer tokens in URL query strings. Follow the current MCP protocol version and negotiate compatibility rather than assuming older transport behavior. Start with read-only scopes. Do not enable shell, arbitrary filesystem, delete, email-send, payment, investment trading or publishing actions by default. Require explicit user confirmation, visible results and audit logs. Never store access tokens in the skill library.

## Technical changes

- knowledge-packs.js: 23 curated knowledge packs.
- reading-library.js: searchable Robert Greene book catalogue with aliases, theme matching, original summaries and publisher access links; matched records are automatically supplied to ordinary chat prompts.
- index.html: Reading Library search panel and automatic book-query context injection; reading-related prompts bypass the generic task endpoint so they are answered in chat.
- sw.js: app shell cache v7 includes the reading library module.
- scripts/check-reading-library.cjs: validates catalogue records, law-number lookup, theme/alias matching, chat retrieval and publisher links.
- extensions/manager.js: one-time seed into the local skills registry; preserves existing user skills.
- index.html: loads the pack catalogue before the extension manager.
- sw.js: shell cache v6 includes the new knowledge packs and desktop workspace.
- scripts/check-knowledge-packs.cjs: validates unique IDs/names, pack structure, source URL format, and prompt budget.

## Acceptance limitations

The knowledge packs are authored locally and syntax/structure tested. The live browser must load the new deployment before they appear in Extension Studio. No third-party MCP endpoint has been connected or authenticated by this work. The current frontend API still depends on the existing NanaCore/Render backend. Full-text ingestion of copyrighted books requires licensed source material. The chat catalogue supplies original summaries and authorised publisher links; users can attach legally obtained excerpts for precise text-based analysis. Persistent cross-device book storage, semantic search over a large uploaded corpus, source refresh automation, remote MCP hosting and native stdio MCP execution remain separate work.
