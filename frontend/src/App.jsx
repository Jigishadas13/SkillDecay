import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

function App() {

  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(false);

  const [newSkill, setNewSkill] = useState({
    name: '',
    decayScale: 1,
    repo: '',
    difficulty: 'easy'
  });

  const [syncResult, setSyncResult] = useState(null);

  /* =========================
     FETCH SKILLS
  ========================= */

  const fetchSkills = async () => {

    try {

      const res =
        await fetch(`${API_BASE}/skills`);

      const data = await res.json();

      setSkills(data);

    }

    catch (err) {

      console.error(err);

    }

  };

  useEffect(() => {

    fetchSkills();

    const interval =
      setInterval(fetchSkills, 5000);

    return () => clearInterval(interval);

  }, []);

  /* =========================
     ADD SKILL
  ========================= */

  const handleAddSkill = async (e) => {

    e.preventDefault();

    setLoading(true);

    try {

      const res =
        await fetch(`${API_BASE}/add-skill`, {

          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({

            name: newSkill.name,

            decay_rate:
              Number(newSkill.decayScale) / 100,

            github_repo: newSkill.repo,

            difficulty: newSkill.difficulty

          })

        });

      if (!res.ok) {
        throw new Error();
      }

      setNewSkill({
        name: '',
        decayScale: 1,
        repo: '',
        difficulty: 'easy'
      });

      fetchSkills();

    }

    catch {

      alert('Backend error');

    }

    finally {

      setLoading(false);

    }

  };

  /* =========================
     AI SYNC
  ========================= */

  const handleSync = async (id, repo) => {

    setLoading(true);

    try {

      const res =
        await fetch(`${API_BASE}/sync-github`, {

          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            skillId: id,
            repoPath: repo
          })

        });

      const data = await res.json();

      setSyncResult(
        `AI Score: ${data.score}%`
      );

      fetchSkills();

    }

    catch {

      setSyncResult('AI Sync Failed');

    }

    finally {

      setLoading(false);

      setTimeout(() => {
        setSyncResult(null);
      }, 4000);

    }

  };

  /* =========================
     COLORS
  ========================= */

  const getColor = (score) => {

    if (score >= 75) {
      return '#22c55e';
    }

    if (score >= 40) {
      return '#f59e0b';
    }

    return '#ef4444';

  };

  /* =========================
     UI
  ========================= */

  return (

    <div style={{
      minHeight: '100vh',
      background: '#0f172a',
      padding: '40px',
      color: 'white',
      fontFamily: 'Inter, sans-serif'
    }}>

      {/* HEADER */}

      <div style={{
        textAlign: 'center',
        marginBottom: '40px'
      }}>

        <h1 style={{
          fontSize: '48px',
          marginBottom: '10px',
          fontWeight: '700'
        }}>
          AI Skill Decay Tracker
        </h1>

        <p style={{
          color: '#94a3b8',
          fontSize: '18px'
        }}>
          Universal AI-based skill retention analysis
        </p>

      </div>

      {/* AI ALERT */}

      {syncResult && (

        <div style={{
          background: '#1e293b',
          border: '1px solid #334155',
          padding: '15px',
          borderRadius: '12px',
          marginBottom: '25px',
          textAlign: 'center',
          color: '#38bdf8',
          fontWeight: '600'
        }}>
          {syncResult}
        </div>

      )}

      {/* FORM */}

      <div style={{
        background: '#111827',
        padding: '30px',
        borderRadius: '20px',
        marginBottom: '40px',
        boxShadow: '0 0 25px rgba(0,0,0,0.3)'
      }}>

        <h2 style={{
          marginBottom: '25px'
        }}>
          Add New Skill
        </h2>

        <form
          onSubmit={handleAddSkill}
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit,minmax(220px,1fr))',
            gap: '20px'
          }}
        >

          <input
            placeholder="Skill Name"
            value={newSkill.name}
            onChange={e =>
              setNewSkill({
                ...newSkill,
                name: e.target.value
              })
            }
            required
            style={inputStyle}
          />

          <input
            type="number"
            placeholder="Decay Speed"
            value={newSkill.decayScale}
            onChange={e =>
              setNewSkill({
                ...newSkill,
                decayScale: e.target.value
              })
            }
            required
            style={inputStyle}
          />

          <input
            placeholder="GitHub Repo"
            value={newSkill.repo}
            onChange={e =>
              setNewSkill({
                ...newSkill,
                repo: e.target.value
              })
            }
            required
            style={inputStyle}
          />

          <select
            value={newSkill.difficulty}
            onChange={e =>
              setNewSkill({
                ...newSkill,
                difficulty: e.target.value
              })
            }
            style={inputStyle}
          >

            <option value="easy">
              Easy
            </option>

            <option value="moderate">
              Moderate
            </option>

            <option value="difficult">
              Difficult
            </option>

          </select>

          <button
            type="submit"
            disabled={loading}
            style={buttonStyle}
          >

            {loading
              ? 'Adding...'
              : 'Add Skill'}

          </button>

        </form>

      </div>

      {/* SKILLS */}

      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit,minmax(320px,1fr))',
        gap: '25px'
      }}>

        {skills.map(skill => (

          <div
            key={skill.id}
            style={{
              background: '#111827',
              borderRadius: '20px',
              padding: '25px',
              boxShadow:
                '0 0 20px rgba(0,0,0,0.25)',
              transition: '0.3s'
            }}
          >

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '15px'
            }}>

              <div>

                <h2 style={{
                  margin: 0,
                  marginBottom: '5px'
                }}>
                  {skill.name}
                </h2>

                <p style={{
                  color: '#94a3b8',
                  fontSize: '14px'
                }}>
                  {skill.github_repo}
                </p>

              </div>

              <h2 style={{
                color: getColor(skill.proficiency)
              }}>
                {Math.round(skill.proficiency)}%
              </h2>

            </div>

            {/* PROGRESS BAR */}

            <div style={{
              background: '#1e293b',
              height: '14px',
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>

              <div style={{
                width: `${skill.proficiency}%`,
                height: '100%',
                background:
                  getColor(skill.proficiency),
                transition: '0.5s'
              }} />

            </div>

            {/* METRICS */}

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginBottom: '20px'
            }}>

              <Metric
                label="Commits"
                value={skill.total_commits || 0}
              />

              <Metric
                label="Active Days"
                value={skill.active_days || 0}
              />

              <Metric
                label="Difficulty"
                value={
                  Math.round(
                    (skill.difficulty || 0) * 100
                  ) + '%'
                }
              />

              <Metric
                label="Decay"
                value={
                  skill.decay_rate || 0
                }
              />

            </div>

            {/* LAST COMMIT */}

            <div style={{
              background: '#1e293b',
              padding: '12px',
              borderRadius: '12px',
              marginBottom: '20px',
              color: '#cbd5e1',
              fontSize: '14px'
            }}>

              <strong>
                Last Commit:
              </strong>

              <br />

              {skill.last_commit ||
                'No commits yet'}

            </div>

            {/* BUTTON */}

            <button
              onClick={() =>
                handleSync(
                  skill.id,
                  skill.github_repo
                )
              }
              style={{
                ...buttonStyle,
                width: '100%'
              }}
            >

              🤖 AI Analyze Skill

            </button>

          </div>

        ))}

      </div>

    </div>

  );

}

/* =========================
   REUSABLE METRIC CARD
========================= */

function Metric({ label, value }) {

  return (

    <div style={{
      background: '#1e293b',
      padding: '12px',
      borderRadius: '12px'
    }}>

      <div style={{
        color: '#94a3b8',
        fontSize: '13px'
      }}>
        {label}
      </div>

      <div style={{
        fontSize: '18px',
        fontWeight: '700'
      }}>
        {value}
      </div>

    </div>

  );

}

/* =========================
   STYLES
========================= */

const inputStyle = {

  background: '#1e293b',

  border: '1px solid #334155',

  color: 'white',

  padding: '14px',

  borderRadius: '12px',

  outline: 'none',

  fontSize: '15px'

};

const buttonStyle = {

  background:
    'linear-gradient(to right,#3b82f6,#06b6d4)',

  border: 'none',

  color: 'white',

  padding: '14px',

  borderRadius: '12px',

  cursor: 'pointer',

  fontWeight: '700',

  fontSize: '15px'

};

export default App;