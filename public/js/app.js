// public/js/app.js
let chartInstance = null;

async function analyzeUser() {
  const username = document.getElementById('usernameInput').value.trim();
  if (!username) return alert('Please enter a GitHub username');

  // Reset UI
  document.getElementById('loader').classList.remove('d-none');
  document.getElementById('resultSection').classList.add('d-none');

  try {
    const response = await fetch(`/api/github/analyze/${username}`);
    const data = await response.json();

    if (!data.success) throw new Error(data.message || 'Error fetching data');

    renderDashboard(data);
  } catch (error) {
    alert(error.message);
  } finally {
    document.getElementById('loader').classList.add('d-none');
  }
}

function renderDashboard(data) {
  // Show result section
  document.getElementById('resultSection').classList.remove('d-none');

  // 1. Set Profile Info
  document.getElementById('avatar').src = data.profile.avatar_url;
  document.getElementById('name').innerText = data.profile.name || data.profile.login;
  document.getElementById('login').innerText = '@' + data.profile.login;
  document.getElementById('bio').innerText = data.profile.bio || 'No bio available';
  
  // 2. Set Score
  document.getElementById('totalScore').innerText = data.total;

  // Update Score Circle Color (Red < 40, Orange < 70, Green >= 70)
  const circle = document.getElementById('scoreContainer');
  const color = data.total >= 70 ? '#10b981' : (data.total >= 40 ? '#f59e0b' : '#ef4444');
  circle.style.background = `conic-gradient(${color} ${data.total}%, #e5e7eb 0)`;

  // 3. Render Suggestions
  const sugList = document.getElementById('suggestionsList');
  sugList.innerHTML = ''; // Clear old list
  if (data.suggestions && data.suggestions.length > 0) {
    data.suggestions.forEach(sug => {
      sugList.innerHTML += `<li>💡 ${sug}</li>`;
    });
  }

  // 4. Draw Chart (With tiny delay to ensure DOM is ready)
  setTimeout(() => {
    drawChart(data.breakdown);
  }, 100);
}

function drawChart(breakdown) {
  const labels = breakdown.map(item => item.metric);
  const scores = breakdown.map(item => item.score);

  // Destroy old chart if exists
  if (chartInstance) {
    chartInstance.destroy();
  }

  const ctx = document.getElementById('radarChart').getContext('2d');
  
  chartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Your Score',
        data: scores,
        backgroundColor: 'rgba(59, 130, 246, 0.2)', // Light blue
        borderColor: '#3b82f6', // Blue
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#3b82f6',
        borderWidth: 2,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false } // Hide legend to make it look cleaner
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 20, // Max possible score for any single metric
          ticks: { display: false }, // Hide numbers on the rings
          grid: { color: '#e5e7eb' },
          angleLines: { color: '#e5e7eb' },
          pointLabels: {
            font: { size: 13, weight: 'bold', family: 'Segoe UI' },
            color: '#4b5563'
          }
        }
      }
    }
  });
}

// PDF Export Function
function downloadPDF() {
  const { jsPDF } = window.jspdf;
  const element = document.getElementById('resultSection');
  
  // Add a small loading state to button (optional)
  const btn = event.target;
  const originalText = btn.innerText;
  btn.innerText = 'Generating...';
  btn.disabled = true;

  html2canvas(element, { scale: 2, backgroundColor: '#f4f7f6' }).then(canvas => {
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`DevPulse_${document.getElementById('login').innerText.replace('@', '')}.pdf`);
    
    // Reset button
    btn.innerText = originalText;
    btn.disabled = false;
  });
}

// Allow pressing "Enter" to trigger search
document.getElementById('usernameInput').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') analyzeUser();
});