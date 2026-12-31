// Adds the new sections and settings to your content and keeps everything you wrote.
// Safe to run more than once: node upgrade.mjs
import { readFile, writeFile } from 'node:fs/promises';
const file = new URL('content/content.json', import.meta.url), c = JSON.parse(await readFile(file, 'utf8')), did = [];
const add = (what, fn) => { fn(); did.push(what); };
if ((c.version || 0) < 4) {
  if (!c.site.theme) add('colour themes', () => { c.site.theme = 'gargantua'; c.site.themePicker = true; });
  if (!c.layout.some(s => s.id === 'quotes')) add('quotes section', () => c.layout.splice(-1, 0, { id: 'quotes', nav: 'Quotes', show: true }));
  c.profile.resumeLink ??= '';
  const has = t => c.extra.some(s => s.title.replace(/\*/g, '') === t.replace(/\*/g, ''));
  if (!has('Right now')) add('"Right now" section', () => c.extra.unshift({ title: 'Right *now*', text: '', style: 'cards', hidden: false, items: [
    { title: 'Studying', subtitle: 'M.Tech Data Science, SRM', when: 'Since Aug 2025', text: 'CGPA 9.00 out of 10 so far.', link: '', points: [], tags: [], image: '' },
    { title: 'Building', subtitle: 'Founding team, Devvit', when: 'Since Apr 2026', text: 'I lead the technical and community side of an early-stage startup.', link: '', points: [], tags: [], image: '' },
    { title: 'Looking for', subtitle: 'AI/ML roles and research', when: 'Open now', text: 'Teams that want a model taken all the way to a working product.', link: '#contact', points: [], tags: [], image: '' },
  ] }));
  if (!has('How I build')) add('"How I build" section', () => c.extra.splice(1, 0, { title: 'How I *build*', text: 'Habits you can see in the projects above.', style: 'cards', hidden: false, items: [
    { title: 'Always have a plan B', subtitle: '', when: '', text: 'AutoFlow AI moves from Groq to NVIDIA NIM to Gemini when a provider hits its limit. ClashLab moves from Gemini to Groq.', link: '', points: [], tags: ['LLM fallback'], image: '' },
    { title: 'Compare before choosing', subtitle: '', when: '', text: 'For V-FAB I tested six regression algorithms with 5-fold cross-validation before picking CatBoost.', link: '', points: [], tags: ['Cross-validation'], image: '' },
    { title: 'Show the reason', subtitle: '', when: '', text: 'SHAP explains each water quality alert, and ResearchMind cites its sources.', link: '', points: [], tags: ['SHAP', 'Citations'], image: '' },
    { title: 'Finish the product', subtitle: '', when: '', text: 'Models go behind a FastAPI service and in front of real people, from React dashboards to a Unity 3D reactor.', link: '', points: [], tags: ['FastAPI', 'React', 'Unity 3D'], image: '' },
  ] }));
  c.version = 4;
}
if ((c.version || 0) < 5) {
  if (c.layout.some(s => s.id === 'insights')) add('removed the Insights section', () => { c.layout = c.layout.filter(s => s.id !== 'insights'); });
  delete c.insightsIntro;

  // Keywords. What you added stays, and what you had deleted does not come back.
  const G = (group, ...items) => ({ group, items, hidden: false });
  const before = ['Python', 'Java (OOPs)', 'JavaScript', 'SQL', 'C', 'Scikit-Learn', 'PyTorch', 'TensorFlow', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'NLP', 'Transformers', 'LangChain', 'RAG', 'Multi-Agent Systems', 'CrewAI', 'LLM Fine-tuning', 'Prompt Engineering', 'ChromaDB', 'Groq', 'Gemini API', 'NVIDIA NIM', 'XTTS', 'MLflow', 'Docker', 'Git', 'GitHub Actions', 'CI/CD', 'FastAPI', 'Flask', 'Apache Kafka (basic)', 'SQLAlchemy', 'SQLite', 'MySQL', 'MongoDB', 'ETL', 'React.js', 'Node.js', 'HTML', 'CSS', 'Bootstrap', 'REST APIs', 'Vite', 'JWT Auth', 'AWS', 'Linux', 'Streamlit', 'Postman', 'Bitbucket', 'Jetson Orin Nano', 'Raspberry Pi'];
  const next = [
    G('Programming', 'Python', 'SQL', 'Java (OOPs)', 'JavaScript', 'TypeScript', 'C'),
    G('Data science and analytics', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Recharts', 'Exploratory Data Analysis', 'Statistical Analysis', 'Predictive Modelling', 'Feature Engineering', 'Data Quality Checks', 'Data Pipelines', 'ETL', 'Dashboards', 'Apache Kafka (basic)'),
    G('Machine learning', 'Scikit-Learn', 'XGBoost', 'CatBoost', 'Random Forest', 'Isolation Forest', 'Regression', 'Classification', 'Ensemble Learning', 'Anomaly Detection', 'Time Series Forecasting', 'Cross-Validation', 'SHAP', 'Explainable AI', 'Surrogate Models'),
    G('Deep learning and NLP', 'PyTorch', 'TensorFlow', 'Transformers', 'Sentence Transformers', 'BiLSTM', 'Attention', 'NLP', 'Speech Analysis', 'XTTS'),
    G('Generative AI and agents', 'LangChain', 'LangGraph', 'CrewAI', 'Gemini API', 'NVIDIA NIM', 'Groq', 'RAG', 'Multi-Agent Systems', 'ReAct Agents', 'Tool Calling', 'LLM Fine-tuning', 'Prompt Engineering', 'Embeddings', 'Semantic Search', 'Vector Databases', 'ChromaDB', 'pgvector'),
    G('MLOps and backend', 'MLflow', 'Docker', 'FastAPI', 'Flask', 'Git', 'GitHub', 'GitHub Actions', 'CI/CD', 'Streamlit', 'SQLAlchemy', 'REST APIs', 'JWT Auth', 'Postman', 'Linux', 'Bitbucket'),
    G('Databases and cloud', 'PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Supabase', 'Snowflake', 'AWS', 'Salesforce'),
    G('Web and hardware', 'React.js', 'Node.js', 'Vite', 'Tailwind CSS', 'Bootstrap', 'HTML', 'CSS', 'Jetson Orin Nano', 'Raspberry Pi'),
    G('Learning and exploring', 'Hugging Face', 'Keras', 'OpenCV', 'spaCy', 'LightGBM', 'SciPy', 'Plotly', 'Tableau', 'Power BI', 'Jupyter', 'Google Colab', 'Kaggle', 'Apache Spark', 'Apache Airflow', 'Databricks', 'BigQuery', 'dbt', 'DVC', 'Weights & Biases', 'Optuna', 'ONNX', 'Kubernetes', 'LlamaIndex', 'Ollama', 'OpenAI API', 'Claude', 'MCP', 'Qdrant', 'Pinecone', 'FAISS', 'R', 'Google Cloud', 'Azure'),
  ];
  const low = s => String(s).trim().toLowerCase(), mine = c.skills.flatMap(g => (g.items || []).map(low)), gone = new Set(before.map(low).filter(s => !mine.includes(s)));
  const known = new Set(next.flatMap(g => g.items.map(low))), into = { 'ai and ml': 'Machine learning', 'generative ai': 'Generative AI and agents', 'mlops and data': 'MLOps and backend', web: 'Web and hardware', 'cloud and hardware': 'Web and hardware' };
  add('data science and AI keywords, with logos', () => {
    for (const g of next) g.items = g.items.filter(s => !gone.has(low(s)));
    for (const g of c.skills) {
      const own = (g.items || []).filter(s => !known.has(low(s)));
      const home = next.find(n => low(n.group) === low(into[low(g.group)] || g.group));
      if (home) { home.items.push(...own); if (g.hidden && low(home.group) === low(g.group)) home.hidden = true; } else if (own.length) next.splice(-1, 0, { ...g, items: own });
    }
    c.skills = next.filter(g => g.items.length);
  });

  if (!Array.isArray(c.stack.sessions)) add('terminal demos from five projects', () => {
    const D = (name, title, ...lines) => ({ name, title: `madhu@lab: ~/${title}`, lines, hidden: false }), old = (c.stack.terminal || []);
    c.stack.sessions = [
      D('ClashLab', 'clashlab', '$ python debate.py --graph langgraph --agents opponent,judge', 'rag: loading passages from pgvector', 'opponent agent: rebuttal ready', 'judge agent: argument scored, fallacies checked', 'gemini unavailable, falling back to groq ..... ok', '$ python smoke_test.py', '54 API checks finished'),
      D('AutoFlow AI', 'autoflow-ai', '$ crewai run --input resume.pdf', 'crew: 6 agents, 0 humans in the loop', 'rag: 52 real job descriptions in chromadb', 'llm chain: groq > nvidia nim > gemini', 'streaming progress live over SSE', '30-day AI/ML placement roadmap written'),
      D('Water AI', 'water-early-warning', '$ python train.py --models rf,xgboost,bilstm-attention,iforest', 'ensemble classifier: accuracy 73.2%', 'bilstm forecast: pH for the next 24 hours, R² 0.912', 'isolation forest: anomaly F1 90.9%', '$ python explain.py --method shap', 'alert scale: normal to critical, under 50 ms'),
      D('ResearchMind', 'researchmind', '$ python ingest.py papers/*.pdf', 'chunk > embed > index into chromadb', '$ python ask.py "how do these methods compare?"', 'semantic search: closest passages found', 'langchain: answer written, sources cited'),
      D('AgentReady', 'agentready-score', '$ python score.py --model random-forest', 'trained on 100K real olist orders', 'readiness model: R² 0.94, mean error 2.1', 'isolation forest: odd return patterns flagged', 'fixes ranked by yearly revenue impact', '$ tars --humor 75 --honesty 90', 'TARS: settings confirmed. ready for launch'),
    ];
    if (old.length && !old.some(l => /--folds 5/.test(l))) c.stack.sessions.push({ name: 'Mine', title: c.stack.terminalTitle || '', lines: old, hidden: false });
    delete c.stack.terminal; delete c.stack.terminalTitle;
  });
  c.version = 5;
}
if (!did.length) console.log('Nothing to add. Your content is up to date.');
else { await writeFile(file, JSON.stringify(c, null, 2) + '\n'); console.log('Done:\n- ' + did.join('\n- ')); }
