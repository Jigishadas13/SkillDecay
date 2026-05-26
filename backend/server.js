const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();

app.use(cors());
app.use(express.json());

/* IN-MEMORY STORAGE*/

let skills = [];
let skillIdCounter = 1;

/*UNIVERSAL SKILL DECAY ENGINE*/

const DECAY_LAMBDA = 0.03;

/*
Universal Formula:

S(t) =
(
  αA + βC + γD + δL
)
e^(-λt)

A = activity
C = consistency
D = difficulty
L = learning quality
*/

/* DECAY SIMULATION*/

setInterval(() => {

  skills.forEach(skill => {

    const decayFactor =
      Math.exp(-DECAY_LAMBDA);

    skill.proficiency =
      Math.max(
        0,
        skill.proficiency * decayFactor
      );

  });

}, 10000);

/*GET SKILLS*/

app.get('/api/skills', (req, res) => {
  res.json(skills);
});

/*ADD SKILL*/

app.post('/api/add-skill', (req, res) => {

  const {
    name,
    decay_rate,
    github_repo,
    github_token,
    difficulty
  } = req.body;

  const difficultyMap = {
    easy: 0.4,
    moderate: 0.7,
    difficult: 1.0
  };

  const newSkill = {

    id: skillIdCounter++,

    name,

    decay_rate,

    github_repo,

    github_token,

    difficulty:
      difficultyMap[difficulty] || 0.5,

    proficiency: 40,

    last_commit: null,

    active_days: 0,

    total_commits: 0

  };

  skills.push(newSkill);

  res.json({
    message: 'Skill added successfully'
  });

});

/*GITHUB AI ANALYSIS*/

app.post('/api/sync-github', (req, res) => {

  const { skillId, repoPath } = req.body;

  const skill =
    skills.find(s => s.id === skillId);

  if (!skill) {

    return res.status(404).json({
      message: 'Skill not found'
    });

  }

  /* CLEAN URL */

  const cleanRepoPath = repoPath
    .replace('https://github.com/', '')
    .replace('http://github.com/', '')
    .replace('github.com/', '')
    .trim();

  const sinceDate =
    new Date(
      Date.now() -
      30 * 24 * 60 * 60 * 1000
    ).toISOString();

  const url =
    `https://api.github.com/repos/${cleanRepoPath}/commits?since=${sinceDate}`;

  const headers = {
    'User-Agent': 'SkillTracker-App'
  };

  if (skill.github_token) {

    headers['Authorization'] =
      `token ${skill.github_token}`;

  }

  https.get(url, { headers }, (response) => {

    let data = '';

    response.on('data', chunk => {
      data += chunk;
    });

    response.on('end', () => {

      try {

        const commits = JSON.parse(data);

        if (!Array.isArray(commits)) {

          return res.status(400).json({
            message:
              commits.message ||
              'Invalid repository'
          });

        }

        /*UNIVERSAL METRICS*/

        const keywords = [
          'fix',
          'bug',
          'feature',
          'add',
          'update',
          'refactor',
          'optimize',
          'deploy',
          'improve',
          'build',
          'design',
          'database',
          'api',
          'auth'
        ];

        let keywordMatches = 0;

        let activeDaysSet = new Set();

        commits.forEach(commit => {

          const message =
            commit.commit.message.toLowerCase();

          keywords.forEach(keyword => {

            if (message.includes(keyword)) {
              keywordMatches++;
            }

          });

          const commitDate =
            commit.commit.author.date
              .split('T')[0];

          activeDaysSet.add(commitDate);

        });

        /*UNIVERSAL FACTORS*/

        /* A = Activity */

        const A =
          Math.min(commits.length / 20, 1);

        /* C = Consistency */

        const C =
          Math.min(activeDaysSet.size / 30, 1);

        /* D = Difficulty */

        const D = skill.difficulty;

        /* L = Learning Quality */

        const L =
          Math.min(
            keywordMatches / 15,
            1
          );

        /*WEIGHTS*/

        const alpha = 0.30;
        const beta = 0.25;
        const gamma = 0.20;
        const delta = 0.25;

        /*UNIVERSAL SCORE*/

        const score =
          (
            alpha * A +
            beta * C +
            gamma * D +
            delta * L
          ) * 100;

        /*UPDATE PROFICIENCY*/

        skill.proficiency =
          Math.min(
            100,
            Math.round(score)
          );

        skill.last_commit =
          commits.length > 0
            ? commits[0].commit.message
            : 'No commits';

        skill.active_days =
          activeDaysSet.size;

        skill.total_commits =
          commits.length;

        /*DEBUG LOGS*/

        console.log(`
====================================
UNIVERSAL AI ANALYSIS
====================================

Skill: ${skill.name}

Activity (A): ${A.toFixed(2)}
Consistency (C): ${C.toFixed(2)}
Difficulty (D): ${D.toFixed(2)}
Learning Quality (L): ${L.toFixed(2)}

Final Score: ${score.toFixed(2)}

====================================
`);

        res.json({

          message:
            `AI analyzed ${commits.length} commits`,

          score:
            Math.round(score),

          metrics: {

            activity: A,

            consistency: C,

            difficulty: D,

            learning: L

          }

        });

      }

      catch (err) {

        console.error(err);

        res.status(500).json({
          message:
            'Failed to analyze repository'
        });

      }

    });

  }).on('error', err => {

    console.error(err);

    res.status(500).json({
      message:
        'GitHub sync failed'
    });

  });

});

/* START SERVER*/

app.listen(5000, () => {

  console.log(
    'Backend running on port 5000'
  );

});