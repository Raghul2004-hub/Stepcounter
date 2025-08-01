import React, { useEffect, useState } from "react";
import "./App.css";
import confetti from "canvas-confetti";

function App() {
  const DAILY_GOAL = 10000;
  const HISTORY_DAYS = 7;

  const [steps, setSteps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const [history, setHistory] = useState([]);

  // 🎯 Load today's data
  useEffect(() => {
    fetch("http://localhost:5000/api/steps/today")
      .then((res) => res.json())
      .then((data) => {
        setSteps(data.steps || 0);
        setCalories(data.calories || 0);
      });
  }, []);

  // 📈 Load history data
  const fetchHistory = () => {
    fetch(`http://localhost:5000/api/steps/history/${HISTORY_DAYS}`)
      .then((res) => res.json())
      .then((data) => setHistory(data));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleAddStep = () => {
    setSteps((prev) => prev + 1);
    const beep = new Audio("c:\Users\HP\Downloads\beep.mp3.wav");
    beep.play();
  };

  const handleReset = () => {
    setSteps(0);
    setCalories(0);
    setDemoMode(false);
  };

  const handleDemoToggle = () => {
    setDemoMode((prev) => !prev);
  };

  useEffect(() => {
    if (steps === DAILY_GOAL) {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
      });
    }
  }, [steps]);

  useEffect(() => {
    let interval;
    if (demoMode && steps < DAILY_GOAL) {
      interval = setInterval(() => {
        setSteps((prev) => prev + 10);
      }, 300);
    }
    return () => clearInterval(interval);
  }, [demoMode, steps]);

  const progressPercent = Math.min((steps / DAILY_GOAL) * 100, 100).toFixed(1);
  const caloriesBurned = parseFloat((steps * 0.04).toFixed(2));

  const handleSave = async () => {
    const res = await fetch("http://localhost:5000/api/steps/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ steps }),
    });

    const data = await res.json();
    alert(`✅ Saved: ${data.steps} steps, ${data.calories} kcal`);
    setCalories(data.calories || caloriesBurned);

    fetchHistory(); // 🔄 Refresh history after saving
  };

  return (
    <div className="App">
      <h1>👣 Step Counter</h1>
      <p>Total Steps: <strong>{steps.toLocaleString()}</strong></p>
      <p>Calories Burned: <strong>{caloriesBurned} kcal</strong></p>

      <div className="progress-container">
        <div
          className="progress-bar"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <p>{progressPercent}% of daily goal ({DAILY_GOAL.toLocaleString()} steps)</p>



 
      <div class="heart-wrapper">
  <div class="heart-ring"></div>
  <div class="glowing-heart"></div>
  <div class="sparkles"></div>
  <div class="sparkles"></div>
  <div class="sparkles"></div>
</div>

<div class="background-orb"></div>
<div class="background-orb"></div>
<div class="background-orb"></div>
<p className="motivation">
        {steps >= DAILY_GOAL
          ? "💖 Goal reached! Keep your heart healthy!"
          : "🚶 Keep stepping to strengthen your heart!"}
      </p>

      <div className="btn-group">
        <button onClick={handleAddStep}>➕ Add Step</button>
        <button onClick={handleReset}>🔁 Reset</button>
        <button onClick={handleDemoToggle}>
          {demoMode ? "⏸ Stop Demo" : "▶️ Auto Steps"}
        </button>
        <button onClick={handleSave}>💾 Save Progress</button>
      </div>

      {/* 📅 History Section */}
      <div className="step-history">
        <h2>📈 Past {HISTORY_DAYS} Days</h2>
        <ul>
          {history.map((entry) => (
            <li key={entry.date}>
              <strong>{entry.date}</strong>: {entry.steps.toLocaleString()} steps, {(entry.calories || (entry.steps * 0.04)).toFixed(2)} kcal
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
