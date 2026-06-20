const Question = require('../models/Question');
const Formula = require('../models/Formula');

// Topic keywords dictionary to map subjects to disciplines
const AI_KEYWORDS = [
  { discipline: 'Fluid Mechanics', keywords: ['reynolds', 'bernoulli', 'venturi', 'orifice', 'friction factor', 'fanning', 'viscosity', 'boundary layer', 'navier-stokes', 'drag', 'froude', 'mach', 'pump', 'npsh', 'euler'] },
  { discipline: 'Heat Transfer', keywords: ['fourier', 'conduction', 'convection', 'radiation', 'nusselt', 'prandtl', 'reynolds', 'grashof', 'peclet', 'stefan-boltzmann', 'heat exchanger', 'lmtd', 'effectiveness', 'ntu', 'thermal conductivity', 'fouling'] },
  { discipline: 'Mass Transfer', keywords: ['fick', 'diffusion', 'distillation', 'absorption', 'adsorption', 'mccabe-thiele', 'reflux', 'humidity', 'wet bulb', 'drying', 'mass transfer coefficient', 'sherwood', 'schmidt', 'lewis'] },
  { discipline: 'Thermodynamics', keywords: ['entropy', 'enthalpy', 'gibbs', 'fugacity', 'carnot', 'clausius', 'clapeyron', 'maxwell', 'activity coefficient', 'roult', 'henry', 'joule-thomson', 'refrigerator', 'compressor'] },
  { discipline: 'Chemical Reaction Engineering', keywords: ['cstr', 'pfr', 'batch reactor', 'arrhenius', 'activation energy', 'rate constant', 'conversion', 'space time', 'catalyst', 'effectiveness factor', 'damkohler', 'selectivity', 'yield'] },
  { discipline: 'Process Control', keywords: ['laplace', 'transfer function', 'pid', 'proportional', 'integral', 'derivative', 'bode', 'nyquist', 'routh-hurwitz', 'stability', 'dead time', 'offset', 'servo', 'regulatory'] },
  { discipline: 'Engineering Mathematics', keywords: ['calculus', 'matrix', 'eigenvalue', 'eigenvector', 'determinant', 'probability', 'differential equation', 'laplace transform', 'taylor series', 'fourier series', 'vector', 'limit', 'integration'] },
  { discipline: 'Plant Design & Economics', keywords: ['depreciation', 'payback period', 'capital cost', 'revenue', 'annuity', 'profitability', 'capitalized cost', 'optimal pipe diameter', 'cstr sizing', 'rate of return'] }
];

