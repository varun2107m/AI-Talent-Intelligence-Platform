import { useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/talent";

function App() {
  const [jdText, setJdText] = useState("");
  const [jdAnalysis, setJdAnalysis] = useState(null);
  const [files, setFiles] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeJD = async () => {
    if (!jdText.trim()) {
      alert("Please paste the JD first");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API}/analyze-jd`, { jdText });
      setJdAnalysis(res.data.jdAnalysis);
    } catch (error) {
      const message =
        error.response?.data?.details ||
        error.response?.data?.error ||
        error.message ||
        "JD analysis failed";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const uploadResumes = async () => {
    if (!jdAnalysis) {
      alert("Analyze JD first");
      return;
    }

    if (files.length === 0) {
      alert("Upload at least one resume");
      return;
    }

    const formData = new FormData();

    files.forEach((file) => {
      formData.append("resumes", file);
    });

    setLoading(true);

    try {
      const res = await axios.post(`${API}/upload-resumes`, formData);
      setCandidates(res.data.candidates || []);
      setDashboard(res.data.dashboard || null);
      setComparison(res.data.comparison || null);
    } catch (error) {
      const message =
        error.response?.data?.details ||
        error.response?.data?.error ||
        error.message ||
        "Resume screening failed";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    window.open(`${API}/export-csv`, "_blank");
  };

  const resetData = async () => {
    await axios.delete(`${API}/reset`);
    setJdText("");
    setJdAnalysis(null);
    setFiles([]);
    setCandidates([]);
    setDashboard(null);
    setComparison(null);
  };

  return (
    <div className="app">
      <header>
        <div>
          <h1>AI Talent Intelligence Platform</h1>
          <p>
            Analyze any JD, screen resumes, rank candidates, explain scores,
            detect hidden talent, check fairness, and generate interview plans.
          </p>
        </div>
        <button className="secondary" onClick={resetData}>
          Reset
        </button>
      </header>

      <section className="card">
        <h2>1. JD Intelligence</h2>
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste any JD here..."
        />
        <button onClick={analyzeJD} disabled={loading}>
          Analyze JD
        </button>
      </section>

      {jdAnalysis && (
        <section className="card">
          <h2>JD Analysis</h2>

          <div className="grid">
            <Info title="Role" value={jdAnalysis.roleTitle} />
            <Info title="Category" value={jdAnalysis.roleCategory} />
            <Info title="Seniority" value={jdAnalysis.seniority} />
            <Info title="Experience" value={jdAnalysis.experienceRequired} />
          </div>

          <h3>Must-Have Skills</h3>
          <TagList items={jdAnalysis.mustHaveSkills} />

          <h3>Good-to-Have Skills</h3>
          <TagList items={jdAnalysis.goodToHaveSkills} />

          <h3>Tools & Platforms</h3>
          <TagList items={jdAnalysis.toolsAndPlatforms} />

          <p className="summary">{jdAnalysis.idealCandidateSummary}</p>
        </section>
      )}

      <section className="card">
        <h2>2. Resume Screening</h2>
        <input
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          onChange={(e) => setFiles(Array.from(e.target.files))}
        />

        <button onClick={uploadResumes} disabled={loading}>
          Screen Resumes
        </button>
      </section>

      {loading && <div className="loader">AI is processing...</div>}

      {dashboard && (
        <section className="card">
          <div className="sectionHeader">
            <h2>Recruiter Copilot Dashboard</h2>
            <button onClick={exportCsv}>Export CSV</button>
          </div>

          <div className="stats">
            <Stat label="Total" value={dashboard.totalCandidates} />
            <Stat label="Strong" value={dashboard.strongShortlisted} />
            <Stat label="Shortlisted" value={dashboard.shortlisted} />
            <Stat label="Hold" value={dashboard.hold} />
            <Stat label="Rejected" value={dashboard.rejected} />
          </div>

          <p className="summary">{dashboard.overallHiringInsights}</p>

          <h3>Recommended Next Steps</h3>
          <ul>
            {dashboard.recommendedNextSteps?.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ul>
        </section>
      )}

      {comparison && (
        <section className="card">
          <h2>Candidate Comparison</h2>

          <p className="summary">
            <strong>Best Candidate:</strong> {comparison.bestCandidate}
            <br />
            {comparison.bestCandidateReason}
          </p>

          <p>{comparison.comparisonSummary}</p>

          <h3>Top Candidate Comparison</h3>

          <div className="candidateList">
            {comparison.candidateComparison?.map((item, index) => (
              <div className="candidate" key={index}>
                <h3>
                  #{item.rank} {item.candidateName}
                </h3>

                <p>
                  <strong>Why Strong:</strong> {item.whyStrong}
                </p>

                <p>
                  <strong>Concerns:</strong> {item.concerns}
                </p>

                <p>
                  <strong>Interview Focus:</strong> {item.bestInterviewFocus}
                </p>
              </div>
            ))}
          </div>

          <p className="summary">
            <strong>Final Recommendation:</strong>{" "}
            {comparison.finalRecommendation}
          </p>
        </section>
      )}

      {candidates.length > 0 && (
        <section className="card">
          <h2>Ranked Candidates</h2>

          <div className="candidateList">
            {candidates.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Info({ title, value }) {
  return (
    <div className="info">
      <span>{title}</span>
      <strong>{value || "Not specified"}</strong>
    </div>
  );
}

function TagList({ items = [] }) {
  return (
    <div className="tags">
      {items.map((item, index) => (
        <span key={index}>{item}</span>
      ))}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <strong>{value || 0}</strong>
      <span>{label}</span>
    </div>
  );
}

function formatConfidence(value) {
  if (value === undefined || value === null) return 0;

  const num = Number(value);

  if (Number.isNaN(num)) return 0;

  if (num <= 1) {
    return Math.round(num * 100);
  }

  return Math.round(num);
}

function CandidateCard({ candidate }) {
  const profile = candidate.resumeProfile;
  const evaluation = candidate.evaluation;
  const explainableScore = candidate.explainableScore;
  const hiddenTalent = candidate.hiddenTalent;
  const interviewPlan = candidate.interviewPlan;
  const biasGuard = candidate.biasGuard;

  const finalScore = explainableScore?.overallScore || evaluation.overallScore;
  const matchLabel = explainableScore?.matchLabel || evaluation.decision;

  const scoreClass = evaluation.decision.replaceAll(" ", "").toLowerCase();

  return (
    <div className="candidate">
      <div className="candidateTop">
        <div>
          <h3>
            #{candidate.rank} {profile.candidateName}
          </h3>
          <p>{profile.email}</p>
          <p>
            {profile.currentRole} | {profile.totalExperience}
          </p>
        </div>

        <div className={`score ${scoreClass}`}>
          {finalScore}/100
          <small>{matchLabel}</small>
        </div>
      </div>

      <div className="decision">
        <strong>{evaluation.decision}</strong> | Confidence:{" "}
        {formatConfidence(evaluation.confidence)}%
      </div>

      {explainableScore && (
        <div className="scoreCard">
          <h4>Explainable JD Match Score</h4>

          <p>
            <strong>{explainableScore.matchLabel}</strong> —{" "}
            {explainableScore.shortRecruiterExplanation}
          </p>

          {explainableScore.scoreBreakdown?.map((item, index) => (
            <div className="scoreRow" key={index}>
              <div className="scoreRowTop">
                <strong>{item.category}</strong>
                <span>
                  {item.score}/{item.weight}
                </span>
              </div>

              <div className="scoreBar">
                <div
                  className="scoreFill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((item.score / item.weight) * 100)
                    )}%`
                  }}
                />
              </div>

              <p>{item.reason}</p>

              {item.evidence?.length > 0 && (
                <ul>
                  {item.evidence.map((evidence, i) => (
                    <li key={i}>{evidence}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {explainableScore.whyNotHigher?.length > 0 && (
            <>
              <h4>Why not higher?</h4>
              <ul>
                {explainableScore.whyNotHigher.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </>
          )}

          {explainableScore.whyNotLower?.length > 0 && (
            <>
              <h4>Why not lower?</h4>
              <ul>
                {explainableScore.whyNotLower.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {hiddenTalent?.isHiddenTalent && (
        <div className="hiddenTalent">
          <strong>Hidden Talent:</strong> {hiddenTalent.reason}
        </div>
      )}

      {biasGuard && (
        <div className="biasBox">
          <strong>Bias Risk:</strong> {biasGuard.biasRisk}
          <br />
          {biasGuard.fairnessNotes}
        </div>
      )}

      <p>{evaluation.summary}</p>

      <h4>Strengths</h4>
      <ul>
        {evaluation.strengths?.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>

      <h4>Gaps</h4>
      <ul>
        {evaluation.gaps?.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>

      <h4>Matched Skills</h4>
      <TagList items={evaluation.matchedSkills} />

      <h4>Missing Skills</h4>
      <TagList items={evaluation.missingSkills} />

      <h4>Recommended Interview</h4>
      <p>
        {interviewPlan.recommendedRound} | {interviewPlan.estimatedDuration}
      </p>

      <h4>Interview Questions</h4>
      <ol>
        {[
          ...(interviewPlan.screeningQuestions || []),
          ...(interviewPlan.technicalOrFunctionalQuestions || []),
          ...(interviewPlan.scenarioQuestions || [])
        ]
          .slice(0, 6)
          .map((question, index) => (
            <li key={index}>{question}</li>
          ))}
      </ol>
    </div>
  );
}

export default App;



