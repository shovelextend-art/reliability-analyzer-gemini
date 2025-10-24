document.addEventListener('DOMContentLoaded', async () => {
  // 初始化状态
  await initializePopup();
  
  // 监听存储变化，但只在数据实际变化时更新
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
      // 检查是否有分析相关的数据变化
      if (changes.analysisStatus || changes.analysisResult || changes.errorMessage) {
        initializePopup();
      }
    }
  });
});

async function initializePopup() {
  const { analysisStatus, analysisResult, errorMessage } = 
    await chrome.storage.local.get(['analysisStatus', 'analysisResult', 'errorMessage']);
  
  const statusEl = document.getElementById('statusContainer');
  const resultEl = document.getElementById('resultContainer');
  const errorEl = document.getElementById('errorContainer');
  
  // 重置显示
  statusEl.style.display = 'none';
  resultEl.style.display = 'none';
  errorEl.style.display = 'none';
  
  switch (analysisStatus) {
    case 'analyzing':
      statusEl.style.display = 'block';
      break;
    case 'completed':
      statusEl.style.display = 'none';
      resultEl.style.display = 'block';
      displayResults(analysisResult);
      break;
    case 'error':
      statusEl.style.display = 'none';
      errorEl.style.display = 'block';
      document.getElementById('errorMessage').textContent = errorMessage || 'Unknown Error';
      break;
    default:
      statusEl.style.display = 'block';
      statusEl.innerHTML = '<div>Please select text</div>';
  }
}

function displayResults(result) {
  if (!result) return;
  
  // 更新综合结果
  document.getElementById('summaryText').textContent = result.summary || 'Analyze Finished';
  
  // 更新分数显示
  const compScore = document.getElementById('comprehensiveScore');
  const aiRiskScore = document.getElementById('aiRiskScore');
  
  compScore.textContent = result.comprehensiveScore || '0';
  aiRiskScore.textContent = result.aiRiskScore || '0';
  
  // 设置分数颜色
  compScore.className = `score-circle ${getScoreClass(result.comprehensiveScore)}`;
  aiRiskScore.className = `score-circle ${getScoreClass(result.aiRiskScore, true)}`;
  
  // 更新详细分析
  const detailedContainer = document.getElementById('detailedAnalysis');
  detailedContainer.innerHTML = '';
  
  if (result.detailedAnalysis) {
    const items = [
      { key: 'sourceAuthority', label: 'Source Authority' },
      { key: 'evidenceLogic', label: 'Evidence Logic' },
      { key: 'contentObjectivity', label: 'Content Objectivity' },
      { key: 'propagationChannel', label: 'Propagation Channel' },
      { key: 'aiGenerationRisk', label: 'AI Generation Risk' }
    ];
    
    items.forEach(item => {
      const detail = result.detailedAnalysis[item.key];
      if (detail) {
        const itemEl = createAnalysisItem(item.label, detail, item.key);
        detailedContainer.appendChild(itemEl);
      }
    });
  }
}

function createAnalysisItem(label, detail, itemKey) {
  const itemEl = document.createElement('div');
  itemEl.className = 'analysis-item';
  itemEl.dataset.itemKey = itemKey;
  var reversed = false
  var score = detail.score;
  if(label == 'AI Generation Risk') {
    reversed = true;
    score = 100 - score||0
  }
  
  itemEl.innerHTML = `
    <div class="item-header">
      <span>${label}</span>
      <span class="item-score" style="background: ${getScoreColor(detail.score, reversed)}">
        ${detail.score || 0}
      </span>
    </div>
    <div class="item-evidence">
      ${detail.evidence || '暂无关键证据'}
    </div>
  `;
  
  // 添加点击事件处理
  itemEl.addEventListener('click', function(e) {
    // 阻止事件冒泡，避免多次触发
    e.stopPropagation();
    
    const evidenceEl = this.querySelector('.item-evidence');
    const isExpanded = evidenceEl.style.display === 'block';
    
    // 切换显示状态
    evidenceEl.style.display = isExpanded ? 'none' : 'block';
    
    // 更新箭头指示
    if (isExpanded) {
      this.classList.remove('expanded');
    } else {
      this.classList.add('expanded');
    }
  });
  
  return itemEl;
}

function getScoreClass(score, reversed=false) {
  if(reversed){
    score = 100 - score;
  }
  if (score >= 70) return 'score-good';
  if (score >= 40) return 'score-medium';
  return 'score-poor';
}

function getScoreColor(score, reversed=false) {
  if(reversed){
    score = 100 - score;
  }
  if (score >= 70) return '#34a853';
  if (score >= 40) return '#f9ab00';
  return '#ea4335';
}