// Formula patterns to extract
const FORMULA_PATTERNS = [
  { name: 'Reynolds Number', pattern: /re\s*=\s*(?:rho\s*\*?\s*v\s*\*?\s*d\s*\/|ρ\s*v\s*d\s*\/)\s*mu|ρvd\/μ/gi, formula: 'Re = ρVD/μ' },
  { name: 'Arrhenius Equation', pattern: /k\s*=\s*a\s*\*?\s*(?:exp|e)\s*\(\s*-e\s*\/|k\s*=\s*A\s*e\^/gi, formula: 'k = A * e^(-E/RT)' },
  { name: 'Fourier\'s Law', pattern: /q\s*=\s*-?\s*k\s*\*?\s*a\s*\*?\s*dt\s*\/\s*dx/gi, formula: 'q = -k * A * (dT/dx)' },
  { name: 'Fick\'s Law', pattern: /j\s*=\s*-?\s*d\s*\*?\s*dc\s*\/\s*dz/gi, formula: 'J = -D * (dC/dZ)' },
  { name: 'Ideal Gas Law', pattern: /p\s*\*?\s*v\s*=\s*n\s*\*?\s*r\s*\*?\s*t/gi, formula: 'PV = nRT' }
];

// @desc    Teach The Brain - Analyze user text query
// @route   POST /api/ai/analyze
// @access  Private
const analyzeInputText = async (req, res, next) => {
  const { text } = req.body;

  if (!text) {
    res.status(400);
    return next(new Error('Input text is required for AI analysis'));
  }

  try {
    const textLower = text.toLowerCase();

    // 1. Topic & Discipline Detection
    let detectedDiscipline = 'Personal Notes';
    let detectedTopic = 'General Note';
    let maxKeywordMatches = 0;

    AI_KEYWORDS.forEach((item) => {
      let matches = 0;
      item.keywords.forEach((keyword) => {
        if (textLower.includes(keyword)) {
          matches++;
          // Pick the first matched keyword as the likely subtopic
          if (matches === 1) {
            detectedTopic = keyword.charAt(0).toUpperCase() + keyword.slice(1);
          }
        }
      });

      if (matches > maxKeywordMatches) {
        maxKeywordMatches = matches;
        detectedDiscipline = item.discipline;
      }
    });

    // 2. Formula Extraction
    let extractedFormula = '';
    FORMULA_PATTERNS.forEach((item) => {
      if (item.pattern.test(textLower) || textLower.includes(item.name.toLowerCase())) {
        extractedFormula = item.formula;
      }
    });

    // If no formula is matched but user included mathematical terms, check for variables
    if (!extractedFormula && text.includes('=')) {
      const parts = text.split('=');
      if (parts.length === 2 && parts[0].length < 15 && parts[1].length < 25) {
        extractedFormula = text.trim();
      }
    }

    // 3. Duplicate Detection
    // Query database for questions with similar tags, topic, or words
    const userQuestions = await Question.find({ user: req.user.id });
    let duplicateQuestion = null;

    for (const q of userQuestions) {
      // Direct topic match or substantial keyword overlap
      if (
        q.topic.toLowerCase() === detectedTopic.toLowerCase() ||
        (q.question.toLowerCase().includes(detectedTopic.toLowerCase()) && detectedTopic !== 'General Note')
      ) {
        duplicateQuestion = {
          questionId: q.questionId,
          topic: q.topic,
          snippet: q.question.substring(0, 80) + '...'
        };
        break;
      }
    }

    res.json({
      discipline: detectedDiscipline,
      topic: detectedTopic,
      formula: extractedFormula,
      duplicateFound: !!duplicateQuestion,
      duplicateDetails: duplicateQuestion
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get knowledge recommendations & revision suggestions
// @route   GET /api/ai/recommendations
// @access  Private
const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get counts to see what subjects need attention
    const questions = await Question.find({ user: userId });
    
    // Default system suggestions
    const recommendations = [];

    if (questions.length === 0) {
      recommendations.push({
        type: 'System',
        discipline: 'Fluid Mechanics',
        topic: 'Reynolds Number',
        reason: 'Start your study journey! Add your first question in Fluid Mechanics.',
        isCompleted: false
      });
    } else {
      // Find weak area (lowest question count among defaults)
      const counts = {};
      questions.forEach(q => {
        counts[q.discipline] = (counts[q.discipline] || 0) + 1;
      });

      // Find the subject with fewest questions
      const disciplinesInDb = Object.keys(counts);
      let weakSubj = disciplinesInDb[0];
      let minCount = counts[weakSubj];

      disciplinesInDb.forEach(sub => {
        if (counts[sub] < minCount) {
          minCount = counts[sub];
          weakSubj = sub;
        }
      });

      if (minCount < 3) {
        recommendations.push({
          type: 'WeakArea',
          discipline: weakSubj,
          topic: 'Fundamental Practice',
          reason: `You have very few questions logged under "${weakSubj}". Practice this area to maintain GATE balance.`,
          isCompleted: false
        });
      }

      // Add a random revision suggestion for older questions
      const oldestQuestion = questions[questions.length - 1]; // sorted DESC by default, so last is oldest
      recommendations.push({
        type: 'Revision',
        discipline: oldestQuestion.discipline,
        topic: oldestQuestion.topic,
        reason: `You haven't revised this question (${oldestQuestion.questionId}) since ${new Date(oldestQuestion.createdAt).toLocaleDateString()}.`,
        isCompleted: false,
        questionId: oldestQuestion._id
      });
    }

    res.json(recommendations);
  } catch (error) {
    next(error);
  }
};

// @desc    Get Knowledge Graph Node Map data
// @route   GET /api/ai/knowledge-graph
// @access  Private
const getKnowledgeGraph = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const questions = await Question.find({ user: userId });
    const formulas = await Formula.find({ user: userId });

    // Build unique nodes and links representing nodes
    const nodes = [];
    const links = [];

    // Add User Central Node
    nodes.push({ id: 'vault', label: 'My Vault 🌸', group: 1, size: 25 });

    // Add unique discipline nodes
    const disciplines = [...new Set(questions.map(q => q.discipline))];
    disciplines.forEach(disp => {
      nodes.push({ id: disp, label: disp, group: 2, size: 20 });
      links.push({ source: 'vault', target: disp, value: 2 });
    });

    // Add Question & Formula subnodes
    questions.slice(0, 15).forEach(q => {
      nodes.push({ id: q._id.toString(), label: q.questionId, group: 3, size: 12 });
      links.push({ source: q.discipline, target: q._id.toString(), value: 1 });
    });

    formulas.slice(0, 10).forEach(f => {
      nodes.push({ id: f._id.toString(), label: f.name, group: 4, size: 10 });
      links.push({ source: f.discipline, target: f._id.toString(), value: 1.5 });
    });

    res.json({ nodes, links });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeInputText,
  getRecommendations,
  getKnowledgeGraph,
};
